/**
 * Catálogo comercial de Raíces. Es la única lista de valores aceptados por el backend:
 * el frontend envía IDs estables y acá se traducen a la etiqueta que se guarda en la planilla.
 *
 * Para sumar un proyecto: agregar una entrada en PROJECTS (ver docs/LEADS_SYSTEM.md).
 */

export const PROJECTS = {
  "ceibo-vidal": {
    name: "Ceibo Vidal",
    idPrefix: "CV",
    /** Valor del selector "Motivo" del formulario de contacto que corresponde a este proyecto. */
    contactSubject: "Ceibo Vidal",
    typologies: {
      monoambiente: "Monoambiente",
      "2-ambientes": "2 ambientes",
      "3-ambientes": "3 ambientes",
      cochera: "Cocheras",
      baulera: "Bauleras",
      "terraza-privada": "Terrazas privadas",
      evaluando: "Todavía estoy evaluando opciones",
    },
  },
};

/**
 * Consultas del formulario de contacto sin proyecto asociado (por ejemplo "Consulta general").
 * Se guardan con esta categoría, claramente distinta de cualquier proyecto, en vez de inventar uno.
 */
export const INSTITUTIONAL = { name: "Institucional", idPrefix: "RD" };

/** Columna "Tipo de captación": cómo entró la persona a la planilla. No es el canal ni los UTM. */
export const CAPTURE_TYPES = {
  contact: "Formulario de contacto",
  interest: "Registro de interés",
  manual: "Carga manual", // solo se escribe a mano; el backend nunca la genera
};

export const PURPOSES = {
  vivienda: "Vivienda propia",
  inversion: "Inversión",
  indeciso: "Todavía no lo decidí",
};

export const HEARD_FROM = {
  instagram: "Instagram",
  google: "Google",
  web: "Web de Raíces",
  whatsapp: "WhatsApp",
  recomendacion: "Recomendación",
  otro: "Otro",
};

/**
 * Orígenes que aceptan un texto libre opcional (`heardFromDetail`).
 * El resto ignora ese campo: un payload viejo, o uno que lo mande de más, no lo mezcla con la categoría.
 * Tiene que coincidir con `HEARD_FROM_DETAIL_IDS` en app/lib/heard-from.js.
 */
export const HEARD_FROM_WITH_DETAIL = new Set(["recomendacion", "otro"]);

/** Estados del embudo. La planilla los ofrece como lista desplegable (ver docs). */
export const STATUSES = [
  "Nuevo",
  "Contactado",
  "Interesado",
  "Reunión coordinada",
  "Negociación",
  "Reserva",
  "Venta concretada",
  "Perdido",
];
export const INITIAL_STATUS = STATUSES[0];
