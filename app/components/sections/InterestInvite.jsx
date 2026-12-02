import RevealLines from '../RevealLines';
import InterestLink from '../InterestLink';

/**
 * Invitación breve a registrar interés (recibir novedades del proyecto). Es una banda angosta,
 * pensada como alternativa liviana al contacto: no compite con el cierre de la página.
 * Texto y destino salen de `entry.lead`.
 */
export default function InterestInvite({ lead }) {
  const { invite } = lead;
  return (
    <section className="interest-invite" aria-labelledby="interest-invite-title">
      <div className="interest-invite-inner">
        <div className="interest-invite-copy">
          <p className="kicker reveal">{invite.kicker}</p>
          <RevealLines as="h2" id="interest-invite-title" className="interest-invite-title" lines={[invite.title]} />
          <p className="reveal">{invite.text}</p>
        </div>
        <div className="interest-invite-action reveal">
          <InterestLink
            className="button button-large button-arrow"
            href={lead.href}
            project={lead.project}
            source="project-invite">
            {invite.cta}
            <span className="button-arrow-icon" aria-hidden="true">
              →
            </span>
          </InterestLink>
        </div>
      </div>
    </section>
  );
}
