import { seo } from '@/content/shared';
import { getContent } from '@/content/i18n';
import { HomePage } from '../components/pages/Institutional';
import { pageMeta } from '../lib/meta';

const LOCALE = 'es';

export const metadata = pageMeta(LOCALE, 'home', { title: seo.defaultTitle, description: seo.description });

export default function Page() {
  return <HomePage locale={LOCALE} />;
}
