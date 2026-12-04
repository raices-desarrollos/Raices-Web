import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./contact-worker.js";
import { composeContactEmail, handleContactRequest, recoveryRow, resendSenderFromEnv } from "./leads/contact.js";
import { leadToRow } from "./leads/model.js";

// El formulario de contacto: email por Resend (como siempre) + registro en la planilla de leads.
const ENV = {
  ALLOWED_ORIGIN: "https://www.raices.dev",
  RESEND_API_KEY: "key",
  CONTACT_TO_EMAIL: "to@example.com",
  CONTACT_FROM_EMAIL: "from@example.com",
};
let n = 0;
const post = (path, body, ip = `10.1.0.${++n}`) =>
  new Request(`https://worker.test${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ENV.ALLOWED_ORIGIN, "CF-Connecting-IP": ip },
    body: JSON.stringify(body),
  });
const valid = (extra = {}) => ({
  nombre: "Persona de Prueba",
  email: "Prueba@Example.com",
  asunto: "Ceibo Vidal",
  mensaje: "Quiero saber qué unidades hay.",
  submissionId: `contact-submission-${String(++n).padStart(6, "0")}`,
  utm: { utm_source: "whatsapp", utm_medium: "direct" },
  referrerHost: "",
  elapsedMs: 9000,
  ...extra,
});

function memory({ failStore = false, failEmail = false } = {}) {
  const rows = new Map();
  const emails = [];
  return {
    rows,
    emails,
    store: {
      async insertIfNew(lead) {
        if (failStore) throw new Error("sheets down");
        await new Promise((r) => setTimeout(r, 5));
        if (rows.has(lead.id)) return { inserted: false };
        rows.set(lead.id, lead);
        return { inserted: true };
      },
    },
    sendEmail: async (input) => {
      if (failEmail) throw new Error("resend down");
      emails.push(input);
    },
  };
}

async function withFetch(stub, fn) {
  const realFetch = globalThis.fetch;
  globalThis.fetch = stub;
  try {
    return await fn();
  } finally {
    globalThis.fetch = realFetch;
  }
}

test("POST / sin credenciales de Google: solo email por Resend, igual que siempre", async () => {
  const calls = [];
  await withFetch(
    async (url, init) => {
      calls.push({ url: String(url), body: JSON.parse(init.body), auth: init.headers.Authorization });
      return Response.json({ id: "x" });
    },
    async () => {
      const res = await worker.fetch(post("/", valid()), ENV);
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), { ok: true });
    },
  );
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.resend.com/emails");
  assert.equal(calls[0].auth, "Bearer key");
  assert.equal(calls[0].body.reply_to, "prueba@example.com");
  assert.equal(calls[0].body.subject, "Consulta Raíces · Ceibo Vidal");
  assert.deepEqual(calls[0].body.to, ["to@example.com"]);
});

test("POST / valida, rechaza origen ajeno y responde 502 si Resend cae (sin otro canal)", async () => {
  assert.equal((await worker.fetch(post("/", valid({ email: "mal" })), ENV)).status, 422);
  assert.equal((await worker.fetch(post("/", valid({ mensaje: " " })), ENV)).status, 422);
  const evil = new Request("https://worker.test/", { method: "POST", headers: { Origin: "https://evil.test" }, body: "{}" });
  assert.equal((await worker.fetch(evil, ENV)).status, 403);
  await withFetch(
    async () => new Response("no", { status: 500 }),
    async () => assert.equal((await worker.fetch(post("/", valid()), ENV)).status, 502),
  );
});

test("sin ningún canal configurado responde 503 y no simula éxito", async () => {
  const res = await handleContactRequest(post("/", valid()), {}, { store: null, sendEmail: null });
  assert.equal(res.status, 503);
});

test("la consulta de Ceibo Vidal queda en la planilla: mensaje en Comentarios, proyecto asignado, sin inventar datos", async () => {
  const deps = memory();
  const res = await handleContactRequest(post("/", valid()), ENV, deps);
  assert.equal(res.status, 200);
  assert.equal(deps.emails.length, 1);
  const [lead] = [...deps.rows.values()];
  assert.equal(lead.project, "Ceibo Vidal");
  assert.equal(lead.name, "Persona de Prueba");
  assert.equal(lead.email, "prueba@example.com");
  assert.equal(lead.comments, "Quiero saber qué unidades hay.");
  assert.equal(lead.captureType, "Formulario de contacto");
  assert.equal(lead.channel, "whatsapp / direct");
  assert.equal(lead.utm_source, "whatsapp");
  assert.equal(lead.status, "Nuevo");
  // No declarado → vacío.
  for (const key of ["phone", "typologies", "purpose", "heardFrom"]) assert.equal(lead[key], "", key);
  // Sin autorizaciones comerciales: una consulta no implica consentimiento.
  for (const key of ["raicesConsent", "raicesConsentAt", "projectConsent", "projectConsentAt"]) assert.equal(lead[key], "", key);
  const row = leadToRow(lead);
  assert.equal(row.length, 26);
  assert.equal(row[25], "Formulario de contacto");
});

test("el formulario de contacto ignora heardFrom y heardFromDetail y conserva los UTM", async () => {
  const deps = memory();
  const res = await handleContactRequest(
    post(
      "/",
      valid({
        heardFrom: "recomendacion",
        heardFromDetail: "Juan Pérez",
        utm: { utm_source: "whatsapp", utm_medium: "direct", utm_campaign: "ceibo_vidal", utm_content: "bio" },
      }),
    ),
    ENV,
    deps,
  );
  assert.equal(res.status, 200);
  const [lead] = [...deps.rows.values()];
  assert.equal(lead.heardFrom, "");
  assert.equal(leadToRow(lead)[8], "");
  assert.equal(lead.channel, "whatsapp / direct");
  assert.equal(lead.utm_source, "whatsapp");
  assert.equal(lead.utm_content, "bio");
  assert.equal(lead.captureType, "Formulario de contacto");
  assert.equal(leadToRow(lead).length, 26);
  assert.equal(deps.emails.length, 1);
  assert.equal(JSON.stringify(lead).includes("Juan Pérez"), false);
  assert.equal(JSON.stringify(deps.emails[0]).includes("Juan Pérez"), false);
});

test("la consulta general (institucional) no se atribuye a ningún proyecto", async () => {
  const deps = memory();
  await handleContactRequest(post("/", valid({ asunto: "Consulta general" })), ENV, deps);
  const [lead] = [...deps.rows.values()];
  assert.equal(lead.project, "Institucional");
  assert.match(lead.id, /^RD-[0-9A-F]{10}$/);
  // Un "motivo" inventado tampoco crea un proyecto.
  await handleContactRequest(post("/", valid({ asunto: "Torre Fantasma" })), ENV, deps);
  assert.deepEqual([...deps.rows.values()].map((l) => l.project), ["Institucional", "Institucional"]);
});

test("error parcial: si falla la planilla, el email igual sale y no se pierde la consulta", async () => {
  const deps = memory({ failStore: true });
  const res = await handleContactRequest(post("/", valid()), ENV, deps);
  assert.equal(res.status, 200);
  assert.equal(deps.emails.length, 1);
});

test("error parcial: si falla el email, la consulta queda en la planilla y responde ok", async () => {
  const deps = memory({ failEmail: true });
  const res = await handleContactRequest(post("/", valid()), ENV, deps);
  assert.equal(res.status, 200);
  assert.equal(deps.rows.size, 1);
});

test("si fallan los dos canales responde 502 y el reintento con el mismo ID no duplica", async () => {
  const body = valid();
  const down = memory({ failStore: true, failEmail: true });
  assert.equal((await handleContactRequest(post("/", body), ENV, down)).status, 502);

  const up = memory();
  assert.equal((await handleContactRequest(post("/", body), ENV, up)).status, 200);
  assert.equal(up.rows.size, 1);
  assert.equal(up.emails.length, 1);
});

test("doble clic y reintentos del mismo envío: una fila y un solo email", async () => {
  const deps = memory();
  const body = valid();
  const [a, b] = await Promise.all([
    handleContactRequest(post("/", body), ENV, deps),
    handleContactRequest(post("/", body), ENV, deps),
  ]);
  const c = await handleContactRequest(post("/", body), ENV, deps);
  assert.deepEqual([a.status, b.status, c.status], [200, 200, 200]);
  assert.equal(deps.rows.size, 1);
  assert.equal(deps.emails.length, 1);
});

test("registro de interés y consulta de la misma persona se guardan como filas distintas", async () => {
  const deps = memory();
  await handleContactRequest(post("/", valid()), ENV, deps);
  await handleContactRequest(post("/", valid()), ENV, deps);
  assert.equal(deps.rows.size, 2);
});

test("honeypot y envío instantáneo no guardan ni envían", async () => {
  const deps = memory();
  assert.equal((await handleContactRequest(post("/", valid({ website: "http://spam" })), ENV, deps)).status, 200);
  assert.equal((await handleContactRequest(post("/", valid({ elapsedMs: 100 })), ENV, deps)).status, 200);
  assert.equal(deps.rows.size, 0);
  assert.equal(deps.emails.length, 0);
});

test("un mensaje con forma de fórmula se acepta como texto y un envío sin submissionId igual se guarda", async () => {
  const deps = memory();
  const body = valid({ mensaje: "=HYPERLINK(\"http://x\")" });
  delete body.submissionId;
  assert.equal((await handleContactRequest(post("/", body), ENV, deps)).status, 200);
  assert.equal(deps.rows.size, 1);
});

test("/leads no usa el email del formulario de contacto", async () => {
  let resendCalls = 0;
  await withFetch(
    async () => {
      resendCalls += 1;
      return Response.json({});
    },
    async () => {
      // Sin credenciales de Google responde 503 (no simula éxito) y nunca llama a Resend.
      const res = await worker.fetch(
        post("/leads", { project: "ceibo-vidal", submissionId: "abcdefabcdefabcdef", name: "Persona de Prueba", email: "prueba@example.com", typologies: ["cochera"], elapsedMs: 9000 }),
        ENV,
      );
      assert.equal(res.status, 503);
    },
  );
  assert.equal(resendCalls, 0);
});

// --- Recuperación manual: el email es el registro de respaldo cuando falla la planilla.

const sampleLead = {
  id: "CVABCDEF1234",
  createdAt: "02/12/2026 10:00:00",
  project: "Ceibo Vidal",
  name: "Persona de Prueba",
  email: "prueba@example.com",
  phone: "",
  channel: "whatsapp / direct",
  comments: "Línea 1\nLínea 2\tcon tab",
  status: "Nuevo",
  captureType: "Formulario de contacto",
};
const sampleInput = { name: "Persona de Prueba", email: "prueba@example.com", subject: "Ceibo Vidal", message: "Hola\nmundo" };

test("el email sin planilla configurada es idéntico al de siempre", () => {
  const text = composeContactEmail(sampleInput, { lead: sampleLead, stored: "skipped" });
  assert.equal(text, "Motivo: Ceibo Vidal\nNombre: Persona de Prueba\nEmail: prueba@example.com\n\nHola\nmundo");
  assert.equal(composeContactEmail(sampleInput), text);
});

test("con la planilla ok, el email lleva ID, fecha y «registrada»", () => {
  const text = composeContactEmail(sampleInput, { lead: sampleLead, stored: "saved" });
  assert.match(text, /ID: CVABCDEF1234 · Ingreso: 02\/12\/2026 10:00:00 · Canal: whatsapp \/ direct/);
  assert.match(text, /Planilla: registrada\./);
  assert.doesNotMatch(text, /NO quedó registrada/);
});

test("si falla el guardado, el email avisa y trae la fila de 26 columnas lista para pegar", () => {
  const text = composeContactEmail(sampleInput, { lead: sampleLead, stored: "failed" });
  assert.match(text, /NO quedó registrada en la planilla/);
  const row = text.split("\n").at(-1);
  assert.equal(row, recoveryRow(sampleLead));
  const cells = row.split("\t");
  assert.equal(cells.length, 26);
  assert.equal(cells[0], "CVABCDEF1234");
  assert.equal(cells[10], "Línea 1 Línea 2 con tab"); // sin saltos ni tabs que rompan la fila
  assert.equal(cells[25], "Formulario de contacto");
});

test("la fila de recuperación neutraliza fórmulas pero conserva el + del teléfono", () => {
  const row = recoveryRow({ ...sampleLead, name: "=HYPERLINK(1)", phone: "+54 9 11 5555 5555" }).split("\t");
  assert.equal(row[3], "'=HYPERLINK(1)");
  assert.equal(row[5], "+54 9 11 5555 5555");
});

test("fallo de guardado + email ok: 200, el asunto lo marca y el cuerpo trae la fila; se loguea store_failed con ID", async () => {
  const sent = [];
  const logged = [];
  const realError = console.error;
  console.error = (...args) => logged.push(args.join(" "));
  try {
    const sendEmail = resendSenderFromEnv(ENV, async (url, init) => {
      sent.push(JSON.parse(init.body));
      return Response.json({ id: "x" });
    });
    const failingStore = { insertIfNew: async () => { throw new Error("sheets down"); } };
    const res = await handleContactRequest(post("/", valid()), ENV, { store: failingStore, sendEmail });
    assert.equal(res.status, 200);
  } finally {
    console.error = realError;
  }
  assert.equal(sent.length, 1);
  assert.match(sent[0].subject, /NO REGISTRADA EN PLANILLA$/);
  assert.match(sent[0].text, /NO quedó registrada/);
  assert.equal(sent[0].text.split("\n").at(-1).split("\t").length, 26);
  assert.ok(logged.some((line) => /^\[contact\] store_failed [A-Z0-9-]+$/.test(line)), logged.join("|"));
  assert.ok(!logged.join("").includes("prueba@example.com"), "los logs no llevan datos personales");
});
