/**
 * Destino de la carpeta de venta. Solo se aceptan enlaces https de estos dominios (o el PDF propio
 * del sitio): el destino sale de la configuración del build, nunca de un parámetro del visitante.
 */
const ALLOWED_HOSTS = ['drive.google.com', 'docs.google.com'];

export function resolveBrochureDestination(configured: string | undefined, fallback: string): string {
  const value = (configured || '').trim();
  if (!value) return fallback;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Enlace de brochure inválido: "${value}". Debe ser una URL https completa.`);
  }
  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.includes(url.hostname)) {
    throw new Error(
      `Enlace de brochure no permitido (${url.hostname}). Dominios aceptados: ${ALLOWED_HOSTS.join(', ')}.`,
    );
  }
  return url.toString();
}
