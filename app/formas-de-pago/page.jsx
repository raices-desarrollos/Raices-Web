import '../en.css';
import Link from 'next/link';
import { PageHeader } from '../components/Primitives';
import CtaBand from '../components/CtaBand';
import JsonLd from '../components/JsonLd';
import { fmt } from '../components/ProseEs';
import { pageMetaEs } from '../lib/metaEs';
import { routesEs, ctaEs, NOTICE_ES, MARKET_NOTICE_ES, paymentEs, faqEs } from '../content/es';

export const metadata = pageMetaEs('payment', routesEs.payment);

const faq = faqEs.filter((item) => /pago|cuotas|saldo|comisión|gastos/i.test(item.q));

export default function PagoEs() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          inLanguage: 'es-AR',
          mainEntity: faq.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
        }}
      />
      <PageHeader kicker="Forma de pago" title={paymentEs.title} lead={paymentEs.lead} />
      <section className="en-section" aria-labelledby="etapas-title">
        <div className="en-wrap">
          <p className="kicker reveal">Etapas</p>
          <h2 id="etapas-title" className="reveal">Tres momentos.</h2>
          <div className="en-grid">
            {paymentEs.stages.map((step) => (
              <article className="en-card reveal" key={step.label}>
                <span className="label">{step.label}</span>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="en-section" aria-labelledby="condiciones-title">
        <div className="en-wrap">
          <p className="kicker reveal">Condiciones</p>
          <h2 id="condiciones-title" className="reveal">Lo que tenés que saber.</h2>
          <dl className="en-dl reveal">
            {paymentEs.conditions.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="en-section" aria-labelledby="ejemplo-title">
        <div className="en-wrap">
          <p className="kicker reveal">Ejemplo</p>
          <h2 id="ejemplo-title" className="reveal">{paymentEs.example.title}</h2>
          <dl className="en-dl reveal">
            {paymentEs.example.rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="en-notice">{paymentEs.example.note}</p>
          <p className="en-notice">{NOTICE_ES}</p>
          <p className="en-notice">
            Mirá la <Link href={routesEs.prices}>lista de precios</Link> o las <Link href={routesEs.faq}>preguntas frecuentes</Link>.
          </p>
        </div>
      </section>
      <CtaBand title={ctaEs.title} text={ctaEs.text} link={ctaEs.link} whatsapp={ctaEs.whatsapp} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
