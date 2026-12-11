import { resolveBrochureDestination } from './brochure';
import { resolvePricesDestination } from './prices';
import { asset, partners, routes } from './shared';

/** Alias corto del proyecto en enlaces compartibles: /ceibo/brochure, /ceibo/precios y /ceibo/registro. */
const CEIBO_ALIAS = 'ceibo';

/** Sin nota en los renders de la página del proyecto (decisión del pulido final). */
const renderNote = '';
/** Nota de la lámina del registro de interés: ahí sí se identifica el material comercial. */
const plateNote = 'Material comercial. Renders de referencia.';
const referenceNote = 'Imagen de referencia';

/**
 * WebP derivado de `docs/assets/ceibo-vidal`, con el mismo nombre de versión. `small` es el ancho
 * de la versión reducida que existe en `public/assets/images/` (`{file}-{small}.webp`).
 */
function ceiboShot(file: string, width: number, height: number, alt: string, small = 800) {
  const src = asset(`/assets/images/${file}.webp`);
  return {
    src,
    width,
    height,
    alt,
    srcSet: `${asset(`/assets/images/${file}-${small}.webp`)} ${small}w, ${src} ${width}w`,
  } as const;
}

const facade = {
  ...ceiboShot(
    'imagen_fachada_perfil_v1',
    1600,
    2133,
    'Render de la fachada de Ceibo Vidal desde la vereda: planta baja y cuatro pisos con balcones de hormigón y vegetación colgante',
  ),
  note: renderNote,
} as const;

const facadeClose = {
  ...ceiboShot(
    'imagen_fachada_cerca_v0',
    1312,
    1199,
    'Acceso de Ceibo Vidal, con el nombre en la fachada, la madera del hall y el balcón del primer piso',
    // La versión reducida de este render es de 828 px: con el 800 por defecto el `srcSet` daba 404.
    828,
  ),
  /** Este render tiene su derivado en 828 px, no en 800: sin esto la banda pedía un archivo inexistente. */
  srcSet: `${asset('/assets/images/imagen_fachada_cerca_v0-828.webp')} 828w, ${asset('/assets/images/imagen_fachada_cerca_v0.webp')} 1312w`,
  note: renderNote,
  position: '50% 58%',
} as const;

const facadeZoom = {
  ...ceiboShot(
    'imagen_fachada_zoom_v0',
    1024,
    1536,
    'Vista cercana de la fachada de Ceibo Vidal, con balcones corridos, barandas negras y plantas colgantes',
  ),
  note: referenceNote,
} as const;

const terrace = {
  ...ceiboShot(
    'imagen_terraza_noche_v0',
    1142,
    1600,
    'Terraza común de noche, con mesa, parrilla encendida, solárium y jacuzzi entre canteros',
  ),
  note: referenceNote,
  /** En la ficha ancha el cielo ocupa la mitad superior; este punto deja mesa, parrilla y jacuzzi. */
  position: '50% 72%',
} as const;

const sum = {
  ...ceiboShot(
    'imagen_sum_v0',
    1600,
    1309,
    'SUM de Ceibo Vidal: cocina integrada, mesa de madera y abertura al patio exterior',
  ),
  note: renderNote,
} as const;

const hallGarden = {
  ...ceiboShot(
    'imagen_hall_v1',
    1600,
    1600,
    'Hall de Ceibo Vidal con jardín interior, sillón y escalera al fondo',
  ),
  note: renderNote,
} as const;

const hallEntrance = {
  ...ceiboShot(
    'imagen_hall_back_v1',
    1448,
    1086,
    'Hall de Ceibo Vidal visto hacia el acceso, con la columna y el patio exterior',
  ),
  note: renderNote,
} as const;

const parking = {
  ...ceiboShot(
    'imagen_estacionamiento_v0',
    1387,
    1134,
    'Render de las cocheras de Ceibo Vidal en planta baja, con autos estacionados junto a un cantero y el sendero de acceso',
  ),
  note: referenceNote,
} as const;

