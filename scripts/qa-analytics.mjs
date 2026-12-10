/**
 * QA de GA4 en local. No pega a la propiedad de producción ni a la planilla:
 * el Measurement ID tiene que ser de prueba y el formulario se intercepta.
 *
 *   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TESTLOCAL01 \
 *   NEXT_PUBLIC_GA_ALLOW_NON_PRODUCTION=1 \
 *   NEXT_PUBLIC_FORM_ENDPOINT=http://127.0.0.1:4319 \
 *   npx next dev --port 4311
 *
 *   QA_BASE=http://127.0.0.1:4311 node scripts/qa-analytics.mjs
 *   QA_BASE_NO_ID=http://127.0.0.1:4312  (opcional: servidor sin Measurement ID)
 */
import { chromium } from '@playwright/test';

const BASE = process.env.QA_BASE || 'http://127.0.0.1:4311';
const NO_ID = process.env.QA_BASE_NO_ID || '';
const FORM = 'http://127.0.0.1:4319';
const PERSON = {
  name: 'Nombre Secreto QA',
  email: 'qa.analytics.persona@example.com',
  message: 'Mensaje secreto que no debe salir de la web.',
};

let failures = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ` ${extra}`}`);
};

const browser = await chromium.launch(process.env.QA_CHANNEL === 'bundled' ? {} : { channel: 'chrome' });

function googleUrl(url) {
  return /google-analytics\.com|googletagmanager\.com|analytics\.google\.com/.test(url);
}

async function openPage({ consent = '', viewport = { width: 1440, height: 900 }, mobile = false, blockGoogle = false, base = BASE } = {}) {
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
  const google = [];
  const landed = [];
  const posts = [];
  let formReply = { status: 200, body: { ok: true } };
  await context.addInitScript((choice) => {
    sessionStorage.setItem('raices-intro-seen', '1');
    window.__RAICES_ANALYTICS_INSPECT = true;
    if (choice) localStorage.setItem('raices-analytics-consent', choice);
  }, consent);
  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = request.url();
    if (url.startsWith(FORM)) {
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST, OPTIONS' };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      posts.push(JSON.parse(request.postData() || '{}'));
      return route.fulfill({ status: formReply.status, contentType: 'application/json', headers: cors, body: JSON.stringify(formReply.body) });
    }
    if (blockGoogle && googleUrl(url)) return route.abort();
    if (!blockGoogle && /\/g\/collect/.test(url)) {
      google.push(url);
      return route.fulfill({ status: 204, body: '' });
    }
    if (request.isNavigationRequest() && !url.startsWith(base)) {
      landed.push(url);
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>destino</title><p>destino</p>' });
    }
    return route.continue();
  });
  const page = await context.newPage();
  const errors = [];
  const traced = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', async (msg) => {
    if (!msg.text().includes('[analytics]')) return;
    const args = [];
    for (const arg of msg.args()) {
      try {
        args.push(await arg.jsonValue());
      } catch {
        args.push(String(arg));
      }
    }
    traced.push(args);
  });
  page.on('request', (request) => {
    if (googleUrl(request.url())) google.push(request.url());
  });
  const log = () => page.evaluate(() => window.__raicesAnalyticsLog || []);
  const waitEvent = (name, total = 1) =>
    page.waitForFunction(
      ({ name, total }) => (window.__raicesAnalyticsLog || []).filter((entry) => entry.name === name).length >= total,
      { name, total },
      { timeout: 8000 },
    );
  const trace = (name) => traced.filter((args) => args[1] === name);
  return {
    context,
    page,
    google,
    landed,
    posts,
    errors,
    traced,
    trace,
    log,
    waitEvent,
    setForm(reply) {
      formReply = reply;
    },
  };
}

function hasPersonal(value) {
  const text = JSON.stringify(value);
  return text.includes(PERSON.name) || text.includes(PERSON.email) || text.includes(PERSON.message) || text.includes('Nombre Secreto');
}

async function acceptCookies(page) {
  await page.getByRole('button', { name: 'Aceptar' }).click();
}

const home = await openPage();
await home.page.goto(`${BASE}/`, { waitUntil: 'load' });
await home.page.getByRole('region', { name: 'Preferencias de cookies' }).waitFor();
check('sin consentimiento no hay requests a Google', home.google.filter(googleUrl).length === 0, String(home.google.length));
const rejectBox = await home.page.getByRole('button', { name: 'Rechazar' }).boundingBox();
const acceptBox = await home.page.getByRole('button', { name: 'Aceptar' }).boundingBox();
check('rechazar y aceptar tienen el mismo tamaño', rejectBox && acceptBox && Math.abs(rejectBox.width - acceptBox.width) < 2 && Math.abs(rejectBox.height - acceptBox.height) < 2);
await home.page.getByRole('button', { name: 'Rechazar' }).click();
await home.page.waitForTimeout(200);
check('rechazar guarda denied', (await home.page.evaluate(() => localStorage.getItem('raices-analytics-consent'))) === 'denied');
check('rechazar no carga gtag', home.google.filter(googleUrl).length === 0);
await home.page.reload({ waitUntil: 'load' });
check('la elección persiste y el aviso no vuelve', (await home.page.getByRole('region', { name: 'Preferencias de cookies' }).count()) === 0);
await home.page.getByRole('button', { name: 'Cookies' }).click();
await home.page.getByRole('button', { name: 'Aceptar' }).click();
await home.waitEvent('page_view');
const firstViews = (await home.log()).filter((entry) => entry.name === 'page_view' && entry.sent);
check('un solo page_view al aceptar', firstViews.length === 1, JSON.stringify(firstViews));
check('el page_view de home no lleva datos personales ni mensaje de la URL', !hasPersonal(firstViews) && !JSON.stringify(firstViews).includes('mensaje='));
await home.page.waitForTimeout(600);
check('el page_view no se duplica al asentarse', (await home.log()).filter((entry) => entry.name === 'page_view').length === 1);
await home.page.getByRole('link', { name: 'Proyectos', exact: true }).first().click();
await home.page.waitForURL(/\/proyectos\/?$/);
await home.waitEvent('page_view', 2);
await home.page.waitForTimeout(700);
const views = (await home.log()).filter((entry) => entry.name === 'page_view');
check('la navegación interna suma un page_view y no dos', views.length === 2, JSON.stringify(views.map((entry) => entry.params.page_type)));
check('la interna es projects / es', views[1].params.page_type === 'projects' && views[1].params.language === 'es');

const popupPromise = home.page.waitForEvent('popup', { timeout: 4000 }).catch(() => null);
await home.page.locator('a[href*="wa.me"]').filter({ visible: true }).first().click();
const popup = await popupPromise;
if (popup) await popup.close().catch(() => {});
await home.waitEvent('whatsapp_clicked');
check('whatsapp_clicked no repite el page_view', (await home.log()).filter((entry) => entry.name === 'page_view').length === 2);

const mailto = home.page.locator('a[href^="mailto:"]').filter({ visible: true }).first();
await mailto.click({ noWaitAfter: true }).catch(() => mailto.click({ force: true, noWaitAfter: true }));
await home.waitEvent('email_clicked');
const channels = await home.log();
check('email_clicked tiene lugar y no el correo', channels.some((entry) => entry.name === 'email_clicked' && entry.params.cta_location) && !hasPersonal(channels));
check('home sin errores de página', home.errors.length === 0, home.errors.join(' | '));
await home.context.close();

const english = await openPage({ consent: 'granted' });
await english.page.goto(`${BASE}/en/`, { waitUntil: 'load' });
await english.waitEvent('page_view');
const enView = (await english.log()).find((entry) => entry.name === 'page_view');
check('inglés: language en y page_type home', enView?.params.language === 'en' && enView?.params.page_type === 'home', JSON.stringify(enView));
check('inglés sin aviso si ya aceptó', (await english.page.getByRole('button', { name: 'Accept' }).count()) === 0);
await english.context.close();

const coldEnglish = await openPage();
await coldEnglish.page.goto(`${BASE}/en/`, { waitUntil: 'load' });
check('inglés muestra el aviso', (await coldEnglish.page.getByRole('button', { name: 'Reject' }).count()) === 1);
check('el aviso en inglés no desborda', (await coldEnglish.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 1);
await coldEnglish.context.close();

const brochure = await openPage({ consent: 'granted' });
await brochure.page.goto(
  `${BASE}/ceibo/brochure/?utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal&utm_content=story&utm_term=marzo&mensaje=Nombre%20Secreto%20QA`,
  { waitUntil: 'commit' },
);
await brochure.page.waitForURL((url) => !url.pathname.includes('/brochure'), { timeout: 5000 }).catch(() => {});
await brochure.page.waitForTimeout(600);
const brochureHits = brochure.trace('brochure_opened').map((args) => ({ name: args[1], params: args[2], sent: args[3] }));
check('brochure_opened una sola vez', brochureHits.length === 1, JSON.stringify(brochureHits));
check('brochure no emite page_view', brochure.trace('page_view').length === 0, JSON.stringify(brochure.trace('page_view')));
const brochureTarget = brochure.landed.at(-1) || brochure.page.url();
const brochureUrl = new URL(brochureTarget);
for (const [key, value] of Object.entries({ utm_source: 'whatsapp', utm_medium: 'direct', utm_campaign: 'ceibo_vidal', utm_content: 'story', utm_term: 'marzo' })) {
  check(`brochure conserva ${key}`, brochureUrl.searchParams.get(key) === value, brochureTarget);
}
check('brochure no reenvía el mensaje', brochureUrl.searchParams.get('mensaje') == null);
check('brochure_opened no lleva el mensaje', !hasPersonal(brochureHits));
await brochure.context.close();

const prices = await openPage({ consent: 'granted' });
await prices.page.goto(`${BASE}/ceibo/precios/?utm_source=instagram&utm_medium=social&utm_campaign=ceibo_vidal&utm_content=story&utm_term=marzo`, { waitUntil: 'commit' });
await prices.page.waitForURL((url) => !url.pathname.includes('/precios'), { timeout: 5000 }).catch(() => {});
await prices.page.waitForTimeout(600);
check('prices_opened una sola vez', prices.trace('prices_opened').length === 1, JSON.stringify(prices.trace('prices_opened')));
const pricesTarget = new URL(prices.landed.at(-1) || prices.page.url());
check('precios conserva utm_source', pricesTarget.searchParams.get('utm_source') === 'instagram', pricesTarget.toString());
check('precios conserva utm_term', pricesTarget.searchParams.get('utm_term') === 'marzo');
await prices.context.close();

const coldBrochure = await openPage();
await coldBrochure.page.goto(`${BASE}/ceibo/brochure/?utm_source=whatsapp`, { waitUntil: 'commit' });
await coldBrochure.page.waitForTimeout(500);
const coldHits = coldBrochure.trace('brochure_opened');
check('sin consentimiento brochure no se envía', coldHits.every((args) => args[3] !== 'sent'), JSON.stringify(coldHits));
check('sin consentimiento igual redirige', coldBrochure.landed.length > 0 || !coldBrochure.page.url().includes('/brochure'), coldBrochure.page.url());
await coldBrochure.context.close();

const interes = await openPage({ consent: 'granted' });
await interes.page.goto(`${BASE}/ceibo/interes/?utm_content=qa_story&utm_term=marzo`, { waitUntil: 'domcontentloaded' });
await interes.page.waitForURL(/\/ceibo\/registro/);
const short = new URL(interes.page.url());
check('interes conserva utm_source', short.searchParams.get('utm_source') === 'whatsapp', short.search);
check('interes conserva utm_medium', short.searchParams.get('utm_medium') === 'direct');
check('interes conserva utm_campaign', short.searchParams.get('utm_campaign') === 'ceibo_vidal');
check('interes conserva utm_content', short.searchParams.get('utm_content') === 'qa_story');
check('interes conserva utm_term', short.searchParams.get('utm_term') === 'marzo');
await interes.context.close();

const project = await openPage({ consent: 'granted' });
await project.page.goto(`${BASE}/proyectos/ceibo-vidal/`, { waitUntil: 'load' });
await project.page.locator('#tipologias').scrollIntoViewIfNeeded();
await project.waitEvent('typology_viewed');
const typology = (await project.log()).filter((entry) => entry.name === 'typology_viewed');
check('typology_viewed usa un id permitido', ['monoambiente', 'dos_ambientes', 'tres_ambientes'].includes(typology[0]?.params.typology), JSON.stringify(typology[0]));
check('tipología de proyecto ceibo_vidal', typology[0]?.params.project === 'ceibo_vidal');
await project.context.close();

async function walkInterest(session, { fail = false } = {}) {
  if (fail) session.setForm({ status: 500, body: { ok: false, error: 'server' } });
  const page = session.page;
  await page.goto(`${BASE}/ceibo/registro/`, { waitUntil: 'load' });
  const dialog = page.locator('.interest-dialog');
  await dialog.waitFor();
  await dialog.getByRole('checkbox').first().click();
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(900);
  await dialog.getByRole('button', { name: 'Atrás' }).click();
  await page.waitForTimeout(900);
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(900);
  await dialog.getByRole('radio').first().click();
  await page.waitForTimeout(1000);
  await dialog.getByRole('radio').nth(2).click();
  await page.waitForTimeout(1000);
  await dialog.getByLabel('Nombre y apellido').fill(PERSON.name);
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(800);
  await dialog.getByLabel('Correo electrónico').fill('no-es-un-email');
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(400);
  await dialog.getByLabel('Correo electrónico').fill(PERSON.email);
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(800);
  await dialog.getByRole('button', { name: 'Registrar mi interés' }).click();
  await page.waitForTimeout(1000);
}

const interest = await openPage({ consent: 'granted' });
await walkInterest(interest);
const interestLog = await interest.log();
const steps = interestLog.filter((entry) => entry.name === 'interest_form_step_completed' && entry.params.step_name === 'typologies');
check('la etapa de tipologías no se duplica al volver', steps.length === 1, JSON.stringify(steps));
check('hay etapas con step_number', interestLog.some((entry) => entry.name === 'interest_form_step_completed' && entry.params.step_number === 1));
check(
  'el email inválido deja un error y un solo lead',
  interestLog.filter((entry) => entry.name === 'interest_form_error' && entry.params.reason === 'validation').length >= 1 &&
    interestLog.filter((entry) => entry.name === 'generate_lead').length === 1,
  JSON.stringify(interestLog.map((entry) => entry.name)),
);
check('el registro exitoso emite submitted y generate_lead una vez', interestLog.filter((entry) => entry.name === 'interest_form_submitted').length === 1 && interestLog.filter((entry) => entry.name === 'generate_lead').length === 1, JSON.stringify(interestLog.map((entry) => entry.name)));
check('el payload de GA no tiene nombre ni email', !hasPersonal(interestLog));
check('el formulario sí envió el nombre al endpoint interceptado', interest.posts.some((body) => body.name === PERSON.name && body.email === PERSON.email));
check('registro sin errores de página', interest.errors.length === 0, interest.errors.join(' | '));
await interest.context.close();

const interestFail = await openPage({ consent: 'granted' });
await walkInterest(interestFail, { fail: true });
const failLog = await interestFail.log();
check('el registro fallido no emite generate_lead', !failLog.some((entry) => entry.name === 'generate_lead' || entry.name === 'interest_form_submitted'), JSON.stringify(failLog.map((entry) => entry.name)));
check('el registro fallido emite interest_form_error', failLog.some((entry) => entry.name === 'interest_form_error'));
await interestFail.context.close();

const contact = await openPage({ consent: 'granted' });
await contact.page.goto(`${BASE}/contacto/`, { waitUntil: 'load' });
await contact.page.locator('#contact-nombre').scrollIntoViewIfNeeded();
await contact.page.getByRole('button', { name: 'Enviar mensaje' }).click();
await contact.waitEvent('contact_form_error');
check('contacto inválido no es un lead', !(await contact.log()).some((entry) => entry.name === 'generate_lead' || entry.name === 'contact_form_submitted'));
await contact.page.locator('#contact-nombre').fill(PERSON.name);
await contact.page.locator('#contact-email').fill(PERSON.email);
await contact.page.locator('#contact-mensaje').fill(PERSON.message);
contact.setForm({ status: 500, body: { ok: false } });
await contact.page.getByRole('button', { name: 'Enviar mensaje' }).click();
await contact.page.waitForTimeout(800);
check('contacto con error de servidor no es un lead', !(await contact.log()).some((entry) => entry.name === 'generate_lead' || entry.name === 'contact_form_submitted'));
check('contacto con error de servidor avisa', (await contact.log()).some((entry) => entry.name === 'contact_form_error' && entry.params.reason === 'server'));
contact.setForm({ status: 200, body: { ok: true } });
await contact.page.locator('#contact-nombre').fill(PERSON.name);
await contact.page.locator('#contact-email').fill(PERSON.email);
await contact.page.locator('#contact-mensaje').fill(PERSON.message);
await contact.page.getByRole('button', { name: 'Enviar mensaje' }).click();
await contact.waitEvent('generate_lead');
const contactLog = await contact.log();
check('contacto exitoso: submitted y generate_lead una vez', contactLog.filter((entry) => entry.name === 'contact_form_submitted').length === 1 && contactLog.filter((entry) => entry.name === 'generate_lead' && entry.params.form_type === 'contact').length === 1);
check('contacto exitoso sin datos personales en GA', !hasPersonal(contactLog));
check('contacto sin errores de página', contact.errors.length === 0, contact.errors.join(' | '));
await contact.context.close();

const blocked = await openPage({ consent: 'granted', blockGoogle: true });
await blocked.page.goto(`${BASE}/`, { waitUntil: 'load' });
await blocked.waitEvent('page_view');
await blocked.page.locator('[data-wa-source="hero-contact"]').click({ noWaitAfter: true }).catch(() => {});
await blocked.page.waitForTimeout(300);
check('con analytics bloqueado la página no tira', blocked.errors.length === 0, blocked.errors.join(' | '));
check('el evento queda registrado aunque el tag no cargue', (await blocked.log()).some((entry) => entry.name === 'page_view'));
await blocked.context.close();

const mobile = await openPage({ viewport: { width: 390, height: 844 }, mobile: true });
await mobile.page.goto(`${BASE}/`, { waitUntil: 'load' });
check('mobile: el aviso entra sin desborde', (await mobile.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 1);
await acceptCookies(mobile.page);
await mobile.waitEvent('page_view');
await mobile.page.getByRole('link', { name: 'Proyectos', exact: true }).first().click();
await mobile.page.waitForURL(/\/proyectos/);
await mobile.waitEvent('page_view', 2);
await mobile.page.waitForTimeout(500);
check('mobile: un page_view por pantalla', (await mobile.log()).filter((entry) => entry.name === 'page_view').length === 2);
check('mobile sin errores de página', mobile.errors.length === 0, mobile.errors.join(' | '));
await mobile.context.close();

if (NO_ID) {
  const plain = await openPage({ base: NO_ID });
  await plain.page.goto(`${NO_ID}/`, { waitUntil: 'load' });
  check('sin Measurement ID el aviso sigue', (await plain.page.getByRole('button', { name: 'Aceptar' }).count()) === 1);
  await acceptCookies(plain.page);
  await plain.page.waitForTimeout(400);
  const tag = await plain.page.locator('script[src*="googletagmanager.com"]').count();
  check('sin Measurement ID no se inyecta gtag', tag === 0);
  await plain.page.getByRole('link', { name: 'Contacto', exact: true }).first().click();
  await plain.page.waitForURL(/\/contacto/);
  check('sin Measurement ID la navegación sigue', /\/contacto/.test(plain.page.url()));
  check('sin Measurement ID no hay requests a Google', plain.google.filter(googleUrl).length === 0, plain.google.join(' '));
  await plain.context.close();
}

await browser.close();
if (failures) {
  console.log(`\n${failures} fallo${failures === 1 ? '' : 's'}`);
  process.exit(1);
}
console.log('\nAnalytics QA ok');
