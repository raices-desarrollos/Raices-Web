# Analytics de Raíces Web

Medición con Google Analytics 4, enchufada al único punto que ya existía: `app/lib/analytics.js`. No hay un segundo sistema, ni Firebase, ni Google Tag Manager.

El flujo es **Raíces Web** (`https://www.raices.dev`, Measurement ID `G-6SQQ3S0F77`). La variable es `NEXT_PUBLIC_GA_MEASUREMENT_ID`.

## Arquitectura

```
componentes  →  app/lib/analytics.js  →  window.__raicesTrack
                                              ↑
                         script de <head> (app/lib/analytics-inline.js)
                                              ↓
                         gtag.js, solo con consentimiento y solo en producción
```

- `app/lib/analytics-policy.js` define listas, el filtro de parámetros y el contexto de cada ruta. No toca `window`.
- `app/lib/analytics-inline.js` arma el script del `<head>`. Corre antes de hidratar, delante de las redirecciones de `/ceibo/precios` y `/ceibo/brochure`.
- `app/lib/analytics.js` es la API que usan los componentes. Ahí se deduplica `generate_lead`.
- `app/components/AnalyticsPageViews.jsx` manda `page_view` en la primera carga y en cada cambio de ruta de Next.
- `app/components/ConsentNotice.jsx` es el aviso. La elección vive en `localStorage` (`raices-analytics-consent`: `granted` o `denied`).
- `app/lib/attribution.js` no cambia de estrategia. Los UTM van al backend y a la planilla. GA4 no lee ese `sessionStorage`: lee los `utm_*` de la URL de la página, ya filtrados.

El sitio es `output: 'export'`. No hay redirect de servidor ni middleware. Por eso el tag y las redirecciones comerciales son scripts en el HTML.

## Configuración

| Dónde | Qué |
| --- | --- |
| Vercel → Production | `NEXT_PUBLIC_GA_MEASUREMENT_ID=G-6SQQ3S0F77` |
| Vercel → Preview | No definirla |
| Local | No hace falta. Aunque esté en `.env.local`, localhost y `127.0.0.1` no envían |
| Vacía o ausente | El sitio funciona igual. No se inyecta `gtag.js` |

Hace falta un rebuild: es una variable `NEXT_PUBLIC_`, queda escrita en el export.

`NEXT_PUBLIC_GA_ALLOW_NON_PRODUCTION=1` existe solo para las pruebas locales. No definirla en Vercel.

No se envía desde un deployment de preview (`*.vercel.app`) ni desde localhost, aunque el ID esté en el bundle. El host de producción es `www.raices.dev` o `raices.dev`.

## Privacidad del tag

Cuando hay consentimiento, el script configura:

- Consent Mode básico: la etiqueta no se descarga y no hay hits hasta aceptar.
- `analytics_storage: granted` solo después de aceptar. `ad_storage`, `ad_user_data`, `ad_personalization`, `functionality_storage` y `personalization_storage` quedan en `denied`.
- `send_page_view: false` (el page view lo manda el sitio, una sola vez por navegación).
- `allow_google_signals: false` y `allow_ad_personalization_signals: false`.
- `ads_data_redaction: true` y `url_passthrough: false`.
- Cookie `SameSite=Lax;Secure` en https.
- Los eventos salen con `transport_type: 'beacon'`.

Rechazar no carga el tag. Retirar el consentimiento (el enlace «Cookies» del pie) pasa `analytics_storage` a `denied`, borra `_ga`, `_ga_*` y `_gid`, y los eventos siguientes no se envían. Esa elección no tiene relación con los checks de los formularios.

GA4 anonimiza la IP por defecto. No mandamos `user_id` ni datos de los formularios.

## Catálogo de eventos

Un solo nombre por hecho. Lo que el pedido llamaba `interest_form_completed` es `interest_form_submitted`: ya existía y significa lo mismo (el backend respondió ok). No se emiten los dos.

