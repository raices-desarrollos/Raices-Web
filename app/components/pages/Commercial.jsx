import Link from 'next/link';
import { getContent } from '@/content/i18n';
import { PageHeader } from '../Primitives';
import CtaBand from '../CtaBand';
import JsonLd from '../JsonLd';

/**
 * Páginas comerciales de Ceibo Vidal (unidades, forma de pago, cómo comprar, expensas, Saavedra y
 * preguntas frecuentes), compartidas por los dos idiomas. Los textos salen de `content/commercial/{es,en}.js`,
 * que tienen la misma estructura. Estas páginas NO muestran precios de unidades ni USD/m² propios.
 */

function Closing({ commercial }) {
  const { cta } = commercial;
  return (
    <CtaBand
      title={cta.title}
      text={cta.text}
      link={cta.link}
      whatsapp={{ ...cta.whatsapp, message: commercial.whatsappMessage }}
      cota={cta.cota}
    />
  );
}

function Related({ commercial, links }) {
  if (!links?.length) return null;
  return (
    <p className="en-links">
      <span className="label">{commercial.related.lead}</span>
      {links.map((link) => (
        <Link key={link.href} href={link.href}>
          {link.label}
        </Link>
      ))}
    </p>
  );
}

const faqJsonLd = (commercial, items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  inLanguage: commercial.inLanguage,
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
});

