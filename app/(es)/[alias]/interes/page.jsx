import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import { BASE, routes } from '@/content/shared';

/**
 * Enlace comercial corto del registro de interés: /ceibo/interes → /ceibo/registro/?utm_source=whatsapp…
 * Con `output: 'export'` no hay redirecciones de servidor: la página lleva un script en línea que
 * navega (`location.replace`) antes de hidratar, sin pantalla intermedia ni entrada en el historial.
 * Los UTM de la campaña se aplican por defecto; si el enlace trae los suyos (p. ej. `utm_content`),
 * esos tienen prioridad. La ruta /ceibo/registro no se toca.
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
  const script = `(function(){var q=new URLSearchParams(${JSON.stringify(defaults)});new URLSearchParams(location.search).forEach(function(v,k){q.set(k,v)});location.replace(${JSON.stringify(target)}+'?'+q.toString()+location.hash)})()`;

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
