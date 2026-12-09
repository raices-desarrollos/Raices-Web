/**
 * Punto único para obtener el contenido de un idioma. Los componentes y las páginas reciben
 * `locale` ('es' | 'en') y piden acá sus textos; la estructura de cada objeto es la misma en los
 * dos idiomas, así que no hay ramas de texto dentro de los componentes.
 *
 * Dónde vive cada cosa:
 *  - Chrome (header, footer, galería, etc.):  shared.ts (es) · en/ui.ts (en)
 *  - Home, Nosotros, Proyectos, Contacto:     home.ts, about.ts, projects.ts, contact.ts (es) · en/*.ts (en)
 *  - Ceibo Vidal:                             ceibo-vidal.ts (es) · en/ceibo-vidal.ts (en)
 *  - Páginas comerciales:                     commercial/es.js · commercial/en.js
 *  - Correspondencia de rutas e hreflang:     locales.js
 */
import { aboutContent } from './about';
import { contact, contactContent } from './contact';
import { homeContent } from './home';
import { featuredProject, getProject, projects, projectsContent } from './projects';
import { brand, navItems, partners, ui } from './shared';
import { aboutContentEn } from './en/about';
import { contactContentEn } from './en/contact';
import { homeContentEn } from './en/home';
import { featuredProjectEn, getProjectEn, projectsContentEn, projectsEn } from './en/projects';
import { brandEn, navItemsEn, uiEn } from './en/ui';
import { commercialEn } from './commercial/en';
import { commercialEs } from './commercial/es';
import { routesByLocale } from './locales';

const es = {
  locale: 'es',
  htmlLang: 'es-AR',
  ogLocale: 'es_AR',
  routes: routesByLocale.es,
  ui,
  nav: navItems,
  slogan: brand.slogan,
  home: homeContent,
  about: aboutContent,
  projectsContent,
  projects,
  featuredProject,
  getProject,
  contactContent,
  whatsappMessage: contact.whatsappMessage,
  partners,
  commercial: commercialEs,
};

const en = {
  locale: 'en',
  htmlLang: 'en',
  ogLocale: 'en_US',
  routes: routesByLocale.en,
  ui: uiEn,
  nav: navItemsEn,
  slogan: brandEn.slogan,
  home: homeContentEn,
  about: aboutContentEn,
  projectsContent: projectsContentEn,
  projects: projectsEn,
  featuredProject: featuredProjectEn,
  getProject: getProjectEn,
  contactContent: contactContentEn,
  whatsappMessage: contactContentEn.whatsappMessage,
  partners,
  commercial: commercialEn,
};

const byLocale = { es, en };

export const getContent = (locale = 'es') => byLocale[locale] ?? es;
