import assert from 'node:assert/strict';
import vm from 'node:vm';
import { test } from 'node:test';
import {
  buildSafeEvent,
  isInstantRedirectPath,
  pageContextFromPath,
  publicPageLocation,
  publicReferrer,
  sanitizeUtmValue,
  transportAllowed,
} from './analytics-policy.js';
import { analyticsBootstrapScript } from './analytics-inline.js';
import { withIncomingUtms } from './prices-redirect.js';

const config = {
  measurementId: 'G-TESTLOCAL01',
  productionHosts: ['www.raices.dev', 'raices.dev'],
  allowNonProduction: false,
};

test('el catálogo descarta datos personales y campos desconocidos', () => {
  const safe = buildSafeEvent('contact_form_submitted', {
    project: 'ceibo-vidal',
    form_type: 'contact',
    email: 'ada@example.com',
    nombre: 'Ada Lovelace',
    phone: '+54 9 11 3699-4200',
    mensaje: 'Quiero saber de la unidad A',
    submissionId: 'lead-123',
    heardFromDetail: 'Juan Pérez',
  });
  assert.deepEqual(safe, {
    name: 'contact_form_submitted',
    params: { project: 'ceibo_vidal', form_type: 'contact' },
  });
  assert.equal(JSON.stringify(safe).includes('Ada'), false);
  assert.equal(JSON.stringify(safe).includes('example.com'), false);
  assert.equal(JSON.stringify(safe).includes('3699'), false);
  assert.equal(JSON.stringify(safe).includes('lead-123'), false);
});

test('proyecto, tipología, etapa y motivo quedan en listas cerradas', () => {
  assert.equal(buildSafeEvent('typology_viewed', { typology: 'tres-ambientes', project: 'general' }).params.typology, 'tres_ambientes');
  assert.equal(buildSafeEvent('typology_viewed', { typology: 'tres-ambientes', project: 'general' }).params.project, 'institutional');
  assert.equal(buildSafeEvent('typology_viewed', { typology: '2-ambientes' }).params.typology, undefined);
  const step = buildSafeEvent('interest_form_step_completed', { step: 'heardFrom', form_type: 'interest', project: 'ceibo-vidal' });
  assert.equal(step.params.step_name, 'heard_from');
  assert.equal(step.params.step_number, 3);
  assert.equal(buildSafeEvent('contact_form_error', { project: 'general', reason: 'network' }).params.reason, 'network');
  assert.equal(buildSafeEvent('contact_form_error', { reason: 'Juan escribió esto' }).params.reason, undefined);
  assert.equal(buildSafeEvent('not_an_event', { project: 'ceibo-vidal' }), null);
  assert.equal(buildSafeEvent('whatsapp_clicked', { source: 'footer' }).params.cta_location, 'footer');
  assert.equal(buildSafeEvent('whatsapp_clicked', { source: 'un lugar libre' }).params.cta_location, undefined);
  assert.equal(buildSafeEvent('page_view', { debug_mode: true, page_location: 'https://www.raices.dev/?ga_debug=1' }).params.debug_mode, undefined);
});

test('la URL pública conserva utm seguros y descarta el resto', () => {
  const href = 'https://www.raices.dev/contacto/?utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal&utm_content=ada@example.com&utm_term=marzo&mensaje=Hola%20Ada&asunto=Ceibo%20Vidal&ga_debug=1';
  assert.equal(
    publicPageLocation(href),
    'https://www.raices.dev/contacto/?utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal&utm_term=marzo',
  );
  assert.equal(publicPageLocation(href).includes('ga_debug'), false);
  assert.equal(sanitizeUtmValue('ada@example.com'), '');
  assert.equal(sanitizeUtmValue('+5491136994200'), '');
  assert.equal(publicReferrer('https://instagram.com/raices/?utm_content=ada@example.com'), 'https://instagram.com/raices/');
});

test('el contexto de página cubre español, inglés y las redirecciones', () => {
  assert.deepEqual(pageContextFromPath('/'), { language: 'es', page_type: 'home', project: 'institutional', page_path: '/' });
  assert.equal(pageContextFromPath('/en/projects/ceibo-vidal/').page_type, 'project');
  assert.equal(pageContextFromPath('/en/projects/ceibo-vidal/').project, 'ceibo_vidal');
  assert.equal(pageContextFromPath('/en/projects/ceibo-vidal/').language, 'en');
  assert.equal(pageContextFromPath('/ceibo/registro').page_type, 'interest');
  assert.equal(pageContextFromPath('/en/ceibo/register').language, 'en');
  assert.equal(pageContextFromPath('/en/privacy').page_type, 'privacy');
  assert.equal(isInstantRedirectPath('/ceibo/precios/'), true);
  assert.equal(isInstantRedirectPath('/ceibo/brochure'), true);
  assert.equal(isInstantRedirectPath('/ceibo/interes'), true);
  assert.equal(isInstantRedirectPath('/proyectos/ceibo-vidal'), false);
  assert.equal(transportAllowed('localhost', config), false);
  assert.equal(transportAllowed('raices-web-git-preview.vercel.app', config), false);
  assert.equal(transportAllowed('www.raices.dev', config), true);
  assert.equal(transportAllowed('www.raices.dev', { ...config, measurementId: '' }), false);
  assert.equal(transportAllowed('localhost', { ...config, allowNonProduction: true }), true);
});

