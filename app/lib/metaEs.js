import { esEnPairs, metaEs } from '../content/es';
import { brand } from '@/content/shared';

const toEn = Object.fromEntries(esEnPairs);

/** Metadata de una página comercial en español, con hreflang cuando existe la versión en inglés. */
export function pageMetaEs(key, path) {
  const meta = metaEs[key];
  const en = toEn[path];
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: {
      canonical: path,
      ...(en && { languages: { 'es-AR': path, en, 'x-default': en } }),
    },
    openGraph: { type: 'website', locale: 'es_AR', url: path, siteName: brand.name, title: meta.title, description: meta.description },
  };
}
