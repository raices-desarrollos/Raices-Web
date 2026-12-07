/**
 * Contenido en inglés para compradores del exterior (ruta /en/).
 * Fuente: documento "Inversores internacionales" (diciembre de 2026).
 * Reglas de redacción: se vende una vivienda, no una inversión. Sin retornos, sin
 * rentabilidad, sin comparar con otros activos. Todo dato de terceros lleva fuente y fecha.
 * Los valores de m² de la lista de precios son los de la carpeta comercial; los de las
 * tipologías (planos) están en site.js. TODO: conciliar ambas bases antes de publicar.
 */
import { asset } from '@/content/shared';
import { featuredProject as project } from '@/content/projects';

export const EN = '/en';

export const routesEn = {
  home: `${EN}/`,
  building: `${EN}/building/`,
  prices: `${EN}/prices/`,
  payment: `${EN}/payment-plan/`,
  abroad: `${EN}/buying-from-abroad/`,
  saavedra: `${EN}/saavedra/`,
  faq: `${EN}/faq/`,
  contact: `${EN}/contact/`,
};

/** Rutas con equivalente en español (para hreflang y el selector de idioma). */
export const enToEs = {
  [routesEn.home]: '/',
  [routesEn.building]: '/proyectos/ceibo-vidal/',
  [routesEn.contact]: '/contacto/',
  [routesEn.prices]: '/unidades/',
  [routesEn.payment]: '/formas-de-pago/',
  [routesEn.abroad]: '/como-comprar/',
  [routesEn.saavedra]: '/mercado-saavedra/',
  [routesEn.faq]: '/preguntas-frecuentes/',
};
export const esToEn = Object.fromEntries(Object.entries(enToEs).map(([en, es]) => [es, en]));

export const navEn = [
  { href: routesEn.building, label: 'The building' },
  { href: routesEn.prices, label: 'Prices' },
  { href: routesEn.abroad, label: 'Buying from abroad' },
  { href: routesEn.contact, label: 'Contact' },
];

/** Si es false, se oculta la comparación con el promedio de obra nueva de la zona. */
export const SHOW_MARKET_COMPARISON = true;

export const NOTICE =
  'List prices in US dollars as of December 2026, subject to change without notice. Areas and delivery date are estimates. This is not an offer of securities or a financial investment. Market data comes from third parties and is shown for information only. Read the contract and consult your own legal and tax advisers.';

export const SOURCE_NOTE =
  'Source: Reporte Inmobiliario, Market Analytics, report dated 14 April 2026. Asking prices, not closing prices. Ceibo Vidal list prices as of December 2026. For information only.';

export const whatsappMessageEn = 'Hello, I would like to receive the English brochure and price list for Ceibo Vidal.';

/** Los valores de `subjects` se envían tal cual al worker (en español); acá solo se traduce la etiqueta. */
/** Textos de chrome (header, footer, WhatsApp) en inglés; misma forma que `ui` en content/shared.ts. */
export const uiEn = {
  header: {
    navLabel: 'Main navigation',
    brandHomeLabel: 'Raíces Developers, home',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    consultCta: 'Inquire',
  },
  footer: {
    sectionsLabel: 'Site sections',
    homeLink: 'Home',
    contactLabel: 'Contact',
    backToTop: 'Back to top',
  },
  whatsapp: { consultLabel: 'Message us on WhatsApp' },
};

export const contactEn = {
  subjectLabels: { 'Ceibo Vidal': 'Ceibo Vidal', 'Consulta general': 'General inquiry' },
};

/** Textos del formulario de contacto en inglés (misma forma que `contactContent.form`). */
export const contactFormEn = {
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
    placeholder: 'I would like the English brochure and the price list.',
    required: 'Tell us briefly what you would like to know.',
  },
  honeypot: { label: 'Website' },
  consent: {
    label: 'I agree that Raíces Developers may use these details to reply to my inquiry.',
    required: 'We need your consent to reply to you.',
  },
  submit: 'Send message',
  sending: 'Sending…',
  hintConfigured: 'Your message reaches the Raíces team by email.',
  hintUnconfigured: 'Email sending is not active yet. In the meantime, write to us on WhatsApp.',
  statusSent: 'We received your message. We reply within one business day.',
  statusUnconfigured: 'Email sending is not configured yet. Use the WhatsApp button to write to us now.',
  statusError: 'We could not send the message. Please try again in a few minutes or write to us on WhatsApp.',
};

