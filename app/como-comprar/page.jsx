import '../en.css';
import Link from 'next/link';
import { PageHeader } from '../components/Primitives';
import CtaBand from '../components/CtaBand';
import JsonLd from '../components/JsonLd';
import { fmt } from '../components/ProseEs';
import { pageMetaEs } from '../lib/metaEs';
import { routesEs, ctaEs, NOTICE_ES, MARKET_NOTICE_ES, buyingEs } from '../content/es';

export const metadata = pageMetaEs('buying', routesEs.buying);

export default function ComoComprarEs() {
  return (
    <>
      <PageHeader kicker="Cómo se compra" title={buyingEs.title} lead={buyingEs.lead} />
      <section className="en-section" aria-labelledby="estructura-title">
        <div className="en-wrap">
          <p className="kicker reveal">Estructura</p>
          <h2 id="estructura-title" className="reveal">Qué se compra y con qué instrumento.</h2>
          <dl className="en-dl reveal">
            {buyingEs.structure.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="en-grid">
            {buyingEs.points.map((item) => (
              <article className="en-card reveal" key={item.label}>
                <span className="label">{item.label}</span>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="en-section" aria-labelledby="riesgos-title">
        <div className="en-wrap">
          <p className="kicker reveal">Riesgos</p>
          <h2 id="riesgos-title" className="reveal">Riesgos de comprar en pozo.</h2>
          <dl className="en-dl reveal">
            {buyingEs.risks.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="en-notice">{buyingEs.closing}</p>
          <p className="en-notice">
            Seguí con la <Link href={routesEs.payment}>forma de pago</Link> o las <Link href={routesEs.faq}>preguntas frecuentes</Link>.
          </p>
        </div>
      </section>
      <CtaBand title={ctaEs.title} text={ctaEs.text} link={ctaEs.link} whatsapp={ctaEs.whatsapp} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
