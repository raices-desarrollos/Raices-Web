/**
 * Reglas puras de analítica (sin `window`). Las usa el cliente y las pruebas.
 * El script de `<head>` repite el mismo filtro con estas listas, porque tiene que
 * correr antes de hidratar en las redirecciones. Ver `analytics-inline.js`.
 */

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';
export const CONSENT_STORAGE_KEY = 'raices-analytics-consent';
export const PRODUCTION_HOSTS = ['www.raices.dev', 'raices.dev'];

export const analyticsConfig = {
  measurementId: GA_MEASUREMENT_ID,
  consentKey: CONSENT_STORAGE_KEY,
  productionHosts: PRODUCTION_HOSTS,
  allowNonProduction: process.env.NEXT_PUBLIC_GA_ALLOW_NON_PRODUCTION === '1',
  debug: process.env.NODE_ENV !== 'production',
  basePath: (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, ''),
};

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

/** Slugs del sitio → valor de baja cardinalidad que viaja a GA4. */
export const PROJECT_MAP = {
  'ceibo-vidal': 'ceibo_vidal',
  ceibo_vidal: 'ceibo_vidal',
  ceibo: 'ceibo_vidal',
  general: 'institutional',
  institucional: 'institutional',
  institutional: 'institutional',
};

export const TYPOLOGY_MAP = {
  monoambiente: 'monoambiente',
  'dos-ambientes': 'dos_ambientes',
  'tres-ambientes': 'tres_ambientes',
};

export const STEP_MAP = {
  typologies: 'typologies',
  purpose: 'purpose',
  heardfrom: 'heard_from',
  heard_from: 'heard_from',
  name: 'name',
  contact: 'contact',
  consents: 'consents',
};

export const STEP_NUMBER = {
  typologies: 1,
  purpose: 2,
  heard_from: 3,
  name: 4,
  contact: 5,
  consents: 6,
};

export const ALLOW = {
  event: [
    'page_view',
    'brochure_opened',
    'prices_opened',
    'whatsapp_clicked',
    'email_clicked',
    'typology_viewed',
    'interest_cta_clicked',
    'interest_form_started',
    'interest_form_step_completed',
    'interest_form_submitted',
    'interest_form_closed',
    'interest_form_error',
    'contact_form_started',
    'contact_form_submitted',
    'contact_form_error',
    'generate_lead',
  ],
  project: ['ceibo_vidal', 'institutional'],
  form_type: ['contact', 'interest'],
  step_name: ['typologies', 'purpose', 'heard_from', 'name', 'contact', 'consents'],
  typology: ['monoambiente', 'dos_ambientes', 'tres_ambientes'],
  cta_location: [
    'floating',
    'menu',
    'hero-contact',
    'contact',
    'contact-phone',
    'contact-email',
    'project-contact',
    'footer',
    'privacy',
    'lead-unavailable',
    'lead-confirmation',
    'lead-error',
    'projects-card',
    'project-invite',
    'cta-es',
    'cta-en',
  ],
  page_type: [
    'home',
    'projects',
    'project',
    'about',
    'contact',
    'units',
    'payment',
    'how_to_buy',
    'expenses',
    'market',
    'faq',
    'privacy',
    'interest',
    'brochure',
    'prices',
    'other',
  ],
  language: ['es', 'en'],
  reason: ['validation', 'network', 'server', 'rate', 'unconfigured'],
};

const EMAIL = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE = /\+?\d[\d\s().-]{6,}\d/;

export function looksPersonal(value) {
  const text = String(value || '');
  if (EMAIL.test(text)) return true;
  const digits = text.replace(/\D/g, '');
  return digits.length >= 8 && PHONE.test(text);
}

export function mapProject(value) {
  const key = String(value || '').trim().toLowerCase().replace(/\s+/g, '_');
  return PROJECT_MAP[key] || PROJECT_MAP[key.replace(/_/g, '-')] || '';
}

function pick(list, value) {
  const text = String(value || '').trim();
  return list.includes(text) ? text : '';
}

