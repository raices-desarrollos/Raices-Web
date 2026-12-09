import { getContent } from '@/content/i18n';
import { PaymentPage } from '../../../components/pages/Commercial';
import { pageMeta } from '../../../lib/meta';

const LOCALE = 'en';

export const metadata = pageMeta(LOCALE, 'payment', getContent(LOCALE).commercial.meta.payment);

export default function Page() {
  return <PaymentPage locale={LOCALE} />;
}
