import { routesEn } from '../locales';
import { ceiboVidalContentEn } from './ceibo-vidal';

/** Registro de desarrollos en inglés: misma estructura que `projects` (content/projects.ts). */
export const projectsEn = [ceiboVidalContentEn];
export const featuredProjectEn = projectsEn[0];

export function getProjectEn(slug: string) {
  return projectsEn.find((entry) => entry.slug === slug);
}

export const projectsContentEn = {
  seo: {
    title: 'Projects | Raíces Developers',
    description: 'Discover the real estate developments of Raíces Developers in Buenos Aires.',
    ogTitle: 'Projects | Raíces Developers',
  },
  header: {
    kicker: 'Projects',
    title: 'Our developments.',
    lead: 'Every project follows one simple idea: building homes we would live in ourselves.',
  },
  listLabel: 'Developments',
  card: {
    viewLabel: 'Discover the project',
    ariaSuffix: 'discover the project',
  },
  upcoming: {
    label: 'Upcoming developments',
    text: 'New Raíces projects will be published on this page.',
  },
  pageCanonical: `${routesEn.projects}/`,
} as const;