| Evento | Cuándo | Conversión |
| --- | --- | --- |
| `page_view` | Primera carga y cada cambio de ruta de Next | No |
| `brochure_opened` | Clic en «Ver carpeta de venta» (en la pestaña actual) o visita directa a `/ceibo/brochure`. No es la lectura del PDF | No |
| `prices_opened` | Se abre `/ceibo/precios` (el acceso, no una reserva) | No |
| `whatsapp_clicked` | Clic en un acceso a WhatsApp | No |
| `email_clicked` | Clic en un `mailto` | No |
| `typology_viewed` | La ficha activa de tipologías tiene al menos 120px en pantalla, una vez por tipología y por carga | No |
| `interest_cta_clicked` | Clic en «Quiero recibir novedades» | No |
| `interest_form_started` | Primera interacción con el registro | No |
| `interest_form_step_completed` | Se completó una etapa. No se repite si se vuelve atrás y se avanza de nuevo | Embudo |
| `interest_form_submitted` | El backend confirmó el registro | Embudo |
| `contact_form_started` | Primera interacción con el contacto | No |
| `contact_form_submitted` | El backend confirmó la consulta | Embudo |
| `generate_lead` | Una vez por cada una de esas dos confirmaciones | Sí |
| `interest_form_error` / `contact_form_error` | Validación, red, servidor, rate o formulario sin endpoint | No |
| `interest_form_closed` | Se cerró el modal sin enviar. No sirve para medir abandono | No |

No se mide la etapa al mostrarla (`interest_step` + `viewed` dejó de enviarse). El abandono de una etapa es la diferencia entre quien completó la anterior y quien no completó esta. No depende de cerrar el navegador.

`generate_lead` no sale en un intento fallido, en el honeypot ni si el endpoint no está configurado. El id de envío solo evita un doble hit en la misma pestaña: no viaja a Google.

Errores de validación del registro no completan la etapa. Si el envío falla después de la última etapa, `consents` ya quedó completada y `generate_lead` no se emite.

## Parámetros

Solo entran valores de estas listas. Cualquier otra clave (nombre, email, teléfono, mensaje, detalle libre, id de lead) se tira.

| Parámetro | Valores |
| --- | --- |
| `project` | `ceibo_vidal`, `institutional`. El slug `ceibo-vidal` y el motivo «general» se normalizan. Un proyecto nuevo hay que sumarlo a `PROJECT_MAP` |
| `form_type` | `contact`, `interest` |
| `step_number` | 1 tipologías, 2 finalidad, 3 origen, 4 nombre, 5 contacto, 6 autorizaciones |
| `step_name` | `typologies`, `purpose`, `heard_from`, `name`, `contact`, `consents` |
| `typology` | `monoambiente`, `dos_ambientes`, `tres_ambientes`. Las respuestas del registro (cochera, baulera, etc.) no se mandan |
| `cta_location` | `floating`, `menu`, `hero-contact`, `contact`, `contact-phone`, `contact-email`, `project-contact`, `footer`, `privacy`, `lead-unavailable`, `lead-confirmation`, `lead-error`, `projects-card`, `project-invite`, `cta-es`, `cta-en` |
| `language` | `es`, `en` |
| `page_type` | `home`, `projects`, `project`, `about`, `contact`, `units`, `payment`, `how_to_buy`, `expenses`, `market`, `faq`, `privacy`, `interest`, `brochure`, `prices`, `other` |
| `reason` | Solo en `*_error`: `validation`, `network`, `server`, `rate`, `unconfigured` |

En `page_view` también van `page_path` (sin barra final ni query), `page_title` y `page_referrer` (origen + path, sin query).

`page_location` (origen + path + utm seguros) va en **todos** los eventos, no solo en `page_view`. gtag lo usa como `dl`. Si no se manda, un `prices_opened`, un `brochure_opened` o un `generate_lead` saldrían con la query cruda de la página.

Un `utm_*` llega a GA4 solo si matchea `^[a-zA-Z0-9._~+-]{1,80}$` y no parece un email o un teléfono. `mensaje`, `asunto` y `ga_debug` no se reenvían. El mismo UTM, aunque tenga un email, sigue guardándose en la planilla: el filtro es solo de analytics.

`cta_location` sale del `source` que ya tenían los componentes. Un source que no esté en la lista no se manda (el evento sí).

## Visitas

Estrategia única: **page view manual**.

1. `gtag('config', ID, { send_page_view: false })`.
2. `AnalyticsPageViews` envía `page_view` al cargar y cuando cambia el pathname. React Strict Mode no lo duplica.
3. `/ceibo/precios`, `/ceibo/brochure` y `/ceibo/interes` no cuentan como visita: redirigen antes de ser una página.

En la consola hay que apagar el page view automático del enhanced measurement. Si queda prendido, las navegaciones de Next se cuentan dos veces. Ver más abajo.

Cubre la home, institucionales, proyectos, español (`/`) e inglés (`/en/...`). Un cambio de idioma es otra carga, con `language` distinto. Un hash (`#tipologias`) no es otra visita: la tipología tiene su propio evento.

## Enlaces comerciales y UTM

