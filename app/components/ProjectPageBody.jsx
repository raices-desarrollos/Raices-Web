import { getContent } from '@/content/i18n';
import ProjectHero from './sections/ProjectHero';
import IntroBand from './sections/IntroBand';
import Project from './sections/Project';
import ProjectGallery from './ProjectGallery';
import Green from './sections/Green';
import Typologies from './sections/Typologies';
import Location from './sections/Location';
import Partners from './sections/Partners';
import InterestInvite from './sections/InterestInvite';
import Contact from './sections/Contact';
import InterestProvider from './InterestProvider';

/**
 * Cuerpo de la página de un proyecto. Lo usan `/proyectos/{slug}` y `/{alias}/registro`: la
 * segunda es la misma página con el registro de interés ya abierto (`initialInterestOpen`), de modo
 * que el modal aparece sobre el proyecto sin ningún clic al entrar desde un enlace compartido.
 */
export default function ProjectPageBody({ entry, initialInterestOpen = false, locale = 'es' }) {
  const { routes } = getContent(locale);
  const content = (
    <>
      <ProjectHero entry={entry} locale={locale} />
      {entry.intro ? <IntroBand label={entry.intro.label} items={entry.intro.items} /> : null}
      {entry.architecture ? <Project content={entry.architecture} /> : null}
      {entry.gallery ? <ProjectGallery items={entry.gallery.items} title={entry.gallery.title} /> : null}
      {entry.green ? <Green content={entry.green} /> : null}
      {entry.typologies ? <Typologies content={entry.typologies} renderNote={entry.renderNote} /> : null}
      {entry.location ? <Location content={entry.location} /> : null}
      {entry.lead ? <InterestInvite lead={entry.lead} /> : null}
      {entry.partners ? (
        <Partners items={entry.partners.items} label={entry.partners.label} ariaLabel={entry.partners.ariaLabel} />
      ) : null}
      {entry.contact ? (
        <Contact
          locale={locale}
          id={entry.contact.id}
          kicker={entry.contact.kicker}
          title={entry.contact.title}
          text={entry.contact.text}
          cota={entry.contact.note}
          defaultSubject={entry.contact.defaultSubject}
          whatsappSource="project-contact"
        />
      ) : null}
    </>
  );

  if (!entry.lead) return content;
  return (
    <InterestProvider
      lead={entry.lead}
      projectName={entry.name}
      projectHref={routes.project(entry.slug)}
      brochureHref={entry.brochure?.href}
      initialOpen={initialInterestOpen}
      locale={locale}>
      {content}
    </InterestProvider>
  );
}