/** Renders de cada tipología: los usa la sección Tipologías. El del monoambiente, también el registro. */
const renderTres = ceiboShot(
  'imagen_3amb_v1',
  1600,
  544,
  'Render del estar-comedor del tres ambientes, con living, mesa y salida al balcón',
);

const renderMono = ceiboShot(
  'imagen_mono_v1',
  1448,
  1086,
  'Render del monoambiente, con estar, cama y salida al balcón al fondo',
);

const renderDos = ceiboShot(
  'imagen_2amb_v0',
  1600,
  600,
  'Render del estar-comedor del dos ambientes, con living, mesa, cocina integrada y balcón',
);

/**
 * Contenido de Ceibo Vidal. Independiente del contenido institucional de Raíces.
 * No inventar superficies, precios, amenities ni estados que no estén acá.
 */
export const ceiboVidalContent = {
  slug: 'ceibo-vidal',
  name: 'Ceibo Vidal',
  code: 'Proyecto 001',
  status: 'En desarrollo',
  address: 'Vidal 3849',
  neighborhood: 'Saavedra',
  city: 'CABA',
  locationShort: 'Saavedra, CABA',
  locationLong: 'Vidal 3849 · Saavedra · CABA',
  headline: 'Un equilibrio entre ciudad y aire libre.',
  /** Línea comercial oficial para ir debajo de la identificación (logo + dirección). */
  commercialLine: 'El balance perfecto entre ciudad y aire libre',
  /** Bajada de la ficha en /proyectos. La home usa `homeParagraphs`. */
  summary: 'Ceibo Vidal es un edificio que se propone lograr el balance perfecto entre ciudad y aire libre.',
  homeParagraphs: [
    'En un barrio en crecimiento, conectado y con identidad, decidimos dejar nuestras propias raíces.',
    'Ceibo Vidal es un edificio que se propone lograr el balance perfecto entre ciudad y aire libre.',
  ],
  delivery: 'Entrega prevista para 2029',
  deliveryYear: '2029',
  program: '12 unidades',
  unitsLabel: '1, 2 y 3 ambientes',
  height: 'PB + 4 pisos',
  units: '12 unidades · 1, 2 y 3 ambientes',
  floors: 'Cuatro pisos de tres unidades, cada una con balcón',
  logo: { src: asset('/assets/brand/ceibo_logo_blanco.png'), width: 622, height: 257 },
  cover: facade,
  renderNote,
  seo: {
    title: 'Ceibo Vidal | 12 departamentos en Saavedra, Buenos Aires',
    description:
      'Ceibo Vidal, Vidal 3849, Saavedra. 12 departamentos de 1, 2 y 3 ambientes, con terraza común con jacuzzi y solárium. Entrega prevista para 2029.',
    ogTitle: 'Ceibo Vidal | 12 departamentos en Saavedra, Buenos Aires',
  },
  hero: {
    lead: 'En un barrio en crecimiento, conectado y con identidad, decidimos dejar nuestras propias raíces.',
    primaryCta: { label: 'Explorar tipologías', href: '#tipologias' },
    secondaryCta: {
      label: 'Solicitar información',
      href: `${routes.contact}?asunto=${encodeURIComponent('Ceibo Vidal')}&mensaje=${encodeURIComponent('Quiero recibir información sobre el proyecto Ceibo Vidal')}#formulario`,
    },
    /** Superficies de las 12 unidades, sin precios (la lista comercial vive en un sitio externo). */
    unitsCta: { label: 'Unidades disponibles', href: routes.units },
  },
  /**
   * Carpeta de venta. Todos los accesos del sitio (hero, registro de interés, gracias) apuntan a
   * `href` (/ceibo/brochure), que redirige a `destination` (PDF en Google Drive). Para actualizarla,
   * reemplazar el archivo en Drive conservando el enlace (ver docs/LEADS_SYSTEM.md). El PDF de
   * `public/downloads/` es solo el respaldo si la variable está vacía.
   */
  brochure: {
    label: 'Ver carpeta de venta',
    /** Alias corto: raices.dev/ceibo/brochure. Es el único enlace que se comparte; no cambia nunca. */
    alias: CEIBO_ALIAS,
    href: routes.brochure(CEIBO_ALIAS),
    /**
     * Destino actual. Se define con NEXT_PUBLIC_CEIBO_VIDAL_BROCHURE_URL (enlace público de Google
     * Drive) y, mientras esté vacío, usa el PDF ya publicado en el sitio. Ver docs/LEADS_SYSTEM.md.
     */
    destination: resolveBrochureDestination(
      process.env.NEXT_PUBLIC_CEIBO_VIDAL_BROCHURE_URL,
      asset('/downloads/Ceibo-Vidal-Brochure.pdf'),
    ),
  },
  /**
   * Lista de precios y disponibilidad (sitio externo). Es la ÚNICA fuente de precios de Ceibo Vidal:
   * el sitio institucional no publica precios, USD/m² ni disponibilidad en ningún idioma.
   * `/ceibo/precios` sigue redirigiendo a `destination` (enlace que se comparte a mano, por
   * WhatsApp), pero NINGÚN botón ni enlace público del sitio apunta a él. No volver a renderizar
   * `prices.label` ni `prices.href` en componentes.
   */
  prices: {
    label: 'Ver precios y disponibilidad',
    /** Alias corto: raices.dev/ceibo/precios. Es el enlace que se comparte; no cambia nunca. */
    alias: CEIBO_ALIAS,
    href: routes.prices(CEIBO_ALIAS),
    /** Destino actual. NEXT_PUBLIC_CEIBO_VIDAL_PRICES_URL (https de un ChatGPT Site). */
    destination: resolvePricesDestination(process.env.NEXT_PUBLIC_CEIBO_VIDAL_PRICES_URL),
  },
  intro: {
    label: 'Síntesis del proyecto',
    items: [
      { label: 'Dirección', text: 'Vidal 3849' },
      { label: 'Unidades', text: '12 · 1, 2 y 3 ambientes' },
      { label: 'Entrega', text: 'Prevista para 2029' },
    ],
  },
  architecture: {
    sectionLabel: 'El proyecto',
    kicker: 'Ceibo Vidal',
    title: 'Doce departamentos. Una dirección en Saavedra.',
    paragraphs: [
      'En un barrio en crecimiento, conectado y con identidad, decidimos dejar nuestras propias raíces.',
      'Ceibo Vidal es un edificio que se propone lograr el balance perfecto entre ciudad y aire libre.',
      'Pequeño por diseño: doce departamentos en cuatro pisos, tres por piso, cada uno con su balcón.',
    ],
    band: facadeClose,
    characteristics: [
      'Planta baja con SUM interior–exterior y estacionamiento para seis vehículos.',
      'Cuatro pisos de tres unidades, cada una con balcón.',
      'Terraza común con jacuzzi, solárium y parrilla.',
      'Terrazas privadas, bauleras y bicicletero.',
    ],
    tags: ['En desarrollo', 'PB + 4', '12 unidades', 'Entrega 2029'],
    tagsLabel: 'Datos del edificio',
    specsLabel: 'El edificio',
    specsAriaLabel: 'Ficha técnica de Ceibo Vidal',
    amenitiesLabel: 'Espacios comunes',
    extrasLabel: 'Disponibles',
    specs: [
      { label: 'Niveles', value: 'PB + 4', note: 'Planta baja y cuatro pisos' },
      { label: 'Unidades', value: '12', note: 'Tres por planta' },
      { label: 'Balcones', value: 'Todas', note: 'Una por unidad' },
      { label: 'Terrazas', value: '1 + 3', note: 'Común y privadas' },
    ],
    amenities: [
      {
        label: 'Terraza común',
        text: 'Terraza común de 76 m² con jacuzzi, solárium y parrilla.',
      },
      {
        label: 'SUM interior–exterior',
        text: 'Planta baja. Espacio de uso mixto con cocina.',
      },
      {
        label: 'Bicicletero',
        text: 'Espacio de guardado de bicicletas de uso común.',
      },
    ],
    extras: ['Cocheras', 'Bauleras', 'Terrazas privadas'],
  },
  gallery: {
    title: 'Galería',
    items: [
      { ...facade, caption: 'Fachada sobre Vidal', note: renderNote },
      { ...terrace, caption: 'Terraza común', note: referenceNote },
      { ...sum, caption: 'SUM', note: renderNote },
      { ...hallGarden, caption: 'Hall', note: renderNote },
      { ...hallEntrance, caption: 'Acceso', note: renderNote },
    ],
  },
  /**
   * Adelanto visual de la Home (galería horizontal). Configuración central: para sumar o
   * reemplazar renders, agregar una entrada con `order` y el archivo en `public/assets/images/`.
   * Solo renders reales de Ceibo Vidal; la galería completa vive en la página del proyecto.
   * Las imágenes conservan su proporción: cada slide comparte altura y toma su ancho natural.
   */
  homeGallery: [
    { order: 1, title: 'Fachada', ...facade },
    { order: 2, title: 'SUM', ...sum },
    { order: 3, title: 'Terraza', ...terrace },
    { order: 4, title: 'Hall', ...hallGarden },
    { order: 5, title: 'Acceso', ...hallEntrance },
    { order: 6, title: 'Balcones', ...facadeZoom },
  ],
  green: {
    sectionLabel: 'Aire libre',
    kicker: 'Ceibo Vidal',
    title: 'Espacio para vivir al aire libre, en plena ciudad.',
    features: [
      {
        id: 'terrace',
        wide: true,
        label: 'Terraza común',
        title: 'Jacuzzi, solárium y parrilla.',
        text: 'Terraza común de 76 m² con jacuzzi, solárium y parrilla.',
        image: terrace,
        note: referenceNote,
      },
    ],
  },
  typologies: {
    kicker: 'Tipologías',
    title: 'Tres tipologías.',
    areaNote: 'Superficies aproximadas, sujetas a planos finales.',
    lead: 'Tres unidades por piso, todas con balcón, alrededor de un palier central.',
    floorPlan: {
      src: asset('/assets/plans/plano_tipo_v1.webp'),
      width: 1560,
      height: 1008,
      alt: 'Planta tipo de Ceibo Vidal sobre Vidal, con la unidad A de tres ambientes, la B monoambiente y la C de dos ambientes',
    },
    floorPlanCaption: 'Planta tipo · Unidad A 3 ambientes · B monoambiente · C 2 ambientes',
    units: [
      {
        id: 'tres-ambientes',
        code: 'A',
        inquiry: 'Hola, quiero información sobre la unidad A (3 ambientes) de Ceibo Vidal.',
        department: 'Unidad A · Frente',
        title: '3 ambientes',
        program: 'Living comedor al frente con balcón corrido, dormitorio en suite, segundo dormitorio y dos baños completos.',
        plan: {
          src: asset('/assets/plans/tipologia-a.webp'),
          width: 1200,
          height: 893,
          alt: 'Planta amoblada de la unidad A de tres ambientes, con estar-comedor, dos dormitorios, dos baños y balcón',
        },
        render: renderTres,
        areas: [
          { label: 'Cubierto', value: '71 m²' },
          { label: 'Balcón', value: '11 m²' },
          { label: 'Total', value: '82 m²' },
        ],
      },
      {
        id: 'monoambiente',
        code: 'B',
        inquiry: 'Hola, quiero información sobre la unidad B (Monoambiente) de Ceibo Vidal.',
        department: 'Unidad B · Contrafrente',
        title: 'Monoambiente',
        program: 'Ambiente integrado con cocina completa, baño completo, espacio de guardado y balcón propio.',
        plan: {
          src: asset('/assets/plans/tipologia-b.webp'),
          width: 1200,
          height: 485,
          alt: 'Planta amoblada del monoambiente, unidad B, con estar, dormitorio, cocina, baño y balcón',
        },
        render: renderMono,
        areas: [
          { label: 'Cubierto', value: '34 m²' },
          { label: 'Balcón', value: '3 m²' },
          { label: 'Total', value: '37 m²' },
        ],
      },
      {
        id: 'dos-ambientes',
        code: 'C',
        inquiry: 'Hola, quiero información sobre la unidad C (2 ambientes) de Ceibo Vidal.',
        department: 'Unidad C · Contrafrente',
        title: '2 ambientes',
        program: 'Living-comedor con cocina, dormitorio en suite, toilette, baño completo y balcón corrido.',
        plan: {
          src: asset('/assets/plans/tipologia-c.webp'),
          width: 1200,
          height: 767,
          alt: 'Planta amoblada de la unidad C de dos ambientes, con estar-comedor, dormitorio, baño y balcón',
        },
        render: renderDos,
        areas: [
          { label: 'Cubierto', value: '48 m²' },
          { label: 'Balcón', value: '6 m²' },
          { label: 'Total', value: '54 m²' },
        ],
      },
    ],
  },
  location: {
    sectionLabel: 'Ubicación',
    kicker: 'Vidal 3849 · Saavedra',
    intro: 'Parques, cafés y conexiones rápidas.',
    lead: 'Un barrio tranquilo, verde y conectado, donde la naturaleza convive con comercios, servicios y espacios de encuentro, en pleno corredor norte de CABA.',
    points: [
      {
        label: 'Naturaleza',
        text: 'Parque Saavedra a 4 cuadras y Boulevard García del Río a media cuadra, con verde y aire libre.',
      },
      {
        label: 'Vida de barrio',
        text: 'Bares, restaurantes, comercios y cultura, en una vida de barrio cercana.',
      },
      {
        label: 'Conectividad',
        text: 'Av. Cabildo, Subte D, Metrobús y General Paz, con acceso rápido hacia la provincia.',
      },
      {
        label: 'Servicios',
        text: 'Shopping DOT, comercios y supermercados a pocos minutos.',
      },
    ],
    map: {
      src: asset('/assets/images/mapa-barrio-ceibo.webp'),
      width: 1600,
      height: 957,
      alt: 'Mapa ilustrado de Saavedra con la ubicación de Ceibo Vidal sobre Vidal, cerca del Boulevard García del Río, el Parque Saavedra, Av. Cabildo, el Shopping DOT y la estación Congreso de Tucumán del Subte D',
    },
    mapCota: 'Saavedra · CABA',
    market: { label: 'Datos de mercado de Saavedra', href: routes.market },
  },
  partners: {
    label: 'Desarrollado en conjunto con',
    ariaLabel: 'Socios del proyecto',
    items: partners,
  },
  /**
   * Consulta comercial: bloque de contacto al final de la página (formulario de contacto, email +
   * planilla). Es distinto del registro de interés (`lead`), que vive en su propia pantalla.
   */
  contact: {
    id: 'consultas',
    kicker: 'Siguiente paso',
    title: 'Coordiná tu reunión.',
    text: 'Unidades y formas de pago. Un solo canal.',
    note: 'Material comercial. Renders de referencia.',
    defaultSubject: 'Ceibo Vidal',
  },
  /**
   * Registro de interés: experiencia conversacional (`InterestFlow`) que se abre como modal sobre esta
   * página y tiene URL propia en `/ceibo/registro`; más un bloque breve de invitación (`invite`). `project` es la clave del catálogo del
   * backend (functions/leads/catalog.js); los `id` de tipologías deben coincidir con los de allí.
   */
  lead: {
    id: 'registro',
    alias: CEIBO_ALIAS,
    href: routes.interest(CEIBO_ALIAS),
    project: 'ceibo-vidal',
    /**
     * Enlace comercial corto para WhatsApp: raices.dev/ceibo/interes. Estos UTM son el respaldo
     * cuando la visita no trae los suyos y la pestaña no tiene una atribución previa. Para otra
     * campaña se usa el enlace largo.
     */
    shortLink: {
      href: routes.interestShort(CEIBO_ALIAS),
      utm: { utm_source: 'whatsapp', utm_medium: 'direct', utm_campaign: 'ceibo_vidal' },
    },
    invite: {
      kicker: 'Novedades',
      title: 'Mantenete al tanto de Ceibo Vidal.',
      text: 'Recibí información sobre disponibilidad, novedades y oportunidades del proyecto.',
      cta: 'Quiero recibir novedades',
    },
    seo: {
      title: 'Registrá tu interés en Ceibo Vidal',
      description: 'Dejá tus datos y contanos qué tipo de unidad buscás en Ceibo Vidal.',
    },
    /**
     * `meta` es la superficie total de la unidad (la misma de la sección Tipologías) y `media` la
     * clave de la imagen que muestra la lámina del registro mientras esa opción está en foco.
     * Las tres unidades comparten un único render de interior (`interior`): al pasar de una a otra
     * la lámina no cambia, y el epígrafe lo presenta como ilustrativo, no como esa tipología.
     */
    typologies: [
      { id: 'monoambiente', label: 'Monoambiente', meta: '37 m²', media: 'interior' },
      { id: '2-ambientes', label: '2 ambientes', meta: '54 m²', media: 'interior' },
      { id: '3-ambientes', label: '3 ambientes', meta: '82 m²', media: 'interior' },
      { id: 'cochera', label: 'Cocheras', meta: 'Planta baja', media: 'parking' },
      { id: 'baulera', label: 'Bauleras', media: 'facade' },
      { id: 'terraza-privada', label: 'Terrazas privadas', media: 'facade' },
      { id: 'evaluando', label: 'Todavía estoy evaluando', exclusive: true, media: 'facade' },
    ],
    typologiesNote: 'Superficies totales aproximadas.',
    /** Identidad del proyecto en la lámina. Logo oficial (no se redibuja). */
    mark: {
      light: { src: asset('/assets/brand/ceibo_logo_blanco.png'), width: 622, height: 257 },
      alt: 'Ceibo Vidal',
      address: 'Vidal 3849 · Saavedra',
    },
    /**
     * Lámina del registro: solo renders reales del proyecto, con su nota. `steps` indica qué imagen
     * acompaña cada etapa; en Tipologías la reemplaza la de la opción en foco.
     */
    media: {
      balconies: { ...facadeZoom, caption: 'Balcones', position: '50% 38%' },
      interior: { ...renderMono, caption: 'Interior ilustrativo', note: 'Render ilustrativo de referencia', position: '42% 50%' },
      parking: { ...parking, caption: 'Cocheras', position: '70% 50%' },
      access: { ...facadeClose, caption: 'Acceso', note: plateNote, position: '34% 60%' },
      terrace: { ...terrace, caption: 'Terraza común', position: '50% 78%' },
      hall: { ...hallGarden, caption: 'Hall', note: plateNote, position: '72% 60%' },
      sum: { ...sum, caption: 'SUM', note: plateNote },
      facade: { ...facade, caption: 'Fachada sobre Vidal', note: plateNote, position: '50% 42%' },
    },
    steps: {
      typologies: 'balconies',
      purpose: 'terrace',
      heardFrom: 'access',
      name: 'hall',
      contact: 'sum',
      consents: 'balconies',
      thanks: 'facade',
      unavailable: 'facade',
    },
  },
  pageCanonical: `${routes.project('ceibo-vidal')}/`,
} as const;

/**
 * Imágenes reales del proyecto, reutilizadas por la versión en inglés (`content/en/ceibo-vidal.ts`):
 * mismas rutas y dimensiones, con el texto alternativo traducido.
 */
export const ceiboShots = {
  facade,
  facadeClose,
  facadeZoom,
  terrace,
  sum,
  hallGarden,
  hallEntrance,
  parking,
  renderTres,
  renderMono,
  renderDos,
  renderNote,
  plateNote,
  referenceNote,
} as const;
