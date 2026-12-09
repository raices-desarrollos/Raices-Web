import Link from 'next/link';
import { getContent } from '@/content/i18n';
import { PageHeader } from '../Primitives';
import ProjectMark from '../ProjectMark';
import CtaBand from '../CtaBand';
import InterestLink from '../InterestLink';
import CinematicHero from '../CinematicHero';
import Manifesto from '../Manifesto';
import FeaturedProject from '../FeaturedProject';
import LegacyHashRedirect from '../LegacyHashRedirect';
import Philosophy from '../sections/Philosophy';
import Identity from '../sections/Identity';
import Statement from '../sections/Statement';
import Partners from '../sections/Partners';
import Contact from '../sections/Contact';
import ProjectPageBody from '../ProjectPageBody';

/**
 * Páginas institucionales compartidas por los dos idiomas. Cada archivo de ruta (`app/page.jsx`,
 * `app/en/page.jsx`, …) es una línea que llama a una de estas con su `locale`: la estructura, los
 * componentes y los estilos son los mismos; solo cambia el contenido que entrega `getContent`.
 */

export function HomePage({ locale = 'es' }) {
  const { home, featuredProject } = getContent(locale);
  return (
    <>
      {locale === 'es' ? <LegacyHashRedirect /> : null}
      <CinematicHero locale={locale} />
      <Manifesto title={home.about.title} lead={home.about.lead} link={home.about.link} />
      <FeaturedProject project={featuredProject} locale={locale} />
      <CtaBand title={home.cta.title} link={home.cta.link} />
    </>
  );
}

export function ProjectsPage({ locale = 'es' }) {
  const { projects, projectsContent, routes, ui } = getContent(locale);
  return (
    <>
      <PageHeader
        kicker={projectsContent.header.kicker}
        title={projectsContent.header.title}
        lead={projectsContent.header.lead}
      />

      <section className="section projects-list" aria-label={projectsContent.listLabel}>
        <ol className="projects-grid">
          {projects.map((entry, index) => (
            <li className="project-card reveal" key={entry.slug}>
              <Link
                className="project-card-media img-curtain"
                href={routes.project(entry.slug)}
                aria-label={`${entry.name}: ${projectsContent.card.ariaSuffix}`}>
                <img
                  src={entry.cover.src}
                  srcSet={entry.cover.srcSet}
                  width={entry.cover.width}
                  height={entry.cover.height}
                  alt={entry.cover.alt}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  sizes="(max-width: 1023px) 100vw, 60vw"
                />
                <span className="featured-media-veil" aria-hidden="true" />
              </Link>
              <div className="project-card-copy">
                <p className="kicker">
                  {entry.code} · {entry.status}
                </p>
                <ProjectMark project={entry} as="h2" className="project-card-title" logoWidth={180} />
                <p className="project-card-location">
                  {entry.neighborhood} · {entry.city}
                </p>
                <p className="project-card-summary">{entry.summary}</p>
                <dl className="featured-facts">
                  <div>
                    <dt className="label">{ui.labels.program}</dt>
                    <dd>
                      {entry.program}
                      <span className="fact-sub">{entry.unitsLabel}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="label">{ui.labels.delivery}</dt>
                    <dd>{ui.labels.deliveryPrefixed(entry.deliveryYear)}</dd>
                  </div>
                </dl>
                <div className="project-card-actions">
                  <Link className="button button-arrow" href={routes.project(entry.slug)}>
                    {projectsContent.card.viewLabel}
                    <span className="button-arrow-icon" aria-hidden="true">
                      →
                    </span>
                  </Link>
                  {/* CTA secundario: abre el registro de interés (en el idioma de la página). */}
                  {entry.lead ? (
                    <InterestLink
                      className="button button-secondary"
                      href={entry.lead.href}
                      project={entry.lead.project}
                      source="projects-card">
                      {entry.lead.invite.cta}
                    </InterestLink>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <p className="projects-note reveal">
          <span className="label">{projectsContent.upcoming.label}</span>
          {projectsContent.upcoming.text}
        </p>
      </section>

      <CtaBand title={ui.cta.title} text={ui.cta.text} link={ui.cta.link} />
    </>
  );
}

export function ProjectDetailPage({ locale = 'es', entry, initialInterestOpen = false }) {
  return <ProjectPageBody entry={entry} initialInterestOpen={initialInterestOpen} locale={locale} />;
}

export function AboutPage({ locale = 'es' }) {
  const { about, partners, ui } = getContent(locale);
  return (
    <>
      <PageHeader kicker={about.header.kicker} title={about.header.title} lead={about.header.lead} />
      <Philosophy locale={locale} />
      <Identity content={about.practice} />
      <Statement content={about.promise} />
      <Identity locale={locale} />
      <Partners items={partners} label={ui.partners.label} ariaLabel={ui.partners.ariaLabel} />
      <CtaBand title={ui.cta.title} text={ui.cta.text} link={ui.cta.link} />
    </>
  );
}

export function ContactPage({ locale = 'es' }) {
  const { contactContent } = getContent(locale);
  return (
    <Contact
      locale={locale}
      id="formulario"
      kicker={contactContent.header.kicker}
      title={contactContent.header.title}
      text={contactContent.header.lead}
      headingLevel="h1"
    />
  );
}
