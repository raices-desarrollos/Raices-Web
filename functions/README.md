# Envío de email del formulario

El sitio se exporta estático (GitHub Pages). El formulario **no** finge un envío: solo confirma éxito cuando este worker responde `ok`.

## Qué tenés que completar

1. Crear una cuenta en [Resend](https://resend.com) y verificar el dominio (o usar su remitente de prueba).
2. Confirmar el destinatario (`CONTACT_TO_EMAIL`) antes de producción.
3. Desplegar el worker (ver `contact-worker.js`) y copiar su URL a `NEXT_PUBLIC_FORM_ENDPOINT`.
4. Rebuild y redeploy del sitio.

Hasta que el endpoint exista, el formulario no dice “mensaje enviado”: avisa que el email todavía no está activo y deja WhatsApp como canal real.

## Qué hace cada ruta

- `POST /` — **formulario de contacto**. Envía el email con Resend (como siempre) y, si están cargados los secrets de Google, registra además la consulta en la planilla de leads (Tipo de captación = *Formulario de contacto*). Guardado y email son operaciones separadas: si falla una, la consulta no se pierde (ver tabla en `docs/LEADS_SYSTEM.md`, sección 2). Código: `leads/contact.js`.
- `POST /leads` — **registro de interés** (experiencia conversacional en `/ceibo/registro`). Guarda en Google Sheets con dos autorizaciones independientes; no envía email salvo que se active `LEADS_NOTIFY_EMAIL=on`. Código: `leads/handler.js`.

`contact-worker.js` solo enruta. Configuración, secrets y operación en [`docs/LEADS_SYSTEM.md`](../docs/LEADS_SYSTEM.md). Pruebas: `npm run test:leads`.
