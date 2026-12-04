import assert from "node:assert/strict";
import { test } from "node:test";
import { handleLeadRequest } from "./handler.js";
import { COLUMNS, SHEET_RANGE, declaredOriginCell, leadToRow } from "./model.js";
import { createSheetsStore, safeCell } from "./store-sheets.js";

const ENV = { ALLOWED_ORIGIN: "https://www.raices.dev" };
let counter = 0;

function payload(overrides = {}) {
  counter += 1;
  return {
    project: "ceibo-vidal",
    submissionId: `test-submission-${String(counter).padStart(6, "0")}-abcdef`,
    name: "Persona de Prueba",
    email: "Prueba@Example.com",
    phone: "+54 9 11 5555-0000",
    typologies: ["2-ambientes", "cochera"],
    purpose: "inversion",
    heardFrom: "instagram",
    comments: "Consulta de prueba",
    raicesConsent: false,
    projectConsent: false,
    utm: { utm_source: "instagram", utm_medium: "social", utm_campaign: "ceibo_vidal" },
    referrerHost: "l.instagram.com",
    website: "",
    elapsedMs: 9000,
    ...overrides,
  };
}

function request(body, { ip = `10.0.0.${++counter}`, origin = ENV.ALLOWED_ORIGIN } = {}) {
  return new Request("https://worker.test/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin, "CF-Connecting-IP": ip },
    body: JSON.stringify(body),
  });
}

function memoryDeps({ failStore = false, failNotify = false } = {}) {
  const rows = new Map();
  const emails = [];
  return {
    rows,
    emails,
    store: {
      async insertIfNew(lead) {
        if (failStore) throw new Error("boom");
        await new Promise((r) => setTimeout(r, 5));
        if (rows.has(lead.id)) return { inserted: false };
        rows.set(lead.id, lead);
        return { inserted: true };
      },
    },
    notifier: {
      async notifyNewLead(lead) {
        if (failNotify) throw new Error("mail down");
        emails.push(lead);
      },
    },
  };
}

test("guarda el lead con valores del catálogo, estado Nuevo y campos internos vacíos", async () => {
  const deps = memoryDeps();
  const res = await handleLeadRequest(request(payload()), ENV, deps);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  const [lead] = [...deps.rows.values()];
  assert.equal(lead.project, "Ceibo Vidal");
  assert.equal(lead.status, "Nuevo");
  assert.equal(lead.email, "prueba@example.com");
  assert.equal(lead.typologies, "2 ambientes, Cocheras");
  assert.equal(lead.purpose, "Inversión");
  assert.equal(lead.heardFrom, "Instagram");
  assert.equal(lead.channel, "instagram / social");
  assert.equal(lead.utm_campaign, "ceibo_vidal");
  assert.equal(lead.owner, "");
  assert.equal(lead.raicesConsent, "No");
  assert.equal(lead.raicesConsentAt, "");
  assert.equal(lead.projectConsent, "No");
  assert.equal(lead.projectConsentAt, "");
  assert.equal(lead.captureType, "Registro de interés");
  assert.match(lead.id, /^CV-[0-9A-F]{10}$/);
  assert.equal(leadToRow(lead).length, 26);
  assert.equal(deps.emails.length, 1);
});

