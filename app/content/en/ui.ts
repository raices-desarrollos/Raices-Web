import { brand } from '../shared';
import { routesEn } from '../locales';

/**
 * Textos de interfaz en inglés. Misma forma que `ui` (content/shared.ts): los componentes reciben
 * uno u otro según el idioma, sin ramas de texto dentro del componente.
 */
export const brandEn = {
  slogan: 'We build homes\nwe would live in ourselves.',
  idea: 'We build homes we would live in ourselves.',
} as const;

export const uiEn = {
  skipToContent: 'Skip to content',
  header: {
    navLabel: 'Main navigation',
    brandHomeLabel: `${brand.name}, go to the home page`,
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    consultCta: 'Contact',
    switchToOther: 'Ver en español',
  },
  footer: {
    sectionsLabel: 'Site sections',
    homeLink: 'Home',
    contactLabel: 'Contact',
    backToTop: 'Back to top',
  },
  labels: {
    program: 'Program',
    delivery: 'Delivery',
    deliveryPrefixed: (year: string) => `Expected in ${year}`,
    location: 'Location',
    synthesis: 'Project summary',
  },
  cta: {
    title: "Let's talk.",
    text: 'Get in touch for information about the project, floor plans and apartments.',
    link: { label: 'Contact', href: routesEn.contact },
  },
  notFound: {
    kicker: 'Error 404',
    title: 'This page does not exist.',
    lead: 'The link may have changed with the new structure of the site.',
    seoTitle: 'Page not found',
    homeLabel: 'Go to the home page',
    projectsLabel: 'View projects',
  },
  carousel: {
    label: 'Visual preview of Ceibo Vidal',
    previous: 'Previous image',
    next: 'Next image',
    slide: 'Image',
    of: 'of',
    roleDescription: 'carousel',
    slideRoleDescription: 'slide',
  },
  gallery: {
    title: 'Gallery',
    stripLabel: 'Project images',
    enlargePrefix: 'Enlarge:',
    previous: 'Previous',
    next: 'Next',
    lightbox: 'Enlarged image',
    close: 'Close',
    thumbsLabel: 'Thumbnails',
    of: 'of',
    viewerLabel: 'Image viewer',
    roleDescription: 'carousel',
  },
  whatsapp: {
    consultLabel: 'Message us on WhatsApp',
  },
  contact: {
    writeUs: 'Write to us',
    typologyInquiry: 'Ask about this apartment type',
  },
  typologies: {
    tabsLabel: 'Apartment types',
  },
  intro: {
    explore: 'Explore ↓',
  },
  partners: {
    label: 'Developed together with',
    ariaLabel: 'Project partners',
  },
} as const;

export const navItemsEn = [
  { href: routesEn.projects, label: 'Projects' },
  { href: routesEn.about, label: 'About us' },
  { href: routesEn.contact, label: 'Contact' },
] as const;
