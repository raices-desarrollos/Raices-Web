/**
 * Textos y enlaces del "chrome" del sitio (header, footer, botón de WhatsApp, intro) por idioma.
 * Módulo liviano: lo importan componentes de cliente, así que no debe traer contenido de páginas.
 */
import { contact, contactContent } from './contact';
import { contactContentEn } from './en/contact';
import { brandEn, navItemsEn, uiEn } from './en/ui';
import { routesByLocale } from './locales';
import { brand, navItems, ui } from './shared';

const footerEs = {
  projectKicker: 'Ceibo Vidal',
  projectLinks: [
    { href: routesByLocale.es.project('ceibo-vidal'), label: 'Conocé el proyecto' },
    { href: routesByLocale.es.units, label: 'Conocé las unidades' },
    { href: routesByLocale.es.payment, label: 'Forma de pago' },
    { href: routesByLocale.es.faq, label: 'Preguntas frecuentes' },
  ],
};

const footerEn = {
  projectKicker: 'Ceibo Vidal',
  projectLinks: [
    { href: routesByLocale.en.project('ceibo-vidal'), label: 'Discover the project' },
    { href: routesByLocale.en.units, label: 'Explore the apartments' },
    { href: routesByLocale.en.payment, label: 'Payment plan' },
    { href: routesByLocale.en.faq, label: 'FAQ' },
  ],
};

export const chrome = {
  es: {
    ui,
    nav: navItems,
    routes: routesByLocale.es,
    slogan: brand.slogan,
    whatsappMessage: contact.whatsappMessage,
    mailSubject: contactContent.mailto.defaultSubject,
    footer: footerEs,
    switchTo: { locale: 'en', label: 'EN', aria: 'View in English', hrefLang: 'en', lang: 'en' },
  },
  en: {
    ui: uiEn,
    nav: navItemsEn,
    routes: routesByLocale.en,
    slogan: brandEn.slogan,
    whatsappMessage: contactContentEn.whatsappMessage,
    mailSubject: contactContentEn.mailto.defaultSubject,
    footer: footerEn,
    switchTo: { locale: 'es', label: 'ES', aria: 'Ver en español', hrefLang: 'es-AR', lang: 'es' },
  },
};
