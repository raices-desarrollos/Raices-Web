import { getContent } from '@/content/i18n';
import { UnitsPage } from '../../../components/pages/Commercial';
import { pageMeta } from '../../../lib/meta';

const LOCALE = 'en';

export const metadata = pageMeta(LOCALE, 'units', getContent(LOCALE).commercial.meta.units);

export default function Page() {
  return <UnitsPage locale={LOCALE} />;
}
