/**
 * Carga en Cloudflare los secrets de Google Sheets del worker, leyendo la clave JSON local.
 * No imprime la clave, no la guarda en ningún otro archivo y NO despliega código.
 *
 *   node scripts/set-lead-secrets.mjs secrets/raices-leads.json <GOOGLE_SHEET_ID> [URL_de_la_planilla] [nombre-del-worker]
 *
 * Requiere haber hecho `npx wrangler login` una vez.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const [keyPath, sheetId, sheetUrl = '', worker = 'raices-contact'] = process.argv.slice(2);
if (!keyPath || !sheetId) {
  console.error('Uso: node scripts/set-lead-secrets.mjs <clave.json> <GOOGLE_SHEET_ID> [URL_planilla] [worker]');
  process.exit(1);
}
const key = JSON.parse(readFileSync(keyPath, 'utf8'));
if (!key.client_email || !key.private_key) {
  console.error('El JSON no parece una clave de cuenta de servicio.');
  process.exit(1);
}

const secrets = {
  GOOGLE_SERVICE_ACCOUNT_EMAIL: key.client_email,
  GOOGLE_PRIVATE_KEY: key.private_key,
  GOOGLE_SHEET_ID: sheetId,
  GOOGLE_SHEET_TAB: 'LEADS',
  ...(sheetUrl && { LEADS_SHEET_URL: sheetUrl }),
};

// `secret bulk` lee el JSON por stdin: la clave nunca pasa por la línea de comandos ni queda en disco.
const result = spawnSync('npx', ['wrangler', 'secret', 'bulk', '--name', worker], {
  input: JSON.stringify(secrets),
  stdio: ['pipe', 'inherit', 'inherit'],
});
console.log(result.status === 0 ? `\n✓ Secrets cargados en "${worker}": ${Object.keys(secrets).join(', ')}` : '\n✗ Falló la carga de secrets.');
process.exit(result.status ?? 1);