export const homeEn = {
  kicker: 'New apartments · Saavedra, Buenos Aires',
  title: 'Twelve apartments. One address in Saavedra.',
  lead: 'A boutique new building with a rooftop terrace with jacuzzi and solarium, an indoor–outdoor lounge and private terraces. List prices in US dollars from USD 101,660. Delivery planned for late 2029.',
  facts: [
    { label: 'Address', text: 'Vidal 3849 · Saavedra, Buenos Aires' },
    { label: 'Building', text: '12 apartments · studio, 2 and 3 rooms · every unit with a balcony' },
    { label: 'List prices', text: 'From USD 101,660 to USD 249,233' },
    { label: 'Delivery', text: 'Planned for late 2029 (estimate)' },
  ],
  pillars: [
    {
      label: 'Small by design',
      text: 'Only 12 homes on 4 floors, 3 per floor. You know your neighbors and the building stays quiet.',
    },
    {
      label: 'Clear prices',
      text: 'The full list of 12 apartments is public, in US dollars, with the payment plan next to it.',
    },
    {
      label: 'Space to live outside',
      text: 'Rooftop terrace with jacuzzi and solarium, indoor–outdoor lounge, private terraces and a balcony in every unit.',
    },
    {
      label: 'Easy from abroad',
      text: 'A bilingual team answers in English and Spanish, sends a monthly construction update with photos and keeps every document in one shared folder.',
    },
    {
      label: 'Established backing',
      text: 'Developed by Raíces Developers with the backing of G&D Developers and Daimar Developers. This backing is not a guarantee of the purchase.',
    },
  ],
};

export const buildingEn = {
  title: 'A low, bright, green building.',
  lead: 'Ground floor plus four floors of three apartments, topped by a private rooftop. Green is part of the design: facade, balconies, terrace, irrigation and upkeep.',
  amenities: [
    { label: 'Ground floor', items: ['Indoor–outdoor lounge (SUM)', 'Cowork', 'Parking spaces (on request)'] },
    { label: 'Rooftop', items: ['Shared terrace with jacuzzi and solarium'] },
    { label: 'Also', items: ['Private terraces (on request)', 'Storage rooms (on request)', 'Bicycle room'] },
  ],
  typologies: {
    monoambiente: { title: 'Studio', department: 'Apartment B' },
    'dos-ambientes': { title: '2 rooms', department: 'Apartment C' },
    'tres-ambientes': { title: '3 rooms', department: 'Apartment A' },
  },
  areaLabels: { Cubierto: 'Covered', 'Balcón': 'Balcony', Total: 'Total' },
  gallery: [
    {
      src: project.cover.src,
      width: project.cover.width,
      height: project.cover.height,
      alt: 'Render of the Ceibo Vidal facade: a ground floor and four floors with continuous balconies and hanging plants on every level',
      caption: 'Facade on Vidal street',
      note: 'Reference render',
    },
    {
      src: asset('/assets/images/terraza-verde.webp'),
      width: 1536,
      height: 1024,
      alt: 'Rooftop terrace with a jacuzzi, planters with dense vegetation, trees and loungers, with the city behind',
      caption: 'Shared rooftop terrace',
      note: 'Reference image',
    },
    {
      src: asset('/assets/images/balcones-tensores.webp'),
      width: 1536,
      height: 1024,
      alt: 'Balconies with climbing plants guided by vertical steel cables',
      caption: 'Balconies with climbing plants',
      note: 'Reference image',
    },
  ],
  renderNote: 'Reference render. Images are illustrative and may vary on site.',
  areasNote: 'Areas follow the drawings and are approximate, subject to final plans.',
};

