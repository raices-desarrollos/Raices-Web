import { contact, social } from '@/content/contact';
import { mailtoHref } from '../lib/contact';
import { whatsappMessageEn } from '../content/en';
import ContactFormEn from './ContactFormEn';
import { InstagramIcon, LinkedInIcon } from './Icons';
import { Cota } from './Primitives';
import WhatsAppLink from './WhatsAppLink';

/**
 * Bloque de contacto: canales directos a la izquierda y formulario a la derecha.
 * Se usa en /contacto y, con otro título, al pie de cada proyecto.
 */
export default function ContactEn({
  id = 'contacto',
  kicker = 'Contact',
  title = 'Let us talk.',
  text = 'For buyers abroad. We reply with the brochure, floor plans and the price list.',
  cota = 'Ceibo Vidal · Delivery planned for late 2029',
  defaultSubject,
  headingLevel = 'h2',
  whatsappSource = 'contact',
}) {
  const Heading = headingLevel;
  const socialLinks = [
    social.linkedin && { href: social.linkedin, label: 'LinkedIn', Icon: LinkedInIcon },
    social.instagram && { href: social.instagram, label: 'Instagram', Icon: InstagramIcon },
  ].filter(Boolean);

  return (
    <section className="section contact-section" id={id} aria-labelledby={`${id}-title`}>
      <div className="contact-inner">
        <div className="contact-copy reveal">
          <p className="kicker">{kicker}</p>
          <Heading id={`${id}-title`} className="title-stroke">
            {title}
          </Heading>
          <p>{text}</p>

          <div className="contact-actions">
            <WhatsAppLink source={whatsappSource} message={whatsappMessageEn} className="button button-large">
              Message us on WhatsApp
            </WhatsAppLink>
            <a
              className="contact-line"
              href={`https://wa.me/${contact.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer">
              <span className="label">WhatsApp</span>
              <span>{contact.whatsappDisplay}</span>
            </a>
            <a className="contact-line" href={mailtoHref({ subject: 'Ceibo Vidal English brochure' })}>
              <span className="label">Email</span>
              <span>{contact.email}</span>
            </a>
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
                  aria-label={`${label} of Raíces Developers`}>
                  <Icon />
                  {label}
                </a>
              ))}
            </div>
          ) : null}

          {cota ? <Cota className="contact-cota">{cota}</Cota> : null}
        </div>

        <ContactFormEn defaultSubject={defaultSubject} />
      </div>
    </section>
  );
}
