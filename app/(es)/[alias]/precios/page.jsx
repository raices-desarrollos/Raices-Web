import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import PricesRedirect from '../../../components/PricesRedirect';

/**
 * Enlace comercial corto: /ceibo/precios → lista de precios y disponibilidad.
 * Con `output: 'export'` no hay redirección de servidor. El script de `<head>` (layout) hace
 * `location.replace` antes del primer pintado; este componente es el respaldo. Los `utm_*` de
 * la visita se reenvían al destino. La ruta se exporta con barra final (`trailingSlash`).
 */
const withPrices = projects.filter((entry) => entry.prices?.alias && entry.prices.destination);

export const dynamicParams = false;

export function generateStaticParams() {
  return withPrices.map((entry) => ({ alias: entry.prices.alias }));
}

const find = async (params) => {
  const { alias } = await params;
  return withPrices.find((entry) => entry.prices.alias === alias);
};

export async function generateMetadata({ params }) {
  const entry = await find(params);
  if (!entry) return {};
  const title = `Precios y disponibilidad · ${entry.name}`;
  const description = `Precios y disponibilidad de ${entry.name}.`;
  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      images: [{ url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: entry.cover.alt }],
    },
  };
}

export default async function PricesPage({ params }) {
  const entry = await find(params);
  if (!entry) notFound();
  const { destination, label } = entry.prices;

  return (
    <section className="section contact-section" aria-label="Precios y disponibilidad">
      <PricesRedirect project={entry.slug} destination={destination} />
      <noscript>
        <a className="button button-fill button-large" href={destination}>
          {label}
        </a>
      </noscript>
    </section>
  );
}
