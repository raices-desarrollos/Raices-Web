import { brand } from '@/content/shared';
import { alternatesFor, withTrailingSlash } from '../content/locales';
import { getContent } from '../content/i18n';

/**
 * Metadata de una página en un idioma: título, descripción, canonical propio y hreflang hacia el
 * equivalente (más x-default → español). Las páginas con par ES/EN usan esto; `id` es el de la tabla
 * de `content/locales.js`. Para un proyecto, pasar `slug`.
 */
export function pageMeta(locale, id, { title, description, ogTitle, slug, images } = {}) {
  const content = getContent(locale);
  const path = withTrailingSlash(id === 'project' ? content.routes.project(slug) : content.routes[id]);
  const meta = {
    ...(title && { title: { absolute: title } }),
    ...(description && { description }),
    alternates: { canonical: path, languages: alternatesFor(id, slug) },
    openGraph: {
      type: 'website',
      locale: content.ogLocale,
      alternateLocale: [locale === 'en' ? 'es_AR' : 'en_US'],
      url: path,
      siteName: brand.name,
      ...((ogTitle || title) && { title: ogTitle || title }),
      ...(description && { description }),
      ...(images && { images }),
    },
  };
  return meta;
}