/** Lista vigente (carpeta comercial). Total con amenities = base del USD/m². */
export const priceList = [
  { floor: '1', unit: 'A', type: '3 rooms', view: 'Front', covered: 71, total: 82, weighted: 86, price: 234715, usdm2: 2729 },
  { floor: '1', unit: 'B', type: 'Studio', view: 'Rear', covered: 34, total: 37, weighted: 39, price: 101660, usdm2: 2607 },
  { floor: '1', unit: 'C', type: '2 rooms', view: 'Rear', covered: 48, total: 54, weighted: 57, price: 149564, usdm2: 2624 },
  { floor: '2', unit: 'A', type: '3 rooms', view: 'Front', covered: 71, total: 82, weighted: 86, price: 239554, usdm2: 2786 },
  { floor: '2', unit: 'B', type: 'Studio', view: 'Rear', covered: 34, total: 37, weighted: 39, price: 103756, usdm2: 2660 },
  { floor: '2', unit: 'C', type: '2 rooms', view: 'Rear', covered: 48, total: 54, weighted: 57, price: 152648, usdm2: 2678 },
  { floor: '3', unit: 'A', type: '3 rooms', view: 'Front', covered: 71, total: 82, weighted: 86, price: 244394, usdm2: 2842 },
  { floor: '3', unit: 'B', type: 'Studio', view: 'Rear', covered: 34, total: 37, weighted: 39, price: 105852, usdm2: 2714 },
  { floor: '3', unit: 'C', type: '2 rooms', view: 'Rear', covered: 48, total: 54, weighted: 57, price: 155732, usdm2: 2732 },
  { floor: '4', unit: 'A', type: '3 rooms', view: 'Front', covered: 71, total: 82, weighted: 86, price: 249233, usdm2: 2898 },
  { floor: '4', unit: 'B', type: 'Studio', view: 'Rear', covered: 34, total: 37, weighted: 39, price: 107948, usdm2: 2768 },
  { floor: '4', unit: 'C', type: '2 rooms', view: 'Rear', covered: 48, total: 54, weighted: 57, price: 158815, usdm2: 2786 },
];

export const pricesEn = {
  title: 'Prices for all 12 apartments.',
  lead: 'The full launch list, in US dollars. Prices rise slightly floor by floor. Parking spaces, storage rooms and private terraces are available on request.',
  footnote:
    'Weighted area is the base used for USD per m² in our price list: total area including the share of shared amenities. Areas are approximate and subject to final plans.',
  comparison: {
    title: 'How the list compares with the area',
    text: 'New-build asking prices around Vidal 3849 average USD 3,618–3,807 per m². Our launch list starts at USD 2,607 per m², 24–28% below that average. New construction in this area is listed at a 20–37% premium over resale.',
  },
};

export const paymentEn = {
  title: 'Flexible payment plans from 30% upfront.',
  lead: 'The standard plan splits the price into a down payment in US dollars when you sign the purchase contract and installments for the rest. Ask us about the options available for buyers abroad.',
  steps: [
    { label: '30% in US dollars', text: 'Paid when you sign the purchase contract (boleto de compraventa), by bank transfer from an account in your name.' },
    { label: '70% in 24 installments', text: 'Paid in pesos, adjusted by the CAC construction cost index, during the works.' },
    { label: 'Early payment', text: 'You can pay installments ahead of time without penalty.' },
    { label: 'Costs', text: 'Stamp tax, escribano and registry fees are paid by the buyer. We send an itemized estimate with every offer.' },
  ],
  example: {
    title: 'Worked example: studio, floor 1',
    rows: [
      ['List price', 'USD 101,660'],
      ['Down payment (30%)', 'USD 30,498'],
      ['Balance (70%)', 'USD 71,162'],
      ['Reference installment (balance ÷ 24)', 'USD 2,965, paid in pesos at the CAC-adjusted value'],
    ],
    note: 'The peso value of each installment changes with the CAC index. This example is a reference, not a quote.',
  },
};

