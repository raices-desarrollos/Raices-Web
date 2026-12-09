import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import BrochureRedirect from '../../../components/BrochureRedirect';

/** Una página por proyecto con `brochure.alias`: /ceibo/brochure → carpeta de venta de Ceibo Vidal. */
const withBrochure = projects.filter((entry) => entry.brochure?.alias);

export const dynamicParams = false;

export function generateStaticParams() {
  return withBrochure.map((entry) => ({ alias: entry.brochure.alias }));
}

const find = async (params) => {
  const { alias } = await params;
  return withBrochure.find((entry) => entry.brochure.alias === alias);
};

export async function generateMetadata({ params }) {
  const entry = await find(params);
  if (!entry) return {};
  // Se comparte por WhatsApp/Instagram: el título y la imagen son la vista previa del enlace.
  return {
    title: { absolute: `Carpeta de venta · ${entry.name}` },
    description: `Carpeta de venta de ${entry.name}.`,
    robots: { index: false, follow: false },
    openGraph: {
      title: `Carpeta de venta · ${entry.name}`,
      description: `Carpeta de venta de ${entry.name}.`,
      images: [{ url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: entry.cover.alt }],
    },
  };
}

export default async function BrochurePage({ params }) {
  const entry = await find(params);
  if (!entry) notFound();
  const { destination } = entry.brochure;

  return (
    <section className="section contact-section" aria-labelledby="brochure-title">
      <div className="contact-copy">
        <p className="kicker">Carpeta de venta</p>
        <h1 id="brochure-title" className="contact-title">
          {entry.name}.
        </h1>
        <p role="status">Abriendo la carpeta de venta…</p>
        <div className="contact-actions">
          <a className="button button-fill button-large" href={destination}>
            Abrir carpeta de venta
          </a>
        </div>
      </div>
      <BrochureRedirect project={entry.slug} destination={destination} />
    </section>
  );
}
