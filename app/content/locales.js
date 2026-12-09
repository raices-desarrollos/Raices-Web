/**
 * Arquitectura de idiomas del sitio (Español en la raíz, English bajo /en/).
 *
 * Única fuente de verdad de la correspondencia entre páginas: cada fila es una página y tiene su
 * ruta en los dos idiomas. De acá salen el selector de idioma (Header), los hreflang, el sitemap
 * y los enlaces internos de cada idioma. Para sumar una página: agregar una fila y crear el
 * archivo `page.jsx` en cada árbol (ver docs/RAICES_DESIGN_SYSTEM.md, sección "Idiomas").
 *
 * Es un módulo liviano (sin contenido) para poder importarlo desde componentes de cliente.
 * Las rutas no llevan barra final: `next/link` y `trailingSlash: true` la agregan.
 */

export const LOCALES = ['es', 'en'];
export const DEFAULT_LOCALE = 'es';

/** [id, ruta en español, ruta en inglés]. */
const PAGES = [
  ['home', '/', '/en'],
  ['projects', '/proyectos', '/en/projects'],
  ['about', '/nosotros', '/en/about'],
  ['contact', '/contacto', '/en/contact'],
  ['units', '/unidades', '/en/units'],
  ['payment', '/formas-de-pago', '/en/payment-plan'],
  ['howToBuy', '/como-comprar', '/en/how-to-buy'],
  ['expenses', '/expensas', '/en/building-expenses'],
  ['market', '/mercado-saavedra', '/en/saavedra'],
  ['faq', '/preguntas-frecuentes', '/en/faq'],
];

const PROJECT_PREFIX = { es: '/proyectos', en: '/en/projects' };

/** Alias cortos de enlaces compartibles (/ceibo/registro, /en/ceibo/register) → slug del proyecto. */
const ALIAS_TO_SLUG = { ceibo: 'ceibo-vidal' };

/**
 * Rutas por idioma: `routesByLocale.en.units === '/en/units'`.
 * @typedef {{ home: string, projects: string, about: string, contact: string, units: string, payment: string,
 *   howToBuy: string, expenses: string, market: string, faq: string, project: (slug: string) => string,
 *   interest: (alias: string) => string }} LocaleRoutes
 * @type {{ es: LocaleRoutes, en: LocaleRoutes }}
 */
export const routesByLocale = {
  es: {
    ...Object.fromEntries(PAGES.map(([id, es]) => [id, es])),
    project: (slug) => `${PROJECT_PREFIX.es}/${slug}`,
    interest: (alias) => `/${alias}/registro`,
  },
  en: {
    ...Object.fromEntries(PAGES.map(([id, , en]) => [id, en])),
    project: (slug) => `${PROJECT_PREFIX.en}/${slug}`,
    interest: (alias) => `/en/${alias}/register`,
  },
};

/** @type {LocaleRoutes} */
export const routesEs = routesByLocale.es;
/** @type {LocaleRoutes} */
export const routesEn = routesByLocale.en;

export const withTrailingSlash = (path) => (path.endsWith('/') ? path : `${path}/`);
const stripSlash = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

export function localeOfPath(pathname = '/') {
  const path = stripSlash(pathname);
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'es';
}

/** Identifica la página de una ruta: { id, slug? } o null si no tiene equivalente en el otro idioma. */
function identify(pathname) {
  const path = stripSlash(pathname);
  const locale = localeOfPath(path);
  const byId = PAGES.find(([, es, en]) => (locale === 'en' ? en : es) === path);
  if (byId) return { id: byId[0], locale };
  const prefix = PROJECT_PREFIX[locale];
  if (path.startsWith(`${prefix}/`)) {
    const slug = path.slice(prefix.length + 1);
    if (slug && !slug.includes('/')) return { id: 'project', slug, locale };
  }
  // Registro de interés: /ceibo/registro (/ceibo/interes es su enlace corto) ↔ /en/ceibo/register.
  // Es una pantalla propia con equivalente en cada idioma, para que el selector no saque a la persona del flujo.
  const alias =
    locale === 'en' ? path.match(/^\/en\/([^/]+)\/register$/) : path.match(/^\/([^/]+)\/(?:registro|interes)$/);
  if (alias && ALIAS_TO_SLUG[alias[1]]) return { id: 'register', alias: alias[1], locale };
  return null;
}

/** Ruta equivalente en el idioma `target`, con barra final. `null` si la página no tiene equivalente. */
export function counterpartPath(pathname, target) {
  const page = identify(pathname);
  if (!page) return null;
  const routes = routesByLocale[target];
  let path;
  if (page.id === 'project') path = routes.project(page.slug);
  else if (page.id === 'register') path = routes.interest(page.alias);
  else path = routes[page.id];
  return withTrailingSlash(path);
}

/**
 * Destino del selector de idioma: la página equivalente. Si la ruta actual no tiene par
 * (p. ej. /privacidad/, que existe solo en español), vuelve a la home del idioma elegido.
 */
export function switchPath(pathname, target) {
  return counterpartPath(pathname, target) ?? withTrailingSlash(routesByLocale[target].home);
}

/** hreflang de una página: { 'es-AR', en, 'x-default' } con rutas absolutas del sitio (sin basePath). */
export function alternatesFor(id, slug) {
  const es = withTrailingSlash(id === 'project' ? routesEs.project(slug) : routesEs[id]);
  const en = withTrailingSlash(id === 'project' ? routesEn.project(slug) : routesEn[id]);
  return { 'es-AR': es, en, 'x-default': es };
}

/** Todas las páginas con equivalente en los dos idiomas (sin los proyectos, que salen del registro). */
export const pageIds = PAGES.map(([id]) => id);