export const stepsEn = [
  { label: 'First video call and unit choice', text: 'We walk you through the building, the floor plans and the price list, and answer in English or Spanish.' },
  { label: 'Reserve and compliance check', text: 'You send your passport, a declaration on politically exposed status, beneficial-owner details and proof of where your funds come from. We check names against international sanctions lists before anything is signed.' },
  { label: 'Argentine tax ID (CUIT)', text: 'A representative in Argentina files the registration with the tax authority (ARCA) on your behalf. Since March 2026, ARCA issues a CUIT to individuals instead of the former CDI.' },
  { label: 'Sign in person or by attorney', text: 'You can travel and sign before the escribano (notary), or sign a power of attorney in your country, apostilled under The Hague Convention, or at an Argentine consulate. The escribano confirms the document is enough.' },
  { label: 'Purchase contract and down payment', text: 'You sign the boleto and transfer the down payment from an account in your name. Your bank and the escribano confirm the current route for sending funds.' },
  { label: 'Monthly updates and installments', text: 'You pay the installments and receive a monthly construction update with photos. Every contract, receipt and document lives in one shared folder.' },
  { label: 'Deed at delivery', text: 'You sign the deed (escritura) before the escribano, in person or through your attorney. Delivery is planned for late 2029; demolition starts in March 2027. Both dates are estimates.' },
];

export const abroadEn = {
  title: 'Buying from abroad, step by step.',
  lead: 'Most steps can be done from your country. There is one choice to make: sign in person, or give a power of attorney to someone in Argentina.',
  documents: [
    'Passport',
    'Argentine tax ID (CUIT), obtained through a representative',
    'Declaration on politically exposed status and beneficial-owner details',
    'Proof of where your funds come from (for example bank statements)',
    'If you use an attorney: an apostilled power of attorney, translated in Argentina by a certified translator',
  ],
  costs: [
    'Stamp tax and escribano and registry fees are paid at the deed.',
    'The owner pays municipal taxes (ABL) and building expenses from possession.',
    'Taxes on a later sale or on rental income depend on your situation. Your adviser in Argentina confirms what applies to you.',
  ],
  risks: [
    'Until the deed, a purchase contract (boleto) gives you contractual rights, not title.',
    'Works can be delayed and costs can change. We explain the risks of buying off-plan in writing before you sign.',
    'We do not give tax or exchange advice. Your escribano and your own advisers confirm each step.',
  ],
};

export const saavedraEn = {
  title: 'Saavedra, a residential neighborhood of parks and homeowners.',
  lead: 'Half a block from Boulevard García del Río and four blocks from Parque Saavedra, in the north of Buenos Aires.',
  points: [
    { label: 'Nature', text: 'Parque Saavedra, four blocks away, and Boulevard García del Río, half a block away.' },
    { label: 'Neighborhood life', text: 'Cafés, restaurants, shops and culture.' },
    { label: 'Getting around', text: 'Av. Cabildo, Subte line D, Metrobús and General Paz, with quick access to the province.' },
    { label: 'Services', text: 'Dot Baires Shopping, shops and supermarkets a few minutes away.' },
  ],
  figures: [
    { label: '64%', text: 'of households in the area own their home' },
    { label: '30–39', text: 'is the largest age group among residents' },
    { label: '54', text: 'building permits in the area since 2017' },
  ],
  figuresTitle: 'The area in numbers',
};

