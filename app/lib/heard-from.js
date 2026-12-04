/**
 * Detalle opcional del origen declarado (Recomendación / Otro).
 * La categoría y el texto viajan separados. Se unen solo en el backend, al armar la celda de
 * «Origen declarado». Este módulo no se usa en analytics: el texto puede contener nombres.
 *
 * Los id tienen que existir en `HEARD_FROM_WITH_DETAIL` (functions/leads/catalog.js).
 */

export const HEARD_FROM_DETAIL_MAX = 150;

export const HEARD_FROM_DETAIL_IDS = new Set(['recomendacion', 'otro']);

/**
 * Normaliza el detalle recién al validar o enviar: una sola línea, sin controles, bordes recortados
 * y tope de 150. No llamarla mientras la persona escribe (un trim ahí se comería los espacios).
 */
export function sanitizeHeardFromDetail(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, HEARD_FROM_DETAIL_MAX);
}

/**
 * Texto que viaja en el payload junto a `heardFrom`. Vacío si la opción no admite detalle
 * o si, ya normalizado, no quedó nada. Nunca devuelve el texto de otra opción.
 */
export function heardFromDetailForPayload(heardFrom, details) {
  if (!HEARD_FROM_DETAIL_IDS.has(heardFrom)) return '';
  return sanitizeHeardFromDetail(details?.[heardFrom]);
}
