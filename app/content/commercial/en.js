/**
 * Páginas comerciales de Ceibo Vidal en inglés. Misma estructura que `es.js` (que es la referencia):
 * si se agrega o cambia un campo allá, hay que reflejarlo acá. Las mismas reglas de redacción:
 * sin precios propios, sin promesas de retorno, sin compromisos operativos no confirmados y con
 * fuente, fecha y enlace al original en todo dato de terceros. Pendiente de revisión legal.
 *
 * La guía «Buying from abroad» y sus preguntas frecuentes NO están acá: están retenidas hasta su
 * validación legal en `content/pending-legal/` (no se publican ni se indexan).
 *
 * Terminología: monoambiente → studio apartment · 2 ambientes → one-bedroom apartment ·
 * 3 ambientes → two-bedroom apartment · frente → street-facing · contrafrente → rear-facing ·
 * expensas → monthly building fees (building expenses).
 */
import { routesEn } from '../locales';
import { unitSurfaces } from './units-data';

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const ars = (n) => `ARS ${fmt(n)}`;

const TYPE_LABEL = { three: 'Two-bedroom apartment', studio: 'Studio apartment', two: 'One-bedroom apartment' };
const ORIENTATION_LABEL = { front: 'Street-facing', rear: 'Rear-facing' };

const EXPENSE_RANGE = { min: 3500, max: 5500 };
const expenseRows = [
  { type: 'Studio apartment (B)', m2: 37 },
  { type: 'One-bedroom apartment (C)', m2: 54 },
  { type: 'Two-bedroom apartment (A)', m2: 82 },
].map((row) => ({
  type: row.type,
  m2: `${row.m2} m²`,
  range: `${ars(row.m2 * EXPENSE_RANGE.min)} – ${fmt(row.m2 * EXPENSE_RANGE.max)}`,
}));

