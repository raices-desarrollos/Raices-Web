import { getContent } from '@/content/i18n';
import { ExpensesPage } from '../../../components/pages/Commercial';
import { pageMeta } from '../../../lib/meta';

const LOCALE = 'en';

export const metadata = pageMeta(LOCALE, 'expenses', getContent(LOCALE).commercial.meta.expenses);

export default function Page() {
  return <ExpensesPage locale={LOCALE} />;
}
