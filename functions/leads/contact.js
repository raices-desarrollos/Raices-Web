/**
 * POST / — formulario de CONTACTO (consulta comercial). Es una funcionalidad distinta del registro
 * de interés (`handler.js`): acá la persona pide hablar con nosotros, no suscribirse a novedades.
 *
 * Dos operaciones independientes, con errores parciales explícitos:
 *   1. Guardar en Google Sheets (si hay credenciales de Google) — Tipo de captación "Formulario de contacto".
 *   2. Enviar el email por Resend (comportamiento de siempre).
 *
 *   guardado  email     resultado
 *   ────────  ────────  ───────────────────────────────────────────────────────────────
 *   ok        ok        200
 *   ok        falla     200 (la consulta está en la planilla; se loguea email_failed + ID)
 *   falla     ok        200 (el equipo la recibió por email; se loguea store_failed + ID)
 *   falla     falla     502 (se le pide reintentar: nada quedó guardado ni enviado)
 *   duplicado  —        200 sin reenviar el email (es un reintento de un envío ya recibido)
 *
 * El email es el registro de respaldo: cuando la planilla está configurada, el cuerpo del email
 * lleva el ID, la fecha y el estado de la planilla («registrada» / «NO REGISTRADA»). Si el guardado
 * falló, además incluye la fila lista para pegar en la planilla (ver `composeContactEmail` y
 * docs/LEADS_SYSTEM.md, «Recuperar un contacto que no quedó en la planilla»).
 *
 * Un canal sin configurar no cuenta como falla: sin credenciales de Google el formulario funciona
 * exactamente como antes (solo email). Sin ningún canal configurado → 503 (nunca un falso éxito).
 * Los reintentos usan el mismo `submissionId`, así que no duplican filas. Los logs llevan solo el ID.
 *
 * Secrets: ALLOWED_ORIGIN, RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL
 *          + (opcionales, los mismos de /leads) GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID.
 */
import { allowedOrigin, createLimiter, json, preflight, readJson, secret } from "../lib/http.js";
import { storeFromEnv } from "./handler.js";
import { COLUMNS, buildContactLead, leadToRow, parseContactInput } from "./model.js";
import { safeCell } from "./store-sheets.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_FILL_MS = 3000;
const MAX_BODY = 10_000;
const limited = createLimiter({ max: 5, windowMs: 10 * 60 * 1000 });
const inflight = new Map(); // doble clic: dos pedidos del mismo envío comparten resultado

/** Fila TSV (26 columnas A–Z) de un lead, con el mismo saneamiento de fórmulas que la planilla. */
export function recoveryRow(lead) {
  return leadToRow(lead)
    .map((value, index) => safeCell(value, { allowPlus: COLUMNS[index].key === "phone" }))
    .map((value) => String(value).replace(/[\t\r\n]+/g, " "))
    .join("\t");
}

/**
 * Cuerpo del email. Sin planilla configurada (`stored: "skipped"`) es el de siempre. Con planilla
 * agrega el pie de trazabilidad; si el guardado falló, agrega el aviso y la fila para cargarla a mano.
 */
export function composeContactEmail({ name, email, subject, message }, ctx = {}) {
  const lines = [`Motivo: ${subject}`, `Nombre: ${name}`, `Email: ${email}`, "", message];
  const { lead, stored } = ctx;
  if (lead && stored && stored !== "skipped") {
    lines.push("", "—", `ID: ${lead.id} · Ingreso: ${lead.createdAt} · Canal: ${lead.channel}`);
    if (stored === "failed") {
      lines.push(
        "",
        "ATENCIÓN: esta consulta NO quedó registrada en la planilla de leads (falló el guardado).",
        "Para cargarla: pegá la fila de abajo (valores separados por tabulaciones, columnas A–Z) en la",
        "primera fila libre de la pestaña LEADS, con «Pegar solo valores». El ID evita duplicarla.",
        "",
        recoveryRow(lead),
      );
    } else {
      lines.push("Planilla: registrada.");
    }
  }
  return lines.join("\n");
}

