import Link from 'next/link';
import { projects, projectsContent } from '@/content/projects';
import { routes, ui } from '@/content/shared';
import { PageHeader } from '../components/Primitives';
import ProjectMark from '../components/ProjectMark';
import CtaBand from '../components/CtaBand';
import InterestLink from '../components/InterestLink';

export const metadata = {
  title: { absolute: projectsContent.seo.title },
  description: projectsContent.seo.description,
  alternates: { canonical: projectsContent.pageCanonical },
  openGraph: { url: projectsContent.pageCanonical, title: projectsContent.seo.ogTitle },
};

/** Portfolio. Cada entrada de `projects` es una tarjeta; la página escala sin rediseño. */
export default function ProjectsPage() {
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
                  {/* CTA secundario: abre el registro de interés (`/{alias}/registro`) con los UTM de la sesión. */}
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
