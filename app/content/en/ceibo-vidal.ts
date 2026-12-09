import { partners } from '../shared';
import { ceiboVidalContent as es, ceiboShots as shots } from '../ceibo-vidal';
import { routesEn } from '../locales';

const CEIBO_ALIAS = es.lead.alias;

/**
 * Ceibo Vidal en inglés. Misma estructura, mismas imágenes y mismos datos que `ceiboVidalContent`
 * (content/ceibo-vidal.ts); acá solo cambian los textos y los destinos. Si un dato del proyecto
 * cambia, se cambia en el archivo español y se refleja acá. No inventar superficies ni amenities.
 *
 * Terminología: monoambiente → studio apartment · 2 ambientes → one-bedroom apartment ·
 * 3 ambientes → two-bedroom apartment · terraza común → shared rooftop terrace · frente →
 * street-facing · contrafrente → rear-facing.
 *
 * `lead` (registro de interés) mantiene `project`, los ids de tipologías y de las demás opciones:
 * son los que viajan al backend y no se traducen. Solo cambian etiquetas, textos y la ruta
 * (`/en/ceibo/register/`). Ver content/en/leads.ts.
 */
const referenceNote = 'Reference image';
const interestNote = 'Illustrative reference render';
const plateNote = 'Commercial material. Reference renders.';

const facade = {
  ...shots.facade,
  alt: 'Render of the Ceibo Vidal facade seen from the sidewalk: ground floor and four floors with concrete balconies and hanging plants',
  note: '',
};
const facadeClose = {
  ...shots.facadeClose,
  alt: 'Ceibo Vidal entrance, with the name on the facade, the wood of the hall and the first-floor balcony',
  note: '',
};
const facadeZoom = {
  ...shots.facadeZoom,
  alt: 'Close-up of the Ceibo Vidal facade, with continuous balconies, black railings and hanging plants',
  note: referenceNote,
};
const terrace = {
  ...shots.terrace,
  alt: 'Shared rooftop terrace at night, with a table, a lit grill, a sun deck and a jacuzzi among planters',
  note: referenceNote,
};
const sum = {
  ...shots.sum,
  alt: 'Ceibo Vidal indoor–outdoor lounge (SUM): integrated kitchen, wooden table and an opening to the outdoor patio',
  note: '',
};
const hallGarden = {
  ...shots.hallGarden,
  alt: 'Ceibo Vidal hall with an indoor garden, an armchair and the staircase in the background',
  note: '',
};
const hallEntrance = {
  ...shots.hallEntrance,
  alt: 'Ceibo Vidal hall seen toward the entrance, with the column and the outdoor patio',
  note: '',
};
const renderTres = {
  ...shots.renderTres,
  alt: 'Render of the living-dining room of the two-bedroom apartment, with sofa, table and balcony access',
};
const renderMono = {
  ...shots.renderMono,
  alt: 'Render of the studio apartment, with living area, bed and balcony access in the background',
};
const renderDos = {
  ...shots.renderDos,
  alt: 'Render of the living-dining room of the one-bedroom apartment, with sofa, table, integrated kitchen and balcony',
};

const parking = {
  ...shots.parking,
  alt: 'Render of the Ceibo Vidal ground-floor parking spaces, with cars parked next to a planter and the access path',
  note: referenceNote,
};

const [unitA, unitB, unitC] = es.typologies.units;

