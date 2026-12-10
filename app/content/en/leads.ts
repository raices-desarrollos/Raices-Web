import { brand, routes } from '../shared';

/**
 * Registro de interés (conversational form) en inglés. Misma forma y mismos `id` que
 * `leadContent` (content/leads.ts): los ids de opciones son los que viajan al backend
 * (functions/leads/catalog.js) y NO se traducen; solo cambian las etiquetas.
 * Las dos autorizaciones conservan su alcance exacto: son independientes, empiezan desmarcadas y
 * ninguna es condición para registrarse.
 *
 * La política de privacidad existe solo en español y está pendiente de revisión legal: el enlace
 * lo dice (`link`, `lang: 'es'`). No se tradujo ni se resumió (ver docs/pending-legal/README.md).
 * La única excepción es la medición de visitas: `privacyAnalytics` describe analytics y cookies
 * en inglés, en `/en/privacy`. No reemplaza al resto de la política.
 */
export const leadContentEn = {
  fields: {
    name: { label: 'Full name', autoComplete: 'name', required: 'Please enter your full name.' },
    email: {
      label: 'Email',
      placeholder: 'you@email.com',
      required: 'Please enter your email.',
      invalid: 'Please check the email format.',
    },
    phone: {
      label: 'Phone',
      hint: 'Optional',
      placeholder: '+1 …',
      invalid: 'Please check the phone number. You can include the country code (+54…).',
    },
    typologies: { legend: 'What interests you about Ceibo Vidal?', hint: 'You can choose more than one.', required: 'Please choose at least one option.' },
    purpose: {
      legend: 'Are you looking for a home to live in or as an investment?',
      options: [
        { id: 'vivienda', label: 'My own home' },
        { id: 'inversion', label: 'Investment' },
        { id: 'indeciso', label: 'I have not decided yet' },
      ],
    },
    heardFrom: {
      label: 'How did you hear about the project?',
      empty: 'Select an option',
      optional: 'Optional',
      options: [
        { id: 'instagram', label: 'Instagram' },
        { id: 'google', label: 'Google' },
        { id: 'web', label: 'Raíces website' },
        { id: 'whatsapp', label: 'WhatsApp' },
        {
          id: 'recomendacion',
          label: 'Recommendation',
          detail: {
            label: 'Who recommended the project?',
            placeholder: 'Name of the person, real estate agency, etc.',
          },
        },
        {
          id: 'otro',
          label: 'Other',
          detail: {
            label: 'How did you find us?',
            placeholder: 'Tell us how you came across us',
          },
        },
      ],
    },
    honeypot: { label: 'Website' },
  },
  privacy: {
    prefix: 'We will use your details to register your interest and, only if you authorize it, to send you news.',
    link: 'Privacy policy (in Spanish)',
    lang: 'es',
    href: routes.privacy,
  },
  flow: {
    aria: (project: string) => `Register your interest in ${project}`,
    close: 'Close',
    back: 'Back',
    next: 'Continue',
    skip: 'Skip',
    enterHint: 'or Enter',
    progress: (current: number, total: number) => `Step ${current} of ${total}`,
    steps: {
      typologies: { label: 'Interest', title: 'What interests you about Ceibo Vidal?', hint: 'Choose one or more.' },
      purpose: { label: 'Purpose', title: 'What do you have in mind?', hint: 'If you are not sure yet, that works too.' },
      heardFrom: { label: 'Source', title: (project: string) => `How did you hear about ${project}?`, hint: 'It helps us understand how you found us.' },
      name: { label: 'Introduction', title: 'We would like to get to know you.', hint: 'What is your name?' },
      contact: { label: 'Contact', title: 'Let us stay in touch.', hint: 'Your email is enough. The phone number is optional.' },
      consents: { label: 'News', title: 'One last step.', hint: 'Choose what you would like to receive. You can leave both unchecked.' },
    },
    consents: {
      project: {
        title: (project: string) => `${project} updates`,
        text: 'Availability, progress and commercial opportunities for the project',
      },
      raices: {
        title: `Future ${brand.shortName} developments`,
        text: 'Information about our upcoming real estate projects',
      },
    },
    thanks: {
      kicker: 'Interest registered',
      title: (firstName: string) => (firstName ? `Thank you, ${firstName}.` : 'Thank you.'),
      body: (project: string, consents: { project: boolean; raices: boolean }) => {
        if (consents.project && consents.raices) {
          return `We will write to you with news about ${project} and about upcoming ${brand.name} developments.`;
        }
        if (consents.project) return `We will write to you with news about ${project}.`;
        if (consents.raices) return `We will write to you only when there is news about upcoming ${brand.name} developments.`;
        return 'You will not receive news because you did not check either authorization. If you change your mind, write to us.';
      },
      summary: {
        interest: 'Your interest',
        news: 'News',
        none: 'None',
        project: (project: string) => project,
        raices: 'Future developments',
      },
      backToProject: (project: string) => `Back to ${project}`,
    },
    unavailable: {
      kicker: 'Online registration',
      title: 'Not available yet.',
      body: (project: string) =>
        `We are still setting it up. In the meantime, write to us on WhatsApp and we will keep you posted about ${project} personally.`,
      cta: 'Message us on WhatsApp',
      message: (project: string) => `Hello, I would like to receive news about ${project}.`,
    },
  },
  submit: 'Register my interest',
  sending: 'Registering…',
  errors: {
    generic: 'We could not register your interest. Please check your connection and try again in a few minutes, or write to us on WhatsApp.',
    rate: 'We received many submissions from your connection. Please wait a few minutes or write to us on WhatsApp.',
    unconfigured: 'Interest registration is not active yet. Write to us on WhatsApp and we will help you personally.',
    summary: 'Please check the highlighted fields.',
  },
  whatsapp: {
    alternative: 'If you prefer, write to us directly.',
    thanksCta: 'Continue on WhatsApp',
    thanksMessage: (project: string) => `Hello, I have just registered my interest in ${project} on the website.`,
  },
  brochure: { label: 'Sales brochure', cta: 'View sales brochure (in Spanish)' },
  requiredMark: 'Required',
  /**
   * Solo la sección de analítica y cookies. El resto de la política sigue en español
   * y no se traduce acá.
   */
  privacyAnalytics: {
    seo: {
      title: 'Analytics and cookies',
      description: `How ${brand.name} measures visits to this website, and how to accept or reject that measurement.`,
    },
    kicker: 'Legal',
    title: 'Analytics and cookies.',
    lead: 'This page only describes visit measurement. The rest of the privacy policy is available in Spanish.',
    spanishLink: 'Privacy policy (in Spanish)',
    sections: [
      {
        title: 'Analytics and cookies',
        body: [
          'If you accept, we measure visits with Google Analytics 4 (Google LLC), using the Google tag (gtag.js) only after that acceptance. Measurement is limited to site statistics: we do not enable remarketing, personalized advertising, Google Signals, or ad tracking.',
          'Google Analytics may store a cookie (for example _ga) in your browser to tell visits apart. We do not send your name, email, phone, messages, or anything you type in a form.',
          'You can accept or reject that measurement, and change your mind later, from the notice or the “Cookies” link in the footer. That choice is separate from the permissions in the contact form and the interest registration.',
          'If you reject it, we do not load the Google tag and we do not send events. Campaign parameters saved with a form, when you submit one, do not depend on this measurement.',
        ],
      },
    ],
  },
} as const;
