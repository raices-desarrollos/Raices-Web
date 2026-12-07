import Link from 'next/link';
import { featuredProject as project } from '@/content/projects';
import { brand, SITE_URL } from '@/content/shared';
import { homeEn, routesEn, ctaEn, pricesEn, SHOW_MARKET_COMPARISON, SOURCE_NOTE, NOTICE } from '../content/en';
import { pageMetaEn } from '../lib/metaEn';
import { PageHeader, Picture } from '../components/Primitives';
import CtaBand from '../components/CtaBand';
import JsonLd from '../components/JsonLd';

export const metadata = pageMetaEn('home', routesEn.home);

export default function HomeEn() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Organization',
              '@id': `${SITE_URL}/#org`,
              name: brand.name,
              url: `${SITE_URL}/`,
              areaServed: 'Buenos Aires, Argentina',
              knowsLanguage: ['en', 'es'],
            },
            {
              '@type': 'ApartmentComplex',
              '@id': `${SITE_URL}/en/#ceibo-vidal`,
              name: project.name,
              description: homeEn.lead,
              inLanguage: 'en',
              numberOfAccommodationUnits: 12,
              address: {
                '@type': 'PostalAddress',
                streetAddress: project.address,
                addressLocality: 'Saavedra, Buenos Aires',
                addressCountry: 'AR',
              },
              url: `${SITE_URL}/en/`,
              image: `${SITE_URL}/assets/images/ceibo-vidal-fachada.webp`,
              amenityFeature: [
                { '@type': 'LocationFeatureSpecification', name: 'Rooftop terrace with jacuzzi and solarium', value: true },
                { '@type': 'LocationFeatureSpecification', name: 'Indoor–outdoor lounge', value: true },
                { '@type': 'LocationFeatureSpecification', name: 'Private terraces', value: true },
              ],
            },
          ],
        }}
      />

      <PageHeader kicker={homeEn.kicker} title={homeEn.title} lead={homeEn.lead}>
        <div className="hero-anim" style={{ marginTop: 28, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link className="button button-large button-arrow" href={routesEn.contact}>
            Request the English brochure
            <span className="button-arrow-icon" aria-hidden="true">→</span>
          </Link>
          <Link className="button button-large" href={routesEn.prices}>
            See all prices
          </Link>
        </div>
      </PageHeader>

      <section className="en-section">
        <div className="en-wrap en-split">
          <div className="reveal">
            <Picture image={project.cover} priority sizes="(max-width: 900px) 100vw, 45vw" />
            <p className="en-notice">Reference render. Images are illustrative and may vary on site.</p>
          </div>
          <dl className="en-dl reveal">
            {homeEn.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="en-section" aria-labelledby="why-title">
        <div className="en-wrap">
          <p className="kicker reveal">Why Ceibo Vidal</p>
          <h2 id="why-title" className="reveal">Five reasons to take a closer look.</h2>
          <div className="en-grid">
            {homeEn.pillars.map((pillar) => (
              <article className="en-card reveal" key={pillar.label}>
                <span className="label">{pillar.label}</span>
                <p>{pillar.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {SHOW_MARKET_COMPARISON ? (
        <section className="en-section" aria-labelledby="market-title">
          <div className="en-wrap">
            <p className="kicker reveal">Market data</p>
            <h2 id="market-title" className="reveal">{pricesEn.comparison.title}.</h2>
            <p className="reveal">{pricesEn.comparison.text}</p>
            <p className="en-notice">{SOURCE_NOTE}</p>
            <p className="en-notice">{NOTICE}</p>
          </div>
        </section>
      ) : null}

      <CtaBand title={ctaEn.title} text={ctaEn.text} link={ctaEn.link} cota="Buenos Aires" />
    </>
  );
}
