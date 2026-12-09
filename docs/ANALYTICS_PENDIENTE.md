# Analytics de la web de Raíces — segunda etapa (pendiente)

**Estado: no implementado.** No hay ningún proveedor instalado ni se envía ningún dato a terceros. Este documento deja definido qué se quiere medir y cómo enchufarlo cuando se decida.

## Qué queremos medir

| Pregunta | Fuente |
| --- | --- |
| Visitantes | Proveedor (pageviews / visitantes únicos) |
| Canales de adquisición | UTM + referrer (ya se capturan en `app/lib/attribution.js`) |
| Ubicación geográfica aproximada | Proveedor (país/ciudad por IP, sin guardar la IP) |
| Páginas visitadas | Proveedor |
| Accesos al brochure | `brochure_opened` |
| Accesos a precios y disponibilidad | `prices_opened` |
| Clics en WhatsApp | `whatsapp_clicked` (con `source`) |
| Embudo del registro conversacional (etapa a etapa, abandono) | `interest_step` (`step` + `viewed`/`completed`), `interest_form_closed` (`step`) |
| Inicio y finalización de formularios | `contact_form_started/_submitted/_error`, `interest_form_started/_submitted/_error` |
| Registros de interés | `interest_form_submitted` (y filas con Z = `Registro de interés`) |
| Consultas comerciales | `contact_form_submitted` (y filas con Z = `Formulario de contacto`) |
| Tasas de conversión | Eventos ÷ visitantes, por canal (UTM) |

## Lo que ya está listo

- `app/lib/analytics.js` es el **único punto de integración**: `trackEvent(name, params)` hoy no envía nada. Cuando haya proveedor, el envío vive en `window.__raicesTrack`, que `trackEvent` ya invoca.
- `prices_opened` también se emite desde el script de `<head>` de `/ceibo/precios`, porque esa ruta hace `location.replace` antes de hidratar. Ese script llama al mismo `window.__raicesTrack`. Hay que definirlo en `app/_shell/root.jsx` **antes** de ese script.
- Los eventos de contacto y de registro de interés están **separados** (`contact_form_*` vs `interest_form_*`, más `interest_cta_clicked`), así que se podrán medir y comparar por separado.
- La planilla ya guarda canal, UTM y tipo de captación de cada fila, de modo que las conversiones reales se pueden contrastar con las cifras del proveedor sin depender de él.

## Reglas

1. **No enviar datos personales** a ninguna plataforma: nada de nombre, email, teléfono, mensaje ni autorizaciones. Los parámetros de los eventos son solo códigos y slugs (`project`, `source`, `reason`).
2. Preferir un proveedor sin cookies (por ejemplo Plausible o similar) para no necesitar banner de consentimiento. Si se elige uno con cookies (GA4), hay que agregar aviso/consentimiento y actualizar `/privacidad`.
3. Instalar el proveedor solo con aprobación explícita (costo, términos y dónde se alojan los datos).
4. El evento `interest_form_submitted` / `contact_form_submitted` se emite recién cuando el backend confirmó el guardado, nunca al hacer clic en enviar.

## Para activarlo (cuando se decida)

1. Elegir proveedor y agregar su script en `app/_shell/root.jsx`.
2. Definir `window.__raicesTrack` en un script en línea de ese layout, **antes** del de `/ceibo/precios` (por ejemplo `window.__raicesTrack = (name, params) => window.plausible?.(name, { props: params })`). `trackEvent` y la redirección de precios ya lo llaman. Un script `afterInteractive` llega tarde para esa ruta.
3. Definir los *goals* / conversiones: `interest_form_submitted`, `contact_form_submitted`, `whatsapp_clicked`, `brochure_opened`, `prices_opened`.
4. Actualizar `/privacidad` con el proveedor y los datos que trata; probar que ningún parámetro contenga datos personales.
5. Opcional: extender las URLs compartidas con `utm_content` para comparar creatividades.
