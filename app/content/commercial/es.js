/**
 * Páginas comerciales de Ceibo Vidal en español: unidades, forma de pago, cómo comprar, expensas,
 * mercado de Saavedra y preguntas frecuentes. La versión en inglés (`en.js`) tiene EXACTAMENTE
 * la misma estructura: si se agrega o cambia un campo acá, hay que reflejarlo allá.
 *
 * Reglas de redacción (auditoría SEO v2):
 *  - Se vende una vivienda, no una inversión: sin retornos, sin «inversor», sin comparar con otros activos.
 *  - Este sitio NO publica precios de unidades ni USD/m² propios, en ningún idioma. La lista comercial
 *    externa es la única fuente de precios. No agregar enlaces públicos a ella.
 *  - Todo dato de terceros lleva fuente (con enlace al original), fecha y tipo de precio.
 *  - Sin compromisos operativos no confirmados (plazos de respuesta, informes mensuales, etc.).
 *  - Información sujeta a la documentación contractual definitiva. Pendiente de revisión legal.
 */
import { routesEs } from '../locales';
import { unitSurfaces } from './units-data';

const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const ars = (n) => `$${fmt(n)}`;

const TYPE_LABEL = { three: '3 ambientes', studio: 'Monoambiente', two: '2 ambientes' };
const ORIENTATION_LABEL = { front: 'Frente', rear: 'Contrafrente' };

/** Estimación de expensas: m² totales de cada unidad × rango de referencia (ARS por m² por mes). */
const EXPENSE_RANGE = { min: 3500, max: 5500 };
const expenseRows = [
  { type: 'Monoambiente (B)', m2: 37 },
  { type: '2 ambientes (C)', m2: 54 },
  { type: '3 ambientes (A)', m2: 82 },
].map((row) => ({
  type: row.type,
  m2: `${row.m2} m²`,
  range: `${ars(row.m2 * EXPENSE_RANGE.min)} – ${ars(row.m2 * EXPENSE_RANGE.max)}`,
}));

