import { getContent } from '@/content/i18n';
import { HowToBuyPage } from '../../components/pages/Commercial';
import { pageMeta } from '../../lib/meta';

const LOCALE = 'es';

export const metadata = pageMeta(LOCALE, 'howToBuy', getContent(LOCALE).commercial.meta.howToBuy);

export default function Page() {
  return <HowToBuyPage locale={LOCALE} />;
}
