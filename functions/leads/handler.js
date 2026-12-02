/**
 * POST /leads — recibe el formulario comercial.
 *
 * Orden de las operaciones (separadas a propósito):
 *   1. Validar y filtrar spam.
 *   2. Guardar el lead (fuente de verdad). Si falla → error al visitante; nunca un falso éxito.
 *   3. Notificar por email: DESACTIVADO por defecto (el registro de interés solo guarda en la
 *      planilla). Se activa con el secret LEADS_NOTIFY_EMAIL=on. Si falla, el lead se conserva.
 *
 * Variables (secrets del worker):
 *   GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID, [GOOGLE_SHEET_TAB=LEADS]
 *   Opcionales, solo con LEADS_NOTIFY_EMAIL=on: RESEND_API_KEY, CONTACT_FROM_EMAIL,
 *   LEADS_TO_EMAIL (o CONTACT_TO_EMAIL), LEADS_SHEET_URL. El formulario de /contacto usa los
 *   mismos secrets de Resend y no depende de este interruptor.
 *   ALLOWED_ORIGIN
 */
import { allowedOrigin, createLimiter, json, preflight, readJson, secret } from "../lib/http.js";
import { buildLead, parseLeadInput } from "./model.js";
import { createResendNotifier } from "./notify.js";
import { createSheetsStore } from "./store-sheets.js";

const MAX_BODY = 12_000;
const MIN_FILL_MS = 3000;
const isLimited = createLimiter({ max: 8, windowMs: 10 * 60 * 1000 });
// Envíos en curso por ID: dos pedidos simultáneos del mismo envío (doble clic) comparten resultado.
const inflight = new Map();

/** Store de Google Sheets a partir de los secrets, o `null` si falta configuración. */
export function storeFromEnv(env) {
  const sheetId = secret(env, "GOOGLE_SHEET_ID");
  const email = secret(env, "GOOGLE_SERVICE_ACCOUNT_EMAIL");
  const key = String(env?.GOOGLE_PRIVATE_KEY ?? "").trim();
  if (!sheetId || !email || !key) return null;
  return createSheetsStore({
    serviceAccountEmail: email,
    privateKey: key,
    sheetId,
    tab: secret(env, "GOOGLE_SHEET_TAB") || "LEADS",
  });
}

/** Crea el store y el notifier reales a partir de los secrets. `null` si falta configuración. */
export function depsFromEnv(env) {
  const store = storeFromEnv(env);
  if (!store) return null;

  const notify = secret(env, "LEADS_NOTIFY_EMAIL").toLowerCase() === "on";
  const apiKey = secret(env, "RESEND_API_KEY");
  const from = secret(env, "CONTACT_FROM_EMAIL");
  const to = secret(env, "LEADS_TO_EMAIL") || secret(env, "CONTACT_TO_EMAIL");
  return {
    store,
    // Apagado por defecto. Aun encendido, sin credenciales de email el lead igual se guarda.
    notifier:
      notify && apiKey && from && to
        ? createResendNotifier({ apiKey, from, to, sheetUrl: secret(env, "LEADS_SHEET_URL") })
        : null,
  };
}

export async function handleLeadRequest(request, env, deps = depsFromEnv(env)) {
  const origin = allowedOrigin(env);

  if (request.method === "OPTIONS") return preflight(origin);
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405, origin);
  if (origin !== "*" && request.headers.get("Origin") !== origin) return json({ ok: false, error: "origin" }, 403, origin);
  if (isLimited(request.headers.get("CF-Connecting-IP") || "unknown")) return json({ ok: false, error: "rate" }, 429, origin);

  const parsed = await readJson(request, MAX_BODY);
  if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.status, origin);
  const { body } = parsed;

  // Honeypot / envío instantáneo: se responde "ok" para no darle pistas al bot, sin guardar nada.
  if (body.website) return json({ ok: true }, 200, origin);
  if (Number(body.elapsedMs) > 0 && Number(body.elapsedMs) < MIN_FILL_MS) return json({ ok: true }, 200, origin);

  const result = parseLeadInput(body);
  if (!result.ok) return json({ ok: false, error: "validation", fields: result.fields }, 422, origin);

  if (!deps) return json({ ok: false, error: "unconfigured" }, 503, origin);

  const lead = await buildLead(result.input);

  if (!inflight.has(lead.id)) {
    inflight.set(
      lead.id,
      persist(lead, deps).finally(() => {
        const timer = setTimeout(() => inflight.delete(lead.id), 30_000);
        timer.unref?.(); // Node (tests): no mantener vivo el proceso
      }),
    );
  }
  try {
    await inflight.get(lead.id);
  } catch {
    // Solo se loguea el código de error y el ID: nunca nombre, email ni teléfono.
    console.error("[leads] store_failed", lead.id);
    inflight.delete(lead.id);
    return json({ ok: false, error: "storage" }, 502, origin);
  }
  return json({ ok: true }, 200, origin);
}

async function persist(lead, { store, notifier }) {
  const { inserted } = await store.insertIfNew(lead);
  if (!inserted || !notifier) return;
  try {
    await notifier.notifyNewLead(lead);
  } catch (error) {
    console.error("[leads] notify_failed", lead.id, error?.message || "unknown");
  }
}
