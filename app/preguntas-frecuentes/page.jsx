import '../en.css';
import Link from 'next/link';
import { PageHeader } from '../components/Primitives';
import CtaBand from '../components/CtaBand';
import JsonLd from '../components/JsonLd';
import { fmt } from '../components/ProseEs';
import { pageMetaEs } from '../lib/metaEs';
import { routesEs, ctaEs, NOTICE_ES, MARKET_NOTICE_ES, faqEs } from '../content/es';

export const metadata = pageMetaEs('faq', routesEs.faq);

export default function FaqPageEs() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          inLanguage: 'es-AR',
          mainEntity: faqEs.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
        }}
      />
      <PageHeader
        kicker="Preguntas frecuentes"
        title="Lo que más nos preguntan sobre Ceibo Vidal."
        lead="Respuestas cortas sobre entrega, precios, forma de pago, expensas y compra. Si la tuya no está, escribinos."
      />
      <section className="en-section" aria-label="Preguntas frecuentes">
        <div className="en-wrap">
          <div className="en-faq">
            {faqEs.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          <p className="en-notice">
            Más detalle: <Link href={routesEs.prices}>precios</Link>, <Link href={routesEs.payment}>forma de pago</Link>,{' '}
            <Link href={routesEs.buying}>cómo comprar</Link>, <Link href={routesEs.expenses}>expensas</Link> y{' '}
            <Link href={routesEs.market}>mercado de Saavedra</Link>.
          </p>
        </div>
      </section>
      <CtaBand title={ctaEs.title} text={ctaEs.text} link={ctaEs.link} whatsapp={ctaEs.whatsapp} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
