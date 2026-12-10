import Link from 'next/link';
import { getContent } from '@/content/i18n';
import { Cota, Picture } from '../Primitives';
import ProjectMark from '../ProjectMark';
import RevealLines from '../RevealLines';
import BrochureLink from '../BrochureLink';
import { DownloadIcon } from '../Icons';

/**
 * Hero de la página del proyecto: dos paneles de ancho igual. A la izquierda la ficha sobre
 * Carbón; a la derecha la fachada vertical a sangre hasta el borde, que se descubre con la
 * cortina. En mobile la fachada va arriba y el texto debajo. Acciones: primaria (Solicitar
 * información), «Unidades disponibles» hacia `/unidades`, la carpeta de venta como secundaria y un
 * enlace terciario hacia las tipologías. La lista externa de precios NO se enlaza desde acá.
 */
export default function ProjectHero({ entry, locale = 'es' }) {
  const { ui } = getContent(locale);
  return (
    <section className="pj-hero" id="inicio" aria-labelledby="hero-title">
      <div className="pj-hero-copy">
        <ProjectMark project={entry} className="pj-hero-mark hero-anim" logoWidth={180} priority />
        <RevealLines as="h1" id="hero-title" className="pj-hero-title" text={entry.headline} immediate delay={280} />
        <span className="pj-hero-rule hero-anim" aria-hidden="true" />
        <p className="pj-hero-lead hero-anim">{entry.hero.lead || entry.summary}</p>
        <div className="hero-actions pj-hero-actions hero-anim">
          <Link className="button button-fill" href={entry.hero.secondaryCta.href}>
            {entry.hero.secondaryCta.label || ui.whatsapp.consultLabel}
            <span className="button-arrow-icon" aria-hidden="true">
              →
            </span>
          </Link>
          {entry.hero.unitsCta ? (
            <Link className="button" href={entry.hero.unitsCta.href}>
              {entry.hero.unitsCta.label}
            </Link>
          ) : null}
          {entry.brochure ? (
            <div className="pj-hero-secondary">
              {entry.brochure ? (
                <BrochureLink
                  className="button button-download"
                  href={entry.brochure.href}
                  project={entry.slug}
                  data-download="brochure">
                  {entry.brochure.label}
                  <DownloadIcon />
                </BrochureLink>
              ) : null}
            </div>
          ) : null}
        </div>
        <Link className="text-link text-link-arrow pj-hero-explore" href={entry.hero.primaryCta.href}>
          {entry.hero.primaryCta.label}
          <span className="text-link-arrow-icon is-down" aria-hidden="true">
            ↓
          </span>
        </Link>
        <div className="pj-hero-foot hero-anim">
          <Cota className="pj-hero-cota">
            {entry.locationShort}
          </Cota>
        </div>
      </div>

      <div className="pj-hero-media img-curtain">
        <Picture image={entry.cover} priority sizes="(max-width: 1023px) 100vw, 50vw" />
        <span className="pj-hero-veil" aria-hidden="true" />
        <span className="pj-hero-note label">{entry.renderNote}</span>
      </div>
    </section>
  );
}
