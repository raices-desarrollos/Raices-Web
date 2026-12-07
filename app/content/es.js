/**
 * Contenido comercial en español: precios, forma de pago, cómo comprar, expensas, mercado de
 * Saavedra y preguntas frecuentes. Fuente: documento de estrategia raices.dev (diciembre de 2026).
 * Reglas de redacción: se vende una vivienda, no una inversión. Sin retornos propios, sin
 * "inversor", sin comparar con otros activos. Todo dato de terceros lleva fuente y fecha.
 * Pendiente de revisión legal antes de publicar.
 */
import { routesEn } from './en';

export const routesEs = {
  prices: '/unidades/',
  payment: '/formas-de-pago/',
  buying: '/como-comprar/',
  expenses: '/expensas/',
  market: '/mercado-saavedra/',
  faq: '/preguntas-frecuentes/',
};

/** Pares de idioma para hreflang y selector. */
export const esEnPairs = [
  [routesEs.prices, routesEn.prices],
  [routesEs.payment, routesEn.payment],
  [routesEs.buying, routesEn.abroad],
  [routesEs.market, routesEn.saavedra],
  [routesEs.faq, routesEn.faq],
];

export const NOTICE_ES =
  'Valores en USD, vigentes a diciembre de 2026. El USD/m² es el precio dividido la superficie total con amenities, redondeado al dólar. Los valores podrán ajustarse según variaciones extraordinarias en los costos de obra. Superficies aproximadas, sujetas a planos finales. Información sujeta a la documentación contractual definitiva.';

export const MARKET_NOTICE_ES =
  'Dato de mercado de una fuente externa, a la fecha indicada. No es una proyección ni una promesa de resultado.';

export const whatsappMessageEs = 'Hola, quiero consultar disponibilidad y precios de Ceibo Vidal.';

export const ctaEs = {
  title: '¿Hablamos de tu departamento?',
  text: 'Consultá disponibilidad, planos y condiciones. Te respondemos a la brevedad.',
  link: { label: 'Contacto', href: '/contacto/' },
  whatsapp: { source: 'cta-es', label: 'Consultar por WhatsApp' },
};

/** Lista vigente (carpeta comercial). Total con amenities = base del USD/m². */
export const unitsEs = [
  { floor: '1º', unit: 'A', type: '3 ambientes', view: 'Frente', covered: 71, open: 11, total: 82, weighted: 86, price: 234715, usdm2: 2729 },
  { floor: '1º', unit: 'B', type: 'Monoambiente', view: 'Contrafrente', covered: 34, open: 3, total: 37, weighted: 39, price: 101660, usdm2: 2607 },
  { floor: '1º', unit: 'C', type: '2 ambientes', view: 'Contrafrente', covered: 48, open: 6, total: 54, weighted: 57, price: 149564, usdm2: 2624 },
  { floor: '2º', unit: 'A', type: '3 ambientes', view: 'Frente', covered: 71, open: 11, total: 82, weighted: 86, price: 239554, usdm2: 2786 },
  { floor: '2º', unit: 'B', type: 'Monoambiente', view: 'Contrafrente', covered: 34, open: 3, total: 37, weighted: 39, price: 103756, usdm2: 2660 },
  { floor: '2º', unit: 'C', type: '2 ambientes', view: 'Contrafrente', covered: 48, open: 6, total: 54, weighted: 57, price: 152648, usdm2: 2678 },
  { floor: '3º', unit: 'A', type: '3 ambientes', view: 'Frente', covered: 71, open: 11, total: 82, weighted: 86, price: 244394, usdm2: 2842 },
  { floor: '3º', unit: 'B', type: 'Monoambiente', view: 'Contrafrente', covered: 34, open: 3, total: 37, weighted: 39, price: 105852, usdm2: 2714 },
  { floor: '3º', unit: 'C', type: '2 ambientes', view: 'Contrafrente', covered: 48, open: 6, total: 54, weighted: 57, price: 155732, usdm2: 2732 },
  { floor: '4º', unit: 'A', type: '3 ambientes', view: 'Frente', covered: 71, open: 11, total: 82, weighted: 86, price: 249233, usdm2: 2898 },
  { floor: '4º', unit: 'B', type: 'Monoambiente', view: 'Contrafrente', covered: 34, open: 3, total: 37, weighted: 39, price: 107948, usdm2: 2768 },
  { floor: '4º', unit: 'C', type: '2 ambientes', view: 'Contrafrente', covered: 48, open: 6, total: 54, weighted: 57, price: 158815, usdm2: 2786 },
];