| Ruta | Qué hace |
| --- | --- |
| `/ceibo/brochure` | `brochure_opened` y `location.replace` al PDF o a Drive. Copia `utm_*` y el hash. No copia el resto de la query |
| `/ceibo/precios` | `prices_opened` y replace al sitio externo de precios, con la misma regla de UTM |
| `/ceibo/interes` | Replace a `/ceibo/registro/` sin emitir un evento propio. Los cinco `utm_*` explícitos pisan a lo ya guardado en la pestaña y a los defaults. Los defaults de WhatsApp solo entran si no hay ni una cosa ni la otra. No copia el resto de la query |
| `/ig`, `/wa/brochure`, `/wa/precios`, `/wa/interes`, `/wa/web` | 302 de Vercel hacia la ruta que ya existía, con los UTM de esa campaña ya en la query. No son páginas: no hay visita ni evento propio |

Los cinco enlaces cortos viven en `app/lib/short-links.js` y se repiten en `vercel.json` (el test exige que coincidan). No están en el menú ni en el sitemap. El 302 ocurre antes de servir el HTML, así que el aviso de cookies y la medición quedan en el destino, una sola vez, con las reglas de siempre: `/ig` y `/wa/web` llegan a la home, que cuenta un solo `page_view`; brochure y precios emiten su evento y siguen hacia Drive o el sitio de precios; `/wa/interes` cae en `/ceibo/interes/` y de ahí al registro, sin page view en el medio.

Un clic del sitio (español o inglés, hero o registro) abre `/ceibo/brochure` en otra pestaña. Esa pestaña no hereda el `sessionStorage` del modo debug y salta a Drive enseguida, así que el evento se emite en la pestaña del clic, donde gtag ya está cargado, y la página corta no lo repite. Una visita directa (WhatsApp, Instagram, newsletter) sí lo emite en `/ceibo/brochure`, una sola vez, y después redirige. El script de `<head>` marca una bandera y el componente de respaldo no vuelve a medir ni a navegar.

Si ya había consentimiento, el hit usa beacon y la navegación espera como máximo unos 280 ms (`event_timeout` 200). Sin consentimiento, la redirección es inmediata y no se mide. No se agregó ningún CTA. `/ceibo/precios` sigue sin enlace público. Las navegaciones internas no inventan UTM; el registro sigue llevando los que ya estaban en la sesión, como antes.

## Embudo del registro

1. `interest_form_started` en la primera interacción (no al abrir el modal).
2. `interest_form_step_completed` al avanzar cada etapa, una vez por etapa y por carga de la página.
3. `interest_form_submitted` y `generate_lead` solo si el backend respondió ok.

Para armar el funnel en Explorations: un solo evento, `interest_form_step_completed`, partido por `step_name` (o `step_number`), más el inicio y `interest_form_submitted` al final.

No se mandan las respuestas, ni el texto de Recomendación u Otro.

## Consentimiento

El aviso está abajo a la izquierda. «Rechazar» y «Aceptar» tienen el mismo estilo. «Cookies», en el pie, lo vuelve a abrir. El texto y la política de la medición están en `/privacidad/#analitica` y en `/en/privacy/` (solo esa sección; el resto de la política sigue en español).

Hasta que no hay una elección, no se descarga `https://www.googletagmanager.com/gtag/js`.

## Convenciones UTM

Las que ya usa el equipo, sin inventar otras en los links internos:

| Parámetro | Ejemplo |
| --- | --- |
| `utm_source` | `instagram`, `whatsapp`, `newsletter`, `gyd`, `evento` |
| `utm_medium` | `social`, `direct`, `email`, `qr` |
| `utm_campaign` | `ceibo_lanzamiento_dic_2026`, `raices_institucional`, `ceibo_vidal` |
| `utm_content` | `bio`, `story`, `brochure`, `precios`, `envio_directo` |
| `utm_term` | opcional |

## Atribución

Hay dos registros distintos y no se mezclan.

**Planilla (esta pestaña).** `sessionStorage`, clave `raices-attribution`. Es último toque explícito: si la URL trae algún `utm_*`, ese conjunto reemplaza al anterior. Si no trae ninguno, se conserva el que ya estaba. El sitio de referencia externo se guarda solo la primera vez y solo si el host no es el nuestro. Sin UTM, la columna J queda `Referido: dominio` o `Directo / sin datos`. La columna I es lo que la persona declara en el registro; el contacto la deja vacía. No es el canal detectado.

