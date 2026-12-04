/**
 * Regresión del detalle opcional en «¿Cómo conociste Ceibo Vidal?».
 *
 * Escritura con teclado real (`keyboard.type` / `press`, no `fill`), avance, persistencia
 * y payload. No pega en la planilla: intercepta POST /leads.
 *
 *   QA_BASE=http://localhost:3456 node scripts/qa-interest-origin.mjs
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { chromium, expect } from '@playwright/test';

const BASE = process.env.QA_BASE || 'http://localhost:3456';
const SHOTS = path.join(process.cwd(), 'docs/leads');
const UTM = 'utm_source=instagram&utm_medium=social&utm_campaign=ceibo_vidal&utm_content=bio&utm_term=ceibo';

let failures = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok || !extra ? '' : ` — ${extra}`}`);
};

const browser = await chromium.launch(process.env.QA_CHANNEL === 'bundled' ? {} : { channel: 'chrome' });

async function prepare(page) {
  const posts = [];
  await page.addInitScript(() => {
    window.__raicesEvents = [];
    window.__raicesTrack = (name, params) => {
      window.__raicesEvents.push({ name, params });
    };
  });
  await page.route('**/leads', async (route) => {
    posts.push(route.request().postDataJSON());
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
  return posts;
}

async function reachOrigin(page) {
  await page.goto(`${BASE}/ceibo/registro/?${UTM}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const dialog = page.locator('.interest-dialog');
  await dialog.getByRole('heading', { name: /Qué te interesa/ }).waitFor();
  await page.waitForTimeout(500);
  const typology = dialog.getByRole('checkbox', { name: '2 ambientes' });
  await typology.click();
  await expect(typology).toHaveAttribute('aria-checked', 'true');
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await dialog.getByRole('heading', { name: /Qué tenés en mente/ }).waitFor();
  await dialog.getByRole('radio', { name: 'Inversión' }).click();
  await dialog.getByRole('heading', { name: /Cómo conociste/ }).waitFor();
  return dialog;
}

async function finish(page, dialog) {
  const name = dialog.getByLabel('Nombre y apellido');
  await name.waitFor();
  await name.click();
  await page.keyboard.type('Ana Prueba', { delay: 8 });
  await page.keyboard.press('Enter');
  const email = dialog.getByLabel('Correo electrónico');
  await email.waitFor();
  await email.click();
  await page.keyboard.type('ana.prueba@example.com', { delay: 5 });
  await page.keyboard.press('Enter');
  await dialog.getByRole('button', { name: 'Registrar mi interés' }).click();
  await dialog.getByRole('heading', { name: /Gracias/ }).waitFor();
}

function layoutOf(page) {
  return page.evaluate(() => {
    const dialog = document.querySelector('.interest-dialog');
    const field = document.querySelector('[name="heardFromDetail"]');
    const button = document.querySelector('.interest-next');
    const fieldBox = field?.getBoundingClientRect();
    const buttonBox = button?.getBoundingClientRect();
    const viewH = window.innerHeight;
    const viewW = window.innerWidth;
    return {
      overflow: dialog.scrollWidth > dialog.clientWidth + 1 || document.documentElement.scrollWidth > viewW + 1,
      fieldTop: fieldBox ? Math.round(fieldBox.top) : null,
      fieldBottom: fieldBox ? Math.round(fieldBox.bottom) : null,
      fieldWidth: fieldBox ? Math.round(fieldBox.width) : null,
      buttonTop: buttonBox ? Math.round(buttonBox.top) : null,
      buttonBottom: buttonBox ? Math.round(buttonBox.bottom) : null,
      viewH,
      viewW,
      fieldInView: Boolean(fieldBox && fieldBox.top >= -1 && fieldBox.bottom <= viewH + 1 && fieldBox.width > 40),
      buttonInView: Boolean(buttonBox && buttonBox.top >= -1 && buttonBox.bottom <= viewH + 1 && buttonBox.width > 40),
      covered: Boolean(fieldBox && buttonBox && fieldBox.bottom > buttonBox.top + 2 && fieldBox.top < buttonBox.bottom),
    };
  });
}

async function shot(page, name) {
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  await page.locator('.interest-dialog').screenshot({ path: path.join(SHOTS, `${name}.png`) });
}

await mkdir(SHOTS, { recursive: true });

const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const desk = await desktop.newPage();
const deskPosts = await prepare(desk);
const dialog = await reachOrigin(desk);

await dialog.getByRole('radio', { name: 'Instagram' }).click();
await dialog.getByLabel('Nombre y apellido').waitFor();
check('desktop: Instagram avanza sola', await dialog.getByLabel('Nombre y apellido').isVisible());
await dialog.locator('.interest-back').click();
await dialog.getByRole('heading', { name: /Cómo conociste/ }).waitFor();

await dialog.getByRole('radio', { name: 'Recomendación' }).click();
await desk.waitForTimeout(700);
check('desktop: Recomendación no avanza sola', await dialog.getByRole('heading', { name: /Cómo conociste/ }).isVisible());
const who = dialog.getByLabel(/Quién te recomendó/);
await who.waitFor();
check('desktop: placeholder de recomendación', (await who.getAttribute('placeholder')) === 'Nombre de la persona, inmobiliaria, etc.');
await who.click();
await desk.keyboard.type('José Ñandú', { delay: 18 });
await shot(desk, 'origen-recomendacion-desktop');
await desk.keyboard.press('ControlOrMeta+A');
await desk.keyboard.press('Backspace');
await desk.keyboard.press('Space');
await desk.keyboard.type('José Ñandú', { delay: 12 });
await desk.keyboard.press('Space');
check('desktop: espacios y tildes quedan mientras se escribe', (await who.inputValue()) === ' José Ñandú ', JSON.stringify(await who.inputValue()));
await desk.keyboard.press('b');
check('desktop: la letra B no cambia la opción', (await who.inputValue()) === ' José Ñandú b', await who.inputValue());
check('desktop: Recomendación sigue elegida', (await dialog.getByRole('radio', { name: 'Recomendación' }).getAttribute('aria-checked')) === 'true');
await desk.keyboard.press('Backspace');

await dialog.getByRole('button', { name: 'Continuar' }).click();
await dialog.getByLabel('Nombre y apellido').waitFor();
await dialog.locator('.interest-back').click();
await who.waitFor();
check('desktop: el texto persiste al volver', (await who.inputValue()) === ' José Ñandú ', JSON.stringify(await who.inputValue()));

await dialog.getByRole('radio', { name: 'Otro' }).click();
await desk.waitForTimeout(700);
const how = dialog.getByLabel(/Cómo nos conociste/);
await how.waitFor();
check('desktop: Otro no avanza solo', await dialog.getByRole('heading', { name: /Cómo conociste/ }).isVisible());
check('desktop: Otro no muestra el texto de Recomendación', (await how.inputValue()) === '');
check('desktop: placeholder de Otro', (await how.getAttribute('placeholder')) === 'Contanos cómo llegaste a nosotros');
await how.click();
await desk.keyboard.type('Cartel en la obra', { delay: 12 });
await shot(desk, 'origen-otro-desktop');
await desk.keyboard.press('Space');
check('desktop: Otro acepta espacios', (await how.inputValue()) === 'Cartel en la obra ', JSON.stringify(await how.inputValue()));

await dialog.getByRole('radio', { name: 'Recomendación' }).click();
check('desktop: volver a Recomendación conserva su texto', (await dialog.getByLabel(/Quién te recomendó/).inputValue()) === ' José Ñandú ');
await dialog.getByRole('radio', { name: 'Otro' }).click();
check('desktop: el texto de Otro también se conserva', (await dialog.getByLabel(/Cómo nos conociste/).inputValue()) === 'Cartel en la obra ');

await how.click();
await desk.keyboard.press('ControlOrMeta+A');
await desk.keyboard.press('Backspace');
const limit = 'á'.repeat(150);
await desk.keyboard.type(limit, { delay: 0 });
await desk.keyboard.type('ZZ', { delay: 0 });
check('desktop: el tope es 150', (await how.inputValue()).length === 150, String((await how.inputValue()).length));
await desk.keyboard.press('ControlOrMeta+A');
await desk.keyboard.press('Backspace');
await desk.keyboard.type('Cartel en la obra', { delay: 8 });

await dialog.getByRole('radio', { name: 'Recomendación' }).click();
await dialog.getByRole('button', { name: 'Continuar' }).click();
await finish(desk, dialog);
const sent = deskPosts.at(-1);
check('desktop: payload con categoría y detalle separados', sent?.heardFrom === 'recomendacion' && sent?.heardFromDetail === 'José Ñandú', JSON.stringify(sent?.heardFromDetail));
check('desktop: UTM intactos', sent?.utm?.utm_source === 'instagram' && sent?.utm?.utm_content === 'bio' && sent?.utm?.utm_term === 'ceibo');
check('desktop: la gracias no repite el detalle', !(await dialog.locator('.interest-summary').innerText()).includes('José'));
const events = await desk.evaluate(() => window.__raicesEvents);
check(
  'desktop: analytics sin el texto libre',
  events.length > 0 && !JSON.stringify(events).includes('José') && !JSON.stringify(events).includes('Ñandú'),
);
await desktop.close();

async function submitOrigin(label, { option, typed, heardFrom, detail }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const posts = await prepare(page);
  const box = await reachOrigin(page);
  await box.getByRole('radio', { name: option }).click();
  const field = box.locator('[name="heardFromDetail"]');
  if (typed == null) {
    await box.getByLabel('Nombre y apellido').waitFor();
    check(`${label}: sin campo extra`, (await field.count()) === 0);
  } else {
    await field.waitFor();
    if (typed) {
      await field.click();
      await page.keyboard.type(typed, { delay: 6 });
    }
    await box.getByRole('button', { name: 'Continuar' }).click();
  }
  await finish(page, box);
  const body = posts.at(-1);
  check(`${label}: heardFrom`, body?.heardFrom === heardFrom, JSON.stringify(body?.heardFrom));
  check(`${label}: detalle`, body?.heardFromDetail === detail, JSON.stringify(body?.heardFromDetail));
  check(`${label}: UTM`, body?.utm?.utm_campaign === 'ceibo_vidal' && body?.utm?.utm_medium === 'social');
  await context.close();
}

await submitOrigin('recomendación vacía', { option: 'Recomendación', typed: '', heardFrom: 'recomendacion', detail: '' });
await submitOrigin('otro con texto', { option: 'Otro', typed: 'Cartel en la obra', heardFrom: 'otro', detail: 'Cartel en la obra' });
await submitOrigin('otro vacío', { option: 'Otro', typed: '', heardFrom: 'otro', detail: '' });
await submitOrigin('google sin detalle', { option: 'Google', typed: null, heardFrom: 'google', detail: '' });

const switchContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const switchPage = await switchContext.newPage();
const switchPosts = await prepare(switchPage);
const switchDialog = await reachOrigin(switchPage);
await switchDialog.getByRole('radio', { name: 'Recomendación' }).click();
const switchField = switchDialog.getByLabel(/Quién te recomendó/);
await switchField.click();
await switchPage.keyboard.type('Juan Pérez', { delay: 8 });
await switchDialog.getByRole('radio', { name: 'Instagram' }).click();
await switchDialog.getByLabel('Nombre y apellido').waitFor();
check('cambio a Instagram: el campo se oculta', (await switchDialog.locator('[name="heardFromDetail"]').count()) === 0);
await finish(switchPage, switchDialog);
const switched = switchPosts.at(-1);
check('cambio a Instagram: no viaja el texto de Recomendación', switched?.heardFrom === 'instagram' && switched?.heardFromDetail === '', JSON.stringify(switched));
await switchContext.close();

const widths = [
  ['320', { width: 320, height: 568 }],
  ['375', { width: 375, height: 667 }],
  ['390', { width: 390, height: 844 }],
  ['430', { width: 430, height: 932 }],
];

for (const [tag, viewport] of widths) {
  const context = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await prepare(page);
  const box = await reachOrigin(page);
  await box.getByRole('radio', { name: 'Recomendación' }).click();
  const field = box.getByLabel(/Quién te recomendó/);
  await field.waitFor();
  await field.click();
  await page.keyboard.type('Ana García', { delay: 10 });
  await page.keyboard.press('Space');
  check(`${tag}: espacio en mobile`, (await field.inputValue()) === 'Ana García ', JSON.stringify(await field.inputValue()));
  await field.evaluate((el) => el.scrollIntoView({ block: 'nearest' }));
  const open = await layoutOf(page);
  check(`${tag}: recomendación sin desborde`, !open.overflow, JSON.stringify(open));
  check(`${tag}: campo y continuar visibles`, open.fieldInView && open.buttonInView && !open.covered, JSON.stringify(open));
  await shot(page, `origen-recomendacion-${tag}`);

  await box.getByRole('radio', { name: 'Otro' }).click();
  const other = box.getByLabel(/Cómo nos conociste/);
  await other.waitFor();
  await page.waitForTimeout(250);
  const otherLayout = await layoutOf(page);
  check(`${tag}: otro sin desborde`, !otherLayout.overflow && otherLayout.fieldInView && otherLayout.buttonInView && !otherLayout.covered, JSON.stringify(otherLayout));
  await shot(page, `origen-otro-${tag}`);
  await context.close();
}

const keyboardContext = await browser.newContext({ viewport: { width: 390, height: 480 }, isMobile: true, hasTouch: true });
const keyboardPage = await keyboardContext.newPage();
await prepare(keyboardPage);
const keyboardDialog = await reachOrigin(keyboardPage);
await keyboardDialog.getByRole('radio', { name: 'Recomendación' }).click();
const keyboardField = keyboardDialog.getByLabel(/Quién te recomendó/);
await keyboardField.click();
await keyboardPage.keyboard.type('María', { delay: 12 });
await keyboardPage.keyboard.press('Space');
const tight = await layoutOf(keyboardPage);
check('390×480: campo y continuar entran con poco alto', tight.fieldInView && tight.buttonInView && !tight.covered && !tight.overflow, JSON.stringify(tight));
await shot(keyboardPage, 'origen-recomendacion-390-teclado');
await keyboardContext.close();

await browser.close();
console.log(failures ? `\n${failures} FALLAS` : '\nTODO OK');
process.exit(failures ? 1 : 0);