export const commercialEn = {
  inLanguage: 'en',
  cta: {
    title: 'Shall we talk about your apartment?',
    text: 'Get in touch to learn about the apartments, floor plans and purchase terms.',
    link: { label: 'Contact', href: routesEn.contact },
    whatsapp: { source: 'cta-en', label: 'Message us on WhatsApp' },
    cota: 'Vidal 3849 · Saavedra',
  },
  notices: {
    surfaces: 'Areas are approximate and subject to final plans. Information is subject to the final contractual documentation.',
    contractual: 'Commercial terms may be adjusted. Information is subject to the final contractual documentation.',
  },
  related: { lead: 'Keep reading:' },
  meta: {
    units: {
      title: 'Apartments and areas | Ceibo Vidal, Saavedra',
      description:
        'The 12 apartments of Ceibo Vidal in Saavedra, Buenos Aires: studio, one- and two-bedroom apartments, with covered, uncovered and total areas.',
    },
    payment: {
      title: 'Payment plan: 30% down, balance in installments | Ceibo Vidal',
      description:
        '30% down payment in US dollars when signing the purchase agreement and 70% in peso installments adjusted by the CAC index, with 24 reference installments. Installments can be prepaid and the balance settled early without penalty.',
    },
    howToBuy: {
      title: 'How to buy | Purchase agreement and deed · Ceibo Vidal',
      description:
        'Four steps to buy an apartment at Ceibo Vidal: choose your unit, sign the purchase agreement, pay and receive the deed.',
    },
    expenses: {
      title: 'Estimated building expenses | Ceibo Vidal, Saavedra · Raíces',
      description:
        'Market reference for monthly building fees by apartment type in Buenos Aires buildings with basic amenities, in May 2026 pesos, with source and method. Not the budget of the future condominium.',
    },
    market: {
      title: 'Saavedra, Buenos Aires: neighborhood and market data | Ceibo Vidal',
      description:
        'The Saavedra neighborhood (parks, subway, train, avenues) and third-party asking prices and rents, with source, date and method. No projections.',
    },
    faq: {
      title: 'Frequently asked questions | Ceibo Vidal, Saavedra · Raíces',
      description:
        'Delivery, payment plan, building expenses, purchase agreement and backing of Ceibo Vidal: answers to the most common questions.',
    },
  },

  units: {
    kicker: 'Units',
    title: 'The 12 apartments of Ceibo Vidal in Saavedra',
    lead: 'Twelve apartments — studio, one- and two-bedroom — all with a balcony. Areas are approximate and subject to final plans.',
    sectionLabel: 'Apartment areas',
    unitNote: 'Areas in square meters (m²).',
    tableLabel: 'The 12 apartments of Ceibo Vidal, with floor, type, orientation and areas in square meters',
    headers: {
      floor: 'Floor',
      unit: 'Unit and type',
      orientation: 'Orientation',
      covered: 'Covered',
      uncovered: 'Uncovered',
      total: 'Total',
    },
    rows: unitSurfaces.map((row) => ({
      floor: `${row.floor}`,
      unit: row.unit,
      type: TYPE_LABEL[row.type],
      orientation: ORIENTATION_LABEL[row.orientation],
      covered: row.covered,
      uncovered: row.uncovered,
      total: row.total,
    })),
    footnotes: [
      'Floors 1 to 4 sit above the ground floor.',
      '“Uncovered” is the balcony of each apartment.',
      'Parking spaces, storage rooms and private terraces are not included in the apartment: ask about availability.',
      'The table describes the apartments in the building. It does not show which ones are available to buy: that is confirmed on request.',
    ],
    related: [
      { label: 'Payment plan', href: routesEn.payment },
      { label: 'Estimated building expenses', href: routesEn.expenses },
      { label: 'Saavedra market data', href: routesEn.market },
    ],
  },

  payment: {
    kicker: 'Payment plan',
    title: 'Ceibo Vidal payment plan: 30% in dollars and 70% in installments',
    lead: 'A down payment in US dollars when you sign the purchase agreement (boleto de compraventa), and the balance in peso installments adjusted by CAC.',
    schemeKicker: 'The plan',
    schemeTitle: 'A down payment, then installments.',
    schemeLabel: 'Split between the down payment (30%) and the financed balance (70%)',
    scheme: [
      {
        figure: '30%',
        label: 'Down payment in US dollars',
        text: 'Paid when you sign the purchase agreement.',
        share: 30,
      },
      {
        figure: '70%',
        label: 'Balance financed in installments',
        text: 'Installments in Argentine pesos (ARS), adjusted by CAC.',
        share: 70,
      },
      {
        figure: '24',
        unit: 'installments',
        label: 'Reference plan',
        text: 'Other terms can be agreed.',
      },
    ],
    conditionsKicker: 'Terms',
    conditionsTitle: 'What you need to know.',
    conditions: [
      [
        'CAC adjustment',
        'CAC is the index of the Argentine Chamber of Construction (Cámara Argentina de la Construcción) and reflects changes in construction costs. Installments are paid in pesos and updated by that index: they are not fixed installments in dollars',
      ],
      [
        'Early settlement',
        'Installments can be prepaid or the balance settled early, without penalty, subject to the applicable commercial and contractual terms',
      ],
      ['Purchase commission', 'None, if the purchase is made directly from the developer'],
      ['Purchase costs', 'Administrative and deed costs and taxes, as usual in Argentina, paid by the buyer'],
      ['Exchange rate and update formula', 'Set out in the purchase agreement'],
      ['Delivery', 'Expected in 2029'],
    ],
    related: [
      { label: 'Explore the apartments', href: routesEn.units },
      { label: 'How to buy', href: routesEn.howToBuy },
      { label: 'FAQ', href: routesEn.faq },
    ],
  },

  howToBuy: {
    kicker: 'How to buy',
    title: 'How to buy at Ceibo Vidal',
    lead: 'You buy a specific apartment through a purchase agreement (boleto de compraventa). There are four steps.',
    stepsKicker: 'The steps',
    stepsTitle: 'Four steps.',
    steps: [
      {
        label: 'Choose your unit',
        text: 'Explore the apartments, their areas and the payment plan.',
        link: { label: 'Explore the apartments', href: routesEn.units },
      },
      { label: 'Sign the purchase agreement', text: 'The purchase agreement (boleto) formalizes the purchase of the chosen apartment.' },
      {
        label: 'Pay according to the agreed terms',
        text: 'During construction, following the agreed payment plan.',
        link: { label: 'Payment plan', href: routesEn.payment },
      },
      { label: 'Handover and transfer of title', text: 'According to the corresponding contractual terms.' },
    ],
    clarificationsKicker: 'Good to know',
    clarificationsTitle: 'The essentials, in short.',
    clarifications: [
      ['What you buy', 'A specific apartment, through a purchase agreement (boleto de compraventa).'],
      ['Purchase agreement and deed', 'The boleto is not the same as the deed (escritura) that transfers title: the deed is a later, separate act.'],
      ['Documentation', 'Everything is subject to the final contractual documentation.'],
    ],
    related: [
      { label: 'FAQ', href: routesEn.faq },
      { label: 'Payment plan', href: routesEn.payment },
      { label: 'Estimated building expenses', href: routesEn.expenses },
    ],
  },

  expenses: {
    kicker: 'Building expenses',
    title: 'Building expenses at Ceibo Vidal: a market reference and how we calculate it',
    lead: 'The actual monthly building fees will be set by the condominium once the building is finished. As a reference, we use the 2026 market range for Buenos Aires buildings with basic amenities, in Argentine pesos (ARS) as of May 2026.',
    referenceNotice: 'These are 2026 reference values. They are not a projection of the fees at the time of delivery, expected in 2029, nor the budget of the Ceibo Vidal condominium.',
    tableKicker: 'Estimate',
    tableTitle: 'Monthly reference by apartment type.',
    tableLabel: 'Monthly building fee reference by apartment type, in Argentine pesos (ARS), May 2026 values',
    headers: { type: 'Apartment type', m2: 'Total area', range: 'Monthly reference (ARS)' },
    rows: expenseRows,
    methodKicker: 'Method',
    methodTitle: 'How it is calculated.',
    method: [
      {
        text: 'The reference is the total area of each apartment multiplied by the range of ARS 3,500 to 5,500 per m² per month that iProfesional reported on 6 May 2026 for Buenos Aires buildings with basic amenities (a lounge, grill or laundry). The same article places older buildings or those without extra services at ARS 2,000 to 3,500, and full-service towers at ARS 5,500 to 8,000.',
        link: {
          label: 'Read the original iProfesional article (6 May 2026, in Spanish)',
          href: 'https://www.iprofesional.com/actualidad/454148-expensas-en-caba-cuanto-se-paga-por-m2-en-cada-barrio-y-cuanto-encarecen-los-amenities',
        },
      },
      {
        text: 'As a complementary reference, a later iProfesional article (1 September 2026) repeats those 2026 ranges and, using data from the Propio platform on rental listings in June 2026, puts the median published fee in Buenos Aires at ARS 4,136 per m². It does not change the values on this page.',
        link: {
          label: 'Read the iProfesional article (1 September 2026, in Spanish)',
          href: 'https://www.iprofesional.com/finanzas/463502-expensas-comunes-cuanto-se-paga-por-metro-cuadrado-segun-el-tipo-de-inmueble',
        },
      },
    ],
    assumptionsLabel: 'Assumptions',
    assumptions: [
      'The total area of each apartment is used (covered area plus balcony), without the amenities add-on.',
      'Values are in Argentine pesos (ARS) as of May 2026 and have not been adjusted for inflation.',
      'Ceibo Vidal has a lounge (SUM), a shared rooftop terrace with jacuzzi, sun deck and grill, and a bicycle room, spaces that require upkeep; this is why the range for buildings with basic amenities is used.',
      'Because it is a 12-apartment building, no value below the reference range is assumed.',
    ],
    caveatsLabel: 'Important',
    caveats: [
      'Actual fees will depend on the costs and conditions at the time of delivery, and on the budget approved by the condominium under its bylaws.',
    ],
    date: 'Reference date: May 2026 (article of 6 May 2026). Currency: Argentine pesos (ARS).',
    related: [
      { label: 'FAQ', href: routesEn.faq },
      { label: 'Explore the apartments', href: routesEn.units },
    ],
  },

  market: {
    kicker: 'Saavedra',
    title: 'Saavedra market data and neighborhood',
    lead: 'We gather public third-party data on asking prices and rents in Saavedra, with their source, date and method. This is historical market data: it is not a projection or a promise about Ceibo Vidal.',
    tableLabel: 'Third-party market data, with date, price type and source',
    headers: { item: 'Data point', value: 'Value', date: 'Reference date', priceType: 'Price type', source: 'Source' },
    published: 'Asking price',
    rows: [
      {
        item: 'Average asking price per m² of a one-bedroom apartment in Saavedra',
        value: 'USD 2,890',
        date: 'Sep 2026',
        priceType: 'Asking price',
        sources: [
          {
            label: 'La Nación (27 Oct 2026), with Zonaprop data',
            href: 'https://www.lanacion.com.ar/propiedades/casas-y-departamentos/saavedra-bajo-la-lupa-cuanto-cuesta-comprar-un-dos-ambientes-en-octubre-2026-y-por-que-atrae-nid26102026/',
          },
        ],
      },
      {
        item: 'Year-on-year change in asking prices in Saavedra',
        value: '+6.8%, the second-largest increase in Buenos Aires',
        date: 'Sep 2026',
        priceType: 'Asking price',
        sources: [
          {
            label: 'Index Zonaprop, September 2026',
            href: 'https://www.zonaprop.com.ar/blog/wp-content/uploads/2026/10/INDEX_CABA_REPORTE_2026-09.pdf',
          },
        ],
      },
      {
        item: 'Average asking price per m² in Buenos Aires',
        value: 'USD 2,484',
        date: 'Sep 2026',
        priceType: 'Asking price',
        sources: [
          {
            label: 'Index Zonaprop, September 2026',
            href: 'https://www.zonaprop.com.ar/blog/wp-content/uploads/2026/10/INDEX_CABA_REPORTE_2026-09.pdf',
          },
        ],
      },
      {
        item: 'Average asking price per m² in neighboring areas',
        value: 'Núñez USD 3,409 and Coghlan USD 2,852',
        date: 'Sep 2026',
        priceType: 'Asking price',
        sources: [
          {
            label: 'Index Zonaprop, September 2026',
            href: 'https://www.zonaprop.com.ar/blog/wp-content/uploads/2026/10/INDEX_CABA_REPORTE_2026-09.pdf',
          },
          {
            label: 'La Nación (27 Oct 2026)',
            href: 'https://www.lanacion.com.ar/propiedades/casas-y-departamentos/saavedra-bajo-la-lupa-cuanto-cuesta-comprar-un-dos-ambientes-en-octubre-2026-y-por-que-atrae-nid26102026/',
          },
        ],
      },
      {
        item: 'Monthly asking rent for an existing one-bedroom apartment in Saavedra (base unit of 43 m², excluding building fees)',
        value: 'ARS 880,824',
        date: 'Q2 2026',
        priceType: 'Asking price',
        sources: [
          {
            label: 'IDECBA (report 2049, August 2026)',
            href: 'https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2026/08/ir_2026_2049.pdf',
          },
          {
            label: 'Infobae (10 Aug 2026)',
            href: 'https://www.infobae.com/economia/2026/08/10/los-alquileres-en-caba-subieron-hasta-35-en-el-ultimo-ano-cuanto-cuesta-un-dos-ambientes-en-cada-barrio/',
          },
        ],
      },
    ],
    methodLabel: 'How to read this data',
    methodology: [
      'An asking price is not a closing price: it is the price requested in listings, while the closing price is what is actually signed, and it can be lower. All figures on this page are asking prices.',
      'Each source uses a different dataset: Index Zonaprop uses listings on the Zonaprop portal, and IDECBA (the Buenos Aires City statistics institute) uses rental listings on Argenprop. For that reason the figures are not comparable with each other.',
      'The USD 2,890 per m² figure is the one La Nación reports for “2 ambientes” (one-bedroom) apartments, using Zonaprop data. The other neighborhood values come from the Index Zonaprop report.',
    ],
    notice:
      'This is third-party data, as of the date indicated. This page includes no projections, and market data is not a promise of results, appreciation or rental income for Ceibo Vidal.',
    neighborhoodKicker: 'The neighborhood',
    neighborhoodTitle: 'Park, subway, train and avenues.',
    neighborhood: [
      { label: 'Green space', text: 'Parque Saavedra four blocks from Vidal 3849 and Boulevard García del Río half a block away.' },
      { label: 'Subway', text: 'Line D, with its terminus at Congreso de Tucumán, connected to the Cabildo Metrobús.' },
      { label: 'Train', text: 'Saavedra station on the Mitre line, with service to Retiro.' },
      { label: 'Avenues', text: 'Cabildo and General Paz, with quick access to Buenos Aires Province.' },
      { label: 'Shopping and services', text: 'Dot Baires Shopping, shops and supermarkets a few minutes away.' },
    ],
    related: [
      { label: 'See the location on the map', href: `${routesEn.project('ceibo-vidal')}/#ubicacion` },
      { label: 'Explore the apartments', href: routesEn.units },
    ],
  },

  faq: {
    kicker: 'FAQ',
    title: 'Frequently asked questions about Ceibo Vidal',
    lead: 'Short answers about the project, the payment plan and the purchase. If your question is not here, write to us.',
    items: [
      {
        id: 'delivery',
        q: 'When will Ceibo Vidal be delivered?',
        a: 'Delivery is expected in 2029. This is an estimated date: the terms that apply in case of delay are set out in the contractual documentation.',
      },
      {
        id: 'units',
        q: 'How many apartments are there, and what types?',
        a: 'There are 12 apartments on four floors, three per floor: studio apartments of 37 m², one-bedroom apartments of 54 m² and two-bedroom apartments of 82 m² in total area, all with a balcony. Areas are approximate and subject to final plans.',
        link: { label: 'Explore the apartments', href: routesEn.units },
      },
      {
        id: 'location',
        q: 'What is the neighborhood like?',
        a: 'Ceibo Vidal is at Vidal 3849, in Saavedra. Parque Saavedra is four blocks away and Boulevard García del Río half a block away. Av. Cabildo, Subway line D, the Metrobús and General Paz are nearby.',
        link: { label: 'Saavedra market data', href: routesEn.market },
      },
      {
        id: 'amenities',
        q: 'What shared spaces does the building have?',
        a: 'An indoor–outdoor lounge (SUM) with a kitchen on the ground floor, a 76 m² shared rooftop terrace with jacuzzi, sun deck and grill, and a bicycle room. Every apartment has its own balcony.',
      },
      {
        id: 'prices',
        q: 'How much do the apartments cost, and which are available?',
        a: 'Prices and availability are provided on direct inquiry: write to us on WhatsApp or through the contact form.',
        link: { label: 'Contact', href: routesEn.contact },
      },
      {
        id: 'payment',
        tags: ['payment'],
        q: 'How does the payment plan work?',
        a: 'You pay a 30% down payment in US dollars when you sign the purchase agreement (boleto de compraventa), and the remaining 70% in installments in Argentine pesos (ARS), adjusted by the CAC index, which reflects changes in construction costs. The reference plan is 24 installments, and other terms can be agreed. The installments are not fixed in dollars.',
        link: { label: 'Payment plan', href: routesEn.payment },
      },
      {
        id: 'prepay',
        tags: ['payment'],
        q: 'Can I prepay installments or settle the balance early?',
        a: 'Yes, without penalty, subject to the applicable commercial and contractual terms.',
      },
      {
        id: 'costs',
        tags: ['payment'],
        q: 'Is there a commission or are there additional costs?',
        a: 'There is no commission if you buy directly from the developer. Deed costs and the taxes that are usual in Argentina are paid by the buyer.',
      },
      {
        id: 'what-you-buy',
        q: 'What exactly am I buying?',
        a: 'A specific apartment, through a purchase agreement (boleto de compraventa). The deed (escritura) that transfers title is a later act, separate from the boleto.',
        link: { label: 'How to buy', href: routesEn.howToBuy },
      },
      {
        id: 'extras',
        q: 'Are parking spaces, storage rooms and private terraces included?',
        a: 'No, they are acquired separately. The building has 6 parking spaces, and there are also storage rooms and private terraces. Ask us about availability.',
      },
      {
        id: 'expenses',
        q: 'How much are the monthly building fees?',
        a: 'As a 2026 market reference for Buenos Aires buildings with basic amenities: between ARS 129,500 and 203,500 per month for a studio apartment, between ARS 189,000 and 297,000 for a one-bedroom apartment and between ARS 287,000 and 451,000 for a two-bedroom apartment, in Argentine pesos (ARS) as of May 2026. This is neither the condominium budget nor a projection for 2029: actual fees will depend on the costs and conditions at the time of delivery.',
        link: { label: 'Estimated building expenses', href: routesEn.expenses },
      },
      {
        id: 'assignment',
        q: 'Can I transfer my purchase agreement before delivery?',
        a: 'Whether the agreement can be transferred, and on what terms, is set out in the contractual documentation. Ask us and we will explain how it works.',
      },
      {
        id: 'under-construction',
        q: 'What should I keep in mind when buying under construction?',
        a: 'It is important to know the project’s features, the estimated delivery dates, the financing terms and the conditions of the purchase agreement. Construction timelines are estimates and may change, and installments are adjusted by CAC. Our team is available to help you and answer your questions throughout the purchase process.',
      },
      {
        id: 'backing',
        q: 'Who is behind the project?',
        a: 'Ceibo Vidal is a Raíces Developers project, developed together with G&D Developers and Daimar Developers. Their participation is not a financial guarantee on the purchase.',
      },
      {
        id: 'no-guarantee',
        q: 'Are rental income or appreciation guaranteed?',
        a: 'No. The return and appreciation of a property depend on how the real estate market evolves, and we do not offer guaranteed yields. To help you assess your decision, we gather third-party market data, with source and date.',
        link: { label: 'Saavedra market data', href: routesEn.market },
      },
    ],
  },

  whatsappMessage: 'Hello, I would like to ask about the apartments at Ceibo Vidal.',
};