**GA4 (la sesión de medición).** No lee `sessionStorage`. La campaña sale de los `utm_*` de la URL en el primer hit que se envía con consentimiento. Una navegación interna posterior no los borra de la sesión de GA. Un visitante que rechazó las cookies no tiene sesión en GA4; su fila en la planilla sigue teniendo el canal.

`/ceibo/interes` sin query y sin nada guardado en la pestaña sale como `utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal`. Un `utm_content` agregado a ese enlace, en una visita nueva, se conserva junto con esos tres. Si la pestaña ya tenía una campaña válida, el enlace corto no la pisa con WhatsApp: solo un `utm_*` presente en esa URL reemplaza la clave correspondiente. Un clic de WhatsApp en una pestaña nueva sigue cayendo en los defaults, porque `sessionStorage` no se comparte entre pestañas.

No poner emails, teléfonos ni nombres en los UTM si se quiere verlos en GA4: el filtro los descarta. En la planilla siguen entrando (recortados a 100 caracteres, como antes).

## Pruebas

```bash
npm run test:analytics
```

Eso cubre el filtro, los UTM, el contexto de ruta, la redirección, el script del `<head>` (sin red), que `generate_lead` sale una sola vez, y que los enlaces cortos de `vercel.json` coinciden con `app/lib/short-links.js`.

En el navegador, contra un `next dev` con un Measurement ID de prueba (nunca el de producción) y el endpoint de formularios interceptado:

```bash
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TESTLOCAL01 \
NEXT_PUBLIC_GA_ALLOW_NON_PRODUCTION=1 \
NEXT_PUBLIC_FORM_ENDPOINT=http://127.0.0.1:4319 \
npx next dev --port 4311

QA_BASE=http://localhost:4311 node scripts/qa-analytics.mjs
```

Hay que abrir el dev server como `localhost`. Next bloquea los recursos de desarrollo si la página se pide por `127.0.0.1`, y entonces no hidrata: no se guardan los UTM ni salen los eventos.

`qa-analytics.mjs` mira el log `window.__raicesAnalyticsLog` y las URLs de `g/collect` (las responde él, no las deja salir). Recorre carga, navegación, page views duplicados, brochure, precios, WhatsApp, email, contacto exitoso y fallido, registro exitoso y fallido, etapas, UTM, ausencia de datos personales, consentimiento, analytics bloqueado, y un viewport de 390px. Con `QA_BASE_NO_ID` también abre un servidor sin Measurement ID.

No crea filas en la planilla: el formulario apunta a un puerto local y Playwright lo intercepta.

## DebugView

1. Publicar con el ID real en Production.
2. Abrir `https://www.raices.dev/?ga_debug=1` y aceptar las cookies. El script guarda `raices-ga-debug` en `sessionStorage` y borra `ga_debug` de la URL enseguida, antes de cargar gtag. Así el `dl` que gtag arma desde `location.href` no se queda con ese parámetro. Los `utm_*` no se tocan.
3. Con la bandera activa, cada evento lleva `debug_mode: true` (gtag lo manda como `_dbg`). También va en el `config` y en un `gtag('set')`. El config solo no alcanza: con `send_page_view: false`, gtag no lo copia a los `page_view` manuales y DebugView no muestra el dispositivo.
4. La bandera vive en la pestaña. Las navegaciones internas de Next siguen marcando los eventos. Quien entra sin `?ga_debug=1` no envía el indicador.
5. En GA4: Admin → Data display → DebugView. Los eventos aparecen con el dispositivo de esa pestaña.

`debug_mode` no está en la lista de parámetros del negocio. El filtro lo descarta si alguien lo manda como dato del evento; el script lo vuelve a poner recién al armar el hit, y solo si la pestaña está en debug.

DebugView también muestra hits de un navegador con la extensión «Google Analytics Debugger». No dejar `debug_mode` prendido para todos los visitantes: esos hits igual pueden entrar a los informes.

## Lo que hay que hacer en la consola de GA4

Esto no se puede hacer desde el código.

1. **Admin → Data streams → Raíces Web → Enhanced measurement.** En «Page views», desactivar **Page changes based on browser history events**. Si se deja activo, cada `next/link` suma un page view de más. El page view de carga inicial de enhanced measurement también conviene desactivarlo: el sitio ya manda `page_view` con `send_page_view: false`. Dejar el resto del enhanced measurement como esté, salvo que más abajo diga otra cosa.
2. **Google Signals.** Admin → Data collection → Google Signals: off.
3. **Advertising.** En el stream, desactivar personalized advertising / ads personalization. El código ya niega el almacenamiento publicitario; la consola tiene que coincidir.
4. **Data retention.** Admin → Data retention: 2 months, salvo que el equipo quiera 14. No hace falta para que los eventos entren.
5. **Key event.** Marcar solo `generate_lead`. Si también se marcan `contact_form_submitted` e `interest_form_submitted`, la misma captación cuenta dos veces en el total de key events. Esos dos sirven para partir el embudo, no como otra conversión.
6. **Custom definitions** (event-scoped). Crear estas dimensiones para poder usarlas en informes estándar y en el embudo:

