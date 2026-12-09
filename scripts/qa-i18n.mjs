/**
 * QA de idiomas y rutas (ES/EN): navegación, selector de idioma, enlaces rotos, ausencia de precios
 * propios, desborde horizontal en 1440/768/390, errores de consola y capturas.
 *
 * Uso: servir el build estático (`out/`) y correr
 *   QA_BASE=http://localhost:4173 node scripts/qa-i18n.mjs        (SHOTS=1 guarda capturas en tmp-qa/, ignorado por git)
 * No envía ningún formulario.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const BASE = process.env.QA_BASE || 'http://localhost:4173';
const SHOTS = process.env.SHOTS === '1';
const OUT = new URL('../tmp-qa/i18n/', import.meta.url).pathname;
if (SHOTS) mkdirSync(OUT, { recursive: true });

const PAGES = [
  ['home', '/', '/en/'],
  ['projects', '/proyectos/', '/en/projects/'],
  ['ceibo-vidal', '/proyectos/ceibo-vidal/', '/en/projects/ceibo-vidal/'],
  ['about', '/nosotros/', '/en/about/'],
  ['contact', '/contacto/', '/en/contact/'],
  ['units', '/unidades/', '/en/units/'],
  ['payment', '/formas-de-pago/', '/en/payment-plan/'],
  ['how-to-buy', '/como-comprar/', '/en/how-to-buy/'],
  ['expenses', '/expensas/', '/en/expenses-placeholder/'],
  ['market', '/mercado-saavedra/', '/en/saavedra/'],
  ['faq', '/preguntas-frecuentes/', '/en/faq/'],
];
PAGES.find(([k]) => k === 'expenses')[2] = '/en/building-expenses/';

// Cifras de precios propios (lista anterior) y patrones de precio de unidad / USD por m².
const PRICE_PATTERNS = [/101[.,]660/, /234[.,]715/, /249[.,]233/, /2[.,]607/, /USD\s*\/\s*m/i, /USD per m²\s*\|/i, /precio de lista|list price/i];
const FORBIDDEN_TEXT = [
  /ver precios y disponibilidad/i,
  /cowork|riego|irrigation/i,
  /one business day|1 día hábil|un día hábil/i,
  /buying from abroad|comprar desde el exterior/i,
  /ponderad|weighted/i, // la superficie ponderada con amenities no se publica (OBS-020)
  /100[.,]000/, // sin ejemplo monetario hipotético (OBS-022)
  /18 cuotas|18 installments/i, // esquema vigente: 24 cuotas de referencia
  /explore the units|three moments|transaction costs|delivery and deed|each source measures/i, // revisión editorial EN
  /solarium/i,
];

let failures = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name} ${ok ? '' : extra}`);
};

const browser = await chromium.launch(process.env.QA_CHANNEL === 'bundled' ? {} : { channel: 'chrome' });
const sizes = [['desktop', { width: 1440, height: 900 }], ['tablet', { width: 768, height: 1024 }], ['mobile', { width: 390, height: 844 }]];
const hrefs = new Set();

for (const [tag, viewport] of sizes) {
  const context = await browser.newContext({ viewport, isMobile: tag === 'mobile', hasTouch: tag === 'mobile' });
  await context.addInitScript(() => sessionStorage.setItem('raices-intro-seen', '1'));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));

  for (const [name, es, en] of PAGES) {
    for (const [locale, path] of [['es', es], ['en', en]]) {
      const response = await page.goto(`${BASE}${path}`, { waitUntil: 'load' });
      await page.waitForTimeout(tag === 'desktop' ? 700 : 400);
      const label = `${tag} ${locale} ${name}`;
      check(`${label}: responde 200`, response?.status() === 200, String(response?.status()));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check(`${label}: sin desborde horizontal`, overflow <= 1, `+${overflow}px`);
      if (tag === 'desktop') {
        const htmlLang = await page.evaluate(() => document.documentElement.lang);
        const expectedLang = locale === 'es' ? 'es-AR' : 'en';
        check(`${label}: <html lang> = ${expectedLang}`, htmlLang === expectedLang, htmlLang);
        // HTML estático original (sin JavaScript): el atributo ya viene correcto.
        const raw = await (await page.context().request.get(`${BASE}${path}`)).text();
        check(`${label}: lang="${expectedLang}" en el HTML original`, new RegExp(`<html[^>]*lang="${expectedLang}"`).test(raw), raw.slice(0, 120));
        const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
        check(`${label}: canonical propio`, canonical?.endsWith(path), canonical ?? 'none');
        const alternates = await page.locator('link[rel=alternate][hreflang]').evaluateAll((n) => n.map((a) => `${a.hreflang}=${new URL(a.href).pathname}`));
        check(`${label}: hreflang es-AR/en/x-default`, ['es-AR', 'en', 'x-default'].every((l) => alternates.some((a) => a.startsWith(`${l}=`))), alternates.join(' '));
        check(`${label}: hreflang apunta al par`, alternates.includes(`es-AR=${es}`) && alternates.includes(`en=${en}`), alternates.join(' '));
        const text = await page.evaluate(() => document.body.innerText);
        PRICE_PATTERNS.forEach((rx) => check(`${label}: sin ${rx}`, !rx.test(text)));
        FORBIDDEN_TEXT.forEach((rx) => check(`${label}: sin ${rx}`, !rx.test(text)));
        const h1s = await page.locator('h1').count();
        check(`${label}: un h1`, h1s === 1, String(h1s));
        (await page.locator('a[href]').evaluateAll((n) => n.map((a) => a.getAttribute('href')))).forEach((h) => hrefs.add(h));
        // Idioma de la página: ningún texto del otro idioma en el chrome.
        const nav = (await page.locator('.site-nav').innerText()).replace(/\s+/g, ' ').trim();
        const expected = locale === 'es' ? ['Proyectos', 'Nosotros', 'EN', 'Contacto'] : ['Projects', 'About us', 'ES', 'Contact'];
        const contactName = locale === 'es' ? 'Contacto' : 'Contact';
        const contactLinks = await page.locator('.site-nav').getByRole('link', { name: contactName, exact: true }).count();
        check(`${label}: header ${expected.join(' · ')}`, nav.toLowerCase() === expected.join(' ').toLowerCase(), nav);
        check(`${label}: un solo enlace «${contactName}» en el header`, contactLinks === 1, String(contactLinks));
        check(`${label}: sin Consultar ni Inquire`, !/consultar|inquire/i.test(nav));
        const footerContact = await page.locator('.site-footer-nav').getByRole('link', { name: contactName, exact: true }).count();
        check(`${label}: el footer conserva «${contactName}»`, footerContact === 1, String(footerContact));
        const footerUnits = locale === 'es' ? 'conocé las unidades' : 'explore the apartments';
        check(`${label}: el footer conserva «${footerUnits}»`, (await page.locator('.site-footer').innerText()).toLowerCase().includes(footerUnits));
      }
      if (tag === 'mobile' && name === 'home') {
        await page.locator('.nav-toggle').click();
        const names = await page.locator('.site-nav > a').evaluateAll((nodes) => nodes.map((a) => a.textContent.replace(/\s+/g, ' ').trim()));
        const expected = locale === 'es' ? ['Proyectos', 'Nosotros', 'EN', 'Contacto'] : ['Projects', 'About us', 'ES', 'Contact'];
        const contactName = locale === 'es' ? 'Contacto' : 'Contact';
        const contactLinks = await page.locator('.site-nav').getByRole('link', { name: contactName, exact: true }).count();
        check(`${label}: menú mobile ${expected.join(' · ')}`, names.join('|') === expected.join('|'), names.join('|'));
        check(`${label}: un solo enlace «${contactName}» en el menú`, contactLinks === 1, String(contactLinks));
      }
      if (name === 'ceibo-vidal') {
        const hero = (await page.locator('.pj-hero').innerText()).toLowerCase();
        const ctas = locale === 'es'
          ? ['solicitar información', 'unidades disponibles', 'explorar tipologías']
          : ['request information', 'available units', 'explore the apartment types'];
        check(`${label}: acciones de la ficha ${ctas.join(' · ')}`, ctas.every((t) => hero.includes(t)), hero.replace(/\s+/g, ' ').slice(0, 240));
        const retired = locale === 'es' ? 'conocé las unidades' : 'explore the apartments';
        check(`${label}: la ficha ya no dice «${retired}»`, !hero.includes(retired));
      }
      if (name === 'units') {
        const body = await page.locator('main').innerText();
        const disclaimer = locale === 'es'
          ? 'No indica cuáles están disponibles para la compra'
          : 'does not show which ones are available to buy';
        check(`${label}: la tabla no afirma disponibilidad de compra`, body.includes(disclaimer));
        const headers = await page.locator('.en-table-units thead th').allInnerTexts();
        check(`${label}: tabla de 6 columnas (piso, unidad, orientación, cubierta, descubierta, total)`, headers.length === 6, headers.join(' | '));
        const wrap = await page.locator('.en-table-wrap').evaluate((el) => el.scrollWidth - el.clientWidth);
        check(`${label}: la tabla de unidades entra sin scroll horizontal`, wrap <= 1, `+${wrap}px`);
      }
      if (name === 'payment') {
        const bar = await page.locator('.pay-bar').count();
        const figures = (await page.locator('.pay-figure').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
        check(`${label}: visual 30/70 y tres cifras`, bar === 1 && figures.length === 3 && figures[0].startsWith('30%') && figures[1].startsWith('70%') && /^24/.test(figures[2]), figures.join(' | '));
      }
      if (name === 'faq') {
        const ld = await page.locator('script[type="application/ld+json"]').allInnerTexts();
        const faq = ld.map((t) => JSON.parse(t)).find((d) => d['@type'] === 'FAQPage');
        const visible = await page.locator('.en-faq summary, .en-faq h3, details summary').allInnerTexts();
        const names = (faq?.mainEntity ?? []).map((q) => q.name);
        check(`${label}: FAQPage JSON-LD coincide con las preguntas visibles`, names.length >= 10 && names.every((n) => visible.some((v) => v.replace(/\s+/g, ' ').includes(n))), `${names.length} vs ${visible.length}`);
      }
      if (SHOTS && tag !== 'tablet') await page.screenshot({ path: `${OUT}${locale}-${name}-${tag}.png`, fullPage: false });
    }
  }
  check(`${tag}: sin errores de consola/JS`, errors.length === 0, errors.slice(0, 3).join(' | '));
  await context.close();
}

// Enlaces internos: todos responden 200 (sin broken links).
const ctx = await browser.newContext();
for (const href of [...hrefs].filter((h) => h && h.startsWith('/') && !h.startsWith('//'))) {
  const clean = href.split('#')[0].split('?')[0];
  const res = await ctx.request.get(`${BASE}${clean}`);
  check(`enlace ${href}`, res.status() === 200, String(res.status()));
}

// Selector de idioma: página equivalente, query y ancla conservadas, desktop y mobile.
for (const [tag, viewport] of [['desktop', sizes[0][1]], ['mobile', sizes[2][1]]]) {
  const context = await browser.newContext({ viewport, isMobile: tag === 'mobile', hasTouch: tag === 'mobile' });
  await context.addInitScript(() => sessionStorage.setItem('raices-intro-seen', '1'));
  const page = await context.newPage();
  for (const [name, es, en] of PAGES) {
    for (const [from, fromPath, toPath] of [['es', es, en], ['en', en, es]]) {
      await page.goto('about:blank');
      await page.goto(`${BASE}${fromPath}?utm_source=qa&asunto=Ceibo%20Vidal#formulario`, { waitUntil: 'load' });
      await page.waitForTimeout(300);
      if (tag === 'mobile') await page.locator('.nav-toggle').click();
      const switcher = page.locator('.site-nav .lang-switch');
      await switcher.click();
      await page.waitForURL((url) => url.pathname === toPath, { timeout: 8000 }).catch(() => {});
      const url = new URL(page.url());
      check(`selector ${tag} ${from}→${from === 'es' ? 'en' : 'es'} ${name}`, url.pathname === toPath && url.search.includes('utm_source=qa') && url.hash === '#formulario', page.url());
    }
  }
  await context.close();
}

// Rutas retiradas / redirects.
for (const gone of ['/en/prices/', '/en/building/', '/en/buying-from-abroad/']) {
  const res = await ctx.request.get(`${BASE}${gone}`);
  check(`ruta retirada ${gone} → 404 (sin enlaces internos)`, res.status() === 404, String(res.status()));
}
const redirect = await ctx.request.get(`${BASE}/ceibo/precios/`);
check('/ceibo/precios/ sigue existiendo', redirect.status() === 200);
for (const hidden of ['/sitemap.xml', '/llms.txt']) {
  const body = await (await ctx.request.get(`${BASE}${hidden}`)).text();
  check(`${hidden}: sin precios propios ni guía legal`, !PRICE_PATTERNS.some((rx) => rx.test(body)) && !/abroad|prices\/|building\//i.test(body));
}

await browser.close();
console.log(failures ? `\n${failures} verificación(es) fallaron.` : '\nTodas las verificaciones pasaron.');
process.exit(failures ? 1 : 0);