test("acepta bauleras y terrazas privadas, solas o combinadas, y sigue aceptando el payload anterior", async () => {
  const deps = memoryDeps();
  const cases = [
    [["baulera"], "Bauleras"],
    [["terraza-privada"], "Terrazas privadas"],
    [["baulera", "terraza-privada"], "Bauleras, Terrazas privadas"],
    [["3-ambientes", "cochera", "terraza-privada"], "3 ambientes, Cocheras, Terrazas privadas"],
    [["monoambiente", "2-ambientes", "3-ambientes", "cochera", "baulera", "terraza-privada"], "Monoambiente, 2 ambientes, 3 ambientes, Cocheras, Bauleras, Terrazas privadas"],
    [["terraza-privada", "2-ambientes", "baulera"], "2 ambientes, Bauleras, Terrazas privadas"],
    [["cochera"], "Cocheras"],
    [["evaluando"], "Todavía estoy evaluando opciones"],
  ];
  for (const [typologies, expected] of cases) {
    const res = await handleLeadRequest(request(payload({ typologies, projectConsent: true, raicesConsent: true })), ENV, deps);
    assert.equal(res.status, 200, expected);
    const lead = [...deps.rows.values()].at(-1);
    assert.equal(lead.typologies, expected);
    assert.equal(lead.projectConsent, "Sí");
    assert.equal(lead.utm_source, "instagram");
    assert.equal(leadToRow(lead).length, 26);
  }
  const repeated = payload({ typologies: ["baulera", "terraza-privada"] });
  assert.equal((await handleLeadRequest(request(repeated), ENV, deps)).status, 200);
  const before = deps.rows.size;
  assert.equal((await handleLeadRequest(request(repeated), ENV, deps)).status, 200);
  assert.equal(deps.rows.size, before);
  const unknown = await handleLeadRequest(request(payload({ typologies: ["baulera", "desconocido"] })), ENV, deps);
  assert.equal(unknown.status, 422);
});

test("el esquema tiene 26 columnas A–Z: las 23 originales en orden y las 3 nuevas al final", () => {
  assert.equal(COLUMNS.length, 26);
  assert.equal(SHEET_RANGE, "A:Z");
  const headers = COLUMNS.map((c) => c.header);
  assert.deepEqual(headers.slice(0, 3), ["ID", "Fecha de ingreso", "Proyecto"]);
  assert.equal(headers[16], "Autoriza novedades"); // Q
  assert.equal(headers[17], "Fecha de autorización"); // R
  assert.equal(headers[22], "utm_term"); // W
  assert.deepEqual(headers.slice(23), [
    "Autoriza novedades del proyecto", // X
    "Fecha de autorización del proyecto", // Y
    "Tipo de captación", // Z
  ]);
});

test("las dos autorizaciones son independientes y cada fecha existe solo con un Sí", async () => {
  const cases = [
    [{ projectConsent: true }, ["Sí", "No"]],
    [{ raicesConsent: true }, ["No", "Sí"]],
    [{ projectConsent: true, raicesConsent: true }, ["Sí", "Sí"]],
    [{}, ["No", "No"]],
    // Solo `true` booleano cuenta: ni "true", ni 1, ni "on" se interpretan como autorización.
    [{ projectConsent: "true", raicesConsent: 1 }, ["No", "No"]],
  ];
  for (const [consents, [project, raices]] of cases) {
    const deps = memoryDeps();
    await handleLeadRequest(request(payload(consents)), ENV, deps);
    const [lead] = [...deps.rows.values()];
    assert.equal(lead.projectConsent, project, JSON.stringify(consents));
    assert.equal(lead.raicesConsent, raices, JSON.stringify(consents));
    assert.equal(lead.projectConsentAt, project === "Sí" ? lead.createdAt : "");
    assert.equal(lead.raicesConsentAt, raices === "Sí" ? lead.createdAt : "");
  }
});

test("reintento y doble clic con el mismo submissionId no duplican lead ni email", async () => {
  const deps = memoryDeps();
  const body = payload();
  const [a, b] = await Promise.all([
    handleLeadRequest(request(body), ENV, deps),
    handleLeadRequest(request(body), ENV, deps),
  ]);
  const c = await handleLeadRequest(request(body), ENV, deps);
  assert.deepEqual([a.status, b.status, c.status], [200, 200, 200]);
  assert.equal(deps.rows.size, 1);
  assert.equal(deps.emails.length, 1);
});

test("dos consultas legítimas de la misma persona se guardan por separado", async () => {
  const deps = memoryDeps();
  await handleLeadRequest(request(payload()), ENV, deps);
  await handleLeadRequest(request(payload({ typologies: ["3-ambientes"] })), ENV, deps);
  assert.equal(deps.rows.size, 2);
});

