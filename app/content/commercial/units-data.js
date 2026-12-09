/**
 * Superficies de las 12 unidades de Ceibo Vidal (m²). Un solo origen para los dos idiomas.
 * NO contiene precios, USD/m² ni estados de disponibilidad: la lista comercial vive en un sitio
 * externo y es la única fuente de precios. Tampoco se mantiene a mano ninguna disponibilidad.
 *
 * Origen de los datos: covered / uncovered / total coinciden con la carpeta de venta (docs/commercial)
 * y con la sección «Tipologías» de la página del proyecto (A: 71 + 11 = 82 · B: 34 + 3 = 37 · C: 48 + 6 = 54).
 *
 * La superficie ponderada con amenities (base de la lista comercial externa) está confirmada por el
 * propietario pero NO se publica en la web institucional (no publicamos USD/m²). No agregarla acá.
 */
const TYPES = {
  A: { type: 'three', orientation: 'front', covered: 71, uncovered: 11, total: 82 },
  B: { type: 'studio', orientation: 'rear', covered: 34, uncovered: 3, total: 37 },
  C: { type: 'two', orientation: 'rear', covered: 48, uncovered: 6, total: 54 },
};

/** Pisos 1 a 4 sobre la planta baja; en cada uno, las unidades A, B y C. */
export const unitSurfaces = [1, 2, 3, 4].flatMap((floor) =>
  ['A', 'B', 'C'].map((unit) => ({ floor, unit, ...TYPES[unit] })),
);
