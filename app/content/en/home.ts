import { homeContent } from '../home';
import { brand } from '../shared';
import { routesEn } from '../locales';

/**
 * Home institucional en inglés. Misma estructura, medios y animaciones que `homeContent`:
 * solo cambian los textos y los destinos.
 */
export const homeContentEn = {
  hero: {
    kicker: brand.name,
    title: 'We build homes we would live in ourselves.',
    titleQuiet: 'We build homes',
    titleEmphasis: 'we would live in ourselves.',
    lead: 'We believe a building should be designed first for the people who will live in it, and only then for those who will sell it.',
    primaryCta: { label: 'Explore projects', href: routesEn.projects },
    secondaryCta: { label: 'About Raíces', href: routesEn.about },
    unitsCta: { label: 'Explore the apartments', href: routesEn.units },
    cota: `${brand.name} · ${brand.city}`,
    media: {
      video: homeContent.hero.media.video,
      image: { ...homeContent.hero.media.image },
      note: 'Reference image',
    },
  },
  about: {
    title: 'We build spaces that are a pleasure to live in.',
    lead: 'Every choice has a purpose, every space works well and every project keeps making sense as the years go by.',
    link: { label: 'About Raíces', href: routesEn.about },
  },
  featured: {
    kicker: 'Project 001 · Saavedra',
    link: { label: 'Discover Ceibo Vidal' },
    cta: 'Explore the project',
    address: 'Vidal 3849 · Saavedra, Buenos Aires',
    mediaAriaSuffix: 'discover Ceibo Vidal',
  },
  cta: {
    title: 'Shall we talk about your next home?',
    link: { label: 'Contact us', href: routesEn.contact },
  },
  seo: {
    title: 'Raíces Developers | Real estate developer in Buenos Aires',
    description:
      'We build homes we would live in ourselves. Discover Raíces Developers and our developments in Buenos Aires.',
  },
} as const;
