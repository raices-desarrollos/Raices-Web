/**
 * Destino de la lista de precios. Solo se acepta un https de ChatGPT Sites: el destino sale de
 * la configuración del build, nunca de un parámetro del visitante.
 */
const ALLOWED_SUFFIX = '.chatgpt.site';

export function resolvePricesDestination(configured: string | undefined): string {
  const value = (configured || '').trim();
  if (!value) {
    throw new Error(
      'Falta NEXT_PUBLIC_CEIBO_VIDAL_PRICES_URL. Debe ser la URL https de la lista de precios.',
    );
  }
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Enlace de precios inválido: "${value}". Debe ser una URL https completa.`);
  }
  const allowed = url.hostname === 'chatgpt.site' || url.hostname.endsWith(ALLOWED_SUFFIX);
  if (url.protocol !== 'https:' || url.username || url.password || !allowed) {
    throw new Error(
      `Enlace de precios no permitido (${url.hostname || value}). El dominio debe ser chatgpt.site.`,
    );
  }
  return url.toString();
}
