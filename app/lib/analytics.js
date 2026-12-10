/**
 * Único punto de medición del sitio. Los componentes llaman a estos helpers;
 * el envío a GA4 vive en `window.__raicesTrack`, definido en el `<head>`
 * (`analytics-inline.js`) antes de las redirecciones comerciales.
 *
 * Sin Measurement ID, sin consentimiento o fuera de producción, el hook no carga
 * gtag ni envía hits. Los parámetros se filtran ahí: nunca nombre, email, teléfono,
 * mensaje ni ids de lead.
 *
 * Catálogo y la configuración de la consola: docs/ANALYTICS_SYSTEM.md.
 */

const sentOnce = new Set();

export function trackEvent(name, params = {}, transport) {
  if (typeof window === 'undefined') return;
  if (typeof window.__raicesTrack === 'function') window.__raicesTrack(name, params, transport);
}

/** Visita o navegación interna. El `<head>` no manda page_view automático (`send_page_view: false`). */
export function trackPageView() {
  trackEvent('page_view', {});
}

export function trackWhatsAppClick(source) {
  trackEvent('whatsapp_clicked', { source });
}

export function trackEmailClick(source) {
  trackEvent('email_clicked', { source });
}

/** La ficha de tipología quedó a la vista. `typology` es el id de la unidad (monoambiente, dos-ambientes, tres-ambientes). */
export function trackTypologyViewed(typology) {
  trackEvent('typology_viewed', { typology });
}

export function trackContactFormStarted(project) {
  trackEvent('contact_form_started', { project, form_type: 'contact' });
}

/**
 * Consulta confirmada por el backend. `submissionId` solo deduplica en esta pestaña:
 * no se envía a Google. También emite `generate_lead` una sola vez por ese envío.
 */
export function trackContactFormSubmitted(project, submissionId) {
  const key = `contact:${submissionId || ''}`;
  if (!submissionId || sentOnce.has(key)) return;
  sentOnce.add(key);
  trackEvent('contact_form_submitted', { project, form_type: 'contact' });
  trackEvent('generate_lead', { project, form_type: 'contact' });
}

export function trackContactFormError(project, reason) {
  trackEvent('contact_form_error', { project, form_type: 'contact', reason });
}

/** Acceso a la carpeta de venta. `transport` permite beacon + callback en la redirección. */
export function trackBrochureOpened(project, transport) {
  trackEvent('brochure_opened', { project }, transport);
}

/** Acceso a precios y disponibilidad. No es una consulta ni una reserva. */
export function trackPricesOpened(project, transport) {
  trackEvent('prices_opened', { project }, transport);
}

export function trackInterestCtaClicked(project, source) {
  trackEvent('interest_cta_clicked', { project, source });
}

/**
 * Etapa del registro. `action: 'completed'` emite `interest_form_step_completed` una vez
 * por etapa (el llamador también evita repetirla al volver atrás). `viewed` no se envía:
 * el embudo se arma con el inicio, las etapas completadas y el envío.
 */
export function trackInterestStep(project, step, action) {
  if (action !== 'completed') return;
  trackEvent('interest_form_step_completed', { project, form_type: 'interest', step });
}

/** Cierre del modal sin enviar. No se usa para calcular abandono. */
export function trackInterestFormClosed(project, step) {
  trackEvent('interest_form_closed', { project, form_type: 'interest', step });
}

export function trackInterestFormStarted(project) {
  trackEvent('interest_form_started', { project, form_type: 'interest' });
}

/** Registro confirmado por el backend. Equivale al evento pedido `interest_form_completed`. */
export function trackInterestFormSubmitted(project, submissionId) {
  const key = `interest:${submissionId || ''}`;
  if (!submissionId || sentOnce.has(key)) return;
  sentOnce.add(key);
  trackEvent('interest_form_submitted', { project, form_type: 'interest' });
  trackEvent('generate_lead', { project, form_type: 'interest' });
}

export function trackInterestFormError(project, reason) {
  trackEvent('interest_form_error', { project, form_type: 'interest', reason });
}
