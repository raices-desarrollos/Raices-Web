import { leadContent } from '@/content/leads';
import { routes, SITE_URL } from '@/content/shared';
import { contact } from '@/content/contact';
import { mailtoHref } from '../../lib/contact';
import ChannelLink from '../../components/ChannelLink';
import { PageHeader } from '../../components/Primitives';

const page = leadContent.privacyPage;
const canonical = `${SITE_URL}${routes.privacy}/`;

export const metadata = {
  title: { absolute: `${page.seo.title} | Raíces Developers` },
  description: page.seo.description,
  alternates: { canonical },
  // Borrador pendiente de revisión legal (OBS-025): enlazado desde los formularios, pero fuera del índice y del sitemap.
  robots: { index: false, follow: true },
  openGraph: { url: canonical, title: page.seo.title },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="section legal-section">
        <div className="legal-inner">
          {page.sections.map((section) => (
            <article key={section.title} className="legal-block" id={section.title === 'Analítica y cookies' ? 'analitica' : undefined}>
              <h2>{section.title}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          ))}
          <p className="legal-contact">
            <ChannelLink kind="email" location="privacy" className="text-link" href={mailtoHref({ subject: 'Privacidad de datos' })}>
              {contact.email}
            </ChannelLink>
          </p>
        </div>
      </section>
    </>
  );
}
