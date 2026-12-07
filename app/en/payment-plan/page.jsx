import { paymentEn, routesEn, ctaEn, NOTICE } from '../../content/en';
import { pageMetaEn } from '../../lib/metaEn';
import { PageHeader } from '../../components/Primitives';
import CtaBand from '../../components/CtaBand';

export const metadata = pageMetaEn('payment', routesEn.payment);

export default function PaymentEn() {
  return (
    <>
      <PageHeader kicker="Payment plan" title={paymentEn.title} lead={paymentEn.lead} />

      <section className="en-section" aria-labelledby="plan-title">
        <div className="en-wrap">
          <p className="kicker reveal">The standard plan</p>
          <h2 id="plan-title" className="reveal">How the payments work.</h2>
          <div className="en-grid">
            {paymentEn.steps.map((step) => (
              <article className="en-card reveal" key={step.label}>
                <span className="label">{step.label}</span>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="en-section" aria-labelledby="example-title">
        <div className="en-wrap">
          <p className="kicker reveal">Example</p>
          <h2 id="example-title" className="reveal">{paymentEn.example.title}.</h2>
          <dl className="en-dl reveal">
            {paymentEn.example.rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="en-notice">{paymentEn.example.note}</p>
          <p className="en-notice">{NOTICE}</p>
        </div>
      </section>

      <CtaBand title={ctaEn.title} text={ctaEn.text} link={ctaEn.link} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
