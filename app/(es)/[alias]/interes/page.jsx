import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import { BASE, routes } from '@/content/shared';

/**
 * Enlace comercial corto del registro de interés: /ceibo/interes → /ceibo/registro/?utm_source=whatsapp…
 * Con `output: 'export'` no hay redirecciones de servidor: la página lleva un script en línea que
 * navega (`location.replace`) antes de hidratar, sin pantalla intermedia ni entrada en el historial.
 * Los UTM de WhatsApp se usan solo si esta pestaña no tiene atribución guardada y el enlace
 * no trae los suyos. Un parámetro explícito pisa al guardado y al valor por defecto. La ruta
 * /ceibo/registro no se toca.
 */
const withShortLink = projects.filter((entry) => entry.lead?.shortLink);

export const dynamicParams = false;

export function generateStaticParams() {
  return withShortLink.map((entry) => ({ alias: entry.lead.alias }));
}

const find = async (params) => {
  const { alias } = await params;
  return withShortLink.find((entry) => entry.lead.alias === alias);
};

export async function generateMetadata({ params }) {
  const entry = await find(params);
  if (!entry) return {};
  const { title, description } = entry.lead.seo;
  // Los rastreadores de WhatsApp no ejecutan JavaScript: la vista previa sale de estas etiquetas.
  return {
    title: { absolute: `${title} | Raíces Developers` },
    description,
    robots: { index: false, follow: true },
    openGraph: {
      title,
      description,
      images: [{ url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: entry.cover.alt }],
    },
  };
}

export default async function InterestShortLinkPage({ params }) {
  const entry = await find(params);
  if (!entry) notFound();
  const target = `${BASE}${routes.interest(entry.lead.alias)}/`;
  const defaults = entry.lead.shortLink.utm;
  const fallback = `${target}?${new URLSearchParams(defaults).toString()}`;
  // Defaults solo como respaldo. Lo guardado en la pestaña tiene prioridad sobre ellos,
  // y los utm_* de esta URL tienen prioridad sobre los dos. No se reenvían otros parámetros.
  const script = `(function(){var defaults=${JSON.stringify(defaults)};var keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];var incoming=new URLSearchParams(location.search);var explicit={};keys.forEach(function(k){var v=incoming.get(k);if(v)explicit[k]=v});var stored={};try{var saved=JSON.parse(sessionStorage.getItem('raices-attribution')||'null');if(saved&&saved.utm)keys.forEach(function(k){if(saved.utm[k])stored[k]=saved.utm[k]})}catch(e){}var base=Object.keys(stored).length?stored:defaults;var q=new URLSearchParams();keys.forEach(function(k){var v=explicit[k]||base[k];if(v)q.set(k,v)});location.replace(${JSON.stringify(target)}+'?'+q.toString()+(location.hash||''))})()`;

  return (
    <section className="section contact-section" aria-label="Registro de interés">
      <script dangerouslySetInnerHTML={{ __html: script }} />
      <noscript>
        <a className="button button-fill button-large" href={fallback}>
          Registrar mi interés
        </a>
      </noscript>
    </section>
  );
}