export const pricesEs = {
  title: 'Precios de los departamentos de Ceibo Vidal en Saavedra',
  lead: 'Los monoambientes cuestan desde USD 101.660, los 2 ambientes desde USD 149.564 y los 3 ambientes desde USD 234.715, según el piso. Los valores están en dólares y rigen a diciembre de 2026.',
  footnote:
    'Superficies en m². «Total con amenities» incluye la parte proporcional de los espacios comunes y es la base del USD/m². Cocheras, bauleras y terrazas privadas: consultar.',
};

export const paymentEs = {
  title: 'Cómo se paga un departamento en Ceibo Vidal: 30% en dólares y 70% en cuotas',
  lead: 'Se paga un anticipo del 30% en dólares al firmar el boleto y el 70% restante en cuotas en pesos, ajustadas por el índice CAC de la Construcción. El esquema de referencia es de 24 cuotas y puede acordarse una cantidad mayor o menor.',
  stages: [
    { label: '1. Boleto', text: 'Reserva y firma con el 30% de anticipo, en dólares.' },
    { label: '2. Obra', text: 'Cuotas en pesos con ajuste por CAC.' },
    { label: '3. Entrega', text: 'Estimada hacia fines de 2029.' },
  ],
  conditions: [
    ['Moneda del anticipo', 'Dólares, al firmar el boleto'],
    ['Saldo', '70%, convertido a pesos al firmar y actualizado por CAC'],
    ['Cuotas', '24 de referencia; se puede acordar una cantidad mayor o menor'],
    ['Actualización', 'Las cuotas se pagan en pesos y se actualizan por el índice CAC, que mide el costo de la construcción. No son cuotas fijas en dólares'],
    ['Cancelación anticipada', 'Se pueden adelantar cuotas o cancelar el saldo en cualquier momento, sin penalidad'],
    ['Comisión de compra', 'Ninguna, si la compra se hace directamente a la desarrolladora'],
    ['Gastos de la operación', 'Gastos administrativos, de escrituración e impuestos, los habituales en Argentina, a cargo del comprador'],
    ['Tipo de cambio y fórmula de actualización', 'Los define el boleto'],
  ],
  example: {
    title: 'Ejemplo: monoambiente B del piso 1 (precio de lista USD 101.660)',
    rows: [
      ['Anticipo del 30%, en dólares, a la firma', 'USD 30.498'],
      ['Saldo a financiar, convertido a pesos al firmar', 'USD 71.162'],
      ['Referencia por cuota, en 24 cuotas', 'USD 2.965'],
    ],
    note: 'La referencia por cuota es el saldo dividido 24, al tipo de cambio de conversión inicial y antes de actualizaciones; sirve solo de guía. Los importes no incluyen gastos de escrituración ni impuestos.',
  },
};

