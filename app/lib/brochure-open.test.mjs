import assert from 'node:assert/strict';
import vm from 'node:vm';
import { test } from 'node:test';
import { analyticsBootstrapScript } from './analytics-inline.js';
import { BROCHURE_OPENED_KEY, noteBrochureOpen } from './brochure-open.js';
import { commercialRedirectHeadScript } from './prices-redirect.js';

const DRIVE = 'https://drive.google.com/file/d/abc/view';
const PRICES = 'https://ceibo-vidal-precios.example/lista';

function boot(href, { consent = 'granted' } = {}) {
  const store = {};
  if (consent) store['raices-analytics-consent'] = consent;
  const session = {};
  const url = new URL(href);
  const redirects = [];
  const location = {
    get href() { return url.href; },
    set href(value) { url.href = new URL(value, url.origin).href; },
    get pathname() { return url.pathname; },
    get search() { return url.search; },
    get hash() { return url.hash; },
    get origin() { return url.origin; },
    get hostname() { return url.hostname; },
    get protocol() { return url.protocol; },
    replace(next) {
      redirects.push(next);
      url.href = next;
    },
  };
  const history = {
    state: null,
    replaceState(_state, _title, next) { location.href = next; },
  };
  const scripts = [];
  const window = {
    location,
    history,
    document: {
      title: 'Ceibo Vidal',
      referrer: '',
      documentElement: { setAttribute() {} },
      head: { appendChild(node) { scripts.push(node); } },
      createElement() { return { async: false, src: '' }; },
      cookie: '',
    },
    localStorage: {
      getItem: (key) => (key in store ? store[key] : null),
      setItem: (key, value) => { store[key] = value; },
      removeItem: (key) => { delete store[key]; },
    },
    sessionStorage: {
      getItem: (key) => (key in session ? session[key] : null),
      setItem: (key, value) => { session[key] = value; },
    },
    setTimeout: (fn) => { fn(); return 1; },
    URL,
    URLSearchParams,
    console,
    encodeURIComponent,
    Date,
  };
  window.window = window;
  const context = vm.createContext({
    window,
    document: window.document,
    location,
    history,
    localStorage: window.localStorage,
    sessionStorage: window.sessionStorage,
    console,
    URL,
    URLSearchParams,
    encodeURIComponent,
    setTimeout: window.setTimeout,
    Date,
  });
  vm.runInContext(
    analyticsBootstrapScript({ measurementId: 'G-TESTLOCAL01', allowNonProduction: false, debug: false }),
    context,
  );
  return { window, store, context, redirects };
}

const brochureEntry = {
  path: '/ceibo/brochure',
  destination: DRIVE,
  project: 'ceibo-vidal',
  event: 'brochure_opened',
  flag: '__ceiboBrochureRedirected',
  dedupeKey: BROCHURE_OPENED_KEY,
  dedupeMs: 5000,
};

const pricesEntry = {
  path: '/ceibo/precios',
  destination: PRICES,
  project: 'ceibo-vidal',
  event: 'prices_opened',
  flag: '__ceiboPricesRedirected',
};

const eventsNamed = (window, name) => (window.dataLayer || []).filter((entry) => entry[0] === 'event' && entry[1] === name);

test('el clic en la carpeta se mide en la pestaña actual, con debug, y la pestaña nueva no lo repite', () => {
  const { window, store, context, redirects } = boot(
    'https://www.raices.dev/proyectos/ceibo-vidal/?ga_debug=1&utm_source=instagram',
  );
  globalThis.window = window;
  noteBrochureOpen('ceibo-vidal');

  const opened = eventsNamed(window, 'brochure_opened');
  assert.equal(opened.length, 1);
  assert.equal(opened[0][2].debug_mode, true);
  assert.equal(opened[0][2].project, 'ceibo_vidal');
  assert.equal(opened[0][2].transport_type, 'beacon');
  assert.equal(typeof store[BROCHURE_OPENED_KEY], 'string');

  window.location.href = 'https://www.raices.dev/ceibo/brochure/?utm_source=instagram&utm_medium=social&mensaje=Ada';
  vm.runInContext(commercialRedirectHeadScript([brochureEntry]), context);

  assert.equal(eventsNamed(window, 'brochure_opened').length, 1);
  assert.equal(store[BROCHURE_OPENED_KEY], undefined);
  assert.equal(redirects.length, 1);
  const target = new URL(redirects[0]);
  assert.equal(target.origin, 'https://drive.google.com');
  assert.equal(target.searchParams.get('utm_source'), 'instagram');
  assert.equal(target.searchParams.get('utm_medium'), 'social');
  assert.equal(target.searchParams.get('mensaje'), null);
});

test('una visita directa a /ceibo/brochure sí emite brochure_opened y conserva los utm', () => {
  const { window, context, redirects } = boot('https://www.raices.dev/ceibo/brochure/?utm_source=whatsapp&utm_campaign=ceibo_vidal');
  vm.runInContext(commercialRedirectHeadScript([brochureEntry]), context);
  const opened = eventsNamed(window, 'brochure_opened');
  assert.equal(opened.length, 1);
  assert.equal(opened[0][2].debug_mode, undefined);
  assert.equal(opened[0][2].project, 'ceibo_vidal');
  const target = new URL(redirects[0]);
  assert.equal(target.searchParams.get('utm_source'), 'whatsapp');
  assert.equal(target.searchParams.get('utm_campaign'), 'ceibo_vidal');
});

test('la marca de la carpeta no silencia prices_opened', () => {
  const { window, store, context } = boot('https://www.raices.dev/ceibo/precios/?utm_source=whatsapp');
  const stamp = String(Date.now());
  store[BROCHURE_OPENED_KEY] = stamp;
  vm.runInContext(commercialRedirectHeadScript([pricesEntry]), context);
  assert.equal(eventsNamed(window, 'prices_opened').length, 1);
  assert.equal(store[BROCHURE_OPENED_KEY], stamp);
});

test('sin consentimiento el clic no marca la apertura ni envía el evento', () => {
  const { window, store } = boot('https://www.raices.dev/proyectos/ceibo-vidal/', { consent: '' });
  globalThis.window = window;
  noteBrochureOpen('ceibo-vidal');
  assert.equal(store[BROCHURE_OPENED_KEY], undefined);
  assert.equal(eventsNamed(window, 'brochure_opened').length, 0);
});
