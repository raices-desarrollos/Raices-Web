import { SITE_URL, projects } from '@/content/index';
import { alternatesFor, pageIds, routesByLocale, withTrailingSlash } from './content/locales';

export const dynamic = 'force-static';

const abs = (path) => `${SITE_URL}${withTrailingSlash(path)}`;
const absAlternates = (id, slug) =>
  Object.fromEntries(Object.entries(alternatesFor(id, slug)).map(([lang, path]) => [lang, abs(path)]));

const priority = { home: 1, projects: 0.9, units: 0.8, about: 0.6, contact: 0.7 };

/**
 * Sitemap generado desde `content/locales.js`: cada página aparece en español e inglés con sus
 * hreflang recíprocos. No incluye rutas redirigidas (/ceibo/*), páginas de registro ni la guía
 * "Buying from abroad" (retenida hasta su validación legal).
 */
export default function sitemap() {
  const lastModified = new Date();
  const entries = [];
  for (const locale of ['es', 'en']) {
    const localeRoutes = routesByLocale[locale];
    for (const id of pageIds) {
      entries.push({
        url: abs(localeRoutes[id]),
        lastModified,
        changeFrequency: 'monthly',
        priority: priority[id] ?? 0.7,
        alternates: { languages: absAlternates(id) },
      });
    }
    for (const entry of projects) {
      entries.push({
        url: abs(localeRoutes.project(entry.slug)),
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.9,
        alternates: { languages: absAlternates('project', entry.slug) },
      });
    }
  }
  // La política de privacidad (solo en español, borrador pendiente de revisión legal) no se lista.
  return entries;
}
