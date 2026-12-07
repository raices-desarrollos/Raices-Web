import { saavedraEn, routesEn, ctaEn, SHOW_MARKET_COMPARISON, SOURCE_NOTE } from '../../content/en';
import { featuredProject } from '@/content/projects';

const { location } = featuredProject;
import { pageMetaEn } from '../../lib/metaEn';
import { PageHeader, Picture } from '../../components/Primitives';
import CtaBand from '../../components/CtaBand';

export const metadata = pageMetaEn('saavedra', routesEn.saavedra);

export default function SaavedraEn() {
  return (
    <>
      <PageHeader kicker="The neighborhood" title={saavedraEn.title} lead={saavedraEn.lead} />

      <section className="en-section" aria-labelledby="around-title">
        <div className="en-wrap">
          <p className="kicker reveal">Around the building</p>
          <h2 id="around-title" className="reveal">Parks, cafés and quick connections.</h2>
          <div className="en-grid">
            {saavedraEn.points.map((point) => (
              <article className="en-card reveal" key={point.label}>
                <span className="label">{point.label}</span>
                <p>{point.text}</p>
              </article>
            ))}
          </div>
          <div className="reveal" style={{ marginTop: 32 }}>
            <Picture
              image={{ ...location.map, alt: 'Illustrated map of Saavedra showing Ceibo Vidal on Vidal street, near Boulevard García del Río, Parque Saavedra, Av. Cabildo, Dot Baires Shopping and the Congreso de Tucumán station of Subte line D' }}
              sizes="(max-width: 1180px) 100vw, 1120px"
            />
          </div>
        </div>
      </section>

      {SHOW_MARKET_COMPARISON ? (
        <section className="en-section" aria-labelledby="numbers-title">
          <div className="en-wrap">
            <p className="kicker reveal">Market data</p>
            <h2 id="numbers-title" className="reveal">{saavedraEn.figuresTitle}.</h2>
            <div className="en-grid">
              {saavedraEn.figures.map((figure) => (
                <article className="en-card reveal" key={figure.label}>
                  <p className="en-figure">{figure.label}</p>
                  <p>{figure.text}</p>
                </article>
              ))}
            </div>
            <p className="en-notice">{SOURCE_NOTE}</p>
          </div>
        </section>
      ) : null}

      <CtaBand title={ctaEn.title} text={ctaEn.text} link={ctaEn.link} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