export const ceiboVidalContentEn = {
  ...es,
  code: 'Project 001',
  status: 'In development',
  neighborhood: 'Saavedra',
  city: 'Buenos Aires',
  locationShort: 'Saavedra, Buenos Aires',
  locationLong: 'Vidal 3849 · Saavedra · Buenos Aires',
  headline: 'A balance between urban living and outdoor spaces.',
  commercialLine: 'A balance between urban living and outdoor spaces',
  summary: 'Ceibo Vidal is a building that sets out to strike a balance between urban living and outdoor spaces.',
  homeParagraphs: [
    'In a growing, well-connected neighborhood with a character of its own, we decided to put down our own roots.',
    'Ceibo Vidal is a building that sets out to strike a balance between urban living and outdoor spaces.',
  ],
  delivery: 'Delivery expected in 2029',
  program: '12 apartments',
  unitsLabel: 'Studio, one- and two-bedroom apartments',
  height: 'Ground floor + 4 floors',
  units: '12 apartments · studio, one- and two-bedroom',
  floors: 'Four floors with three apartments each, every one with a balcony',
  cover: facade,
  renderNote: '',
  seo: {
    title: 'Ceibo Vidal | 12 New Apartments in Saavedra, Buenos Aires',
    description:
      'Ceibo Vidal, Vidal 3849, Saavedra. 12 apartments: studio, one- and two-bedroom, with a shared rooftop terrace with jacuzzi and sun deck. Delivery expected in 2029.',
    ogTitle: 'Ceibo Vidal | 12 New Apartments in Saavedra, Buenos Aires',
  },
  hero: {
    lead: 'In a growing, well-connected neighborhood with a character of its own, we decided to put down our own roots.',
    primaryCta: { label: 'Explore the apartment types', href: '#tipologias' },
    secondaryCta: {
      label: 'Request information',
      href: `${routesEn.contact}?asunto=${encodeURIComponent('Ceibo Vidal')}&mensaje=${encodeURIComponent('I would like to receive information about the Ceibo Vidal project.')}#formulario`,
    },
    unitsCta: { label: 'Available units', href: routesEn.units },
  },
  brochure: {
    ...es.brochure,
    // La carpeta de venta está solo en español: se avisa en la etiqueta para no prometer una versión en inglés.
    label: 'View sales brochure (in Spanish)',
  },
  intro: {
    label: 'Project summary',
    items: [
      { label: 'Address', text: 'Vidal 3849' },
      { label: 'Apartments', text: '12 · studio, one- and two-bedroom' },
      { label: 'Delivery', text: 'Expected in 2029' },
    ],
  },
  architecture: {
    sectionLabel: 'The project',
    kicker: 'Ceibo Vidal',
    title: 'Twelve apartments. One address in Saavedra.',
    paragraphs: [
      'In a growing, well-connected neighborhood with a character of its own, we decided to put down our own roots.',
      'Ceibo Vidal is a building that sets out to strike a balance between urban living and outdoor spaces.',
      'Small by design: twelve apartments on four floors, three per floor, each with its own balcony.',
    ],
    band: facadeClose,
    characteristics: [
      'Ground floor with an indoor–outdoor lounge (SUM) and parking for six vehicles.',
      'Four floors with three apartments each, every one with a balcony.',
      'Shared rooftop terrace with jacuzzi, sun deck and grill.',
      'Private terraces, storage rooms and a bicycle room.',
    ],
    tags: ['In development', 'Ground floor + 4', '12 apartments', 'Delivery 2029'],
    tagsLabel: 'Building details',
    specsLabel: 'The building',
    specsAriaLabel: 'Ceibo Vidal fact sheet',
    amenitiesLabel: 'Shared spaces',
    extrasLabel: 'Available',
    specs: [
      { label: 'Levels', value: 'Ground floor + 4', note: 'Ground floor and four floors' },
      { label: 'Apartments', value: '12', note: 'Three per floor' },
      { label: 'Balconies', value: 'All', note: 'One per apartment' },
      { label: 'Terraces', value: '1 + 3', note: 'Shared and private' },
    ],
    amenities: [
      {
        label: 'Shared rooftop terrace',
        text: 'Shared rooftop terrace of 76 m² with jacuzzi, sun deck and grill.',
      },
      {
        label: 'Indoor–outdoor lounge (SUM)',
        text: 'Ground floor. Mixed-use space with a kitchen.',
      },
      {
        label: 'Bicycle room',
        text: 'Shared space for storing bicycles.',
      },
    ],
    extras: ['Parking spaces', 'Storage rooms', 'Private terraces'],
  },
  gallery: {
    title: 'Gallery',
    items: [
      { ...facade, caption: 'Facade on Vidal street', note: '' },
      { ...terrace, caption: 'Shared rooftop terrace', note: referenceNote },
      { ...sum, caption: 'Indoor–outdoor lounge (SUM)', note: '' },
      { ...hallGarden, caption: 'Hall', note: '' },
      { ...hallEntrance, caption: 'Entrance', note: '' },
    ],
  },
  homeGallery: [
    { order: 1, title: 'Facade', ...facade },
    { order: 2, title: 'Lounge (SUM)', ...sum },
    { order: 3, title: 'Terrace', ...terrace },
    { order: 4, title: 'Hall', ...hallGarden },
    { order: 5, title: 'Entrance', ...hallEntrance },
    { order: 6, title: 'Balconies', ...facadeZoom },
  ],
  green: {
    sectionLabel: 'Open air',
    kicker: 'Ceibo Vidal',
    title: 'Space to live outdoors, in the middle of the city.',
    features: [
      {
        id: 'terrace',
        wide: true,
        label: 'Shared rooftop terrace',
        title: 'Jacuzzi, sun deck and grill.',
        text: 'Shared rooftop terrace of 76 m² with jacuzzi, sun deck and grill.',
        image: terrace,
        note: referenceNote,
      },
    ],
  },
  typologies: {
    kicker: 'Apartment types',
    title: 'Three apartment types.',
    areaNote: 'Approximate areas, subject to final plans.',
    lead: 'Three apartments per floor, all with a balcony, arranged around a central landing.',
    floorPlan: {
      ...es.typologies.floorPlan,
      alt: 'Typical floor plan of Ceibo Vidal facing Vidal street, with apartment A (two-bedroom), B (studio) and C (one-bedroom)',
    },
    floorPlanCaption: 'Typical floor plan · Apartment A two-bedroom · B studio · C one-bedroom',
    units: [
      {
        ...unitA,
        inquiry: 'Hello, I would like information about apartment A (two-bedroom) at Ceibo Vidal.',
        department: 'Apartment A · Street-facing',
        title: 'Two-bedroom apartment',
        program:
          'Living-dining room facing the street with a continuous balcony, an en-suite bedroom, a second bedroom and two full bathrooms.',
        plan: {
          ...unitA.plan,
          alt: 'Furnished plan of apartment A, a two-bedroom, with living-dining room, two bedrooms, two bathrooms and balcony',
        },
        render: renderTres,
        areas: [
          { label: 'Covered', value: '71 m²' },
          { label: 'Balcony', value: '11 m²' },
          { label: 'Total', value: '82 m²' },
        ],
      },
      {
        ...unitB,
        inquiry: 'Hello, I would like information about apartment B (studio) at Ceibo Vidal.',
        department: 'Apartment B · Rear-facing',
        title: 'Studio apartment',
        program: 'Open-plan space with a full kitchen, a full bathroom, storage space and a private balcony.',
        plan: {
          ...unitB.plan,
          alt: 'Furnished plan of apartment B, a studio, with living area, sleeping area, kitchen, bathroom and balcony',
        },
        render: renderMono,
        areas: [
          { label: 'Covered', value: '34 m²' },
          { label: 'Balcony', value: '3 m²' },
          { label: 'Total', value: '37 m²' },
        ],
      },
      {
        ...unitC,
        inquiry: 'Hello, I would like information about apartment C (one-bedroom) at Ceibo Vidal.',
        department: 'Apartment C · Rear-facing',
        title: 'One-bedroom apartment',
        program:
          'Living-dining room with kitchen, an en-suite bedroom, a powder room, a full bathroom and a continuous balcony.',
        plan: {
          ...unitC.plan,
          alt: 'Furnished plan of apartment C, a one-bedroom, with living-dining room, bedroom, bathroom and balcony',
        },
        render: renderDos,
        areas: [
          { label: 'Covered', value: '48 m²' },
          { label: 'Balcony', value: '6 m²' },
          { label: 'Total', value: '54 m²' },
        ],
      },
    ],
  },
  location: {
    sectionLabel: 'Location',
    kicker: 'Vidal 3849 · Saavedra',
    intro: 'Parks, cafés and quick connections.',
    lead: 'A quiet, green and well-connected neighborhood where nature coexists with shops, services and meeting places, in the heart of the northern corridor of Buenos Aires.',
    points: [
      {
        label: 'Nature',
        text: 'Parque Saavedra is four blocks away and Boulevard García del Río half a block away, with greenery and open air.',
      },
      {
        label: 'Neighborhood life',
        text: 'Bars, restaurants, shops and culture, in a close-knit neighborhood.',
      },
      {
        label: 'Connectivity',
        text: 'Av. Cabildo, Subway line D, Metrobús and General Paz, with quick access to Buenos Aires Province.',
      },
      {
        label: 'Services',
        text: 'Dot Baires Shopping, shops and supermarkets a few minutes away.',
      },
    ],
    map: {
      ...es.location.map,
      alt: 'Illustrated map of Saavedra showing Ceibo Vidal on Vidal street, near Boulevard García del Río, Parque Saavedra, Av. Cabildo, Dot Baires Shopping and the Congreso de Tucumán station of Subway line D',
    },
    mapCota: 'Saavedra · Buenos Aires',
    market: { label: 'Saavedra market data', href: routesEn.market },
  },
  partners: {
    label: 'Developed together with',
    ariaLabel: 'Project partners',
    items: partners,
  },
  contact: {
    id: 'consultas',
    kicker: 'Next step',
    title: 'Arrange a meeting.',
    text: 'Units and payment terms. One channel.',
    note: plateNote,
    defaultSubject: 'Ceibo Vidal',
  },
  lead: {
    ...es.lead,
    href: routesEn.interest(CEIBO_ALIAS),
    // Sin enlace corto en inglés: /ceibo/interes es el enlace comercial de WhatsApp en español.
    shortLink: undefined,
    invite: {
      kicker: 'News',
      title: 'Stay up to date on Ceibo Vidal.',
      text: 'Receive information on availability, progress and opportunities for the project.',
      cta: 'I want to receive news',
    },
    seo: {
      title: 'Register your interest in Ceibo Vidal',
      description: 'Leave your details and tell us which type of apartment you are looking for at Ceibo Vidal.',
    },
    typologies: [
      { id: 'monoambiente', label: 'Studio apartment', meta: '37 m²', media: 'interior' },
      { id: '2-ambientes', label: 'One-bedroom apartment', meta: '54 m²', media: 'interior' },
      { id: '3-ambientes', label: 'Two-bedroom apartment', meta: '82 m²', media: 'interior' },
      { id: 'cochera', label: 'Parking spaces', meta: 'Ground floor', media: 'parking' },
      { id: 'baulera', label: 'Storage rooms', media: 'facade' },
      { id: 'terraza-privada', label: 'Private terraces', media: 'facade' },
      { id: 'evaluando', label: 'I am still deciding', exclusive: true, media: 'facade' },
    ],
    typologiesNote: 'Approximate total areas.',
    mark: { ...es.lead.mark, alt: 'Ceibo Vidal', address: 'Vidal 3849 · Saavedra' },
    media: {
      balconies: { ...facadeZoom, caption: 'Balconies', position: '50% 38%' },
      interior: { ...renderMono, caption: 'Illustrative interior', note: interestNote, position: '42% 50%' },
      parking: { ...parking, caption: 'Parking spaces', position: '70% 50%' },
      access: { ...facadeClose, caption: 'Entrance', note: plateNote, position: '34% 60%' },
      terrace: { ...terrace, caption: 'Shared rooftop terrace', position: '50% 78%' },
      hall: { ...hallGarden, caption: 'Hall', note: plateNote, position: '72% 60%' },
      sum: { ...sum, caption: 'Lounge (SUM)', note: plateNote },
      facade: { ...facade, caption: 'Facade on Vidal street', note: plateNote, position: '50% 42%' },
    },
  },
  pageCanonical: `${routesEn.project('ceibo-vidal')}/`,
};
