/**
 * Repositorio de leads sobre Google Sheets (API v4), con cuenta de servicio.
 * Implementa la interfaz `store`:  insertIfNew(lead) → { inserted: boolean }.
 * Cambiar de almacenamiento = escribir otro objeto con esa misma función.
 */
import { COLUMNS, LAST_COLUMN, SHEET_RANGE, leadToRow } from "./model.js";

const SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

const b64url = (input) => {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function importKey(pem) {
  const base64 = pem
    .replace(/\\n/g, "\n")
    .replace(/-----(BEGIN|END) PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const der = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
}

/**
 * Neutraliza inyección de fórmulas: una celda que empiece con = + - @ (o tab/CR) se guarda con
 * un apóstrofo delante, de modo que Sheets/Excel la traten siempre como texto.
 * El teléfono admite "+" inicial porque se escribe con RAW y no se interpreta.
 */
export function safeCell(value, { allowPlus = false } = {}) {
  const text = String(value ?? "");
  const risky = allowPlus ? /^[=\-@\t\r]/ : /^[=+\-@\t\r]/;
  return risky.test(text) ? `'${text}` : text;
}

export function createSheetsStore({ serviceAccountEmail, privateKey, sheetId, tab = "LEADS", fetchImpl = fetch }) {
  let cached = null; // { token, expiresAt }

  async function accessToken() {
    const now = Math.floor(Date.now() / 1000);
    if (cached && cached.expiresAt - 60 > now) return cached.token;
    const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claims = b64url(
      JSON.stringify({ iss: serviceAccountEmail, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }),
    );
    const signature = await crypto.subtle.sign(
      "RSASSA-PKCS1-v1_5",
      await importKey(privateKey),
      new TextEncoder().encode(`${header}.${claims}`),
    );
    const response = await fetchImpl(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${header}.${claims}.${b64url(signature)}`,
      }),
    });
    if (!response.ok) throw new Error(`sheets_auth_${response.status}`);
    const data = await response.json();
    cached = { token: data.access_token, expiresAt: now + Number(data.expires_in || 3600) };
    return cached.token;
  }

  const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values`;
  const range = (a1) => encodeURIComponent(`'${tab.replace(/'/g, "''")}'!${a1}`);

  async function api(url, init = {}) {
    const response = await fetchImpl(url, {
      ...init,
      headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    });
    if (!response.ok) throw new Error(`sheets_api_${response.status}`);
    return response.json();
  }

  return {
    /** Fila 1 de la pestaña (encabezados). Solo lectura; la usa scripts/check-sheets.mjs. */
    async readHeaders() {
      const data = await api(`${base}/${range(`A1:${LAST_COLUMN}1`)}`);
      return data.values?.[0] || [];
    },

    /** Última fila con datos (solo diagnóstico: scripts/check-sheets.mjs --show-last). */
    async readLastRow() {
      const data = await api(`${base}/${range(SHEET_RANGE)}`);
      const rows = data.values || [];
      return rows.length > 1 ? rows[rows.length - 1] : [];
    },

    /** Inserta el lead salvo que su ID ya esté en la columna A (reintento del mismo envío). */
    async insertIfNew(lead) {
      const existing = await api(`${base}/${range("A:A")}`);
      const ids = (existing.values || []).map((row) => row[0]);
      if (ids.includes(lead.id)) return { inserted: false };

      const row = leadToRow(lead).map((value, index) =>
        // La columna Teléfono puede empezar con "+".
        safeCell(value, { allowPlus: COLUMNS[index].key === "phone" }),
      );
      await api(`${base}/${range(SHEET_RANGE)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
        method: "POST",
        body: JSON.stringify({ values: [row] }),
      });
      return { inserted: true };
    },
  };
}
