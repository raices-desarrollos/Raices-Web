import { contact, social } from '@/content/contact';
import { getContent } from '@/content/i18n';
import { mailtoHref } from '../../lib/contact';
import ChannelLink from '../ChannelLink';
import ContactForm from '../ContactForm';
import { InstagramIcon, LinkedInIcon } from '../Icons';
import { Cota } from '../Primitives';
import RevealLines from '../RevealLines';
import WhatsAppLink from '../WhatsAppLink';

/**
 * Bloque de contacto: canales directos a la izquierda y formulario a la derecha.
 * Se usa en /contacto y, con otro título, al pie de cada proyecto.
 */
export default function Contact({
  locale = 'es',
  id = 'contacto',
  kicker,
  title,
  text,
  cota,
  defaultSubject,
  headingLevel = 'h2',
  whatsappSource = 'contact',
}) {
  const { contactContent, ui, whatsappMessage } = getContent(locale);
  const defaults = contactContent.defaults;
  kicker = kicker ?? defaults.kicker;
  title = title ?? defaults.title;
  text = text ?? defaults.text;
  cota = cota === undefined ? defaults.cota : cota;
  const Heading = headingLevel;
  const socialLinks = [
    social.linkedin && { href: social.linkedin, label: contactContent.channels.linkedinLabel, Icon: LinkedInIcon },
    social.instagram && { href: social.instagram, label: contactContent.channels.instagramLabel, Icon: InstagramIcon },
  ].filter(Boolean);

  return (
    <section className="section contact-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="contact-inner">
        <div className="contact-copy">
          <p className="kicker reveal">{kicker}</p>
          <RevealLines as={Heading} id={`${id}-title`} className="contact-title title-stroke" lines={[title]} />
          <p className="reveal">{text}</p>

          <div className="contact-actions reveal">
            <WhatsAppLink source={whatsappSource} message={whatsappMessage} className="button button-large">
              {ui.whatsapp.consultLabel}
            </WhatsAppLink>
            <ChannelLink
              kind="whatsapp"
              location="contact-phone"
              className="contact-line"
              href={`https://wa.me/${contact.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer">
              <span className="label">{contactContent.channels.phoneLabel}</span>
              <span>{contact.whatsappDisplay}</span>
            </ChannelLink>
            <ChannelLink
              kind="email"
              location="contact-email"
              className="contact-line"
              href={mailtoHref({ subject: contactContent.mailto.defaultSubject })}>
              <span className="label">{contactContent.channels.emailLabel}</span>
              <span>{contact.email}</span>
            </ChannelLink>
          </div>

          {socialLinks.length > 0 ? (
            <div className="contact-social">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  className="button button-small"
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} ${contactContent.channels.socialAriaSuffix}`}>
                  <Icon />
                  {label}
                </a>
              ))}
            </div>
          ) : null}

          {cota ? <Cota className="contact-cota">{cota}</Cota> : null}
        </div>

        <ContactForm defaultSubject={defaultSubject} />
      </div>
    </section>
  );
}
