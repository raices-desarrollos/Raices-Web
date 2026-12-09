import { getContent } from '@/content/i18n';
import { ContactPage } from '../../../components/pages/Institutional';
import { pageMeta } from '../../../lib/meta';

const LOCALE = 'en';
const { seo } = getContent(LOCALE).contactContent;

export const metadata = pageMeta(LOCALE, 'contact', { title: seo.title, description: seo.description, ogTitle: seo.ogTitle });

export default function Page() {
  return <ContactPage locale={LOCALE} />;
}
