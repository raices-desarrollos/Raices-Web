import { brand } from '../shared';
import { routesEn } from '../locales';

/**
 * Contacto en inglés. Misma forma que `contactContent` (content/contact.ts). El formulario usa la
 * misma infraestructura de captación (`contact.formEndpoint`): solo cambian los textos. Los valores
 * de `contact.subjects` viajan al worker tal cual (en español); acá solo se traduce la etiqueta.
 */
export const contactContentEn = {
  seo: {
    title: 'Contact | Raíces Developers',
    description: 'Get in touch with Raíces Developers to receive information about our real estate projects.',
    ogTitle: 'Contact | Raíces Developers',
  },
  header: {
    kicker: 'Contact',
    title: "Let's talk.",
    lead: 'Get in touch for information about the project, floor plans and apartments.',
  },
  section: {
    kicker: 'Channels',
    title: 'Write to us.',
    text: 'Leave us a message or write to us on WhatsApp.',
  },
  defaults: {
    kicker: 'Contact',
    title: "Let's talk.",
    text: 'Get in touch for information about the project, floor plans and apartments.',
    cota: 'Ceibo Vidal · Delivery expected in 2029',
  },
  channels: {
    whatsappLabel: 'WhatsApp',
    phoneLabel: 'Phone',
    emailLabel: 'Email',
    linkedinLabel: 'LinkedIn',
    instagramLabel: 'Instagram',
    socialAriaSuffix: `of ${brand.name}`,
  },
  mailto: {
    defaultSubject: 'Inquiry about Ceibo Vidal',
  },
  /** Mensaje de WhatsApp prellenado en inglés (el del idioma español está en `contact.whatsappMessage`). */
  whatsappMessage: 'Hello, I would like to receive information about Ceibo Vidal.',
  inquiry: {
    aboutSubject: (subject: string) => `Hello, I would like to receive information about ${subject}.`,
    general: 'Hello, I would like to make an inquiry to Raíces Developers.',
    generalSubject: 'Consulta general',
    namePrefix: 'Name:',
    emailPrefix: 'Email:',
  },
  subjectLabels: { 'Ceibo Vidal': 'Ceibo Vidal', 'Consulta general': 'General inquiry' } as Record<string, string>,
  form: {
    name: { label: 'Name', placeholder: 'Your name', required: 'Please enter your name.' },
    email: {
      label: 'Email',
      placeholder: 'you@email.com',
      required: 'Please enter your email.',
      invalid: 'Please check the email format.',
    },
    subject: { label: 'Subject' },
    message: {
      label: 'Message',
      placeholder: 'I would like to receive information about the apartments.',
      required: 'Please tell us briefly what you would like to know.',
    },
    honeypot: { label: 'Website' },
    consent: {
      label: 'I agree that Raíces Developers may use this information to reply to my inquiry.',
      required: 'We need your consent to reply to you.',
    },
    submit: 'Send message',
    sending: 'Sending…',
    hintConfigured: 'Your message reaches the Raíces team by email.',
    hintUnconfigured: 'Sending by email is not active yet. In the meantime, write to us on WhatsApp.',
    statusSent: 'We have received your message and will get back to you soon.',
    statusUnconfigured: 'Sending by email is not configured yet. Use the WhatsApp button to write to us now.',
    statusError: 'We could not send your message. Please try again in a few minutes or write to us on WhatsApp.',
  },
  pageCanonical: `${routesEn.contact}/`,
} as const;
