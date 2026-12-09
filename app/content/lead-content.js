/**
 * Textos del registro de interés por idioma. Módulo liviano para componentes de cliente
 * (InterestFlow, InterestDialog): ambos idiomas tienen la misma forma y los mismos `id`, que son
 * los que viajan al backend (functions/leads/catalog.js). Solo cambian las etiquetas.
 */
import { leadContent } from './leads';
import { leadContentEn } from './en/leads';

export const getLeadContent = (locale = 'es') => (locale === 'en' ? leadContentEn : leadContent);
