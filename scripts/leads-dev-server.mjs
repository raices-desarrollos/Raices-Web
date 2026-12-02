/**
 * API local para desarrollo y pruebas: los mismos handlers del worker (POST / = contacto,
 * POST /leads = registro de interés), con una "planilla" en memoria (volcada a tmp-qa/leads-dev.json)
 * y un "email" que solo se imprime. Datos de prueba únicamente.
 *
 *   npm run dev:leads-api
 *   NEXT_PUBLIC_FORM_ENDPOINT=http://localhost:8787 npm run dev
 *
 * Variables opcionales: FAIL_STORE=1 simula caída de Sheets; FAIL_NOTIFY=1, caída del email.
 * LEADS_KEY_FILE + LEADS_SHEET_ID: escribe en la planilla REAL (solo con el esquema ya actualizado).
 */
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { handleContactRequest } from '../functions/leads/contact.js';
import { depsFromEnv, handleLeadRequest, storeFromEnv } from '../functions/leads/handler.js';

const PORT = Number(process.env.PORT || 8787);
const rows = new Map();
const emails = [];

// LEADS_KEY_FILE + LEADS_SHEET_ID: usa la planilla REAL (solo para pruebas con datos inventados).
// El email queda apagado, igual que en producción.
const realKey = process.env.LEADS_KEY_FILE ? JSON.parse(readFileSync(process.env.LEADS_KEY_FILE, 'utf8')) : null;
const realEnv = realKey
  ? {
      GOOGLE_SERVICE_ACCOUNT_EMAIL: realKey.client_email,
      GOOGLE_PRIVATE_KEY: realKey.private_key,
      GOOGLE_SHEET_ID: process.env.LEADS_SHEET_ID,
    }
  : null;
const realDeps = realEnv ? depsFromEnv(realEnv) : null;

const memoryDeps = {
  store: {
    async insertIfNew(lead) {
      if (process.env.FAIL_STORE) throw new Error('simulated store failure');
      if (rows.has(lead.id)) return { inserted: false };
      rows.set(lead.id, lead);
      mkdirSync('tmp-qa', { recursive: true });
      writeFileSync('tmp-qa/leads-dev.json', JSON.stringify([...rows.values()], null, 2));
      return { inserted: true };
    },
  },
  notifier: {
    async notifyNewLead(lead) {
      if (process.env.FAIL_NOTIFY) throw new Error('simulated mail failure');
      emails.push(`Nuevo interesado en ${lead.project} — ${lead.name}`);
      console.log('[dev] email →', emails.at(-1));
    },
  },
};

// Contacto: planilla (memoria o real) + "email" que solo se imprime. Nunca envía emails reales.
const contactDeps = {
  store: realEnv ? storeFromEnv(realEnv) : memoryDeps.store,
  sendEmail: async ({ subject, name }) => {
    if (process.env.FAIL_NOTIFY) throw new Error('simulated mail failure');
    console.log('[dev] email de contacto →', `Consulta Raíces · ${subject} — ${name}`);
  },
};
const isLeads = (url) => new URL(url, 'http://x').pathname.replace(/\/+$/, '').endsWith('/leads');

createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const request = new Request(`http://localhost:${PORT}${req.url}`, {
    method: req.method,
    headers: { ...req.headers, 'cf-connecting-ip': req.socket.remoteAddress ?? 'local' },
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = isLeads(req.url)
    ? await handleLeadRequest(request, {}, realDeps ?? memoryDeps)
    : await handleContactRequest(request, {}, contactDeps);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(PORT, () => console.log(`[dev] API en http://localhost:${PORT} (contacto: / · registro de interés: /leads)`));