| Nombre | Parámetro | Alcance |
| --- | --- | --- |
| Project | `project` | Event |
| Form type | `form_type` | Event |
| Step name | `step_name` | Event |
| Step number | `step_number` | Event |
| Typology | `typology` | Event |
| CTA location | `cta_location` | Event |
| Language | `language` | Event |
| Page type | `page_type` | Event |

`page_location`, `page_referrer` y `page_title` ya son parámetros reservados.

7. **Funnel del registro** (Explore → Funnel exploration):
   - Paso 1: `interest_form_started`
   - Pasos 2 a 7: `interest_form_step_completed` donde `step_number` es 1, 2, 3, 4, 5 y 6
   - Paso 8: `interest_form_submitted`
   - El cierre es `generate_lead` con `form_type = interest` si se quiere la conversión y no solo el envío

8. **Comparar canales.** Los `utm_*` del primer hit con consentimiento alimentan la adquisición de la sesión de GA4. La planilla puede mostrar un toque posterior: si la misma pestaña entra después por otro enlace con UTM, la fila nueva lleva ese último toque y la sesión de GA4 que ya estaba abierta no se reescribe. Un visitante que rechazó las cookies no tiene sesión en GA4; su fila sigue teniendo el canal.

## Sitio externo de precios

Hoy no se mide lo que pasa adentro de `ceibo-vidal-precios` (ChatGPT Site). `/ceibo/precios` solo registra `prices_opened` y reenvía los `utm_*`. No hay que cambiar ese sitio para este MVP.

Para medirlo después haría falta, en ese origen y no en este repo:

- Cargar el mismo `gtag.js` con el mismo Measurement ID, o un stream nuevo si se quiere separado.
- El mismo consentimiento: no leer ni escribir la cookie de `www.raices.dev` desde el otro dominio.
- `send_page_view: false` y los mismos nombres si se quieren eventos comparables (`project=ceibo_vidal`).
- Linker de dominio cruzado solo si se decide una sola sesión entre los dos sitios. Hoy no está, a propósito: son orígenes distintos y el sitio de precios no tiene este aviso de cookies.

Hasta entonces, el acceso se mide en Raíces y la sesión de GA4 termina en la redirección.

## Limitaciones

- **Sin consentimiento previo, el enlace directo a brochure o precios no se mide.** La redirección no espera a que la persona elija. Si ya había aceptado en ese navegador, el beacon sale antes de irse (tope ~280 ms). Si `gtag.js` no llega a bajar en ese margen, o un bloqueador lo corta, el hit se pierde y la navegación sigue. `/wa/brochure` y `/wa/precios` llegan a esas mismas rutas: el 302 no agrega otro hit, y tampoco saltea esta limitación.
- **Los enlaces cortos solo redirigen en Vercel.** `output: 'export'` no puede emitir un 302 desde Next. `vercel.json` lo hace en el dominio de Vercel. En `next dev` y en GitHub Pages esas rutas responden 404. Un 302 no queda cacheado como permanente, pero el navegador puede recordarlo un rato.
- **Un bloqueador o un navegador sin JavaScript** no genera eventos. Brochure y precios igual redirigen (precios muestra el enlace en `<noscript>`).
- **Lo que pasa antes de aceptar** no se encola. Aceptar después no reconstruye clics anteriores. El `page_view` de la página actual sí se manda al aceptar.
- **Retirar el consentimiento** puede producir un único ping de actualización de consentimiento si el tag ya estaba cargado. No manda eventos de contenido.
- **DebugView y los informes** no son en tiempo real al segundo. Las custom dimensions empiezan a poblarse desde que se crean, no hacia atrás.
- **El page view de historial** hay que apagarlo a mano en la consola. El código no puede hacerlo.
- **UTM con espacios, emails o teléfonos** no aparecen en GA4. Siguen en la planilla.
- **Una tipología muy abajo** no se cuenta hasta que entra en pantalla. Volver a la misma ficha en la misma carga no cuenta otra vez.
- **Cerrar la pestaña** no emite un evento de abandono fiable, y no lo intentamos.
