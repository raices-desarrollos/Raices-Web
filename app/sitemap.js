import { SITE_URL, projects, routes } from '@/content/index';
import { routesEn, enToEs, esToEn } from './content/en';
import { routesEs } from './content/es';

export const dynamic = 'force-static';

const url = (path) => `${SITE_URL}${path === '/' ? '/' : `${path}/`}`;

export default function sitemap() {
  const lastModified = new Date();
  return [
    { url: url(routes.home), lastModified, changeFrequency: 'monthly', priority: 1 },
    { url: url(routes.projects), lastModified, changeFrequency: 'monthly', priority: 0.9 },
    ...projects.map((entry) => ({
      url: url(routes.project(entry.slug)),
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    })),
    { url: url(routes.about), lastModified, changeFrequency: 'yearly', priority: 0.6 },
    { url: url(routes.contact), lastModified, changeFrequency: 'yearly', priority: 0.7 },
    { url: url(routes.privacy), lastModified, changeFrequency: 'yearly', priority: 0.2 },
    // Páginas comerciales en español. hreflang con su par en inglés.
    ...Object.values(routesEs).map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: path === routesEs.prices ? 0.9 : 0.7,
      ...(esToEn[path] && {
        alternates: { languages: { 'es-AR': `${SITE_URL}${path}`, en: `${SITE_URL}${esToEn[path]}` } },
      }),
    })),
    // Sitio en inglés. hreflang solo donde existe la versión en español.
    ...Object.values(routesEn).map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: path === routesEn.home || path === routesEn.prices ? 0.9 : 0.7,
      ...(enToEs[path] && {
        alternates: { languages: { en: `${SITE_URL}${path}`, 'es-AR': `${SITE_URL}${enToEs[path]}` } },
      }),
    })),
  ];
}