export function sanitizeUtmValue(value) {
  const text = String(value || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  if (!text || looksPersonal(text) || !/^[a-zA-Z0-9._~+-]{1,80}$/.test(text)) return '';
  return text;
}

export function normalizePath(pathname, basePath = '') {
  let path = String(pathname || '/').split('?')[0].split('#')[0];
  path = path.replace(/\/index\.html$/, '').replace(/\/+$/, '');
  const base = String(basePath || '').replace(/\/$/, '');
  if (base && (path === base || path.startsWith(`${base}/`))) path = path.slice(base.length);
  return path || '/';
}

export function isInstantRedirectPath(pathname, basePath = '') {
  return /^\/[^/]+\/(precios|brochure|interes)$/.test(normalizePath(pathname, basePath));
}

export function pageContextFromPath(pathname, basePath = '') {
  const path = normalizePath(pathname, basePath);
  const language = path === '/en' || path.startsWith('/en/') ? 'en' : 'es';
  let page_type = 'other';
  let project = 'institutional';

  if (path === '/' || path === '/en') page_type = 'home';
  else if (path === '/proyectos' || path === '/en/projects') page_type = 'projects';
  else if (/^\/proyectos\/[^/]+$/.test(path) || /^\/en\/projects\/[^/]+$/.test(path)) {
    page_type = 'project';
    project = mapProject(path.split('/').pop()) || 'institutional';
  } else if (path === '/nosotros' || path === '/en/about') page_type = 'about';
  else if (path === '/contacto' || path === '/en/contact') page_type = 'contact';
  else if (path === '/unidades' || path === '/en/units') page_type = 'units';
  else if (path === '/formas-de-pago' || path === '/en/payment-plan') page_type = 'payment';
  else if (path === '/como-comprar' || path === '/en/how-to-buy') page_type = 'how_to_buy';
  else if (path === '/expensas' || path === '/en/building-expenses') page_type = 'expenses';
  else if (path === '/mercado-saavedra' || path === '/en/saavedra') page_type = 'market';
  else if (path === '/preguntas-frecuentes' || path === '/en/faq') page_type = 'faq';
  else if (path === '/privacidad' || path === '/en/privacy') page_type = 'privacy';
  else if (/^\/[^/]+\/registro$/.test(path) || /^\/en\/[^/]+\/register$/.test(path)) {
    page_type = 'interest';
    project = mapProject(path.split('/')[language === 'en' ? 2 : 1]) || 'ceibo_vidal';
  } else if (/^\/[^/]+\/brochure$/.test(path)) {
    page_type = 'brochure';
    project = mapProject(path.split('/')[1]) || 'ceibo_vidal';
  } else if (/^\/[^/]+\/precios$/.test(path)) {
    page_type = 'prices';
    project = mapProject(path.split('/')[1]) || 'ceibo_vidal';
  } else if (/^\/[^/]+\/interes$/.test(path)) {
    page_type = 'interest';
    project = mapProject(path.split('/')[1]) || 'ceibo_vidal';
  }

  return { language, page_type, project, page_path: path };
}

export function publicPageLocation(href) {
  let url;
  try {
    url = new URL(href);
  } catch {
    return '';
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
  const keep = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = sanitizeUtmValue(url.searchParams.get(key));
    if (value) keep.set(key, value);
  }
  const query = keep.toString();
  return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`;
}

export function publicReferrer(referrer) {
  if (!referrer) return '';
  try {
    const url = new URL(referrer);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    if (looksPersonal(url.pathname)) return url.origin;
    return `${url.origin}${url.pathname}`;
  } catch {
    return '';
  }
}

export function transportAllowed(hostname, config = analyticsConfig) {
  if (!config.measurementId) return false;
  if (config.productionHosts.includes(hostname)) return true;
  return Boolean(config.allowNonProduction);
}

function cleanText(value, max) {
  const text = String(value || '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
  if (!text || looksPersonal(text)) return '';
  return text;
}

/**
 * Devuelve `{ name, params }` listo para GA4, o `null` si el evento no está en el catálogo.
 * Ignora cualquier campo que no esté en la lista (nombre, email, teléfono, mensaje, ids de lead).
 * `debug_mode` tampoco pasa por acá: lo agrega el script del head, solo en la pestaña que entró con `?ga_debug=1`.
 */
export function buildSafeEvent(name, params = {}) {
  if (!ALLOW.event.includes(name)) return null;
  const source = params && typeof params === 'object' ? params : {};
  const out = {};

  const project = mapProject(source.project);
  if (project) out.project = project;

  const formType = pick(ALLOW.form_type, source.form_type);
  if (formType) out.form_type = formType;

  const stepName = STEP_MAP[String(source.step_name || source.step || '').trim().toLowerCase()] || '';
  if (stepName && ALLOW.step_name.includes(stepName)) {
    out.step_name = stepName;
    out.step_number = STEP_NUMBER[stepName];
  }

  const typology = TYPOLOGY_MAP[String(source.typology || '').trim().toLowerCase()] || '';
  if (typology && ALLOW.typology.includes(typology)) out.typology = typology;

  const cta = pick(ALLOW.cta_location, source.cta_location || source.source);
  if (cta) out.cta_location = cta;

  const language = pick(ALLOW.language, source.language);
  if (language) out.language = language;

  const pageType = pick(ALLOW.page_type, source.page_type);
  if (pageType) out.page_type = pageType;

  if (String(name).endsWith('_error')) {
    const reason = pick(ALLOW.reason, source.reason);
    if (reason) out.reason = reason;
  }

  const pagePath = cleanText(source.page_path, 180);
  if (pagePath.startsWith('/') && !pagePath.includes('?') && !pagePath.includes('#')) out.page_path = pagePath;

  const pageLocation = cleanText(source.page_location, 300);
  if (pageLocation.startsWith('https://') || pageLocation.startsWith('http://')) out.page_location = pageLocation;

  const pageTitle = cleanText(source.page_title, 120);
  if (pageTitle) out.page_title = pageTitle;

  const pageReferrer = cleanText(source.page_referrer, 300);
  if (pageReferrer.startsWith('https://') || pageReferrer.startsWith('http://')) out.page_referrer = pageReferrer;

  return { name, params: out };
}
