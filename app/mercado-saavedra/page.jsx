import '../en.css';
import Link from 'next/link';
import { PageHeader } from '../components/Primitives';
import CtaBand from '../components/CtaBand';
import JsonLd from '../components/JsonLd';
import { fmt } from '../components/ProseEs';
import { pageMetaEs } from '../lib/metaEs';
import { routesEs, ctaEs, NOTICE_ES, MARKET_NOTICE_ES, marketEs } from '../content/es';

export const metadata = pageMetaEs('market', routesEs.market);

export default function MercadoEs() {
  return (
    <>
      <PageHeader kicker="Saavedra" title={marketEs.title} lead={marketEs.lead} />
      <section className="en-section" aria-label="Datos de mercado">
        <div className="en-wrap">
          <div className="en-table-wrap reveal">
            <table className="en-table" aria-label="Datos de mercado de terceros, con fecha y fuente">
              <thead>
                <tr>
                  <th scope="col">Dato</th>
                  <th scope="col">Valor</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Fuente</th>
                </tr>
              </thead>
              <tbody>
                {marketEs.rows.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell) => (
                      <td key={cell}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="en-notice">{marketEs.caveat}</p>
          <p className="en-notice">{MARKET_NOTICE_ES} {marketEs.notice}</p>
        </div>
      </section>
      <section className="en-section" aria-labelledby="barrio-title">
        <div className="en-wrap">
          <p className="kicker reveal">El barrio</p>
          <h2 id="barrio-title" className="reveal">Parque, subte, tren y avenidas.</h2>
          <div className="en-grid">
            {marketEs.neighborhood.map((item) => (
              <article className="en-card reveal" key={item.label}>
                <span className="label">{item.label}</span>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <p className="en-notice">
            Mirá el <Link href="/proyectos/ceibo-vidal/#ubicacion">mapa de la ubicación</Link> y la{' '}
            <Link href={routesEs.prices}>lista de precios</Link>.
          </p>
        </div>
      </section>
      <CtaBand title={ctaEs.title} text={ctaEs.text} link={ctaEs.link} whatsapp={ctaEs.whatsapp} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
