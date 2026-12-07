import '../en.css';
import Link from 'next/link';
import { PageHeader } from '../components/Primitives';
import CtaBand from '../components/CtaBand';
import JsonLd from '../components/JsonLd';
import { fmt } from '../components/ProseEs';
import { pageMetaEs } from '../lib/metaEs';
import { routesEs, ctaEs, NOTICE_ES, MARKET_NOTICE_ES, unitsEs, pricesEs } from '../content/es';

export const metadata = pageMetaEs('prices', routesEs.prices);

export default function PreciosEs() {
  return (
    <>
      <PageHeader kicker="Unidades y precios" title={pricesEs.title} lead={pricesEs.lead} />
      <section className="en-section" aria-label="Lista de precios">
        <div className="en-wrap">
          <div className="en-table-wrap reveal">
            <table className="en-table" aria-label="Precios de lista en dólares de los 12 departamentos de Ceibo Vidal">
              <thead>
                <tr>
                  <th scope="col">Piso</th>
                  <th scope="col">Unidad</th>
                  <th scope="col">Ubicación</th>
                  <th scope="col" className="num">Cubierto</th>
                  <th scope="col" className="num">Descubierto</th>
                  <th scope="col" className="num">Total</th>
                  <th scope="col" className="num">Total con amenities</th>
                  <th scope="col" className="num">Precio USD</th>
                  <th scope="col" className="num">USD/m²</th>
                </tr>
              </thead>
              <tbody>
                {unitsEs.map((row) => (
                  <tr key={`${row.floor}${row.unit}`}>
                    <td>{row.floor}</td>
                    <td>{row.unit} · {row.type}</td>
                    <td>{row.view}</td>
                    <td className="num">{row.covered}</td>
                    <td className="num">{row.open}</td>
                    <td className="num">{row.total}</td>
                    <td className="num">{row.weighted}</td>
                    <td className="num">{fmt(row.price)}</td>
                    <td className="num">{fmt(row.usdm2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="en-notice">{NOTICE_ES}</p>
          <p className="en-notice">{pricesEs.footnote}</p>
          <p className="en-notice">
            Cómo se paga: <Link href={routesEs.payment}>30% en dólares y 70% en cuotas</Link>. También podés ver las{' '}
            <Link href={routesEs.expenses}>expensas estimadas</Link>.
          </p>
        </div>
      </section>
      <CtaBand title={ctaEs.title} text={ctaEs.text} link={ctaEs.link} whatsapp={ctaEs.whatsapp} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