export const faqEn = [
  { q: 'Can a foreigner buy an apartment in Buenos Aires?', a: 'Yes. Urban property has no nationality restriction. Restrictions apply to rural land only. An Argentine escribano (notary) handles the deed.' },
  { q: 'Do I need to be in Argentina to buy?', a: 'Not for most steps. You can sign through an attorney-in-fact with an apostilled power of attorney, or travel for the deed. Your escribano confirms which route fits you.' },
  { q: 'Which documents do I need?', a: 'Your passport, an Argentine tax ID (CUIT) obtained through a representative, a declaration on politically exposed status, proof of where your funds come from and, if you use an attorney, an apostilled power of attorney.' },
  { q: 'In which currency are prices and payments?', a: 'List prices are in US dollars. The standard plan is 30% in dollars and 70% in 24 installments in pesos adjusted by the CAC construction index. Ask us about the available options for foreign buyers.' },
  { q: 'How do I send the money from abroad?', a: 'By bank transfer from an account in your name. Exchange rules changed in 2025 and 2026, so your bank and escribano confirm the current route. We do not give exchange advice.' },
  { q: 'Which taxes and costs should I expect?', a: 'Stamp tax, escribano and registry fees apply at the deed, and the owner pays municipal taxes and building expenses. We send an itemized estimate with every offer. Your tax adviser confirms what applies to you.' },
  { q: 'When will the building be delivered?', a: 'Demolition starts in March 2027 and delivery is planned for late 2029. These are estimates and may change.' },
  { q: 'What do I own before the deed?', a: 'A purchase contract (boleto) gives you contractual rights, not title. The title passes at the deed. We explain the risks of buying off-plan in writing before you sign.' },
  { q: 'Who is behind the project?', a: 'Ceibo Vidal is developed by Raíces Developers with the backing of G&D Developers and Daimar Developers. This backing is not a guarantee of the purchase.' },
  { q: 'Can I rent the apartment?', a: 'Current rental rules let owner and tenant agree on term, currency and adjustment. We do not manage rentals or promise any rental income.' },
  { q: 'Does buying give me residency?', a: 'Buying property does not by itself grant residency. For residency, check the requirements of the Argentine immigration office.' },
  { q: 'Can I add a parking space or storage room?', a: 'Yes, there are 6 parking spaces and storage rooms available on request. Ask us for availability and price.' },
];

export const contactPageEn = {
  title: 'Request the English brochure.',
  lead: 'Tell us which size you are considering. Our bilingual team replies within one business day with the brochure, the price list and a worked payment example.',
  kicker: 'Contact',
  text: 'Leave a message or write to us on WhatsApp. We reply in English or Spanish within one business day.',
  cota: 'Ceibo Vidal · Delivery planned for late 2029',
};

export const ctaEn = {
  title: 'Let us talk about your apartment.',
  text: 'Request the English brochure and price list. We reply within one business day.',
  link: { label: 'Request the brochure', href: routesEn.contact },
};

export const metaEn = {
  home: {
    title: 'Ceibo Vidal | 12 New Apartments in Saavedra, Buenos Aires',
    description:
      'Boutique new building in Saavedra, Buenos Aires. 12 apartments, rooftop jacuzzi, private terraces. List prices in USD from 101,660. Delivery late 2029.',
  },
  building: {
    title: 'The Building: Amenities, Floor Plans | Ceibo Vidal',
    description:
      '12 apartments on 4 floors: rooftop with jacuzzi and solarium, indoor-outdoor lounge, private terraces. See unit types.',
  },
  prices: {
    title: 'Apartment Prices in USD, Saavedra | Ceibo Vidal',
    description:
      'Full price list for all 12 apartments at Vidal 3849, Saavedra: studios, 2 and 3 rooms, from USD 101,660 to 249,233. Launch list, subject to change.',
  },
  abroad: {
    title: 'Buying From Abroad, Step by Step | Ceibo Vidal',
    description:
      'How a non-resident buys a new apartment in Buenos Aires: documents, power of attorney, paying from abroad, taxes and deed. Bilingual support included.',
  },
  payment: {
    title: 'Payment Plan: 30% Down, 24 Installments | Ceibo Vidal',
    description:
      'Ceibo Vidal payment plan: 30% in US dollars, 70% in 24 installments in pesos adjusted by the CAC construction index. Worked example for a studio.',
  },
  saavedra: {
    title: 'Saavedra, Buenos Aires: Neighborhood Guide | Ceibo Vidal',
    description:
      'Saavedra is a residential neighborhood of homeowners with parks and shopping nearby. Market figures from Reporte Inmobiliario, April 2026.',
  },
  faq: {
    title: 'Foreign Buyers FAQ | Ceibo Vidal, Saavedra',
    description:
      'Answers for buyers outside Argentina: documents, paying in dollars, taxes, delivery date, power of attorney, rentals and what we can and cannot promise.',
  },
  contact: {
    title: 'Request the English Brochure | Ceibo Vidal',
    description:
      'Request the English brochure and price list for Ceibo Vidal, Saavedra. Our bilingual team replies within one business day.',
  },
};