/** Envío por Resend. Devuelve una función `send(input)` o `null` si faltan credenciales. */
export function resendSenderFromEnv(env, fetchImpl = (...args) => fetch(...args)) {
  const apiKey = secret(env, "RESEND_API_KEY");
  const to = secret(env, "CONTACT_TO_EMAIL");
  const from = secret(env, "CONTACT_FROM_EMAIL");
  if (!apiKey || !to || !from || !EMAIL_PATTERN.test(to)) return null;
  return async (input, ctx) => {
    const { email, subject } = input;
    const text = composeContactEmail(input, ctx);
    const flag = ctx?.stored === "failed" ? " · NO REGISTRADA EN PLANILLA" : "";
    const response = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], reply_to: email, subject: `Consulta Raíces · ${subject}${flag}`, text }),
    });
    if (!response.ok) throw new Error(`resend_${response.status}`);
  };
}

/**
 * Ejecuta guardado + email por separado y devuelve el estado de cada uno.
 * `store` / `sendEmail` pueden ser `null` (canal sin configurar).
 */
export async function deliverContact({ lead, input, store, sendEmail }) {
  const outcome = { stored: "skipped", emailed: "skipped" };

  if (store) {
    try {
      const { inserted } = await store.insertIfNew(lead);
      outcome.stored = inserted ? "saved" : "duplicate";
    } catch {
      outcome.stored = "failed";
      console.error("[contact] store_failed", lead.id);
    }
  }

  // Duplicado = reintento de un envío que ya se recibió: no se reenvía el email.
  if (sendEmail && outcome.stored !== "duplicate") {
    try {
      await sendEmail(input, { lead, stored: outcome.stored });
      outcome.emailed = "sent";
    } catch {
      outcome.emailed = "failed";
      console.error("[contact] email_failed", lead.id);
    }
  }

  outcome.ok = ["saved", "duplicate"].includes(outcome.stored) || outcome.emailed === "sent";
  return outcome;
}

export function contactDepsFromEnv(env) {
  return { store: storeFromEnv(env), sendEmail: resendSenderFromEnv(env) };
}

export async function handleContactRequest(request, env, deps = contactDepsFromEnv(env)) {
  const origin = allowedOrigin(env);

  if (request.method === "OPTIONS") return preflight(origin);
  if (request.method !== "POST") return json({ ok: false, error: "method" }, 405, origin);
  if (origin !== "*" && request.headers.get("Origin") !== origin) return json({ ok: false, error: "origin" }, 403, origin);
  if (limited(request.headers.get("CF-Connecting-IP") || "unknown")) return json({ ok: false, error: "rate" }, 429, origin);

  const parsed = await readJson(request, MAX_BODY);
  if (parsed.error) return json({ ok: false, error: parsed.error }, parsed.status, origin);
  const { body } = parsed;

  // Honeypot y tiempo mínimo: un bot rellena `website` o envía en milisegundos.
  if (body.website) return json({ ok: true }, 200, origin);
  if (Number(body.elapsedMs) > 0 && Number(body.elapsedMs) < MIN_FILL_MS) return json({ ok: true }, 200, origin);

  const result = parseContactInput(body);
  if (!result.ok) return json({ ok: false, error: "validation" }, 422, origin);

  const { store, sendEmail } = deps;
  if (!store && !sendEmail) return json({ ok: false, error: "unconfigured" }, 503, origin);

  const lead = await buildContactLead(result.input);
  if (!inflight.has(lead.id)) {
    inflight.set(
      lead.id,
      deliverContact({ lead, input: result.input, store, sendEmail }).finally(() => {
        const timer = setTimeout(() => inflight.delete(lead.id), 30_000);
        timer.unref?.();
      }),
    );
  }
  const outcome = await inflight.get(lead.id);
  if (!outcome.ok) {
    inflight.delete(lead.id); // permite el reintento inmediato con el mismo submissionId
    return json({ ok: false, error: "delivery" }, 502, origin);
  }
  return json({ ok: true }, 200, origin);
}
