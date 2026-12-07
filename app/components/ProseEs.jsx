/** Formato de números en español (punto de miles), sin depender de ICU. */
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
