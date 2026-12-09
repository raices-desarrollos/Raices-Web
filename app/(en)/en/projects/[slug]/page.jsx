import { notFound } from 'next/navigation';
import { getContent } from '@/content/i18n';
import { ProjectDetailPage } from '../../../../components/pages/Institutional';
import { pageMeta } from '../../../../lib/meta';

const LOCALE = 'en';

/** Export estático: una carpeta por proyecto definido en el registro del idioma. */
export function generateStaticParams() {
  return getContent(LOCALE).projects.map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const entry = getContent(LOCALE).getProject(slug);
  if (!entry) return {};
  return pageMeta(LOCALE, 'project', {
    slug,
    title: entry.seo.title,
    description: entry.seo.description,
    ogTitle: entry.seo.ogTitle,
    images: [{ url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: entry.cover.alt }],
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const entry = getContent(LOCALE).getProject(slug);
  if (!entry) notFound();
  return <ProjectDetailPage locale={LOCALE} entry={entry} />;
}
