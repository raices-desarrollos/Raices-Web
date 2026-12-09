import { getContent } from '@/content/i18n';
import { AboutPage } from '../../../components/pages/Institutional';
import { pageMeta } from '../../../lib/meta';

const LOCALE = 'en';
const { seo } = getContent(LOCALE).about;

export const metadata = pageMeta(LOCALE, 'about', { title: seo.title, description: seo.description, ogTitle: seo.ogTitle });

export default function Page() {
  return <AboutPage locale={LOCALE} />;
}
