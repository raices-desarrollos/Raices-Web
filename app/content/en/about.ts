import { routesEn } from '../locales';

/** Nosotros en inglés. Misma estructura que `aboutContent` (content/about.ts). */
export const aboutContentEn = {
  seo: {
    title: 'About us | Raíces Developers',
    description:
      'Our philosophy: sound judgment, simplicity and decisions made with the people who will live in our buildings in mind.',
    ogTitle: 'About us | Raíces Developers',
  },
  header: {
    kicker: 'About us',
    title: 'We build homes we would live in ourselves.',
    lead: [
      'We are a real estate developer based in Buenos Aires.',
      'In every project we start from one question: how will people live here?',
      'From there, we design bright, functional and lasting spaces, made to accompany everyday life. Because the real value of a place begins when someone lives in it.',
    ],
  },
  philosophy: {
    sectionLabel: 'What we believe',
    kicker: '',
    title: 'Trust is earned by delivering.',
    titleLines: ['Trust is earned', 'by delivering.'],
    paragraphs: [
      'Buying a property is one of the most important decisions in a person’s life. Behind every unit there are years of work, savings, effort and expectations.',
      'That is why we understand that building also means taking on a responsibility to the people who place their trust in us.',
    ],
    quote: 'We believe in doing things well, taking care over every decision and delivering on what we promise.',
  },
  practice: {
    id: 'construir',
    kicker: 'How we build',
    title: 'We make decisions with sound judgment.',
    lead: 'Every project starts from the search for a balance between design, function and durability. ',
    points: [
      {
        label: 'Simplicity',
        text: 'We choose clear solutions and spaces that do not need excess to feel right. We believe beauty is not an add-on: it is part of how we build.',
      },
      {
        label: 'Functionality',
        text: 'We design bright, comfortable spaces that are easy to live in. Every decision has a purpose: to improve the everyday experience of the people who live there.',
      },
      {
        label: 'Durability',
        text: 'We prefer lasting solutions. We aim to create spaces that make sense today and keep making sense tomorrow.',
      },
    ],
  },
  promise: {
    id: 'promesa',
    kicker: 'Our promise',
    title: 'We build every project as if it were for ourselves.',
    paragraphs: [
      'With attention to detail, respect for the surroundings and commitment to the people who will live there.',
      'Designed for living today. Built to last.',
    ],
  },
  identity: {
    id: 'identidad',
    kicker: 'Identity',
    title: 'Nature is not decoration. It is part of the project.',
    lead: 'Every place has an identity, and every project a way of respecting it. That is why our buildings take the names of native trees and are designed for the neighborhood they will become part of.',
    points: [
      {
        label: 'Greenery as part of the design',
        text: 'Vegetation takes part in decisions about the facade, balconies and terraces. It is not added at the end: it is built in from the start.',
      },
      {
        label: 'An identity of its own',
        text: 'Each building carries the name of a native tree and expresses a recognizable signature, without losing sight of the character of its neighborhood.',
      },
      {
        label: 'A dialogue with the surroundings',
        text: 'We bring nature and architecture together to create spaces that accompany everyday life and connect with the city.',
      },
    ],
    close: 'We build with the city we want to live in tomorrow in mind.',
  },
  pageCanonical: `${routesEn.about}/`,
} as const;
