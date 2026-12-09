import { getContent } from '@/content/i18n';
import { FaqPage } from '../../../components/pages/Commercial';
import { pageMeta } from '../../../lib/meta';

const LOCALE = 'en';

export const metadata = pageMeta(LOCALE, 'faq', getContent(LOCALE).commercial.meta.faq);

export default function Page() {
  return <FaqPage locale={LOCALE} />;
}