export const commercialEs = {
  inLanguage: 'es-AR',
  cta: {
    title: '¿Hablamos de tu departamento?',
    text: 'Escribinos para conocer las unidades, los planos y las condiciones de compra.',
    link: { label: 'Contacto', href: routesEs.contact },
    whatsapp: { source: 'cta-es', label: 'Consultar por WhatsApp' },
    cota: 'Vidal 3849 · Saavedra',
  },
  notices: {
    surfaces: 'Superficies aproximadas, sujetas a planos finales. Información sujeta a la documentación contractual definitiva.',
    contractual: 'Las condiciones comerciales pueden ajustarse. Información sujeta a la documentación contractual definitiva.',
  },
  related: { lead: 'Seguí leyendo:' },
  meta: {
    units: {
      title: 'Unidades | Ceibo Vidal, Saavedra · Raíces',
      description:
        'Las 12 unidades de Ceibo Vidal en Saavedra: monoambientes, 2 y 3 ambientes, con superficies cubiertas, descubiertas y totales.',
    },
    payment: {
      title: 'Forma de pago: 30% de anticipo y saldo en cuotas | Ceibo Vidal',
      description:
        '30% de anticipo en dólares al firmar el boleto y 70% en cuotas en pesos ajustadas por CAC. Se pueden adelantar cuotas o cancelar el saldo sin penalidad.',
    },
    howToBuy: {
      title: 'Cómo comprar | Boleto y escritura · Ceibo Vidal',
      description: 'Cuatro pasos para comprar una unidad en Ceibo Vidal: elegir, firmar el boleto, pagar y escriturar.',
    },
    expenses: {
      title: 'Expensas estimadas | Ceibo Vidal, Saavedra · Raíces',
      description:
        'Referencia de mercado de expensas por tipología en edificios de CABA con amenities básicos, en pesos de mayo de 2026, con fuente y método. No es el presupuesto del consorcio.',
    },
    market: {
      title: 'Saavedra, Buenos Aires: el barrio y datos de mercado | Ceibo Vidal',
      description:
        'El barrio de Saavedra (parque, subte, tren, avenidas) y precios publicados y alquileres de terceros, con fuente, fecha y método. Sin proyecciones.',
    },
    faq: {
      title: 'Preguntas frecuentes | Ceibo Vidal, Saavedra · Raíces',
      description: 'Entrega, forma de pago, expensas, boleto y respaldo de Ceibo Vidal: respuestas a las preguntas más frecuentes.',
    },
  },

  units: {
    kicker: 'Unidades',
    title: 'Las 12 unidades de Ceibo Vidal en Saavedra',
    lead: 'Doce departamentos de monoambiente, 2 y 3 ambientes, todos con balcón. Las superficies son aproximadas y están sujetas a planos finales.',
    sectionLabel: 'Superficies de las unidades',
    unitNote: 'Superficies en metros cuadrados (m²).',
    tableLabel: 'Las 12 unidades de Ceibo Vidal, con piso, tipología, orientación y superficies en metros cuadrados',
    headers: {
      floor: 'Piso',
      unit: 'Unidad y tipología',
      orientation: 'Orientación',
      covered: 'Cubierta',
      uncovered: 'Descubierta',
      total: 'Total',
    },
    rows: unitSurfaces.map((row) => ({
      floor: `${row.floor}º`,
      unit: row.unit,
      type: TYPE_LABEL[row.type],
      orientation: ORIENTATION_LABEL[row.orientation],
      covered: row.covered,
      uncovered: row.uncovered,
      total: row.total,
    })),
    footnotes: [
      'Los pisos 1º a 4º están sobre la planta baja.',
      '«Descubierto» corresponde al balcón de cada unidad.',
      'Cocheras, bauleras y terrazas privadas no están incluidas en la unidad: consultá disponibilidad.',
      'La tabla describe las unidades del edificio. No indica cuáles están disponibles para la compra: eso se confirma por consulta.',
    ],
    related: [
      { label: 'Forma de pago', href: routesEs.payment },
      { label: 'Expensas estimadas', href: routesEs.expenses },
      { label: 'Datos de mercado de Saavedra', href: routesEs.market },
    ],
  },

  payment: {
    kicker: 'Forma de pago',
    title: 'Forma de pago de Ceibo Vidal: 30% en dólares y 70% en cuotas',
    lead: 'Un anticipo en dólares al firmar el boleto de compraventa y el saldo en cuotas en pesos, ajustadas por CAC.',
    schemeKicker: 'El esquema',
    schemeTitle: 'Un anticipo y el resto en cuotas.',
    schemeLabel: 'Proporción entre el anticipo (30%) y el saldo financiado (70%)',
    scheme: [
      {
        figure: '30%',
        label: 'Anticipo en dólares',
        text: 'Se abona al firmar el boleto de compraventa.',
        share: 30,
      },
      {
        figure: '70%',
        label: 'Saldo financiado en cuotas',
        text: 'Cuotas en pesos, ajustadas por CAC.',
        share: 70,
      },
      {
        figure: '24',
        unit: 'cuotas',
        label: 'Esquema de referencia',
        text: 'Pueden acordarse otras condiciones.',
      },
    ],
    conditionsKicker: 'Condiciones',
    conditionsTitle: 'Lo que tenés que saber.',
    conditions: [
      [
        'Ajuste por CAC',
        'El CAC es el índice de la Cámara Argentina de la Construcción y refleja la evolución del costo de la construcción. Las cuotas se pagan en pesos y se actualizan por ese índice: no son cuotas fijas en dólares',
      ],
      [
        'Cancelación anticipada',
        'Se pueden adelantar cuotas o cancelar el saldo anticipadamente, sin penalidad, según las condiciones comerciales y contractuales aplicables',
      ],
      ['Comisión de compra', 'Ninguna, si la compra se hace directamente a la desarrolladora'],
      ['Gastos de la operación', 'Gastos administrativos, de escrituración e impuestos, los habituales en Argentina, a cargo del comprador'],
      ['Tipo de cambio y fórmula de actualización', 'Se definen en el boleto'],
      ['Entrega', 'Prevista para 2029'],
    ],
    related: [
      { label: 'Conocé las unidades', href: routesEs.units },
      { label: 'Cómo comprar', href: routesEs.howToBuy },
      { label: 'Preguntas frecuentes', href: routesEs.faq },
    ],
  },

  howToBuy: {
    kicker: 'Cómo comprar',
    title: 'Cómo comprar en Ceibo Vidal',
    lead: 'Se compra una unidad determinada mediante un boleto de compraventa. Son cuatro pasos.',
    stepsKicker: 'Los pasos',
    stepsTitle: 'Cuatro pasos.',
    steps: [
      {
        label: 'Elegí tu unidad',
        text: 'Conocé las unidades, sus superficies y la forma de pago.',
        link: { label: 'Conocé las unidades', href: routesEs.units },
      },
      { label: 'Firmá el boleto de compraventa', text: 'El boleto formaliza la compra de la unidad elegida.' },
      {
        label: 'Pagá según las condiciones acordadas',
        text: 'Durante la construcción, con el esquema de pago acordado.',
        link: { label: 'Forma de pago', href: routesEs.payment },
      },
      { label: 'Entrega y escrituración', text: 'Según las condiciones contractuales correspondientes.' },
    ],
    clarificationsKicker: 'Para tener en cuenta',
    clarificationsTitle: 'Lo esencial, en breve.',
    clarifications: [
      ['Qué se compra', 'Una unidad determinada, mediante un boleto de compraventa.'],
      ['Boleto y escritura', 'El boleto no equivale a la escritura traslativa de dominio: esta es un acto posterior y distinto.'],
      ['Documentación', 'Todo está sujeto a la documentación contractual definitiva.'],
    ],
    related: [
      { label: 'Preguntas frecuentes', href: routesEs.faq },
      { label: 'Forma de pago', href: routesEs.payment },
      { label: 'Expensas estimadas', href: routesEs.expenses },
    ],
  },

  expenses: {
    kicker: 'Expensas',
    title: 'Expensas en Ceibo Vidal: referencia de mercado y cómo la calculamos',
    lead: 'Las expensas efectivas las determinará el consorcio cuando el edificio esté terminado. Como referencia, usamos el rango de mercado de 2026 para edificios de CABA con amenities básicos, en pesos argentinos (ARS) de mayo de 2026.',
    referenceNotice: 'Son valores de referencia de 2026. No son una proyección de las expensas al momento de la entrega, prevista para 2029, ni el presupuesto del consorcio de Ceibo Vidal.',
    tableKicker: 'Estimación',
    tableTitle: 'Referencia mensual por tipología.',
    tableLabel: 'Referencia de expensas mensuales por tipología, en pesos argentinos (ARS), valores de mayo de 2026',
    headers: { type: 'Tipología', m2: 'Superficie total', range: 'Referencia mensual (ARS)' },
    rows: expenseRows,
    methodKicker: 'Método',
    methodTitle: 'Cómo se calcula.',
    method: [
      {
        text: 'La referencia es la superficie total de cada unidad multiplicada por el rango de $3.500 a $5.500 por m² al mes que iProfesional informó el 6 de mayo de 2026 para edificios de CABA con amenities básicos (SUM, parrilla o laundry). La misma nota ubica en $2.000 a $3.500 a los edificios antiguos o sin servicios adicionales y en $5.500 a $8.000 a las torres con servicios completos.',
        link: {
          label: 'Ver la nota original de iProfesional (6/5/2026)',
          href: 'https://www.iprofesional.com/actualidad/454148-expensas-en-caba-cuanto-se-paga-por-m2-en-cada-barrio-y-cuanto-encarecen-los-amenities',
        },
      },
      {
        text: 'Como referencia complementaria, una nota posterior de iProfesional (1/9/2026) repite esos rangos de 2026 y, con datos de la plataforma Propio sobre avisos de alquiler de junio de 2026, ubica la expensa mediana publicada en CABA en $4.136 por m². No modifica los valores de esta página.',
        link: {
          label: 'Ver la nota de iProfesional (1/9/2026)',
          href: 'https://www.iprofesional.com/finanzas/463502-expensas-comunes-cuanto-se-paga-por-metro-cuadrado-segun-el-tipo-de-inmueble',
        },
      },
    ],
    assumptionsLabel: 'Supuestos',
    assumptions: [
      'Se usa la superficie total de cada unidad (cubierta más balcón), sin el adicional de amenities.',
      'Los valores están en pesos argentinos (ARS) de mayo de 2026 y no se actualizaron por inflación.',
      'Ceibo Vidal tiene SUM, terraza común con jacuzzi, solárium y parrilla, y bicicletero, espacios que requieren mantenimiento; por eso se usa el rango de edificios con amenities básicos.',
      'Por tratarse de un edificio de 12 unidades, no se supone un valor por debajo del rango de referencia.',
    ],
    caveatsLabel: 'Importante',
    caveats: [
      'Las expensas efectivas dependerán de los costos y las condiciones vigentes al momento de la entrega, y del presupuesto que apruebe el consorcio según su reglamento de copropiedad.',
    ],
    date: 'Fecha de referencia: mayo de 2026 (nota del 6 de mayo de 2026). Moneda: pesos argentinos (ARS).',
    related: [
      { label: 'Preguntas frecuentes', href: routesEs.faq },
      { label: 'Conocé las unidades', href: routesEs.units },
    ],
  },

  market: {
    kicker: 'Saavedra',
    title: 'Comprar en Saavedra: datos del mercado y del barrio',
    lead: 'Reunimos datos públicos de terceros sobre precios publicados y alquileres en Saavedra, con su fuente, su fecha y su método. Son datos históricos de mercado: no son una proyección ni una promesa sobre Ceibo Vidal.',
    tableLabel: 'Datos de mercado de terceros, con fecha, tipo de precio y fuente',
    headers: { item: 'Dato', value: 'Valor', date: 'Fecha de referencia', priceType: 'Tipo de precio', source: 'Fuente' },
    published: 'Publicado (oferta)',
    rows: [
      {
        item: 'Precio medio publicado del m² de un 2 ambientes en Saavedra',
        value: 'USD 2.890',
        date: 'Sep-2026',
        priceType: 'Publicado (oferta)',
        sources: [
          {
            label: 'La Nación (27/10/2026), con datos de Zonaprop',
            href: 'https://www.lanacion.com.ar/propiedades/casas-y-departamentos/saavedra-bajo-la-lupa-cuanto-cuesta-comprar-un-dos-ambientes-en-octubre-2026-y-por-que-atrae-nid26102026/',
          },
        ],
      },
      {
        item: 'Variación interanual del precio publicado en Saavedra',
        value: '+6,8%, la segunda mayor suba de CABA',
        date: 'Sep-2026',
        priceType: 'Publicado (oferta)',
        sources: [
          {
            label: 'Index Zonaprop, septiembre 2026',
            href: 'https://www.zonaprop.com.ar/blog/wp-content/uploads/2026/10/INDEX_CABA_REPORTE_2026-09.pdf',
          },
        ],
      },
      {
        item: 'Precio medio publicado del m² en CABA',
        value: 'USD 2.484',
        date: 'Sep-2026',
        priceType: 'Publicado (oferta)',
        sources: [
          {
            label: 'Index Zonaprop, septiembre 2026',
            href: 'https://www.zonaprop.com.ar/blog/wp-content/uploads/2026/10/INDEX_CABA_REPORTE_2026-09.pdf',
          },
        ],
      },
      {
        item: 'Precio medio publicado del m² en barrios vecinos',
        value: 'Núñez USD 3.409 y Coghlan USD 2.852',
        date: 'Sep-2026',
        priceType: 'Publicado (oferta)',
        sources: [
          {
            label: 'Index Zonaprop, septiembre 2026',
            href: 'https://www.zonaprop.com.ar/blog/wp-content/uploads/2026/10/INDEX_CABA_REPORTE_2026-09.pdf',
          },
          {
            label: 'La Nación (27/10/2026)',
            href: 'https://www.lanacion.com.ar/propiedades/casas-y-departamentos/saavedra-bajo-la-lupa-cuanto-cuesta-comprar-un-dos-ambientes-en-octubre-2026-y-por-que-atrae-nid26102026/',
          },
        ],
      },
      {
        item: 'Alquiler mensual publicado de un 2 ambientes usado en Saavedra (unidad base de 43 m², sin expensas)',
        value: '$880.824',
        date: '2T-2026',
        priceType: 'Publicado (oferta)',
        sources: [
          {
            label: 'IDECBA (informe 2049, agosto 2026)',
            href: 'https://www.estadisticaciudad.gob.ar/eyc/wp-content/uploads/2026/08/ir_2026_2049.pdf',
          },
          {
            label: 'Infobae (10/8/2026)',
            href: 'https://www.infobae.com/economia/2026/08/10/los-alquileres-en-caba-subieron-hasta-35-en-el-ultimo-ano-cuanto-cuesta-un-dos-ambientes-en-cada-barrio/',
          },
        ],
      },
    ],
    methodLabel: 'Cómo leer estos datos',
    methodology: [
      'Precio publicado no es precio de cierre: es el que se pide en los avisos, mientras que el de cierre es el que efectivamente se firma, y puede ser menor. Todas las cifras de esta página son precios publicados.',
      'Cada fuente usa un conjunto de datos distinto: Index Zonaprop usa los avisos del portal Zonaprop y el IDECBA (Instituto de Estadística y Censos de la Ciudad de Buenos Aires) los avisos de alquiler de Argenprop. Por eso las cifras no son comparables entre sí.',
      'El valor de USD 2.890 por m² es el que La Nación informa para departamentos de 2 ambientes, con datos de Zonaprop. Los demás valores por barrio provienen del informe Index Zonaprop.',
    ],
    notice:
      'Son datos de terceros, con la fecha indicada. Esta página no incluye proyecciones y los datos de mercado no son una promesa de resultado, valorización ni renta para Ceibo Vidal.',
    neighborhoodKicker: 'El barrio',
    neighborhoodTitle: 'Parque, subte, tren y avenidas.',
    neighborhood: [
      { label: 'Verde', text: 'Parque Saavedra a 4 cuadras de Vidal 3849 y Boulevard García del Río a media cuadra.' },
      { label: 'Subte', text: 'Línea D, cabecera Congreso de Tucumán, conectada con el Metrobús de Cabildo.' },
      { label: 'Tren', text: 'Estación Saavedra del Mitre, con servicio a Retiro.' },
      { label: 'Avenidas', text: 'Cabildo y General Paz, con acceso rápido hacia la provincia.' },
      { label: 'Compras y servicios', text: 'Dot Baires Shopping, comercios y supermercados a pocos minutos.' },
    ],
    related: [
      { label: 'Ver la ubicación en el mapa', href: `${routesEs.project('ceibo-vidal')}/#ubicacion` },
      { label: 'Conocé las unidades', href: routesEs.units },
    ],
  },

  faq: {
    kicker: 'Preguntas frecuentes',
    title: 'Preguntas frecuentes sobre Ceibo Vidal',
    lead: 'Respuestas breves sobre el proyecto, la forma de pago y la compra. Si tu pregunta no está acá, escribinos.',
    items: [
      {
        id: 'delivery',
        q: '¿Cuándo se entrega Ceibo Vidal?',
        a: 'La entrega está prevista para 2029. Es una fecha estimada: las condiciones ante eventuales demoras figuran en la documentación contractual.',
      },
      {
        id: 'units',
        q: '¿Cuántas unidades tiene y de qué tipo?',
        a: 'Son 12 departamentos en cuatro pisos, tres por piso: monoambientes de 37 m², 2 ambientes de 54 m² y 3 ambientes de 82 m² totales, todos con balcón. Las superficies son aproximadas y están sujetas a planos finales.',
        link: { label: 'Conocé las unidades', href: routesEs.units },
      },
      {
        id: 'location',
        q: '¿Cómo es la zona?',
        a: 'Ceibo Vidal está en Vidal 3849, Saavedra. El Parque Saavedra queda a cuatro cuadras y el Boulevard García del Río a media cuadra. Cerca están la Av. Cabildo, el Subte D, el Metrobús y la General Paz.',
        link: { label: 'Datos de mercado de Saavedra', href: routesEs.market },
      },
      {
        id: 'amenities',
        q: '¿Qué espacios comunes tiene el edificio?',
        a: 'Un SUM con cocina en planta baja, una terraza común de 76 m² con jacuzzi, solárium y parrilla, y un bicicletero. Cada departamento tiene su propio balcón.',
      },
      {
        id: 'prices',
        q: '¿Cuánto cuestan las unidades y cuáles están disponibles?',
        a: 'Los precios y la disponibilidad se informan por consulta directa: escribinos por WhatsApp o desde el formulario de contacto.',
        link: { label: 'Contacto', href: routesEs.contact },
      },
      {
        id: 'payment',
        tags: ['payment'],
        q: '¿Cómo funciona la forma de pago?',
        a: 'Se abona un 30% de anticipo en dólares al firmar el boleto de compraventa y el 70% restante en cuotas en pesos, ajustadas por CAC, el índice que refleja la evolución del costo de la construcción. El esquema de referencia es de 24 cuotas y pueden acordarse otras condiciones. Las cuotas no son fijas en dólares.',
        link: { label: 'Forma de pago', href: routesEs.payment },
      },
      {
        id: 'prepay',
        tags: ['payment'],
        q: '¿Puedo adelantar cuotas o cancelar el saldo antes de tiempo?',
        a: 'Sí, sin penalidad, según las condiciones comerciales y contractuales aplicables.',
      },
      {
        id: 'costs',
        tags: ['payment'],
        q: '¿Hay comisión o gastos adicionales?',
        a: 'No hay comisión si comprás directamente a la desarrolladora. Los gastos de escrituración y los impuestos habituales en Argentina corren por cuenta del comprador.',
      },
      {
        id: 'what-you-buy',
        q: '¿Qué compro exactamente?',
        a: 'Una unidad determinada, mediante un boleto de compraventa. La escritura traslativa de dominio es un acto posterior y distinto del boleto.',
        link: { label: 'Cómo comprar', href: routesEs.howToBuy },
      },
      {
        id: 'extras',
        q: '¿Las cocheras, bauleras y terrazas privadas están incluidas?',
        a: 'No, se adquieren aparte. El edificio tiene 6 cocheras, y también hay bauleras y terrazas privadas. Consultanos por disponibilidad.',
      },
      {
        id: 'expenses',
        q: '¿Cuánto son las expensas?',
        a: 'Como referencia de mercado de 2026 para edificios de CABA con amenities básicos: entre $129.500 y $203.500 por mes para un monoambiente, entre $189.000 y $297.000 para un 2 ambientes y entre $287.000 y $451.000 para un 3 ambientes, en pesos argentinos de mayo de 2026. No es el presupuesto del consorcio ni una proyección para 2029: las expensas efectivas dependerán de los costos y las condiciones al momento de la entrega.',
        link: { label: 'Expensas estimadas', href: routesEs.expenses },
      },
      {
        id: 'assignment',
        q: '¿Puedo ceder mi boleto antes de la entrega?',
        a: 'La posibilidad de ceder el boleto y sus condiciones se definen en la documentación contractual. Consultanos y te explicamos cómo funciona.',
      },
      {
        id: 'under-construction',
        q: '¿Qué debo tener en cuenta al comprar en construcción?',
        a: 'Es importante conocer las características del proyecto, los plazos estimados de entrega, la modalidad de financiación y las condiciones del boleto de compraventa. Los plazos de obra son estimados y pueden modificarse, y las cuotas se actualizan por CAC. Nuestro equipo está disponible para acompañarte y resolver tus dudas durante el proceso de compra.',
      },
      {
        id: 'backing',
        q: '¿Qué respaldo tiene el proyecto?',
        a: 'Ceibo Vidal es un desarrollo de Raíces Developers realizado en conjunto con G&D Developers y Daimar Developers. Su participación no constituye una garantía financiera sobre la compra.',
      },
      {
        id: 'no-guarantee',
        q: '¿Hay renta o valorización garantizadas?',
        a: 'No. La rentabilidad y la valorización de una propiedad dependen de la evolución del mercado inmobiliario, y no ofrecemos rendimientos garantizados. Para ayudarte a evaluar tu decisión, reunimos datos de mercado de terceros, con fuente y fecha.',
        link: { label: 'Datos de mercado de Saavedra', href: routesEs.market },
      },
    ],
  },

  /** Mensaje de WhatsApp de las CTAs de estas páginas (sin mencionar precios publicados). */
  whatsappMessage: 'Hola, quiero consultar por las unidades de Ceibo Vidal.',
};
