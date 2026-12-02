/**
 * Verifica la conexión con la planilla comercial usando la clave JSON de la cuenta de servicio.
 * No imprime credenciales ni datos personales.
 *
 *   node scripts/check-sheets.mjs secrets/raices-leads.json <GOOGLE_SHEET_ID>
 *     → lee la fila 1 y la compara con los encabezados esperados (solo lectura).
 *   … --show-last          imprime la última fila (útil tras una prueba con datos inventados).
 *   … --insert-test        pasa un REGISTRO DE INTERÉS de prueba por el mismo handler del worker.
 *   … --insert-test-contact  pasa una CONSULTA de prueba por el handler de contacto (sin email).
 *     Cada prueba agrega UNA fila ("Persona de Prueba (BORRAR)") que hay que borrar a mano.
 *
 * Esquema: 26 columnas (A–Z). Las pruebas de escritura solo corren si los 26 encabezados coinciden:
 * contra una planilla que todavía tiene 23 se detiene antes de escribir.
 */
import { readFileSync } from 'node:fs';
import { handleContactRequest } from '../functions/leads/contact.js';
import { handleLeadRequest } from '../functions/leads/handler.js';
import { COLUMNS } from '../functions/leads/model.js';
import { createSheetsStore } from '../functions/leads/store-sheets.js';

const [keyPath, sheetId, flag] = process.argv.slice(2);
if (!keyPath || !sheetId) {
  console.error('Uso: node scripts/check-sheets.mjs <clave.json> <GOOGLE_SHEET_ID> [--show-last | --insert-test | --insert-test-contact]');
  process.exit(1);
}

const key = JSON.parse(readFileSync(keyPath, 'utf8'));
if (!key.client_email || !key.private_key) {
  console.error('El JSON no parece una clave de cuenta de servicio (faltan client_email / private_key).');
  process.exit(1);
}
console.log('Cuenta de servicio:', key.client_email);

const store = createSheetsStore({
  serviceAccountEmail: key.client_email,
  privateKey: key.private_key,
  sheetId,
  tab: 'LEADS',
});

try {
  const found = await store.readHeaders();
  const expected = COLUMNS.map((c) => c.header);
  const letter = (i) => String.fromCharCode(65 + i);
  const diffs = expected.flatMap((h, i) =>
    found[i] === h ? [] : [`  col ${letter(i)} (${i + 1}): esperado "${h}", hay "${found[i] ?? '(vacío)'}"`],
  );
  if (diffs.length) {
    console.error(`✗ Acceso OK, pero los encabezados no coinciden con el esquema de ${expected.length} columnas (A–${letter(expected.length - 1)}):\n` + diffs.join('\n'));
    console.error('  No se escribió nada. Actualizá la fila 1 de la planilla (docs/leads/LEADS-encabezados.csv) y repetí.');
    process.exit(2);
  }
  console.log(`✓ Acceso OK a la pestaña LEADS. Los ${expected.length} encabezados coinciden.`);
} catch (error) {
  console.error('✗ No se pudo leer la planilla:', error.message);
  console.error('  sheets_api_403 → la planilla no está compartida con la cuenta de servicio (Editor).');
  console.error('  sheets_api_404 → ID de planilla incorrecto o pestaña sin llamarse LEADS.');
  console.error('  sheets_api_400 → la Google Sheets API no está habilitada en el proyecto, o falta la pestaña.');
  console.error('  sheets_auth_*  → clave inválida o revocada.');
  process.exit(3);
}

if (flag === '--show-last') {
  const row = await store.readLastRow();
  COLUMNS.forEach((c, i) => console.log(`${String(i + 1).padStart(2)}. ${c.header}: ${JSON.stringify(row[i] ?? '')}`));
}

const env = {
  GOOGLE_SERVICE_ACCOUNT_EMAIL: key.client_email,
  GOOGLE_PRIVATE_KEY: key.private_key,
  GOOGLE_SHEET_ID: sheetId,
};
const submissionId = () => `check-${Date.now()}-${Math.random().toString(36).slice(2)}`;

if (flag === '--insert-test-contact') {
  const request = new Request('http://local/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nombre: 'Persona de Prueba (BORRAR)',
      email: 'prueba@example.com',
      asunto: 'Ceibo Vidal',
      mensaje: 'Consulta de prueba del script de verificación; borrar esta fila.',
      submissionId: submissionId(),
      utm: { utm_source: 'prueba', utm_medium: 'script' },
      elapsedMs: 9000,
    }),
  });
  // Sin credenciales de Resend en `env`: solo se escribe en la planilla, no se envía ningún email.
  const response = await handleContactRequest(request, env);
  console.log(response.ok ? '✓ Consulta de prueba agregada (borrala de la planilla).' : `✗ Falló el alta de prueba (HTTP ${response.status}).`);
  process.exit(response.ok ? 0 : 4);
}

if (flag === '--insert-test') {
  const request = new Request('http://local/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      project: 'ceibo-vidal',
      submissionId: submissionId(),
      name: 'Persona de Prueba (BORRAR)',
      email: 'prueba@example.com',
      phone: '+54 9 11 5555-0000',
      typologies: ['2-ambientes'],
      purpose: 'indeciso',
      heardFrom: 'otro',
      comments: '=1+1 prueba de fórmula; borrar esta fila',
      projectConsent: true,
      raicesConsent: false,
      utm: { utm_source: 'prueba', utm_medium: 'script' },
      elapsedMs: 9000,
    }),
  });
  const response = await handleLeadRequest(request, env);
  console.log(response.ok ? '✓ Fila de prueba agregada (borrala de la planilla).' : `✗ Falló el alta de prueba (HTTP ${response.status}).`);
  process.exit(response.ok ? 0 : 4);
}