export const buyingEs = {
  title: 'Cómo comprar un departamento en pozo en Ceibo Vidal: boleto, escritura y entrega',
  lead: 'En Ceibo Vidal se compra una unidad determinada, con su piso, superficie y precio, mediante un boleto de compraventa. No se adquieren acciones ni participación en la sociedad ni un porcentaje del negocio o de sus utilidades.',
  structure: [
    ['Sociedad', 'Constituida exclusivamente para este proyecto'],
    ['Terreno', 'Ya escriturado a nombre de la sociedad'],
    ['Instrumento', 'Boleto de compraventa entre la sociedad y el comprador'],
    ['Objeto', 'Una unidad funcional, con piso, superficie y precio'],
  ],
  points: [
    { label: 'Escritura', text: 'El boleto no equivale a la escritura traslativa de dominio, que es un acto posterior y distinto.' },
    { label: 'Cesión del boleto', text: 'Durante la obra, el comprador puede ceder el boleto a un tercero con autorización de la desarrolladora. El precio lo acuerdan las partes según el mercado; no se garantiza que exista un comprador ni un plazo.' },
    { label: 'Unidad terminada', text: 'Al finalizar el desarrollo, el propietario puede vender la unidad por gestión directa o por medio de la inmobiliaria que elija.' },
    { label: 'Durante la obra', text: 'No se distribuyen utilidades ni se pagan intereses al comprador.' },
  ],
  risks: [
    ['Precios de mercado', 'Pueden diferir de las referencias publicadas'],
    ['Costos de construcción', 'La evolución del CAC actualiza las cuotas'],
    ['Tipo de cambio', 'Incide en el costo en dólares de la modalidad financiada'],
    ['Plazos de obra', 'Son estimados y pueden modificarse'],
    ['Compradores', 'Su existencia al momento de revender no está asegurada'],
    ['Liquidez', 'Una unidad en construcción no se vende de inmediato'],
    ['Gastos e impuestos', 'No están incluidos en los precios'],
    ['Demoras', 'Sus efectos son los que establezca la documentación contractual'],
  ],
  closing: 'Se recomienda evaluar cada operación con asesoramiento legal, contable e impositivo. Esta página no incluye estimaciones de renta ni de valorización de la unidad.',
};

export const expensesEs = {
  title: 'Expensas en Ceibo Vidal: cuánto estimamos y cómo lo calculamos',
  lead: 'Estimamos expensas de $129.500 a $203.500 por mes para un monoambiente, de $189.000 a $297.000 para un 2 ambientes y de $287.000 a $451.000 para un 3 ambientes, en pesos de mayo de 2026. Es una referencia de mercado, no el presupuesto del consorcio.',
  rows: [
    { type: 'Monoambiente (B)', m2: 37, min: 129500, max: 203500 },
    { type: '2 ambientes (C)', m2: 54, min: 189000, max: 297000 },
    { type: '3 ambientes (A)', m2: 82, min: 287000, max: 451000 },
  ],
  method:
    'El costo de referencia es el rango de $3.500 a $5.500 por m² al mes que una nota de iProfesional de mayo de 2026 informa para edificios de CABA con amenities básicos. Para comparar, la misma nota ubica en $2.000 a $3.500 a los edificios antiguos o sin servicios, y en $5.500 a $8.000 a las torres con servicios completos.',
  assumptions: [
    'Se usa la superficie total de cada unidad, sin el adicional de amenities.',
    'Los valores están en pesos de mayo de 2026 y no se actualizaron por inflación; para pasarlos a dólares se dividen por el tipo de cambio del día.',
    'Un edificio de 12 unidades reparte los gastos fijos entre pocos vecinos, y por eso no se supone un valor por debajo del rango de referencia.',
    'El SUM, la terraza con jacuzzi y la parrilla tienen mantenimiento y están incluidos en la estimación.',
    'El presupuesto real lo define el administrador del consorcio cuando el edificio esté terminado, y se reparte según el reglamento de copropiedad.',
  ],
  why: 'Son 12 unidades y los amenities son de uso común y de mantenimiento acotado. Por eso no afirmamos «bajas expensas»: mostramos el método y actualizamos el rango cuando exista un presupuesto firmado del administrador.',
  date: 'Fecha de la estimación: diciembre de 2026, con referencia de mayo de 2026. Se revisa cada seis meses. Fuente de referencia: iProfesional, mayo de 2026.',
};

