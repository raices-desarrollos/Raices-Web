/**
 * Enlaces cortos de campaña. Se comparten por Instagram y WhatsApp para no mostrar
 * una URL larga. La fuente es esta lista; `vercel.json` repite las mismas redirecciones
 * (302) y `short-links.test.mjs` falla si se apartan.
 *
 * No son páginas: Vercel responde antes de servir el export, así que no hay visita,
 * ni evento, ni pantalla intermedia. El destino es una ruta que ya existe.
 * Para otra campaña, agregar un objeto acá y el mismo redirect en `vercel.json`.
 */

export const UTM_PARAM_ORDER = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

export const SHORT_LINKS = [
  {
    source: '/ig',
    pathname: '/',
    utm: {
      utm_source: 'instagram',
      utm_medium: 'social',
      utm_campaign: 'raices_institucional',
      utm_content: 'bio_home',
    },
  },
  {
    source: '/wa/brochure',
    pathname: '/ceibo/brochure',
    utm: {
      utm_source: 'whatsapp',
      utm_medium: 'direct',
      utm_campaign: 'ceibo_lanzamiento_dic_2026',
      utm_content: 'envio_directo_brochure',
    },
  },
  {
    source: '/wa/precios',
    pathname: '/ceibo/precios',
    utm: {
      utm_source: 'whatsapp',
      utm_medium: 'direct',
      utm_campaign: 'ceibo_lanzamiento_dic_2026',
      utm_content: 'envio_directo_precios',
    },
  },
  {
    source: '/wa/interes',
    pathname: '/ceibo/interes',
    utm: {
      utm_source: 'whatsapp',
      utm_medium: 'direct',
      utm_campaign: 'ceibo_lanzamiento_dic_2026',
      utm_content: 'envio_directo_interes',
    },
  },
  {
    source: '/wa/web',
    pathname: '/',
    utm: {
      utm_source: 'whatsapp',
      utm_medium: 'direct',
      utm_campaign: 'raices_institucional',
      utm_content: 'envio_directo_home',
    },
  },
];

/** Ruta del sitio, con la barra final que usa el export, más los UTM de la campaña. */
export function shortLinkHref(link) {
  const path = link.pathname === '/' ? '/' : `${String(link.pathname).replace(/\/+$/, '')}/`;
  const params = new URLSearchParams();
  for (const key of UTM_PARAM_ORDER) {
    if (link.utm?.[key]) params.set(key, link.utm[key]);
  }
  return `${path}?${params.toString()}`;
}

/**
 * 302 con y sin barra final. El destino ya trae la barra, así no hay un segundo
 * redirect del `trailingSlash` que pueda reordenar la query.
 */
export function shortLinkRedirects(links = SHORT_LINKS) {
  return links.flatMap((link) => {
    const destination = shortLinkHref(link);
    const bare = String(link.source).replace(/\/+$/, '');
    return [bare, `${bare}/`].map((source) => ({
      source,
      destination,
      statusCode: 302,
    }));
  });
}
