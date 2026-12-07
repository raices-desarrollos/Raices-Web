import '../en.css';
import Link from 'next/link';
import { PageHeader } from '../components/Primitives';
import CtaBand from '../components/CtaBand';
import JsonLd from '../components/JsonLd';
import { fmt } from '../components/ProseEs';
import { pageMetaEs } from '../lib/metaEs';
import { routesEs, ctaEs, NOTICE_ES, MARKET_NOTICE_ES, expensesEs } from '../content/es';

export const metadata = pageMetaEs('expenses', routesEs.expenses);

export default function ExpensasEs() {
  return (
    <>
      <PageHeader kicker="Expensas" title={expensesEs.title} lead={expensesEs.lead} />
      <section className="en-section" aria-label="Expensas estimadas por tipología">
        <div className="en-wrap">
          <div className="en-table-wrap reveal">
            <table className="en-table" aria-label="Expensa mensual estimada por tipología">
              <thead>
                <tr>
                  <th scope="col">Tipología</th>
                  <th scope="col" className="num">Superficie total</th>
                  <th scope="col" className="num">Mínimo estimado por mes</th>
                  <th scope="col" className="num">Máximo estimado por mes</th>
                </tr>
              </thead>
              <tbody>
                {expensesEs.rows.map((row) => (
                  <tr key={row.type}>
                    <td>{row.type}</td>
                    <td className="num">{row.m2} m²</td>
                    <td className="num">${fmt(row.min)}</td>
                    <td className="num">${fmt(row.max)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="en-notice">{expensesEs.date}</p>
        </div>
      </section>
      <section className="en-section" aria-labelledby="calculo-title">
        <div className="en-wrap">
          <p className="kicker reveal">Cálculo</p>
          <h2 id="calculo-title" className="reveal">Cómo se calcula.</h2>
          <p className="reveal">{expensesEs.method}</p>
          <h3 className="reveal">Supuestos a la vista</h3>
          <ul className="reveal">
            {expensesEs.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="reveal">{expensesEs.why}</p>
          <p className="en-notice">
            Cocheras, bauleras y terrazas privadas: <Link href="/contacto/">consultar</Link>. Volver a la{' '}
            <Link href={routesEs.prices}>lista de precios</Link>.
          </p>
        </div>
      </section>
      <CtaBand title={ctaEs.title} text={ctaEs.text} link={ctaEs.link} whatsapp={ctaEs.whatsapp} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
