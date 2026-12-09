import { notFound } from 'next/navigation';
import { getContent } from '@/content/i18n';
import { ProjectDetailPage } from '../../../../components/pages/Institutional';

const LOCALE = 'en';

/**
 * Interest registration in English: /en/ceibo/register. It is the English project page with the
 * conversational registration already open as a modal (same component and same backend as
 * /ceibo/registro; only the texts change). Opens directly from a shared link.
 */
const withInterest = () => getContent(LOCALE).projects.filter((entry) => entry.lead?.alias);

export const dynamicParams = false;

export function generateStaticParams() {
  return withInterest().map((entry) => ({ alias: entry.lead.alias }));
}

const find = async (params) => {
  const { alias } = await params;
  return withInterest().find((entry) => entry.lead.alias === alias);
};

export async function generateMetadata({ params }) {
  const entry = await find(params);
  if (!entry) return {};
  const { title, description } = entry.lead.seo;
  return {
    title: { absolute: `${title} | Raíces Developers` },
    description,
    // Form screen shared by direct link: no need for search engines to index it.
    robots: { index: false, follow: true },
    openGraph: {
      title,
      description,
      locale: 'en_US',
      images: [{ url: entry.cover.src, width: entry.cover.width, height: entry.cover.height, alt: entry.cover.alt }],
    },
  };
}

export default async function InterestPageEn({ params }) {
  const entry = await find(params);
  if (!entry) notFound();
  return <ProjectDetailPage locale={LOCALE} entry={entry} initialInterestOpen />;
}
