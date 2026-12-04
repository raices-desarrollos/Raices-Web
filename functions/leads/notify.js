/**
 * Notificación por email al equipo comercial (Resend, el mismo servicio del formulario de contacto).
 * Interfaz `notifier`:  notifyNewLead(lead) → Promise<void> (lanza si falla).
 * Es texto plano: nada de lo que escribe el visitante se interpreta como HTML.
 */
import { oneLine } from "../lib/http.js";
import { declaredOriginCell } from "./model.js";

export function createResendNotifier({ apiKey, to, from, sheetUrl = "", fetchImpl = fetch }) {
  return {
    async notifyNewLead(lead) {
      const line = (label, value) => (value ? `${label}: ${value}` : null);
      const text = [
        line("Proyecto", lead.project),
        line("Nombre", lead.name),
        line("Email", lead.email),
        line("Teléfono", lead.phone),
        line("Tipologías", lead.typologies),
        line("Finalidad", lead.purpose),
        line("Cómo conoció el proyecto", declaredOriginCell(lead)),
        line("Canal detectado", lead.channel),
        line("Autoriza novedades del proyecto", lead.projectConsent),
        line("Autoriza novedades de Raíces", lead.raicesConsent),
        lead.comments ? `\nComentarios:\n${lead.comments}` : null,
        `\nID: ${lead.id} · ${lead.createdAt}`,
        sheetUrl ? `Planilla: ${sheetUrl}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const response = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: lead.email,
          subject: oneLine(`Nuevo interesado en ${lead.project} — ${lead.name}`, 200),
          text,
        }),
      });
      if (!response.ok) throw new Error(`notify_${response.status}`);
    },
  };
}
