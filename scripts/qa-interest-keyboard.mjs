/**
 * Regresión: escritura real con teclado en el registro de interés y en el formulario de contacto.
 *
 * Reproduce el recorrido que rompía la barra espaciadora: entrar por la Home (se reproduce la
 * intro), navegar sin recargar y escribir en los campos. Usa `keyboard.type`/`press`, no `fill()`,
 * para que un `preventDefault()` global sobre una tecla haga fallar el test.
 *
 * Uso: servir el build estático (`out/`) y correr
 *   QA_BASE=http://localhost:4173 node scripts/qa-interest-keyboard.mjs
 * No envía ningún formulario.
 */
import { chromium } from '@playwright/test';

const BASE = process.env.QA_BASE || 'http://localhost:4173';
const NAME = "María José García del Río O'Connor-Pérez Ñandú";
const EMAIL = 'maria.jose+prueba@example.com';
const PHONE = '+54 9 11 5555-0000';
const MESSAGE = 'Hola, quiero más información. ¿Hay 3 ambientes?';

let failures = 0;
const check = (name, ok, extra = '') => {
  if (!ok) failures += 1;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name} ${ok ? '' : extra}`);
};

const browser = await chromium.launch(process.env.QA_CHANNEL === 'bundled' ? {} : { channel: 'chrome' });

for (const [tag, options] of [
  ['desktop', { viewport: { width: 1440, height: 900 } }],
  ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }],
]) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const posts = [];
  page.on('request', (request) => request.method() === 'POST' && posts.push(request.url()));

  // Sesión nueva: la intro de marca se reproduce completa (no se la saltea con el teclado).
  await page.goto(`${BASE}/`, { waitUntil: 'load' });
  check(`${tag}: la intro se reproduce en la Home`, (await page.locator('html').getAttribute('data-intro')) === 'playing');
  await page.waitForFunction(() => document.documentElement.dataset.intro === 'done', null, { timeout: 10000 });
  await page.waitForTimeout(1200);

  // Navegación sin recarga hasta el registro (el layout, y sus listeners, siguen montados).
  if (tag === 'mobile') await page.locator('.nav-toggle').click();
  await page.locator('.site-nav').getByRole('link', { name: 'Proyectos', exact: true }).click();
  await page.waitForURL(/\/proyectos\/$/);
  await page.getByRole('link', { name: /Quiero recibir novedades/i }).first().click();
  const dialog = page.locator('.interest-dialog');
  await dialog.waitFor();
  await page.waitForTimeout(900);

  // Atajos de letra: funcionan con el foco fuera de un campo de texto.
  await page.keyboard.press('b');
  check(`${tag}: atajo «B» elige la segunda tipología`, (await dialog.getByRole('checkbox').nth(1).getAttribute('aria-checked')) === 'true');
  await dialog.getByRole('button', { name: 'Continuar' }).click();
  await page.waitForTimeout(800);
  await page.keyboard.press('a'); // finalidad: avanza sola
  await page.waitForTimeout(1000);
  await page.keyboard.press('a'); // origen: avanza sola
  await page.waitForTimeout(1000);

  // 04/06 Nombre y apellido: escritura tecla por tecla.
  const name = dialog.getByLabel('Nombre y apellido');
  await name.waitFor();
  await name.click();
  await page.keyboard.type(NAME, { delay: 15 });
  check(`${tag}: nombre con espacios, tildes, ñ, guion y apóstrofe`, (await name.inputValue()) === NAME, await name.inputValue());
  await page.keyboard.press('Space');
  await page.keyboard.type('x');
  check(`${tag}: la barra espaciadora inserta un espacio`, (await name.inputValue()) === `${NAME} x`, await name.inputValue());
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Space'); // espacio final: se limpia al enviar, no al escribir
  check(`${tag}: no se recorta mientras se escribe`, (await name.inputValue()) === `${NAME}  `, JSON.stringify(await name.inputValue()));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);

  // 05/06 Contacto.
  const email = dialog.getByLabel('Correo electrónico');
  await email.waitFor();
  check(`${tag}: Enter en el campo avanza al paso de contacto`, await email.isVisible());
  await email.click();
  await page.keyboard.type(EMAIL, { delay: 10 });
  check(`${tag}: email por teclado`, (await email.inputValue()) === EMAIL, await email.inputValue());
  const phone = dialog.locator('input[name="phone"]');
  await phone.click();
  await page.keyboard.type(PHONE, { delay: 10 });
  check(`${tag}: teléfono con espacios y guion`, (await phone.inputValue()) === PHONE, await phone.inputValue());
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);

  // 06/06 Autorizaciones: Espacio marca la casilla con foco.
  const consent = dialog.getByRole('checkbox').first();
  await consent.waitFor();
  await consent.focus();
  await page.keyboard.press('Space');
  check(`${tag}: Espacio marca la autorización`, (await consent.getAttribute('aria-checked')) === 'true');

  // Volver al paso del nombre: lo escrito se conserva tal cual.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  check(`${tag}: Escape cierra el registro`, !(await dialog.isVisible()));

  // Formulario de contacto: mismo origen del problema (listener global de la intro).
  if (tag === 'mobile') await page.locator('.nav-toggle').click();
  await page.locator('.site-nav').getByRole('link', { name: 'Contacto', exact: true }).click();
  await page.waitForURL(/\/contacto\/$/);
  const message = page.locator('form textarea').first();
  await message.click();
  await page.keyboard.type(MESSAGE, { delay: 10 });
  check(`${tag}: mensaje de contacto con espacios`, (await message.inputValue()) === MESSAGE, await message.inputValue());
  await page.keyboard.press('Enter');
  await page.keyboard.type('Gracias');
  check(`${tag}: Enter agrega un salto de línea en el mensaje`, (await message.inputValue()) === `${MESSAGE}\nGracias`);

  check(`${tag}: no se envió ningún formulario`, posts.length === 0, posts.join(', '));
  await context.close();
}

await browser.close();
console.log(failures ? `\n${failures} FALLAS` : '\nTODO OK');
process.exit(failures ? 1 : 0);