export const marketEs = {
  title: 'Comprar en Saavedra: precios, alquileres y datos del mercado',
  lead: 'En Saavedra el m² de un 2 ambientes cuesta USD 2.852 y subió 11,3% en un año, el mayor aumento de CABA (La Nación, abril de 2026). Son datos de mercado ya ocurridos, no una proyección ni una promesa sobre Ceibo Vidal.',
  rows: [
    ['Precio por m² de un 2 ambientes en Saavedra', 'USD 2.852, con +11,3% interanual', 'Abr-2026', 'La Nación'],
    ['Precio por m² en barrios vecinos', 'Colegiales USD 3.032 y Villa Urquiza USD 2.828', 'Abr-2026', 'La Nación'],
    ['Renta bruta de alquiler de un 2 ambientes de 50 m²', 'Saavedra 5,4%; promedio de CABA 5,94%', 'Jun-2026', 'La Nación'],
    ['Alquiler mensual de un 2 ambientes usado en Saavedra', '$880.824', '2T-2026', 'Infobae'],
    ['Precio por m² en pozo y a estrenar, CABA', 'Pozo USD 3.032; a estrenar USD 2.897', 'Oct-2025', 'iProfesional'],
    ['Costo de construir en dólares frente a 2018', '+77%, mientras el precio en pozo subió 5,4%', 'Jun-2026', 'Ámbito'],
    ['Precio de lista de Ceibo Vidal', 'USD 2.607 a 2.898 por m² de superficie total con amenities', 'Dic-2026', 'Lista de precios'],
  ],
  caveat:
    'La última fila es una referencia y no una comparación estricta: cada fuente mide distinto (tipología, usados o nuevos, superficie con o sin balcón y amenities). Otra medición de Zonaprop de septiembre de 2026 ubica el m² publicado en Saavedra cerca de USD 2.171 mezclando usados y nuevos, por eso se muestra la fecha y la fuente de cada cifra.',
  notice:
    'Los resultados pasados no garantizan resultados futuros. Esta página no incluye proyecciones de valorización ni de renta de Ceibo Vidal: quien compra por boleto adquiere una unidad y no hay renta, recompra ni valorización garantizadas.',
  neighborhood: [
    { label: 'Verde', text: 'Parque Saavedra a 4 cuadras de Vidal 3849 y Boulevard García del Río a media cuadra.' },
    { label: 'Subte', text: 'Línea D, cabecera Congreso de Tucumán, conectada con el Metrobús de Cabildo.' },
    { label: 'Tren', text: 'Estación Saavedra del Mitre, con servicio a Retiro.' },
    { label: 'Avenidas', text: 'Cabildo y General Paz, con acceso rápido hacia la provincia.' },
    { label: 'Compras y servicios', text: 'Dot Baires Shopping, comercios y supermercados a pocos minutos.' },
  ],
};

