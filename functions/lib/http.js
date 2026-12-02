/**
 * Utilidades HTTP compartidas por el worker de contacto y el de leads.
 * Sin dependencias: corre en Cloudflare Workers y en Node ≥ 20 (para tests).
 */

export const secret = (env, key) => String(env?.[key] ?? "").trim();

/** Una sola línea, sin saltos ni caracteres de control, con largo máximo. */
export const oneLine = (value, max) =>
  String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export function allowedOrigin(env) {
  return secret(env, "ALLOWED_ORIGIN").replace(/\/+$/, "") || "*";
}

export function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept",
    },
  });
}

export function preflight(origin) {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept",
    },
  });
}

/**
 * Throttling best-effort por IP, en memoria del isolate (sin infraestructura extra).
 * Para un límite global y estricto, usar una regla de Rate Limiting de Cloudflare.
 */
export function createLimiter({ max, windowMs }) {
  const hits = new Map();
  return function isLimited(key) {
    const now = Date.now();
    for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
    const h = hits.get(key) || { start: now, n: 0 };
    h.n += 1;
    hits.set(key, h);
    return h.n > max;
  };
}

/** Lee el cuerpo como JSON con tope de tamaño. Devuelve { body } o { error, status }. */
export async function readJson(request, maxBytes) {
  try {
    const raw = await request.text();
    if (raw.length > maxBytes) return { error: "size", status: 413 };
    const body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("shape");
    return { body };
  } catch {
    return { error: "json", status: 400 };
  }
}
