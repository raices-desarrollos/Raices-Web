import { abroadEn, stepsEn, routesEn, ctaEn, NOTICE } from '../../content/en';
import { pageMetaEn } from '../../lib/metaEn';
import { PageHeader } from '../../components/Primitives';
import CtaBand from '../../components/CtaBand';
import JsonLd from '../../components/JsonLd';

export const metadata = pageMetaEn('abroad', routesEn.abroad);

export default function AbroadEn() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: 'How a non-resident buys a new apartment in Buenos Aires',
          inLanguage: 'en',
          step: stepsEn.map((step, index) => ({
            '@type': 'HowToStep',
            position: index + 1,
            name: step.label,
            text: step.text,
          })),
        }}
      />
      <PageHeader kicker="Buying from abroad" title={abroadEn.title} lead={abroadEn.lead} />

      <section className="en-section" aria-labelledby="steps-title">
        <div className="en-wrap">
          <p className="kicker reveal">Seven steps</p>
          <h2 id="steps-title" className="reveal">From the first call to the deed.</h2>
          <ol className="en-steps">
            {stepsEn.map((step) => (
              <li key={step.label} className="reveal">
                <div>
                  <strong>{step.label}</strong>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="en-section" aria-labelledby="docs-title">
        <div className="en-wrap en-split">
          <div className="reveal">
            <p className="kicker">Documents</p>
            <h2 id="docs-title" style={{ fontFamily: 'var(--font-fraunces), serif', fontWeight: 300 }}>What you will need.</h2>
            <ul className="en-list">
              {abroadEn.documents.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="reveal">
            <p className="kicker">Costs</p>
            <h2 style={{ fontFamily: 'var(--font-fraunces), serif', fontWeight: 300 }}>What to expect.</h2>
            <ul className="en-list">
              {abroadEn.costs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="en-section" aria-labelledby="risks-title">
        <div className="en-wrap">
          <p className="kicker reveal">Good to know</p>
          <h2 id="risks-title" className="reveal">Buying off-plan: what we tell you upfront.</h2>
          <ul className="en-list reveal">
            {abroadEn.risks.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="en-notice">{NOTICE}</p>
        </div>
      </section>

      <CtaBand title={ctaEn.title} text={ctaEn.text} link={ctaEn.link} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
