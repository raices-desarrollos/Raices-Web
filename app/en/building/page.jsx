import { featuredProject } from '@/content/projects';

const { floorPlan, units: typologies } = featuredProject.typologies;
import { buildingEn, routesEn, ctaEn } from '../../content/en';
import { pageMetaEn } from '../../lib/metaEn';
import { PageHeader, Picture } from '../../components/Primitives';
import ProjectGallery from '../../components/ProjectGallery';
import CtaBand from '../../components/CtaBand';

export const metadata = pageMetaEn('building', routesEn.building);

export default function BuildingEn() {
  return (
    <>
      <PageHeader kicker="The building" title={buildingEn.title} lead={buildingEn.lead} />

      <section className="en-section" aria-labelledby="amenities-title">
        <div className="en-wrap">
          <p className="kicker reveal">Amenities</p>
          <h2 id="amenities-title" className="reveal">Space to live outside, in the middle of the city.</h2>
          <div className="en-grid">
            {buildingEn.amenities.map((group) => (
              <article className="en-card reveal" key={group.label}>
                <span className="label">{group.label}</span>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <p className="en-notice">Ground floor plus 4 floors of 3 apartments, each with a balcony, and a private rooftop. Delivery planned for late 2029 (estimate).</p>
        </div>
      </section>

      <ProjectGallery items={buildingEn.gallery} title="Gallery" />

      <section className="en-section" aria-labelledby="plans-title">
        <div className="en-wrap">
          <p className="kicker reveal">Floor plans</p>
          <h2 id="plans-title" className="reveal">Three unit types per floor, all with a balcony.</h2>
          <p className="reveal">Each floor holds a studio, a 2-room and a 3-room apartment around the circulation core.</p>
          <div className="plan-sheet reveal" style={{ marginTop: 28 }}>
            <Picture image={{ ...floorPlan, alt: 'Typical floor plan of Ceibo Vidal with the 3-room apartment A, the studio B and the 2-room apartment C around the circulation core' }} sizes="(max-width: 1180px) 100vw, 1180px" />
          </div>
          <div className="typology-grid">
            {typologies.map((typology) => {
              const t = buildingEn.typologies[typology.id];
              return (
                <article className="typology-card reveal" key={typology.id} id={`type-${typology.id}`}>
                  <div className="typology-copy">
                    <span className="label">{t.department}</span>
                    <h3>{t.title}</h3>
                    <dl>
                      {typology.areas.map(({ label, value }) => (
                        <div key={label}>
                          <dt>{buildingEn.areaLabels[label] || label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="plan-sheet typology-sheet">
                    <Picture image={{ ...typology.plan, alt: `Floor plan of the ${t.title.toLowerCase()}, ${t.department.toLowerCase()}` }} sizes="(max-width: 980px) 100vw, 45vw" />
                  </div>
                </article>
              );
            })}
          </div>
          <p className="en-notice">{buildingEn.areasNote} {buildingEn.renderNote}</p>
        </div>
      </section>

      <CtaBand title={ctaEn.title} text={ctaEn.text} link={ctaEn.link} cota="Vidal 3849 · Saavedra" />
    </>
  );
}
