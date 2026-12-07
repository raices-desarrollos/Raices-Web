import { priceList, pricesEn, routesEn, ctaEn, NOTICE, SHOW_MARKET_COMPARISON, SOURCE_NOTE } from '../../content/en';
import { pageMetaEn } from '../../lib/metaEn';
import { PageHeader } from '../../components/Primitives';
import CtaBand from '../../components/CtaBand';
import Link from 'next/link';

export const metadata = pageMetaEn('prices', routesEn.prices);

const usd = (n) => `USD ${n.toLocaleString('en-US')}`;

export default function PricesEn() {
  return (
    <>
      <PageHeader kicker="Prices" title={pricesEn.title} lead={pricesEn.lead} />

      <section className="en-section" aria-label="Price list">
        <div className="en-wrap">
          <div className="en-table-wrap reveal">
            <table className="en-table" aria-label="List prices in US dollars for the 12 apartments of Ceibo Vidal">
              <thead>
                <tr>
                  <th scope="col">Floor</th>
                  <th scope="col">Unit</th>
                  <th scope="col">Type</th>
                  <th scope="col">View</th>
                  <th scope="col" className="num">Covered m²</th>
                  <th scope="col" className="num">Total m²</th>
                  <th scope="col" className="num">Weighted m²</th>
                  <th scope="col" className="num">List price</th>
                  <th scope="col" className="num">USD per m²</th>
                </tr>
              </thead>
              <tbody>
                {priceList.map((row) => (
                  <tr key={`${row.floor}${row.unit}`}>
                    <td>{row.floor}</td>
                    <td>{row.unit}</td>
                    <td>{row.type}</td>
                    <td>{row.view}</td>
                    <td className="num">{row.covered}</td>
                    <td className="num">{row.total}</td>
                    <td className="num">{row.weighted}</td>
                    <td className="num">{usd(row.price)}</td>
                    <td className="num">{row.usdm2.toLocaleString('en-US')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="en-notice">{NOTICE}</p>
          <p className="en-notice">{pricesEn.footnote}</p>
          <p className="en-notice">
            Payment: <Link href={routesEn.payment}>flexible plans from 30% upfront</Link>.
          </p>
        </div>
      </section>

      {SHOW_MARKET_COMPARISON ? (
        <section className="en-section" aria-labelledby="compare-title">
          <div className="en-wrap">
            <p className="kicker reveal">Market data</p>
            <h2 id="compare-title" className="reveal">{pricesEn.comparison.title}.</h2>
            <p className="reveal">{pricesEn.comparison.text}</p>
            <p className="en-notice">{SOURCE_NOTE}</p>
          </div>
        </section>
      ) : null}

      <CtaBand title={ctaEn.title} text={ctaEn.text} link={ctaEn.link} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
