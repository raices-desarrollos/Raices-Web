import { trackBrochureOpened } from './analytics.js';

/**
 * El botón «Ver carpeta de venta» abre `/ceibo/brochure` en otra pestaña (`rel="noopener"`).
 * Esa pestaña no hereda el `sessionStorage` del modo debug y redirige a Drive enseguida,
 * así que el hit se pierde o llega sin `_dbg`. El clic se mide en la pestaña actual, donde
 * gtag ya está cargado. La pestaña nueva ve esta marca y no vuelve a emitir el evento.
 */
export const BROCHURE_OPENED_KEY = 'raices-brochure-opened-at';
export const BROCHURE_OPENED_WINDOW_MS = 5000;

export function noteBrochureOpen(project) {
  if (typeof window === 'undefined') return;
  if (window.__raicesReadConsent?.() !== 'granted') return;
  trackBrochureOpened(project);
  try {
    window.localStorage.setItem(BROCHURE_OPENED_KEY, String(Date.now()));
  } catch {
    // Sin almacenamiento, la pestaña nueva mide la apertura. Puede duplicarse solo en ese caso.
  }
}