test("si falla el email, el lead queda guardado y la respuesta es ok", async () => {
  const deps = memoryDeps({ failNotify: true });
  const res = await handleLeadRequest(request(payload()), ENV, deps);
  assert.equal(res.status, 200);
  assert.equal(deps.rows.size, 1);
});

test("si falla el almacenamiento, no hay éxito falso ni email", async () => {
  const deps = memoryDeps({ failStore: true });
  const res = await handleLeadRequest(request(payload()), ENV, deps);
  assert.equal(res.status, 502);
  assert.equal((await res.json()).ok, false);
  assert.equal(deps.emails.length, 0);
});

test("sin credenciales de Sheets responde 503 (no simula éxito)", async () => {
  const res = await handleLeadRequest(request(payload()), ENV, null);
  assert.equal(res.status, 503);
});

test("validación: campos obligatorios, formatos y valores fuera de catálogo", async () => {
  const deps = memoryDeps();
  const cases = [
    [{ name: " " }, "name"],
    [{ email: "no-es-email" }, "email"],
    [{ phone: "abc" }, "phone"],
    [{ phone: "123" }, "phone"],
    [{ typologies: [] }, "typologies"],
    [{ typologies: ["penthouse"] }, "typologies"],
    [{ purpose: "otra" }, "purpose"],
    [{ heardFrom: "radio" }, "heardFrom"],
    [{ submissionId: "corto" }, "submissionId"],
  ];
  for (const [override, field] of cases) {
    const res = await handleLeadRequest(request(payload(override)), ENV, deps);
    assert.equal(res.status, 422, field);
    assert.ok((await res.json()).fields[field], field);
  }
  const unknown = await handleLeadRequest(request(payload({ project: "otro" })), ENV, deps);
  assert.equal(unknown.status, 422);
  assert.equal(deps.rows.size, 0);
});

test("origen declarado: categoría y detalle separados, celda combinada, payload viejo y UTM intactos", async () => {
  const cases = [
    [{ heardFrom: "recomendacion", heardFromDetail: "Juan Pérez" }, "Recomendación", "Juan Pérez", "Recomendación: Juan Pérez"],
    [{ heardFrom: "recomendacion", heardFromDetail: "  Inmobiliaria García  " }, "Recomendación", "Inmobiliaria García", "Recomendación: Inmobiliaria García"],
    [{ heardFrom: "recomendacion" }, "Recomendación", "", "Recomendación"],
    [{ heardFrom: "recomendacion", heardFromDetail: "   " }, "Recomendación", "", "Recomendación"],
    [{ heardFrom: "otro", heardFromDetail: "Cartel en la obra" }, "Otro", "Cartel en la obra", "Otro: Cartel en la obra"],
    [{ heardFrom: "otro", heardFromDetail: "" }, "Otro", "", "Otro"],
    [{ heardFrom: "otro" }, "Otro", "", "Otro"],
    [{ heardFrom: "instagram", heardFromDetail: "no corresponde" }, "Instagram", "", "Instagram"],
    [{ heardFrom: "instagram" }, "Instagram", "", "Instagram"],
    [{ heardFrom: "google", heardFromDetail: { nombre: "Juan" } }, "Google", "", "Google"],
  ];
  for (const [override, label, detail, cell] of cases) {
    const deps = memoryDeps();
    const res = await handleLeadRequest(request(payload(override)), ENV, deps);
    assert.equal(res.status, 200, cell);
    const [lead] = [...deps.rows.values()];
    assert.equal(lead.heardFrom, label, cell);
    assert.equal(lead.heardFromDetail, detail, cell);
    assert.equal(declaredOriginCell(lead), cell);
    const row = leadToRow(lead);
    assert.equal(row.length, 26, cell);
    assert.equal(row[8], cell, "columna I");
    assert.equal(row[9], "instagram / social", "columna J");
    assert.equal(row[18], "instagram", "utm_source");
    assert.equal(row[19], "social", "utm_medium");
    assert.equal(row[20], "ceibo_vidal", "utm_campaign");
    assert.equal(lead.captureType, "Registro de interés");
  }
});

