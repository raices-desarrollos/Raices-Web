/**
 * Punto único para enchufar analytics más adelante (GA4, Plausible, Meta Pixel…).
 * Hoy no envía nada: solo centraliza los eventos para que el resto del sitio
 * no dependa de ningún proveedor.
 *
 * Para activarlo, definir `window.__raicesTrack` antes de que el sitio hidrate
 * (en `app/layout.jsx`, delante del script de /ceibo/precios) y usarlo dentro de
 * `trackEvent`. Por ejemplo:
 *   window.__raicesTrack = (name, params) => window.plausible?.(name, { props: params });
 *
 * /ceibo/precios navega antes de hidratar, así que llama a `window.__raicesTrack`
 * desde ese script de `<head>`. El resto de los eventos pasa por `trackEvent`,
 * que invoca el mismo hook. Hoy, si el hook no existe, no se envía nada.
 */
export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined') return;
  if (typeof window.__raicesTrack === 'function') {
    window.__raicesTrack(name, params);
  }
  if (process.env.NODE_ENV !== 'production') {
    console.debug('[analytics]', name, params);
  }
}

/** Clic en cualquier enlace a WhatsApp. `source` identifica desde dónde (hero, header, contacto…). */
export function trackWhatsAppClick(source) {
  trackEvent('whatsapp_clicked', { source });
}

/*
 * Eventos del embudo comercial. Regla: los parámetros son solo códigos y slugs (proyecto, origen,
 * motivo de error). Nunca nombre, email, teléfono, mensaje ni autorizaciones de una persona.
 *
 * Hay dos embudos distintos y sus eventos no se mezclan:
 *   - Contacto (una persona pide hablar con nosotros):  contact_form_*
 *   - Registro de interés (deja datos para novedades):   interest_form_*  (+ interest_cta_clicked)
 */

/** Primera interacción con el formulario de contacto. `project`: slug del proyecto o 'general'. */
export function trackContactFormStarted(project) {
  trackEvent('contact_form_started', { project });
}

/** Consulta recibida por el backend (email y/o planilla). */
export function trackContactFormSubmitted(project) {
  trackEvent('contact_form_submitted', { project });
}

/** `reason`: validation | network | server | rate | unconfigured. */
export function trackContactFormError(project, reason) {
  trackEvent('contact_form_error', { project, reason });
}

/** Acceso al enlace de la carpeta de venta. No equivale a una descarga ni a una lectura del PDF. */
export function trackBrochureOpened(project) {
  trackEvent('brochure_opened', { project });
}

/**
 * Acceso al enlace de precios y disponibilidad. No equivale a una consulta ni a una reserva.
 * En /ceibo/precios el script de `<head>` emite el mismo evento antes de hidratar; este helper
 * cubre el reintento si esa redirección no llegó a salir.
 */
export function trackPricesOpened(project) {
  trackEvent('prices_opened', { project });
}

/** Clic en una invitación a registrar interés. `source`: dónde estaba (p. ej. 'project-invite'). */
export function trackInterestCtaClicked(project, source) {
  trackEvent('interest_cta_clicked', { project, source });
}

/**
 * Etapas del registro conversacional. `step`: typologies | purpose | heardFrom | name | contact |
 * consents | thanks. `action`: viewed (se mostró) | completed (se avanzó). Solo slugs, nunca la respuesta
 * ni el detalle libre del origen (puede ser el nombre de quien recomendó el proyecto).
 */
export function trackInterestStep(project, step, action) {
  trackEvent('interest_step', { project, step, action });
}

/** Se cerró la experiencia sin enviar. `step`: la etapa donde estaba. */
export function trackInterestFormClosed(project, step) {
  trackEvent('interest_form_closed', { project, step });
}

/** Primera interacción con el formulario de registro de interés. */
export function trackInterestFormStarted(project) {
  trackEvent('interest_form_started', { project });
}

/** Interés registrado correctamente en el backend. */
export function trackInterestFormSubmitted(project) {
  trackEvent('interest_form_submitted', { project });
}

/** `reason`: validation | network | server | rate | unconfigured. */
export function trackInterestFormError(project, reason) {
  trackEvent('interest_form_error', { project, reason });
}
