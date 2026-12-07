import { faqEn, routesEn, ctaEn } from '../../content/en';
import { pageMetaEn } from '../../lib/metaEn';
import { PageHeader } from '../../components/Primitives';
import CtaBand from '../../components/CtaBand';
import JsonLd from '../../components/JsonLd';

export const metadata = pageMetaEn('faq', routesEn.faq);

export default function FaqEn() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          inLanguage: 'en',
          mainEntity: faqEn.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }}
      />
      <PageHeader
        kicker="FAQ"
        title="Answers for buyers outside Argentina."
        lead="The short answers to the questions we hear first. If yours is not here, write to us."
      />
      <section className="en-section" aria-label="Frequently asked questions">
        <div className="en-wrap">
          <div className="en-faq">
            {faqEn.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <CtaBand title={ctaEn.title} text={ctaEn.text} link={ctaEn.link} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