export const faqEs = [
  { q: '¿Cuándo se entrega Ceibo Vidal?', a: 'La entrega está estimada para fines de 2029, con demolición desde marzo de 2027 sujeta a las autorizaciones correspondientes. Las condiciones ante demoras son las que establece la documentación contractual.' },
  { q: '¿Cuántas unidades tiene y de qué tipo?', a: 'Tiene 12 unidades, 3 por piso: monoambientes de 37 m², 2 ambientes de 54 m² y 3 ambientes de 82 m² totales, todas con balcón. Las superficies son aproximadas y están sujetas a planos finales.' },
  { q: '¿Cuánto cuestan?', a: 'Los monoambientes cuestan desde USD 101.660, los 2 ambientes desde USD 149.564 y los 3 ambientes desde USD 234.715, según el piso, en dólares y a diciembre de 2026.' },
  { q: '¿Cómo se paga?', a: 'Con un 30% de anticipo en dólares al firmar el boleto y un 70% en cuotas en pesos ajustadas por CAC. El esquema de referencia es de 24 cuotas.' },
  { q: '¿Las cuotas son fijas en dólares?', a: 'No. Se pagan en pesos y se actualizan por el índice CAC de la Construcción.' },
  { q: '¿Puedo cancelar el saldo antes de tiempo?', a: 'Sí. Podés adelantar cuotas o cancelar el saldo en cualquier momento, sin penalidad.' },
  { q: '¿Hay comisión de compra?', a: 'No, si comprás directamente a la desarrolladora.' },
  { q: '¿Qué gastos paga el comprador?', a: 'Los gastos administrativos y de escrituración y los impuestos habituales en Argentina, a cargo del comprador.' },
  { q: '¿Qué compro exactamente?', a: 'Una unidad determinada, con su piso, superficie y precio, mediante un boleto de compraventa. No adquirís acciones ni participación en la sociedad ni en sus utilidades.' },
  { q: '¿Cuánto son las expensas?', a: 'Estimamos de $129.500 a $203.500 por mes para un monoambiente, de $189.000 a $297.000 para un 2 ambientes y de $287.000 a $451.000 para un 3 ambientes, en pesos de mayo de 2026. Es una referencia de mercado con el cálculo a la vista, no el presupuesto del consorcio.' },
  { q: '¿Las cocheras, bauleras y terrazas privadas están incluidas?', a: 'No, se compran aparte. El edificio tiene 6 lugares de cochera; consultá disponibilidad.' },
  { q: '¿Puedo vender mi boleto antes de la entrega?', a: 'Podés cederlo a un tercero con autorización de la desarrolladora. El precio lo acuerdan las partes y no se garantiza que haya un comprador ni un plazo.' },
  { q: '¿Qué respaldo tiene el proyecto?', a: 'Se desarrolla con el respaldo de G&D Developers y Daimar Developers, cuyo acompañamiento no es un aval ni una garantía financiera.' },
  { q: '¿Hay renta o valorización garantizadas?', a: 'No. Se compra una unidad y no se garantiza ninguna renta, recompra ni valorización. Hay datos de mercado de terceros, con fecha y fuente, en la página de mercado de Saavedra.' },
  { q: '¿Los planos y superficies son definitivos?', a: 'Las superficies son aproximadas y están sujetas a planos finales. La información está sujeta a la documentación contractual definitiva.' },
];

export const metaEs = {
  prices: {
    title: 'Precios y unidades | Ceibo Vidal, Saavedra · Raíces',
    description: 'Lista de precios de los 12 departamentos de Ceibo Vidal: monoambientes desde USD 101.660, 2 ambientes desde USD 149.564 y 3 ambientes desde USD 234.715.',
    ogLocale: 'es_AR',
  },
  payment: {
    title: 'Forma de pago | Ceibo Vidal, Saavedra · Raíces',
    description: '30% de anticipo en dólares al firmar el boleto y 70% en cuotas en pesos ajustadas por CAC. Sin comisión si comprás directo a la desarrolladora.',
  },
  buying: {
    title: 'Cómo comprar en pozo | Boleto y escritura · Ceibo Vidal',
    description: 'Qué es el boleto, qué se adquiere en Ceibo Vidal, cómo es la escritura, cómo ceder el boleto y qué riesgos tiene comprar en pozo.',
  },
  expenses: {
    title: 'Expensas estimadas | Ceibo Vidal, Saavedra · Raíces',
    description: 'Rango estimado de expensas por tipología en Ceibo Vidal, con el cálculo y los supuestos a la vista. Referencia de mercado de mayo de 2026.',
  },
  market: {
    title: 'Comprar en Saavedra: precios y datos del mercado | Raíces',
    description: 'Precio por m², alquileres y renta de alquiler en Saavedra, con fuente y fecha. Datos de mercado de terceros, sin proyecciones.',
  },
  faq: {
    title: 'Preguntas frecuentes | Ceibo Vidal, Saavedra · Raíces',
    description: 'Entrega, precios, forma de pago, expensas, boleto y respaldo de Ceibo Vidal: respuestas a las preguntas más frecuentes.',
  },
};
