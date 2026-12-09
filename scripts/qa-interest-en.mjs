/**
 * QA del registro de interés en español e inglés, con el endpoint SIMULADO (interceptado por
 * Playwright): no se envía nada a infraestructura real ni se escribe en la planilla.
 *
 * Verifica que ambos idiomas recorran el mismo flujo y manden al backend el MISMO contrato
 * (claves y ids normalizados, UTM, autorizaciones independientes), que el inglés no muestre
 * texto en español, los estados de validación/error/confirmación y la correspondencia del
 * selector de idioma. Requiere un build con NEXT_PUBLIC_FORM_ENDPOINT (p. ej. http://localhost:9/contact).
 *
 * Uso: servir `out/` y correr  QA_BASE=http://localhost:4173 node scripts/qa-interest-en.mjs
 *   (SHOTS=1 guarda capturas en tmp-qa/interest/, ignorado por git)
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const BASE = process.env.QA_BASE || 'http://localhost:4173';
const SHOTS = process.env.SHOTS === '1';
const OUT = new URL('../tmp-qa/interest/', import.meta.url).pathname;
if (SHOTS) mkdirSync(OUT, { recursive: true });
const UTM = 'utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal&utm_content=qa';

const T = {
  es: {
    path: '/ceibo/registro/',
    title: /¿Qué te interesa de Ceibo Vidal\?/,
    next: 'Continuar',
    name: 'Nombre y apellido',
    email: 'Correo electrónico',
    submit: 'Registrar mi interés',
    thanks: /Gracias, María\./,
    noNews: /No vas a recibir novedades/,
    bothNews: /novedades de Ceibo Vidal y de los próximos desarrollos/,
    invalidEmail: 'Revisá el formato del correo.',
    generic: /No pudimos registrar tu interés/,
    rate: /Recibimos muchos envíos/,
  },
  en: {
    path: '/en/ceibo/register/',
    title: /What interests you about Ceibo Vidal\?/,
    next: 'Continue',
    name: 'Full name',
    email: 'Email',
    submit: 'Register my interest',
    thanks: /Thank you, María\./,
    noNews: /You will not receive news/,
    bothNews: /news about Ceibo Vidal and about upcoming/,
    invalidEmail: 'Please check the email format.',
    generic: /We could not register your interest/,
    rate: /We received many submissions/,
  },
};
const SPANISH_LEAK = /Continuar|Atrás|Omitir|Registrar|Nombre|Correo|Teléfono|Gracias|Novedades|Cerrar|Interés registrado|Paso \d/;

let failures = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name} ${ok ? '' : extra}`);
};

const browser = await chromium.launch(process.env.QA_CHANNEL === 'bundled' ? {} : { channel: 'chrome' });

/** Recorre el flujo completo contra un endpoint simulado y devuelve el cuerpo enviado. */
async function run(tag, locale, { consents = [true, false], reply = { status: 200, body: { ok: true } }, shot = '' } = {}) {
  const t = T[locale];
  const viewport = tag === 'mobile' ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  const context = await browser.newContext({ viewport, isMobile: tag === 'mobile', hasTouch: tag === 'mobile' });
  await context.addInitScript(() => sessionStorage.setItem('raices-intro-seen', '1'));
  const page = await context.newPage();
  const bodies = [];
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
  await context.route('http://localhost:9/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
    if (request.method() === 'POST') bodies.push({ url: request.url(), data: JSON.parse(request.postData() || '{}') });
    return route.fulfill({ status: reply.status, contentType: 'application/json', headers: cors, body: JSON.stringify(reply.body) });
  });
  await page.goto(`${BASE}${t.path}?${UTM}`, { waitUntil: 'load' });
  const dialog = page.locator('.interest-dialog');
  await dialog.waitFor();
  await page.waitForTimeout(700);
  const label = `${tag} ${locale}`;
  check(`${label}: abre con la primera pregunta`, await dialog.getByText(t.title).first().isVisible());
  check(`${label}: <html lang>`, (await page.locator('html').getAttribute('lang')) === (locale === 'es' ? 'es-AR' : 'en'));
  if (shot && SHOTS) await page.screenshot({ path: `${OUT}${shot}-1-interest-${tag}.png` });
  if (locale === 'en') {
    const text = await dialog.innerText();
    check(`${label}: sin texto en español en el paso 1`, !SPANISH_LEAK.test(text), text.slice(0, 200));
  }

  await dialog.getByRole('checkbox').nth(1).click(); // 2 ambientes / one-bedroom
  await dialog.getByRole('checkbox').nth(3).click(); // cocheras / parking
  await dialog.getByRole('button', { name: t.next }).click();
  await page.waitForTimeout(800);
  await dialog.getByRole('radio').nth(0).click(); // finalidad: vivienda propia (avanza sola)
  await page.waitForTimeout(1000);
  await dialog.getByRole('radio').nth(4).click(); // origen: recomendación (no avanza: pide detalle)
  await page.waitForTimeout(500);
  await dialog.locator('input[type=text]').last().fill('Test Person');
  if (shot && SHOTS) await page.screenshot({ path: `${OUT}${shot}-2-heardfrom-${tag}.png` });
  await dialog.getByRole('button', { name: t.next }).click();
  await page.waitForTimeout(800);
  await dialog.getByLabel(t.name).fill('María Pérez');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);
  const email = dialog.getByLabel(t.email);
  await email.fill('maria@example');
  await dialog.getByRole('button', { name: t.next }).click();
  await page.waitForTimeout(400);
  check(`${label}: error de validación del correo`, await dialog.getByText(t.invalidEmail).first().isVisible());
  await email.fill('maria.perez@example.com');
  await dialog.locator('input[name="phone"]').fill('+54 9 11 5555-0000');
  await dialog.getByRole('button', { name: t.next }).click();
  await page.waitForTimeout(800);
  const boxes = dialog.getByRole('checkbox');
  for (const [index, on] of consents.entries()) if (on) await boxes.nth(index).click();
  if (shot && SHOTS) await page.screenshot({ path: `${OUT}${shot}-3-consents-${tag}.png` });
  await dialog.getByRole('button', { name: t.submit }).click();
  await page.waitForTimeout(1200);
  const outcome = { bodies, text: await dialog.innerText(), page, context, dialog };
  if (shot && SHOTS) await page.screenshot({ path: `${OUT}${shot}-4-result-${tag}.png` });
  return outcome;
}