export function UnitsPage({ locale = 'es' }) {
  const { commercial } = getContent(locale);
  const { units: page, notices } = commercial;
  const { headers } = page;
  return (
    <>
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="en-section" aria-label={page.sectionLabel}>
        <div className="en-wrap">
          <p className="en-table-unit reveal">{page.unitNote}</p>
          <div className="en-table-wrap en-table-wrap-units reveal" tabIndex={0} role="region" aria-label={page.tableLabel}>
            <table className="en-table en-table-units" role="table">
              <caption className="visually-hidden">{page.tableLabel}</caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">{headers.floor}</th>
                  <th role="columnheader" scope="col">{headers.unit}</th>
                  <th role="columnheader" scope="col">{headers.orientation}</th>
                  <th role="columnheader" scope="col" className="num">{headers.covered}</th>
                  <th role="columnheader" scope="col" className="num">{headers.uncovered}</th>
                  <th role="columnheader" scope="col" className="num">{headers.total}</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {page.rows.map((row) => (
                  <tr role="row" key={`${row.floor}${row.unit}`}>
                    <td role="cell" data-label={headers.floor}>{row.floor}</td>
                    <td role="cell" data-label={headers.unit}>
                      <strong>{row.unit}</strong> · {row.type}
                    </td>
                    <td role="cell" data-label={headers.orientation}>{row.orientation}</td>
                    <td role="cell" className="num" data-label={headers.covered}>{row.covered}</td>
                    <td role="cell" className="num" data-label={headers.uncovered}>{row.uncovered}</td>
                    <td role="cell" className="num" data-label={headers.total}>{row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {page.footnotes.map((note) => (
            <p className="en-notice" key={note}>
              {note}
            </p>
          ))}
          <p className="en-notice">{notices.surfaces}</p>
          <Related commercial={commercial} links={page.related} />
        </div>
      </section>
      <Closing commercial={commercial} />
    </>
  );
}

export function PaymentPage({ locale = 'es' }) {
  const { commercial } = getContent(locale);
  const { payment: page, notices, faq } = commercial;
  const paymentFaq = faq.items.filter((item) => item.tags?.includes('payment'));
  return (
    <>
      <JsonLd data={faqJsonLd(commercial, paymentFaq)} />
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="en-section" aria-labelledby="scheme-title">
        <div className="en-wrap">
          <p className="kicker reveal">{page.schemeKicker}</p>
          <h2 id="scheme-title" className="reveal">
            {page.schemeTitle}
          </h2>
          <div className="pay-scheme reveal">
            <div className="pay-bar" role="img" aria-label={page.schemeLabel}>
              {page.scheme
                .filter((item) => item.share)
                .map((item, index) => (
                  <span
                    key={item.figure}
                    className={`pay-bar-seg ${index === 0 ? 'is-down' : 'is-balance'}`}
                    style={{ flexGrow: item.share, flexBasis: 0 }}
                    aria-hidden="true"
                  >
                    {item.figure}
                  </span>
                ))}
            </div>
            <ul className="pay-figures">
              {page.scheme.map((item) => (
                <li key={item.label}>
                  <p className="pay-figure">
                    <strong>{item.figure}</strong>
                    {item.unit ? <span>{item.unit}</span> : null}
                  </p>
                  <span className="label">{item.label}</span>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="en-section" aria-labelledby="conditions-title">
        <div className="en-wrap">
          <p className="kicker reveal">{page.conditionsKicker}</p>
          <h2 id="conditions-title" className="reveal">
            {page.conditionsTitle}
          </h2>
          <dl className="en-dl reveal">
            {page.conditions.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="en-section">
        <div className="en-wrap">
          <p className="en-notice">{notices.contractual}</p>
          <Related commercial={commercial} links={page.related} />
        </div>
      </section>
      <Closing commercial={commercial} />
    </>
  );
}

export function HowToBuyPage({ locale = 'es' }) {
  const { commercial } = getContent(locale);
  const { howToBuy: page, notices } = commercial;
  return (
    <>
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="en-section" aria-labelledby="steps-title">
        <div className="en-wrap">
          <p className="kicker reveal">{page.stepsKicker}</p>
          <h2 id="steps-title" className="reveal">
            {page.stepsTitle}
          </h2>
          <ol className="en-steps reveal">
            {page.steps.map((step) => (
              <li key={step.label}>
                <div>
                  <strong>{step.label}</strong>
                  <p>{step.text}</p>
                  {step.link ? <Link href={step.link.href}>{step.link.label}</Link> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="en-section" aria-labelledby="clarifications-title">
        <div className="en-wrap">
          <p className="kicker reveal">{page.clarificationsKicker}</p>
          <h2 id="clarifications-title" className="reveal">
            {page.clarificationsTitle}
          </h2>
          <dl className="en-dl reveal">
            {page.clarifications.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="en-notice">{notices.contractual}</p>
          <Related commercial={commercial} links={page.related} />
        </div>
      </section>
      <Closing commercial={commercial} />
    </>
  );
}

export function ExpensesPage({ locale = 'es' }) {
  const { commercial } = getContent(locale);
  const { expenses: page } = commercial;
  return (
    <>
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="en-section" aria-labelledby="estimate-title">
        <div className="en-wrap">
          <p className="kicker reveal">{page.tableKicker}</p>
          <h2 id="estimate-title" className="reveal">
            {page.tableTitle}
          </h2>
          <div className="en-table-wrap reveal" tabIndex={0} role="region" aria-label={page.tableLabel}>
            <table className="en-table">
              <caption className="visually-hidden">{page.tableLabel}</caption>
              <thead>
                <tr>
                  <th scope="col">{page.headers.type}</th>
                  <th scope="col" className="num">{page.headers.m2}</th>
                  <th scope="col" className="num">{page.headers.range}</th>
                </tr>
              </thead>
              <tbody>
                {page.rows.map((row) => (
                  <tr key={row.type}>
                    <td>{row.type}</td>
                    <td className="num">{row.m2}</td>
                    <td className="num">{row.range}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="en-notice en-notice-strong">{page.referenceNotice}</p>
          <p className="en-notice">{page.date}</p>
          {page.caveats.map((note) => (
            <p className="en-notice" key={note}>
              {note}
            </p>
          ))}
        </div>
      </section>
      <section className="en-section" aria-labelledby="method-title">
        <div className="en-wrap">
          <p className="kicker reveal">{page.methodKicker}</p>
          <h2 id="method-title" className="reveal">
            {page.methodTitle}
          </h2>
          {page.method.map((item) => (
            <p className="reveal" key={item.link.href}>
              {item.text}{' '}
              <a href={item.link.href} target="_blank" rel="noopener noreferrer">
                {item.link.label}
              </a>
            </p>
          ))}
          <h3 className="reveal">{page.assumptionsLabel}</h3>
          <ul className="en-list reveal">
            {page.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Related commercial={commercial} links={page.related} />
        </div>
      </section>
      <Closing commercial={commercial} />
    </>
  );
}

export function MarketPage({ locale = 'es' }) {
  const { commercial } = getContent(locale);
  const { market: page } = commercial;
  const h = page.headers;
  return (
    <>
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="en-section" aria-labelledby="data-title">
        <div className="en-wrap">
          <h2 id="data-title" className="reveal">
            {page.methodLabel}
          </h2>
          <ul className="en-list reveal">
            {page.methodology.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="en-table-wrap reveal" tabIndex={0} role="region" aria-label={page.tableLabel}>
            <table className="en-table">
              <caption className="visually-hidden">{page.tableLabel}</caption>
              <thead>
                <tr>
                  <th scope="col">{h.item}</th>
                  <th scope="col">{h.value}</th>
                  <th scope="col">{h.date}</th>
                  <th scope="col">{h.priceType}</th>
                  <th scope="col">{h.source}</th>
                </tr>
              </thead>
              <tbody>
                {page.rows.map((row) => (
                  <tr key={row.item}>
                    <td className="wrap">{row.item}</td>
                    <td className="wrap">{row.value}</td>
                    <td>{row.date}</td>
                    <td>{row.priceType}</td>
                    <td className="wrap">
                      <ul className="en-source-list">
                        {row.sources.map((source) => (
                          <li key={source.href}>
                            <a href={source.href} target="_blank" rel="noopener noreferrer">
                              {source.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="en-notice">{page.notice}</p>
        </div>
      </section>
      <section className="en-section" aria-labelledby="neighborhood-title">
        <div className="en-wrap">
          <p className="kicker reveal">{page.neighborhoodKicker}</p>
          <h2 id="neighborhood-title" className="reveal">
            {page.neighborhoodTitle}
          </h2>
          <div className="en-grid">
            {page.neighborhood.map((item) => (
              <article className="en-card reveal" key={item.label}>
                <span className="label">{item.label}</span>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <Related commercial={commercial} links={page.related} />
        </div>
      </section>
      <Closing commercial={commercial} />
    </>
  );
}

export function FaqPage({ locale = 'es' }) {
  const { commercial } = getContent(locale);
  const { faq: page, notices } = commercial;
  return (
    <>
      <JsonLd data={faqJsonLd(commercial, page.items)} />
      <PageHeader kicker={page.kicker} title={page.title} lead={page.lead} />
      <section className="en-section" aria-label={page.title}>
        <div className="en-wrap">
          <div className="en-faq">
            {page.items.map((item) => (
              <details key={item.id}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
                {item.link ? (
                  <p>
                    <Link href={item.link.href}>{item.link.label}</Link>
                  </p>
                ) : null}
              </details>
            ))}
          </div>
          <p className="en-notice">{notices.contractual}</p>
        </div>
      </section>
      <Closing commercial={commercial} />
    </>
  );
}
