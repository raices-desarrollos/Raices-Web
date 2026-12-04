/**
 * Modelo de datos comercial. No sabe nada de Google Sheets, Resend ni HTTP:
 * valida la entrada, arma el registro y define el orden de columnas.
 * Migrar a PostgreSQL u otro CRM implica escribir un nuevo `store`, no tocar esto.
 */
import { CAPTURE_TYPES, HEARD_FROM, HEARD_FROM_WITH_DETAIL, INITIAL_STATUS, INSTITUTIONAL, PROJECTS, PURPOSES } from "./catalog.js";
import { oneLine } from "../lib/http.js";

export const LIMITS = {
  name: 120,
  email: 254,
  phone: 30,
  comments: 2000,
  message: 5000,
  utm: 100,
  host: 100,
  /** Detalle libre de «Recomendación» u «Otro». No es una columna: se une a la categoría al escribir la celda. */
  heardFromDetail: 150,
  /** Opciones concretas de un proyecto (seis en Ceibo Vidal, sin la excluyente). */
  typologies: 8,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^\+?[0-9 ()\-.]+$/;
const SUBMISSION_ID_PATTERN = /^[A-Za-z0-9-]{16,64}$/;
const HOST_PATTERN = /^[a-z0-9.-]+$/i;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/**
 * Columnas de la hoja LEADS (A–Z), en orden. Los encabezados de la planilla deben coincidir
 * (docs/leads/LEADS-encabezados.csv). Las columnas internas se dejan vacías al crear el lead.
 * No reordenar: la planilla y los filtros comerciales dependen de esta posición.
 * Q y R = autorización para novedades de futuros desarrollos de Raíces.
 * X e Y = autorización para novedades comerciales del proyecto. Z = cómo entró el contacto.
 */
export const COLUMNS = [
  { key: "id", header: "ID" },
  { key: "createdAt", header: "Fecha de ingreso" },
  { key: "project", header: "Proyecto" },
  { key: "name", header: "Nombre y apellido" },
  { key: "email", header: "Email" },
  { key: "phone", header: "Teléfono" },
  { key: "typologies", header: "Tipologías de interés" },
  { key: "purpose", header: "Finalidad" },
  { key: "heardFrom", header: "Origen declarado" },
  { key: "channel", header: "Canal de captación (detectado)" },
  { key: "comments", header: "Comentarios" },
  { key: "status", header: "Estado comercial" },
  { key: "owner", header: "Responsable" },
  { key: "lastContactAt", header: "Última interacción" },
  { key: "nextFollowUp", header: "Próximo seguimiento" },
  { key: "internalNotes", header: "Observaciones internas" },
  { key: "raicesConsent", header: "Autoriza novedades" },
  { key: "raicesConsentAt", header: "Fecha de autorización" },
  { key: "utm_source", header: "utm_source" },
  { key: "utm_medium", header: "utm_medium" },
  { key: "utm_campaign", header: "utm_campaign" },
  { key: "utm_content", header: "utm_content" },
  { key: "utm_term", header: "utm_term" },
  { key: "projectConsent", header: "Autoriza novedades del proyecto" },
  { key: "projectConsentAt", header: "Fecha de autorización del proyecto" },
  { key: "captureType", header: "Tipo de captación" },
];

/** Columna de cada campo, p. ej. "A".."Z". El rango de lectura/escritura sale de acá. */
export const LAST_COLUMN = String.fromCharCode(64 + COLUMNS.length);
export const SHEET_RANGE = `A:${LAST_COLUMN}`;

/** Fecha y hora de Buenos Aires, ordenable: "2026-12-02 09:45:12". */
export function formatTimestamp(date = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return parts; // sv-SE ya devuelve "YYYY-MM-DD HH:mm:ss"
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** ID estable derivado del `submissionId`: un reintento del mismo envío produce el mismo ID. */
export async function leadId(project, submissionId) {
  const hash = await sha256Hex(`${project.idPrefix}:${submissionId}`);
  return `${project.idPrefix}-${hash.slice(0, 10).toUpperCase()}`;
}

function multiline(value, max) {
  return (
    String(value ?? "")
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
      .replace(/\r\n?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, max)
  );
}

/**
 * Valida y normaliza el cuerpo del formulario.
 * Devuelve { ok: true, input } o { ok: false, fields: { campo: 'motivo' } }.
 * Los valores cerrados (tipologías, finalidad, origen) se aceptan solo si existen en el catálogo.
 */
export function parseLeadInput(body) {
  const fields = {};
  const project = PROJECTS[String(body.project ?? "")];
  if (!project) return { ok: false, fields: { project: "unknown" } };

  const name = oneLine(body.name, LIMITS.name);
  if (name.length < 2) fields.name = "required";

  const email = oneLine(body.email, LIMITS.email).toLowerCase();
  if (!email) fields.email = "required";
  else if (!EMAIL_PATTERN.test(email)) fields.email = "invalid";

  const phone = oneLine(body.phone, LIMITS.phone);
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (!PHONE_PATTERN.test(phone) || digits.length < 7 || digits.length > 15) fields.phone = "invalid";
  }

  const requested = Array.isArray(body.typologies) ? body.typologies.slice(0, LIMITS.typologies) : [];
  const typologyIds = [...new Set(requested.map(String))];
  const order = Object.keys(project.typologies);
  const validTypologies = typologyIds
    .filter((id) => Object.hasOwn(project.typologies, id))
    .sort((a, b) => order.indexOf(a) - order.indexOf(b));
  if (validTypologies.length === 0 || validTypologies.length !== typologyIds.length) fields.typologies = "required";

  const purposeId = String(body.purpose ?? "");
  if (purposeId && !Object.hasOwn(PURPOSES, purposeId)) fields.purpose = "invalid";
  const heardFromId = String(body.heardFrom ?? "");
  if (heardFromId && !Object.hasOwn(HEARD_FROM, heardFromId)) fields.heardFrom = "invalid";
  // Solo string: un objeto o un número no se convierte en texto. Si la opción no admite detalle, se descarta.
  const heardFromDetail =
    HEARD_FROM_WITH_DETAIL.has(heardFromId) && typeof body.heardFromDetail === "string"
      ? oneLine(body.heardFromDetail, LIMITS.heardFromDetail)
      : "";

  const submissionId = String(body.submissionId ?? "");
  if (!SUBMISSION_ID_PATTERN.test(submissionId)) fields.submissionId = "invalid";

  if (Object.keys(fields).length > 0) return { ok: false, fields };

  const utm = {};
  const rawUtm = body.utm && typeof body.utm === "object" ? body.utm : {};
  for (const key of UTM_KEYS) utm[key] = oneLine(rawUtm[key], LIMITS.utm);

  const referrerHost = oneLine(body.referrerHost, LIMITS.host).toLowerCase();

  return {
    ok: true,
    input: {
      project,
      projectSlug: String(body.project),
      submissionId,
      name,
      email,
      phone,
      typologies: validTypologies.map((id) => project.typologies[id]),
      purpose: purposeId ? PURPOSES[purposeId] : "",
      heardFrom: heardFromId ? HEARD_FROM[heardFromId] : "",
      heardFromDetail,
      comments: multiline(body.comments, LIMITS.comments),
      // Autorizaciones independientes: solo `true` explícito cuenta; nada se infiere.
      raicesConsent: body.raicesConsent === true,
      projectConsent: body.projectConsent === true,
      utm,
      referrerHost: HOST_PATTERN.test(referrerHost) ? referrerHost : "",
    },
  };
}

/** Origen detectado técnicamente (distinto de lo que el interesado declara). */
export function detectChannel({ utm, referrerHost }) {
  if (utm.utm_source) return utm.utm_medium ? `${utm.utm_source} / ${utm.utm_medium}` : utm.utm_source;
  if (referrerHost) return `Referido: ${referrerHost}`;
  return "Directo / sin datos";
}

/**
 * Arma el registro del REGISTRO DE INTERÉS. Los campos internos quedan vacíos para completarse a
 * mano. Cada autorización se registra aparte: "Sí" + fecha solo si se marcó; si no, "No" sin fecha.
 */
export async function buildLead(input, now = new Date()) {
  const createdAt = formatTimestamp(now);
  return {
    id: await leadId(input.project, input.submissionId),
    createdAt,
    project: input.project.name,
    name: input.name,
    email: input.email,
    phone: input.phone,
    typologies: input.typologies.join(", "),
    purpose: input.purpose,
    heardFrom: input.heardFrom,
    heardFromDetail: input.heardFromDetail,
    channel: detectChannel(input),
    comments: input.comments,
    status: INITIAL_STATUS,
    owner: "",
    lastContactAt: "",
    nextFollowUp: "",
    internalNotes: "",
    raicesConsent: input.raicesConsent ? "Sí" : "No",
    raicesConsentAt: input.raicesConsent ? createdAt : "",
    ...input.utm,
    projectConsent: input.projectConsent ? "Sí" : "No",
    projectConsentAt: input.projectConsent ? createdAt : "",
    captureType: CAPTURE_TYPES.interest,
  };
}

const CONTACT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTACT_SUBJECT_MAX = 80;

/**
 * Valida el formulario de CONTACTO (mismas reglas que siempre: nombre, email y mensaje).
 * Deriva el proyecto del "Motivo": si coincide con un proyecto del catálogo se le asigna; si no
 * (p. ej. "Consulta general"), queda como "Institucional". Nunca se inventan datos no declarados.
 * `submissionId` es opcional por compatibilidad: sin él se genera uno (sin protección ante reintentos).
 */
export function parseContactInput(body) {
  const name = oneLine(body.nombre, LIMITS.name);
  const email = oneLine(body.email, LIMITS.email);
  const subject = oneLine(body.asunto, CONTACT_SUBJECT_MAX) || "Consulta general";
  const message = multiline(body.mensaje, LIMITS.message);
  if (!name || !email || !message || !CONTACT_EMAIL_PATTERN.test(email)) return { ok: false };

  const projectSlug = Object.keys(PROJECTS).find((slug) => PROJECTS[slug].contactSubject === subject);
  const rawId = String(body.submissionId ?? "");
  const rawUtm = body.utm && typeof body.utm === "object" ? body.utm : {};
  const utm = {};
  for (const key of UTM_KEYS) utm[key] = oneLine(rawUtm[key], LIMITS.utm);
  const referrerHost = oneLine(body.referrerHost, LIMITS.host).toLowerCase();

  return {
    ok: true,
    input: {
      project: projectSlug ? PROJECTS[projectSlug] : INSTITUTIONAL,
      submissionId: SUBMISSION_ID_PATTERN.test(rawId) ? rawId : crypto.randomUUID(),
      name,
      email: email.toLowerCase(),
      subject,
      message,
      utm,
      referrerHost: HOST_PATTERN.test(referrerHost) ? referrerHost : "",
    },
  };
}

/**
 * Registro de una CONSULTA. Solo se completan los datos que la persona declaró: teléfono,
 * tipologías, finalidad y origen declarado quedan vacíos, y NO se registra ninguna autorización
 * comercial (Q, R, X, Y vacías: la consulta no implica consentimiento).
 */
export async function buildContactLead(input, now = new Date()) {
  return {
    id: await leadId(input.project, input.submissionId),
    createdAt: formatTimestamp(now),
    project: input.project.name,
    name: input.name,
    email: input.email,
    phone: "",
    typologies: "",
    purpose: "",
    heardFrom: "",
    channel: detectChannel(input),
    comments: input.message,
    status: INITIAL_STATUS,
    owner: "",
    lastContactAt: "",
    nextFollowUp: "",
    internalNotes: "",
    raicesConsent: "",
    raicesConsentAt: "",
    ...input.utm,
    projectConsent: "",
    projectConsentAt: "",
    captureType: CAPTURE_TYPES.contact,
  };
}

/**
 * Celda «Origen declarado» (columna I). Categoría y detalle viven separados en el lead;
 * se unen solo acá, con el formato «Recomendación: Juan Pérez». Sin detalle, queda la categoría sola.
 */
export function declaredOriginCell(lead) {
  const label = String(lead?.heardFrom ?? "");
  const detail = String(lead?.heardFromDetail ?? "").trim();
  if (!label) return "";
  return detail ? `${label}: ${detail}` : label;
}

export const leadToRow = (lead) =>
  COLUMNS.map(({ key }) => (key === "heardFrom" ? declaredOriginCell(lead) : (lead[key] ?? "")));