test('los utm de la visita se reenvían y una ruta relativa sigue siendo del sitio', () => {
  const target = withIncomingUtms(
    'https://ceibo-vidal-precios.nutmegbrook.chatgpt.site/lista',
    '?utm_source=instagram&utm_medium=social&utm_campaign=ceibo_vidal&utm_content=story&utm_term=marzo&mensaje=Ada',
    '#unidades',
  );
  const url = new URL(target);
  assert.equal(url.searchParams.get('utm_source'), 'instagram');
  assert.equal(url.searchParams.get('utm_term'), 'marzo');
  assert.equal(url.searchParams.get('mensaje'), null);
  assert.equal(url.hash, '#unidades');
  const local = new URL(withIncomingUtms('/downloads/Ceibo-Vidal-Brochure.pdf', '?utm_source=whatsapp', '', 'https://www.raices.dev'));
  assert.equal(local.origin, 'https://www.raices.dev');
  assert.equal(local.searchParams.get('utm_source'), 'whatsapp');
});

function install(options = {}) {
  const scripts = [];
  const store = {};
  if (options.consent) store['raices-analytics-consent'] = options.consent;
  const timeouts = [];
  const location = new URL(options.href || 'https://www.raices.dev/');
  const session = { ...(options.session || {}) };
  const history = {
    state: null,
    replaceState(_state, _title, next) {
      const updated = new URL(next, location.origin);
      location.href = updated.href;
    },
  };
  const window = {
    location,
    history,
    document: {
      title: options.title || 'Raíces Developers',
      referrer: options.referrer || '',
      head: { appendChild(node) { scripts.push(node); } },
      createElement() { return { async: false, src: '' }; },
      cookie: options.cookie || '',
    },
    localStorage: {
      getItem: (key) => (key in store ? store[key] : null),
      setItem: (key, value) => { store[key] = value; },
    },
    sessionStorage: {
      getItem: (key) => (key in session ? session[key] : null),
      setItem: (key, value) => { session[key] = value; },
    },
    setTimeout: (fn) => { timeouts.push(fn); return timeouts.length; },
    URL,
    URLSearchParams,
    console,
    encodeURIComponent,
  };
  window.window = window;
  const context = vm.createContext({
    window,
    document: window.document,
    location: window.location,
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
  return { window, scripts, store, session, timeouts };
}

test('sin consentimiento no se carga gtag, aunque el host sea producción', () => {
  const { scripts, window } = install({ href: 'https://www.raices.dev/?mensaje=Ada%20Lovelace' });
  assert.equal(scripts.length, 0);
  window.__RAICES_ANALYTICS_INSPECT = true;
  window.__raicesTrack('page_view', { email: 'ada@example.com' });
  assert.equal(scripts.length, 0);
  assert.equal(window.__raicesAnalyticsLog[0].sent, false);
  assert.equal(JSON.stringify(window.__raicesAnalyticsLog).includes('ada@'), false);
  assert.equal(window.__raicesAnalyticsLog[0].params.page_location.includes('mensaje'), false);
});

test('con consentimiento en producción carga gtag sin page_view automático y filtra el hit', () => {
  const { scripts, window } = install({
    href: 'https://www.raices.dev/contacto/?utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal&mensaje=Hola%20Ada',
    consent: 'granted',
    referrer: 'https://instagram.com/p/1?email=ada@example.com',
  });
  assert.equal(scripts.length, 1);
  assert.match(scripts[0].src, /googletagmanager\.com\/gtag\/js\?id=G-/);
  const commands = window.dataLayer.map((entry) => entry[0]);
  assert.equal(commands.includes('config'), true);
  const configCall = [...window.dataLayer].reverse().find((entry) => entry[0] === 'config');
  assert.equal(configCall[2].send_page_view, false);
  assert.equal(configCall[2].allow_google_signals, false);
  assert.equal(configCall[2].allow_ad_personalization_signals, false);
  window.__raicesTrack('whatsapp_clicked', { source: 'footer', email: 'ada@example.com', project: 'ceibo-vidal' });
  const hit = [...window.dataLayer].reverse().find((entry) => entry[0] === 'event' && entry[1] === 'whatsapp_clicked');
  assert.equal(hit[2].cta_location, 'footer');
  assert.equal(hit[2].project, 'ceibo_vidal');
  assert.equal(hit[2].email, undefined);
  assert.equal(hit[2].transport_type, 'beacon');
  assert.equal(hit[2].debug_mode, undefined);
  assert.match(hit[2].page_location, /utm_source=whatsapp/);
  assert.equal(hit[2].page_location.includes('mensaje'), false);
  window.__raicesTrack('page_view', {});
  const view = [...window.dataLayer].reverse().find((entry) => entry[0] === 'event' && entry[1] === 'page_view');
  assert.match(view[2].page_location, /utm_source=whatsapp/);
  assert.equal(view[2].page_location.includes('mensaje'), false);
  assert.equal(view[2].page_location.includes('ada@'), false);
  assert.equal(view[2].page_referrer.includes('email'), false);
});

test('ga_debug marca cada evento y desaparece de la URL antes del collect', () => {
  const { window, session } = install({
    href: 'https://www.raices.dev/contacto/?ga_debug=1&utm_source=whatsapp&utm_medium=direct&mensaje=Ada%20Lovelace',
    consent: 'granted',
  });
  assert.equal(session['raices-ga-debug'], '1');
  assert.equal(window.location.search.includes('ga_debug'), false);
  assert.equal(window.location.search.includes('utm_source=whatsapp'), true);
  assert.equal(window.location.search.includes('mensaje'), true);
  const configCall = [...window.dataLayer].reverse().find((entry) => entry[0] === 'config');
  assert.equal(configCall[2].debug_mode, true);
  assert.equal([...window.dataLayer].some((entry) => entry[0] === 'set' && entry[1] && entry[1].debug_mode === true), true);
  window.__raicesTrack('page_view', { debug_mode: true, email: 'ada@example.com' });
  const view = [...window.dataLayer].reverse().find((entry) => entry[0] === 'event' && entry[1] === 'page_view');
  assert.equal(view[2].debug_mode, true);
  assert.equal(view[2].page_location.includes('ga_debug'), false);
  assert.equal(view[2].page_location.includes('mensaje'), false);
  assert.match(view[2].page_location, /utm_source=whatsapp/);
  assert.equal(view[2].email, undefined);

  window.location.href = 'https://www.raices.dev/proyectos/';
  window.__raicesTrack('whatsapp_clicked', { source: 'footer' });
  const later = [...window.dataLayer].reverse().find((entry) => entry[0] === 'event' && entry[1] === 'whatsapp_clicked');
  assert.equal(later[2].debug_mode, true);
  assert.equal(later[2].cta_location, 'footer');
});

test('sin ga_debug ningun evento lleva debug_mode', () => {
  const { window, session } = install({ href: 'https://www.raices.dev/proyectos/ceibo-vidal/', consent: 'granted' });
  assert.equal(session['raices-ga-debug'], undefined);
  window.__raicesTrack('page_view', {});
  window.__raicesTrack('generate_lead', { form_type: 'interest', project: 'ceibo-vidal' });
  const events = window.dataLayer.filter((entry) => entry[0] === 'event');
  assert.equal(events.length >= 2, true);
  for (const entry of events) assert.equal(entry[2].debug_mode, undefined);
  const configCall = [...window.dataLayer].reverse().find((entry) => entry[0] === 'config');
  assert.equal(configCall[2].debug_mode, undefined);
});

test('localhost no envía a la propiedad y un redirect no cuenta page_view', () => {
  const blocked = install({ href: 'http://localhost:3000/' });
  blocked.window.__raicesGrantAnalytics();
  assert.equal(blocked.scripts.length, 0);
  blocked.window.__RAICES_ANALYTICS_INSPECT = true;
  blocked.window.__raicesTrack('generate_lead', { form_type: 'contact', project: 'general', nombre: 'Ada' });
  assert.equal(blocked.window.__raicesAnalyticsLog[0].sent, false);
  assert.equal(blocked.window.__raicesAnalyticsLog[0].params.project, 'institutional');

  const redirect = install({ href: 'https://www.raices.dev/ceibo/precios/?utm_source=whatsapp&mensaje=Ada%20Lovelace', consent: 'granted' });
  const before = redirect.window.dataLayer.filter((entry) => entry[0] === 'event').length;
  redirect.window.__raicesTrack('page_view', {});
  const after = redirect.window.dataLayer.filter((entry) => entry[0] === 'event').length;
  assert.equal(after, before);
  let left = false;
  redirect.window.__raicesTrack('prices_opened', { project: 'ceibo-vidal' }, { eventCallback: () => { left = true; }, eventTimeout: 200 });
  assert.equal(left, false);
  redirect.timeouts.forEach((fn) => fn());
  assert.equal(left, true);
  const open = [...redirect.window.dataLayer].reverse().find((entry) => entry[1] === 'prices_opened');
  assert.equal(open[2].project, 'ceibo_vidal');
  assert.equal(open[2].page_type, 'prices');
  assert.match(open[2].page_location, /utm_source=whatsapp/);
  assert.equal(open[2].page_location.includes('mensaje'), false);
});

test('rechazar y retirar el consentimiento borra la preferencia de analytics', () => {
  const { window, store, scripts } = install({ href: 'https://www.raices.dev/', consent: 'granted', cookie: '_ga=GA1.1.1.1; _ga_TEST=1' });
  assert.equal(scripts.length, 1);
  window.__raicesRevokeAnalytics();
  assert.equal(store['raices-analytics-consent'], 'denied');
  window.__RAICES_ANALYTICS_INSPECT = true;
  window.__raicesTrack('page_view', {});
  assert.equal(window.__raicesAnalyticsLog.at(-1).sent, false);
});
