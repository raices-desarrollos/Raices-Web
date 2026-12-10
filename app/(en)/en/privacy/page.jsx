import Link from 'next/link';
import { leadContentEn } from '@/content/en/leads';
import { routes, SITE_URL } from '@/content/shared';
import { contact } from '@/content/contact';
import { mailtoHref } from '../../../lib/contact';
import ChannelLink from '../../../components/ChannelLink';
import { PageHeader } from '../../../components/Primitives';

const page = leadContentEn.privacyAnalytics;
const canonical = `${SITE_URL}/en/privacy/`;

export const metadata = {
  title: { absolute: `${page.seo.title} | Raíces Developers` },
  description: page.seo.description,
  alternates: { canonical },
  robots: { index: false, follow: true },
  openGraph: { url: canonical, title: page.seo.title },
};

/** Solo la sección de analítica y cookies. El resto de la política sigue en español. */
export default function PrivacyAnalyticsPage() {
  return (
    <>
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="section legal-section">
        <div className="legal-inner">
          <p className="legal-contact">
            <Link className="text-link" href={routes.privacy} hrefLang="es-AR" lang="es">
              {page.spanishLink}
            </Link>
          </p>
          {page.sections.map((section) => (
            <article key={section.title} className="legal-block" id="analytics">
              <h2>{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          ))}
          <p className="legal-contact">
            <ChannelLink kind="email" location="privacy" className="text-link" href={mailtoHref({ subject: 'Privacy' })}>
              {contact.email}
            </ChannelLink>
          </p>
        </div>
      </section>
    </>
  );
}