test("el detalle se sanitiza, respeta 150 caracteres y no se convierte en fórmula", async () => {
  const deps = memoryDeps();
  const noisy = `  José Ñandú\u0000 — «Cía.» \n ${"x".repeat(180)}`;
  await handleLeadRequest(request(payload({ heardFrom: "recomendacion", heardFromDetail: noisy })), ENV, deps);
  const [lead] = [...deps.rows.values()];
  assert.equal(lead.heardFrom, "Recomendación");
  assert.equal(lead.heardFromDetail.length, 150);
  assert.match(lead.heardFromDetail, /^José Ñandú — «Cía\.» /);
  assert.equal(lead.heardFromDetail.includes("\n"), false);
  assert.equal(lead.heardFromDetail.includes("\u0000"), false);
  assert.equal(leadToRow(lead)[8], `Recomendación: ${lead.heardFromDetail}`);

  const formula = memoryDeps();
  await handleLeadRequest(request(payload({ heardFrom: "otro", heardFromDetail: "  =1+1  " })), ENV, formula);
  const [risky] = [...formula.rows.values()];
  const cell = leadToRow(risky)[8];
  assert.equal(cell, "Otro: =1+1");
  assert.equal(safeCell(cell), "Otro: =1+1");
  assert.equal(cell.startsWith("="), false);
  assert.equal(leadToRow(risky).length, 26);
});

test("el aviso interno muestra el origen combinado sin agregar columnas", async () => {
  const { createResendNotifier } = await import("./notify.js");
  let sent;
  const notifier = createResendNotifier({
    apiKey: "k",
    to: "c@d.com",
    from: "a@b.com",
    fetchImpl: async (_url, init) => {
      sent = JSON.parse(init.body);
      return Response.json({ id: "1" });
    },
  });
  await notifier.notifyNewLead({
    project: "Ceibo Vidal",
    name: "Ana",
    email: "ana@example.com",
    phone: "",
    typologies: "2 ambientes",
    purpose: "Inversión",
    heardFrom: "Recomendación",
    heardFromDetail: "Juan Pérez",
    channel: "instagram / social",
    projectConsent: "No",
    raicesConsent: "No",
    comments: "",
    id: "CV-1",
    createdAt: "2026-12-04 09:00:00",
  });
  assert.match(sent.text, /Cómo conoció el proyecto: Recomendación: Juan Pérez/);
  assert.equal(sent.text.includes("heardFromDetail"), false);
});

test("honeypot y envío instantáneo: responde ok sin guardar", async () => {
  const deps = memoryDeps();
  const a = await handleLeadRequest(request(payload({ website: "http://spam" })), ENV, deps);
  const b = await handleLeadRequest(request(payload({ elapsedMs: 200 })), ENV, deps);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(deps.rows.size, 0);
});

test("rechaza origen no permitido, método no POST y cuerpo excesivo", async () => {
  const deps = memoryDeps();
  assert.equal((await handleLeadRequest(request(payload(), { origin: "https://evil.test" }), ENV, deps)).status, 403);
  assert.equal(
    (await handleLeadRequest(new Request("https://worker.test/leads", { method: "GET" }), ENV, deps)).status,
    405,
  );
  const big = payload({ comments: "x".repeat(20_000) });
  assert.equal((await handleLeadRequest(request(big), ENV, deps)).status, 413);
});

test("rate limit por IP", async () => {
  const deps = memoryDeps();
  const statuses = [];
  for (let i = 0; i < 10; i += 1) {
    statuses.push((await handleLeadRequest(request(payload(), { ip: "9.9.9.9" }), ENV, deps)).status);
  }
  assert.ok(statuses.includes(429));
});

