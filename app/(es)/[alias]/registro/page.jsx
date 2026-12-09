import { notFound } from 'next/navigation';
import { projects } from '@/content/projects';
import ProjectPageBody from '../../../components/ProjectPageBody';

/**
 * Registro de interés: /ceibo/registro. Es la página del proyecto con el registro conversacional ya
 * abierto como modal; se abre directo desde un enlace de WhatsApp o Instagram, sin pasos previos.
 */
const withInterest = projects.filter((entry) => entry.lead?.alias);

export const dynamicParams = false;

export function generateStaticParams() {
  return withInterest.map((entry) => ({ alias: entry.lead.alias }));
}

const find = async (params) => {
  const { alias } = await params;
  return withInterest.find((entry) => entry.lead.alias === alias);
};

export async function generateMetadata({ params }) {
  const entry = await find(params);
  if (!entry) return {};
  const { title, description } = entry.lead.seo;
  return {
    title: { absolute: `${title} | Raíces Developers` },
    description,
    // Pantalla de formulario: se comparte por enlace directo, no hace falta que la indexe un buscador.
    robots: { index: false, follow: true },
    openGraph: {
      title,
      description,
      images: [{ url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: entry.cover.alt }],
    },
  };
}

export default async function InterestPage({ params }) {
  const entry = await find(params);
  if (!entry) notFound();
  return <ProjectPageBody entry={entry} initialInterestOpen />;
}
