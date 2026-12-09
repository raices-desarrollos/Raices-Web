import { getContent } from '@/content/i18n';
import { MarketPage } from '../../components/pages/Commercial';
import { pageMeta } from '../../lib/meta';

const LOCALE = 'es';

export const metadata = pageMeta(LOCALE, 'market', getContent(LOCALE).commercial.meta.market);

export default function Page() {
  return <MarketPage locale={LOCALE} />;
}