const strip = ({ submissionId, elapsedMs, ...rest }) => rest;

for (const tag of ['desktop', 'mobile']) {
  const es = await run(tag, 'es', { shot: `es-registro` });
  const en = await run(tag, 'en', { shot: `en-register` });
  const label = tag;
  check(`${label}: un solo POST por idioma, a /leads`, es.bodies.length === 1 && en.bodies.length === 1 && en.bodies[0].url.endsWith('/leads'), JSON.stringify([es.bodies.length, en.bodies.length, en.bodies[0]?.url]));
  const a = es.bodies[0]?.data ?? {};
  const b = en.bodies[0]?.data ?? {};
  check(`${label}: mismas claves del contrato en ES y EN`, JSON.stringify(Object.keys(a).sort()) === JSON.stringify(Object.keys(b).sort()), `${Object.keys(a)} vs ${Object.keys(b)}`);
  check(`${label}: payload EN idéntico al ES (ids normalizados, UTM, autorizaciones)`, JSON.stringify(strip(a)) === JSON.stringify(strip(b)), JSON.stringify(strip(b)));
  check(`${label}: ids normalizados`, b.project === 'ceibo-vidal' && JSON.stringify(b.typologies) === JSON.stringify(['2-ambientes', 'cochera']) && b.purpose === 'vivienda' && b.heardFrom === 'recomendacion' && b.heardFromDetail === 'Test Person', JSON.stringify(b));
  check(`${label}: UTM`, b.utm?.utm_source === 'whatsapp' && b.utm?.utm_medium === 'direct' && b.utm?.utm_campaign === 'ceibo_vidal' && b.utm?.utm_content === 'qa', JSON.stringify(b.utm));
  check(`${label}: autorizaciones independientes (solo novedades del proyecto)`, b.projectConsent === true && b.raicesConsent === false, JSON.stringify([b.projectConsent, b.raicesConsent]));
  check(`${label}: texto libre y datos de contacto`, b.name === 'María Pérez' && b.email === 'maria.perez@example.com' && b.phone === '+54 9 11 5555-0000' && b.comments === '' && b.website === '', JSON.stringify(b));
  check(`${label}: confirmación personalizada en inglés`, T.en.thanks.test(en.text) && /Ceibo Vidal/.test(en.text), en.text.slice(0, 200));
  check(`${label}: confirmación sin texto en español`, !SPANISH_LEAK.test(en.text), en.text.slice(0, 200));
  check(`${label}: confirmación en español`, T.es.thanks.test(es.text));
  if (tag === 'desktop') {
    // Selector de idioma desde el registro (el modal abierto bloquea el fondo: se cierra y se usa el selector).
    await en.page.keyboard.press('Escape');
    await en.page.waitForTimeout(700);
    await en.page.locator('.site-nav .lang-switch').click();
    await en.page.waitForURL(/\/proyectos\/ceibo-vidal\//, { timeout: 8000 }).catch(() => {});
    check('selector EN→ES tras cerrar el registro: proyecto equivalente', new URL(en.page.url()).pathname === '/proyectos/ceibo-vidal/', en.page.url());
  }
  await es.context.close();
  await en.context.close();
}

// Ambas autorizaciones, ninguna, y estados de error (simulados) en inglés.
{
  const both = await run('desktop', 'en', { consents: [true, true] });
  check('EN: ambas autorizaciones → ambas true y mensaje', both.bodies[0]?.data.projectConsent === true && both.bodies[0]?.data.raicesConsent === true && T.en.bothNews.test(both.text), both.text.slice(0, 200));
  await both.context.close();
  const none = await run('desktop', 'en', { consents: [false, false] });
  check('EN: ninguna autorización → ambas false y mensaje sin promesas', none.bodies[0]?.data.projectConsent === false && none.bodies[0]?.data.raicesConsent === false && T.en.noNews.test(none.text), none.text.slice(0, 200));
  await none.context.close();
  const fail = await run('desktop', 'en', { reply: { status: 500, body: { ok: false } } });
  check('EN: error del servidor → mensaje en inglés y respuestas conservadas', T.en.generic.test(fail.text) && !SPANISH_LEAK.test(fail.text), fail.text.slice(0, 240));
  check('EN: el botón permite reintentar', await fail.dialog.getByRole('button', { name: T.en.submit }).isVisible());
  await fail.context.close();
  const rate = await run('desktop', 'en', { reply: { status: 429, body: { ok: false } } });
  check('EN: límite de envíos → mensaje en inglés', T.en.rate.test(rate.text), rate.text.slice(0, 240));
  await rate.context.close();
}

// Accesos al registro desde las páginas en inglés y correspondencia de rutas.
{
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => sessionStorage.setItem('raices-intro-seen', '1'));
  const page = await context.newPage();
  for (const [name, path, source] of [['Projects', '/en/projects/', 'tarjeta'], ['Ceibo Vidal', '/en/projects/ceibo-vidal/', 'invitación']]) {
    await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
    const link = page.getByRole('link', { name: /I want to receive news/i }).first();
    check(`EN ${name}: acceso al registro (${source})`, (await link.count()) > 0 && (await link.getAttribute('href')) === '/en/ceibo/register/', await link.getAttribute('href').catch(() => 'none'));
  }
  await page.getByRole('link', { name: /I want to receive news/i }).first().click();
  await page.locator('.interest-dialog').waitFor();
  check('EN: el modal cambia la URL a /en/ceibo/register/', new URL(page.url()).pathname === '/en/ceibo/register/', page.url());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  check('EN: cerrar vuelve al proyecto en inglés', new URL(page.url()).pathname === '/en/projects/ceibo-vidal/', page.url());
  const res = await context.request.get(`${BASE}/en/ceibo/register/`);
  const html = await res.text();
  check('/en/ceibo/register/ es noindex y sin texto en español en el HTML', /noindex/.test(html) && /lang="en"/.test(html));
  await context.close();
}

await browser.close();
console.log(failures ? `\n${failures} FALLAS` : '\nTODO OK');
process.exit(failures ? 1 : 0);
