import { notFound } from 'next/navigation';
import { getProject, projects } from '@/content/projects';
import ProjectPageBody from '../../components/ProjectPageBody';

/** Export estático: una carpeta por proyecto definido en `projects`. */
export function generateStaticParams() {
  return projects.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const entry = getProject(slug);
  if (!entry) return {};
  return {
    title: { absolute: entry.seo.title },
    description: entry.seo.description,
    alternates: {
      canonical: entry.pageCanonical,
      ...(entry.slug === 'ceibo-vidal' && {
        languages: { 'es-AR': entry.pageCanonical, en: '/en/building/', 'x-default': '/en/building/' },
      }),
    },
    openGraph: {
      url: entry.pageCanonical,
      title: entry.seo.ogTitle,
      description: entry.seo.description,
      images: [{ url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: entry.cover.alt }],
    },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const entry = getProject(slug);
  if (!entry) notFound();

  return <ProjectPageBody entry={entry} />;
}
