import Link from 'next/link';
import { ui } from '@/content/shared';
import { Cota, Picture } from '../Primitives';
import ProjectMark from '../ProjectMark';
import RevealLines from '../RevealLines';
import { ArrowUpRightIcon, DownloadIcon } from '../Icons';

/**
 * Hero de la página del proyecto: dos paneles de ancho igual. A la izquierda la ficha sobre
 * Carbón; a la derecha la fachada vertical a sangre hasta el borde, que se descubre con la
 * cortina. En mobile la fachada va arriba y el texto debajo. Acciones: primaria (Solicitar
 * información), dos secundarias equivalentes (carpeta de venta y precios) y un enlace
 * terciario hacia las tipologías. Precios abre /ceibo/precios en otra pestaña.
 */
export default function ProjectHero({ entry }) {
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
          {entry.brochure || entry.prices ? (
            <div className="pj-hero-secondary">
              {entry.brochure ? (
                <Link
                  className="button button-download"
                  href={entry.brochure.href}
                  target="_blank"
                  rel="noopener"
                  data-download="brochure">
                  {entry.brochure.label}
                  <DownloadIcon />
                </Link>
              ) : null}
              {entry.prices ? (
                <Link
                  className="button"
                  href={entry.prices.href}
                  target="_blank"
                  rel="noopener"
                  data-prices={entry.prices.alias}>
                  {entry.prices.label}
                  <ArrowUpRightIcon size={12} className="external-icon" />
                </Link>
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
