import { enToEs, metaEn } from '../content/en';
import { brand } from '@/content/shared';

/** Metadata de una página en inglés, con hreflang cuando existe la versión en español. */
export function pageMetaEn(key, path) {
  const meta = metaEn[key];
  const es = enToEs[path];
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: path,
      ...(es && { languages: { en: path, 'es-AR': es, 'x-default': path } }),
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      alternateLocale: ['es_AR'],
      url: path,
      siteName: brand.name,
      title: meta.title,
      description: meta.description,
    },
  };
}