test("recorta comentarios y UTM a sus límites", async () => {
  const deps = memoryDeps();
  await handleLeadRequest(request(payload({ comments: "a".repeat(2500), utm: { utm_source: "s".repeat(500) } })), ENV, deps);
  const [lead] = [...deps.rows.values()];
  assert.equal(lead.comments.length, 2000);
  assert.equal(lead.utm_source.length, 100);
});

test("safeCell neutraliza fórmulas", () => {
  for (const v of ["=1+1", "+cmd", "-2", "@SUM(A1)", "\tx"]) assert.ok(safeCell(v).startsWith("'"), v);
  assert.equal(safeCell("+54 9 11", { allowPlus: true }), "+54 9 11");
  assert.equal(safeCell("Juan"), "Juan");
});

test("store de Sheets: firma JWT, detecta duplicados y agrega con RAW", async () => {
  const pair = await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"],
  );
  const pkcs8 = Buffer.from(await crypto.subtle.exportKey("pkcs8", pair.privateKey)).toString("base64");
  const pem = `-----BEGIN PRIVATE KEY-----\n${pkcs8}\n-----END PRIVATE KEY-----\n`;

  const calls = [];
  const sheetIds = [];
  const fakeFetch = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    if (String(url).includes("oauth2.googleapis.com")) {
      return Response.json({ access_token: "tok", expires_in: 3600 });
    }
    if (init.method === "POST") {
      sheetIds.push(JSON.parse(init.body).values[0]);
      return Response.json({});
    }
    return Response.json({ values: [["ID"], ...sheetIds.map((r) => [r[0]])] });
  };
  const store = createSheetsStore({
    serviceAccountEmail: "sa@proj.iam.gserviceaccount.com",
    privateKey: pem.replace(/\n/g, "\\n"), // como llega desde un secret
    sheetId: "SHEET123",
    fetchImpl: fakeFetch,
  });
  const lead = { id: "CV-1", name: "=HYPERLINK(\"x\")", phone: "+54 11 5555", status: "Nuevo" };
  assert.deepEqual(await store.insertIfNew(lead), { inserted: true });
  assert.deepEqual(await store.insertIfNew(lead), { inserted: false });

  const append = calls.find((c) => c.init.method === "POST" && c.url.includes(":append"));
  assert.match(append.url, /valueInputOption=RAW/);
  assert.equal(sheetIds[0][3], `'=HYPERLINK("x")`);
  assert.equal(sheetIds[0][5], "+54 11 5555");
  assert.equal(sheetIds[0].length, 26);
  assert.match(decodeURIComponent(append.url), /'LEADS'!A:Z:append/);
  assert.equal(calls.filter((c) => c.url.includes("oauth2")).length, 1, "reutiliza el token");
});

test("el aviso por email está apagado por defecto y se activa solo con LEADS_NOTIFY_EMAIL=on", async () => {
  const { depsFromEnv } = await import("./handler.js");
  const base = {
    GOOGLE_SERVICE_ACCOUNT_EMAIL: "sa@proj.iam.gserviceaccount.com",
    GOOGLE_PRIVATE_KEY: "x",
    GOOGLE_SHEET_ID: "S",
    RESEND_API_KEY: "k",
    CONTACT_FROM_EMAIL: "a@b.com",
    CONTACT_TO_EMAIL: "c@d.com",
  };
  assert.equal(depsFromEnv(base).notifier, null, "con credenciales de Resend pero sin interruptor");
  assert.ok(depsFromEnv({ ...base, LEADS_NOTIFY_EMAIL: "on" }).notifier);
  assert.equal(depsFromEnv({ ...base, LEADS_NOTIFY_EMAIL: "on", RESEND_API_KEY: "" }).notifier, null);
});

test("el CSV de encabezados de la planilla coincide con COLUMNS (26 columnas, mismo orden)", async () => {
  const { readFileSync } = await import("node:fs");
  const csv = readFileSync(new URL("../../docs/leads/LEADS-encabezados.csv", import.meta.url), "utf8").trim();
  assert.deepEqual(csv.split(","), COLUMNS.map((c) => c.header));
});
