/**
 * Worker de contacto (Cloudflare Workers / cualquier runtime Fetch).
 *
 * Recibe el POST del formulario de contacto, valida, envía el email con Resend y, si hay
 * credenciales de Google, registra además la consulta en la planilla de leads (ver
 * functions/leads/contact.js: guardado y email son operaciones separadas).
 * Las claves NUNCA van al frontend: solo viven como secrets del worker.
 *
 * Variables (wrangler secret put …):
 *   RESEND_API_KEY      — clave de https://resend.com
 *   CONTACT_TO_EMAIL    — raicesdevelopers@gmail.com
 *   CONTACT_FROM_EMAIL  — remitente verificado en Resend (no inventar; pendiente)
 *   ALLOWED_ORIGIN      — origen del sitio, sin barra final
 *                         (ej. https://www.raices.dev)
 *
 * Despliegue:
 *   1. npm i -g wrangler && wrangler login
 *   2. wrangler secret put RESEND_API_KEY
 *   3. wrangler secret put CONTACT_TO_EMAIL
 *   4. wrangler secret put CONTACT_FROM_EMAIL
 *   5. wrangler secret put ALLOWED_ORIGIN
 *   6. wrangler deploy --name raices-contact functions/contact-worker.js
 *   7. Copiar la URL pública a NEXT_PUBLIC_FORM_ENDPOINT y rebuild del sitio.
 *
 * Ruta /leads: registro de interés de proyectos (solo Google Sheets). Secrets de Google
 * (compartidos con el contacto) y configuración en docs/LEADS_SYSTEM.md.
 */

import { handleContactRequest } from "./leads/contact.js";
import { handleLeadRequest } from "./leads/handler.js";

const handler = {
  async fetch(request, env) {
    // POST /leads → registro de interés (functions/leads/handler.js).
    if (new URL(request.url).pathname.replace(/\/+$/, "").endsWith("/leads")) {
      return handleLeadRequest(request, env);
    }
    // Cualquier otra ruta → formulario de contacto (email + planilla; functions/leads/contact.js).
    return handleContactRequest(request, env);
  },
};

export default handler;
