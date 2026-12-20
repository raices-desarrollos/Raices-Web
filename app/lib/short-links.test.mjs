import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { sanitizeUtmValue } from './analytics-policy.js';
import { SHORT_LINKS, UTM_PARAM_ORDER, shortLinkHref, shortLinkRedirects } from './short-links.js';

const ROOT = path.resolve(import.meta.dirname, '../..');

function paramsOf(href) {
  const url = new URL(href, 'https://www.raices.dev');
  return { pathname: url.pathname, params: url.searchParams, keys: [...url.searchParams.keys()] };
}

test('cada enlace corto apunta a una ruta propia con sus UTM, en orden y sin term', () => {
  const expected = {
    '/ig': {
      pathname: '/',
      utm: {
        utm_source: 'instagram',
        utm_medium: 'social',
        utm_campaign: 'raices_institucional',
        utm_content: 'bio_home',
      },
    },
    '/wa/brochure': {
      pathname: '/ceibo/brochure/',
      utm: {
        utm_source: 'whatsapp',
        utm_medium: 'direct',
        utm_campaign: 'ceibo_lanzamiento_dic_2026',
        utm_content: 'envio_directo_brochure',
      },
    },
    '/wa/precios': {
      pathname: '/ceibo/precios/',
      utm: {
        utm_source: 'whatsapp',
        utm_medium: 'direct',
        utm_campaign: 'ceibo_lanzamiento_dic_2026',
        utm_content: 'envio_directo_precios',
      },
    },
    '/wa/interes': {
      pathname: '/ceibo/interes/',
      utm: {
        utm_source: 'whatsapp',
        utm_medium: 'direct',
        utm_campaign: 'ceibo_lanzamiento_dic_2026',
        utm_content: 'envio_directo_interes',
      },
    },
    '/wa/web': {
      pathname: '/',
      utm: {
        utm_source: 'whatsapp',
        utm_medium: 'direct',
        utm_campaign: 'raices_institucional',
        utm_content: 'envio_directo_home',
      },
    },
  };

  assert.deepEqual(SHORT_LINKS.map((link) => link.source), Object.keys(expected));

  for (const link of SHORT_LINKS) {
    const { pathname, params, keys } = paramsOf(shortLinkHref(link));
    const spec = expected[link.source];
    assert.equal(pathname, spec.pathname, link.source);
    assert.deepEqual(keys, UTM_PARAM_ORDER.filter((key) => spec.utm[key]), link.source);
    for (const [key, value] of Object.entries(spec.utm)) {
      assert.equal(params.get(key), value, `${link.source} ${key}`);
      assert.equal(sanitizeUtmValue(value), value, `${link.source} ${key} no pasaría el filtro de GA`);
    }
    assert.equal(params.get('utm_term'), null, link.source);
    assert.equal(params.get('mensaje'), null);
  }
});

test('vercel.json repite las mismas redirecciones 302, con y sin barra', () => {
  const vercel = JSON.parse(readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const redirects = shortLinkRedirects();
  assert.deepEqual(vercel.redirects, redirects);
  assert.equal(redirects.length, SHORT_LINKS.length * 2);
  for (const link of SHORT_LINKS) {
    const pair = redirects.filter((entry) => entry.destination === shortLinkHref(link));
    assert.deepEqual(
      pair.map((entry) => entry.source),
      [link.source, `${link.source}/`],
    );
    for (const entry of pair) assert.equal(entry.statusCode, 302);
  }
});

test('los enlaces cortos no están en la navegación ni en el contenido del sitio', () => {
  const roots = ['app/components', 'app/content', 'app/(es)', 'app/(en)', 'app/_shell'].map((dir) => path.join(ROOT, dir));
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(js|jsx|ts|tsx)$/.test(name)) files.push(full);
    }
  };
  for (const dir of roots) walk(dir);
  const needle = /["'`]\/ig\/?["'`]|["'`]\/wa\//;
  const hits = files.filter((file) => needle.test(readFileSync(file, 'utf8')));
  assert.deepEqual(hits, []);
});
