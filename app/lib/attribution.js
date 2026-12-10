/**
 * Atribución comercial: de dónde llegó el visitante.
 *
 * Los parámetros UTM y el sitio de referencia se guardan en `sessionStorage` (solo esta pestaña,
 * se borran al cerrarla; sin cookies, sin terceros) para que sobrevivan a la navegación interna
 * y lleguen al formulario aunque el visitante haya aterrizado en otra página. Solo se envían a
 * nuestro propio backend junto con la consulta. No se copian a Google Analytics: si hay
 * consentimiento, GA4 lee los utm_* de la URL de la página, ya filtrados.
 */
const KEY = 'raices-attribution';
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

const clean = (value) => String(value || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 100);

function read() {
  try {
    return JSON.parse(window.sessionStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

/** Llamar al cargar cada página. Guarda UTM nuevos; el referrer, solo la primera vez. */
export function captureAttribution() {
  try {
    const current = read() || { utm: {}, referrerHost: '' };
    const params = new URLSearchParams(window.location.search);
    const found = {};
    for (const key of UTM_KEYS) {
      const value = clean(params.get(key));
      if (value) found[key] = value;
    }
    // Un enlace con UTM nuevos reemplaza a los anteriores (último toque explícito).
    if (Object.keys(found).length > 0) current.utm = found;

    if (!current.referrerHost && document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) current.referrerHost = host;
    }
    window.sessionStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Almacenamiento bloqueado (modo privado, etc.): el formulario funciona igual, sin atribución.
  }
}

/** Atribución actual: `{ utm: {utm_source?…}, referrerHost }`. */
export function getAttribution() {
  const stored = typeof window === 'undefined' ? null : read();
  return { utm: stored?.utm || {}, referrerHost: stored?.referrerHost || '' };
}
