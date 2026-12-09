import { getContent } from '@/content/i18n';
import { ProjectsPage } from '../../../components/pages/Institutional';
import { pageMeta } from '../../../lib/meta';

const LOCALE = 'en';
const { seo } = getContent(LOCALE).projectsContent;

export const metadata = pageMeta(LOCALE, 'projects', { title: seo.title, description: seo.description, ogTitle: seo.ogTitle });

export default function Page() {
  return <ProjectsPage locale={LOCALE} />;
}
