import { getContent } from '@/content/i18n';
import { HomePage } from '../../components/pages/Institutional';
import { pageMeta } from '../../lib/meta';

const LOCALE = 'en';

export const metadata = pageMeta(LOCALE, 'home', getContent(LOCALE).home.seo);

export default function Page() {
  return <HomePage locale={LOCALE} />;
}
