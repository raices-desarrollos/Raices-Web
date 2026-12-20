# Sistema comercial: contacto y registro de interés

La web de Raíces tiene **dos funcionalidades comerciales independientes** que escriben en la misma planilla de Google Sheets. Primer proyecto: Ceibo Vidal. La atención sigue siendo humana (WhatsApp personal): el sistema solo captura y guarda.

| | Formulario de **contacto** | **Registro de interés** |
| --- | --- | --- |
| Para qué | La persona hace una consulta y espera una respuesta | La persona deja sus datos y preferencias para mantenerse informada |
| Dónde | Bloque «Coordiná tu reunión» al final de `/proyectos/ceibo-vidal` (`#consultas`) y página `/contacto` | Experiencia conversacional: modal sobre la página del proyecto con URL propia `/ceibo/registro` (más una invitación dentro de la página) |
| Endpoint | `POST {NEXT_PUBLIC_FORM_ENDPOINT}` | `POST {NEXT_PUBLIC_FORM_ENDPOINT}/leads` |
| Email (Resend) | Sí, como siempre | No (apagado por defecto) |
| Google Sheets | Sí, además del email | Sí (única salida obligatoria) |
| Mensaje | Columna *Comentarios* | No hay campo de mensaje |
| Autorizaciones comerciales | **Ninguna**: una consulta no implica consentimiento | Dos, independientes y opcionales |
| Tipo de captación (col. Z) | `Formulario de contacto` | `Registro de interés` |
| Componentes | `ContactForm` + `Contact` | `InterestProvider` + `InterestDialog` + `InterestFlow` + `InterestInvite` |
| Eventos futuros | `contact_form_*` | `interest_form_*`, `interest_cta_clicked` |

## 1. Arquitectura

```
Visitante ─► /proyectos/ceibo-vidal#consultas  (ContactForm)  ── POST /        ─┐
         ─► /contacto                          (ContactForm)  ── POST /        ─┤
         ─► /ceibo/registro                    (InterestFlow)  ── POST /leads   ─┤
                                                                                ▼
                       Cloudflare Worker  functions/contact-worker.js  (solo enruta)
                          │                                   │
        functions/leads/contact.js                  functions/leads/handler.js
        (origen, rate limit, honeypot,              (origen, rate limit, honeypot,
         validación, guardado + email)               validación, guardado)
              │            │                                │
        sendEmail      store-sheets.js  ◄────── model.js ───┘     notify.js (opcional,
        (Resend)       Google Sheets            (columnas,        apagado por defecto)
                       fuente de verdad          validación)
```

Decisiones:

- **El sitio es estático** (GitHub Pages, `output: 'export'`): no hay API routes de Next. El backend es el worker de Cloudflare que ya existía; no se agregó infraestructura ni dependencias npm.
- **Modelo separado del almacenamiento.** `model.js` define columnas, validación y registros (`buildLead` para el interés, `buildContactLead` para la consulta). `store-sheets.js` implementa un único método, `insertIfNew(lead)`. Migrar a PostgreSQL u otro CRM es escribir otro `store` con esa firma.
- **Catálogo único en el backend** (`functions/leads/catalog.js`): el frontend envía IDs (`2-ambientes`) y el worker los traduce a la etiqueta de la planilla. Cualquier valor fuera del catálogo se rechaza.
- **Atribución.** `app/lib/attribution.js` guarda UTM y sitio de referencia en `sessionStorage` (solo esa pestaña; sin cookies ni terceros). Ambos formularios los envían únicamente a nuestro backend. Hay dos columnas distintas: *Origen declarado* (lo que elige la persona) y *Canal de captación (detectado)* (`utm_source / utm_medium`, `Referido: dominio` o `Directo / sin datos`). El **tipo de captación** (col. Z) es una tercera dimensión: *cómo entró* (contacto, interés o carga manual), no de dónde vino.

## 2. Formulario de contacto: guardado y email

El formulario de contacto sigue enviando el email por Resend exactamente como antes. Además, cada consulta queda registrada en la planilla. Son **dos operaciones separadas** (`functions/leads/contact.js`, función `deliverContact`):

| Planilla | Email | Resultado | Qué pasa |
| --- | --- | --- | --- |
| guardada | enviado | `200` | Caso normal |
| guardada | falla | `200` | La consulta está en la planilla. Se loguea `[contact] email_failed <ID>` |
| falla | enviado | `200` | El equipo la recibió por email. Se loguea `[contact] store_failed <ID>`. **El email lleva el aviso «NO REGISTRADA EN LA PLANILLA» y la fila lista para pegar** (ver «Recuperar un contacto…») |
| falla | falla | `502` | Nada se guardó ni se envió: la persona ve el error y puede reintentar |
| duplicada | no se reenvía | `200` | Reintento de un envío ya recibido: no duplica fila ni email |
| sin configurar | sin configurar | `503` | Nunca se simula un éxito |

- Un canal **sin configurar** no cuenta como falla. Sin credenciales de Google el formulario funciona exactamente como antes (solo email). Sin credenciales de Resend pero con Google, la consulta se guarda en la planilla.
- **Sin duplicados.** El formulario genera un `submissionId` (UUID) que viaja en todos los reintentos; el ID de la fila (`CV-XXXXXXXXXX` / `RD-XXXXXXXXXX`) es un hash de ese valor y el worker consulta la columna A antes de insertar. Dos pedidos simultáneos (doble clic) comparten una sola ejecución. Tras un envío exitoso se genera un ID nuevo: una segunda consulta de la misma persona es otra fila.
- **Qué se guarda.** Solo lo que la persona declaró:

| Campo del formulario | Columna |
| --- | --- |
| Nombre | D Nombre y apellido |
| Email (en minúsculas) | E Email |
| Mensaje | K Comentarios |
| Motivo = «Ceibo Vidal» | C Proyecto = `Ceibo Vidal` (ID `CV-…`) |
| Motivo = «Consulta general» (o cualquier otro) | C Proyecto = `Institucional` (ID `RD-…`). Nunca se inventa un proyecto |
| UTM / referrer | J Canal detectado, S–W |
| — | L Estado comercial = `Nuevo`; Z Tipo de captación = `Formulario de contacto` |

  Teléfono, tipologías, finalidad y origen declarado quedan **vacíos** (el formulario no los pregunta). **Q, R, X e Y quedan vacías**: enviar una consulta no se interpreta como autorización de novedades. El checkbox del formulario de contacto («Acepto que Raíces Developers use estos datos para responder mi consulta») es solo el consentimiento para responder y no se registra como autorización comercial.

## 3. Registro de interés

Experiencia conversacional con diseño propio («Lámina», dic 2026). URL compartible: `/ceibo/registro` (`app/(es)/[alias]/registro/page.jsx`, se genera para todo proyecto con `lead.alias`). **Versión en inglés:** `/en/ceibo/register/` (`app/(en)/en/[alias]/register/page.jsx`, `noindex`): mismo componente (`InterestFlow`), mismo endpoint `POST /leads` y mismo contrato; solo cambian los textos (`app/content/en/leads.ts`, `app/content/lead-content.js` elige por idioma) y las etiquetas de `lead` en `app/content/en/ceibo-vidal.ts`. Los `id` (tipologías, finalidad, origen) y `project` son los mismos que en español: lo que viaja al backend no depende del idioma de la pantalla. El selector de idioma lleva `/ceibo/registro` ↔ `/en/ceibo/register` (`content/locales.js`). No hay enlace corto en inglés (`/ceibo/interes` es el enlace de WhatsApp en español). Capturas y grabaciones en `docs/leads/lamina-*` (la versión anterior queda en `docs/leads/conv-*`; comparaciones en `comparacion-antes-despues-*`).

- **Una pregunta por pantalla** (`InterestFlow`, 6 etapas + gracias): 1 tipología (varias; «Todavía estoy evaluando» es excluyente) · 2 finalidad (opcional) · 3 cómo llegó al proyecto (opcional; «Recomendación» y «Otro» pueden sumar un texto breve, también opcional) · 4 nombre · 5 correo y teléfono (opcional) · 6 las dos autorizaciones · gracias personalizado con resumen de lo registrado. Las elecciones únicas avanzan solas (pausa de 380 ms para ver la selección), salvo «Recomendación» y «Otro», que dejan el campo a la vista y esperan «Continuar». Las múltiples y los campos de texto tienen «Continuar» (Enter también). «Atrás» no pierde respuestas. Los únicos campos de texto obligatorios son nombre y correo.
- **Presentación «Lámina».** Escritorio: ventana partida (hasta 1160×700) sobre la página del proyecto atenuada. A la izquierda, una lámina con un render real del proyecto, el isologotipo de Ceibo, epígrafe y dirección; a la derecha, la columna editorial con la pregunta arriba, las respuestas como renglones de índice y el botón inmediatamente debajo. **La imagen acompaña la conversación**: cada etapa tiene su render (`lead.steps`) y en tipologías responde a la opción en foco o elegida (`lead.typologies[].media`): estado inicial, balcones; Monoambiente, 2 y 3 ambientes comparten **un único render de interior** (`imagen_mono_v1`), por lo que entre ellas la lámina no cambia ni hay transición, y el epígrafe dice «Interior ilustrativo» (no se presenta como una tipología en particular; la lámina del registro no muestra la leyenda secundaria). Cocheras, `imagen_estacionamiento_v0`. Bauleras, Terrazas privadas y «Todavía estoy evaluando» comparten la fachada en alta resolución `imagen_fachada_perfil_v1` (1600 px). Esas leyendas siguen en el resto del sitio. Los renglones de tipología muestran la superficie total aproximada (dato que ya estaba en `typologies.units`). Mobile (<760px): pantalla completa; la lámina es una franja fotográfica de cabecera, presente en todas las etapas, con el logo de Ceibo y los controles sobre la imagen; su alto absorbe el espacio que la etapa no usa y se pliega a una banda de 52px mientras el teclado está abierto; pregunta y respuestas van juntas debajo y el botón queda fijo abajo con margen de área segura (detalle en `docs/RAICES_DESIGN_SYSTEM.md`).
- **Superficies.** Los valores de los renglones (Monoambiente 37 m², 2 ambientes 54 m², 3 ambientes 82 m²; totales) se verificaron el 2 dic 2026 contra la carpeta de venta del repositorio (`public/downloads/Ceibo-Vidal-Brochure.pdf`, páginas 5, 8 y 10–12) y coinciden con la sección Tipologías. Si la carpeta publicada en Drive (`NEXT_PUBLIC_CEIBO_VIDAL_BROCHURE_URL`) se actualiza, revisar `lead.typologies[].meta` y `typologies.units` en `app/content/ceibo-vidal.ts`.
- **Exclusión.** «Todavía estoy evaluando» (`exclusive: true`) y el resto de las opciones se excluyen entre sí, con clic, toque o atajo de teclado: elegir una desmarca la otra. Bauleras y Terrazas privadas se combinan con cualquier otra opción concreta.
- **Identificadores.** Se conservan `monoambiente`, `2-ambientes`, `3-ambientes`, `cochera` y `evaluando`. Los nuevos son `baulera` y `terraza-privada`. La columna G los guarda como «Bauleras» y «Terrazas privadas», en el orden del formulario y con el separador «, ». La etiqueta de `cochera` pasó a «Cocheras» (las filas ya cargadas no cambian). El límite por envío es 8.
- **Progreso:** seis trazos finos + «03 / 06». Los atajos de teclado por letra (A, B, C…) siguen funcionando, pero ya no se muestran.
- **Registro no disponible.** Si el sitio se construye sin endpoint (`NEXT_PUBLIC_FORM_ENDPOINT` y `NEXT_PUBLIC_LEADS_ENDPOINT` vacíos), el modal **no muestra el cuestionario**: abre directamente en «Todavía no está disponible.» con WhatsApp y la carpeta de venta. Así nadie completa seis pasos para descubrir al final que no se puede enviar. (Antes aparecía un aviso de «registro no activo» en todos los pasos: era este mismo caso, visible en desarrollo porque `.env.local` tiene el endpoint vacío.) El aviso de error de envío solo aparece en la última etapa, cuando un envío real falla.
- **Desarrollo local.** `.env.development.local` (ignorado por git) apunta `next dev` a la API simulada: `NEXT_PUBLIC_FORM_ENDPOINT=http://localhost:8787`. Levantarla con `PORT=8787 node scripts/leads-dev-server.mjs` (guarda en memoria, no escribe en la planilla). Sin ese archivo, en desarrollo se ve la pantalla de «no disponible».
- **URL y navegación en hosting estático** (`InterestProvider`):
  - *Ingreso directo* a `/ceibo/registro` (WhatsApp, Instagram): la página es la del proyecto con el modal **ya abierto en el HTML** (sin clic, sin animación de entrada).
  - *Desde «Quiero recibir novedades»*: `history.pushState` a `/ceibo/registro/` (conserva los UTM) sin recargar ni perder el scroll. El botón **Atrás** del navegador cierra el modal; **Adelante** lo reabre con las respuestas intactas.
  - *Cerrar* (X, Esc, clic en el fondo): si la entrada la creó el botón → `history.back()`; si se entró directo → `history.replaceState` a la URL del proyecto (el fondo ya es el proyecto), de modo que Atrás sigue saliendo hacia WhatsApp/Instagram.
  - El botón es un enlace real a `/ceibo/registro`: con Ctrl/Cmd+clic o sin JavaScript abre la misma experiencia por URL.
- **Accesibilidad.** `role="dialog"` + `aria-modal`; el foco entra al título de la pregunta y vuelve al botón al cerrar; Tab queda atrapado en el modal y el resto de la página es `inert` (hermano por hermano, porque el modal vive dentro de `<main>` para salir en el HTML del ingreso directo); scroll de la página bloqueado; Esc cierra. Opciones con roles `radio`/`checkbox`; atajos de letra (A, B, C…, declarados con `aria-keyshortcuts`, sin letra visible) fuera de los campos de texto; la lámina es decorativa (`aria-hidden`); barra de progreso con `role="progressbar"`; errores con `role="alert"`.
- **Movimiento.** Web Animations API (sin dependencias; GSAP queda solo para `RevealLines`): la etapa saliente se va hacia la izquierda (240 ms) y la nueva entra desde la derecha (480 ms, `--ease-out`); al volver, al revés. Las imágenes de la lámina se funden (900 ms) y los renglones entran escalonados. Con `prefers-reduced-motion` no hay animaciones (el cambio de etapa es inmediato y el avance automático espera 120 ms).
- **Envío.** Todos los datos viajan juntos al final (`POST /leads`, mismo payload y validaciones de siempre); nunca se guarda un registro incompleto. El `submissionId` se genera una vez y se reutiliza en cada reintento (doble clic o reenvío tras un error no duplican la fila). Si el envío falla, se muestra el error con WhatsApp como alternativa y **todas las respuestas se conservan**.
- **Origen declarado con detalle opcional.** En la etapa «¿Cómo conociste {proyecto}?», «Recomendación» y «Otro» no avanzan solas. Debajo de la grilla aparece un campo de firma (el mismo filete que nombre y correo), opcional, de hasta 150 caracteres. «Recomendación» pregunta «¿Quién te recomendó el proyecto?»; «Otro», «¿Cómo nos conociste?». Se puede seguir sin completarlo. Cambiar de opción oculta el campo y no envía el texto que ya no corresponde; cada opción guarda el suyo si se vuelve a elegir, y también si se avanza y se vuelve atrás. El resto de las opciones sigue avanzando solo. El payload manda `heardFrom` (el id) y `heardFromDetail` (el texto ya recortado, o vacío) por separado. En la planilla se unen solo en la columna I: `Recomendación: Juan Pérez`, `Recomendación` si no hubo texto, `Otro: Cartel en la obra`, `Otro`, o la categoría sola (`Instagram`). La columna J y las UTM no cambian. El texto no se manda a analytics. La pantalla de gracias no lo repite: su resumen sigue siendo el interés y las novedades. Un payload anterior, sin `heardFromDetail`, se guarda igual que antes.
- **Invitación en la página del proyecto** (`InterestInvite`): banda angosta entre «Ubicación» y «Socios» (antes del bloque de contacto), con «Mantenete al tanto de Ceibo Vidal.», una línea de descripción y el botón «Quiero recibir novedades». Se ubicó ahí para no competir con el cierre comercial ni con el hero. El botón (`InterestLink`) abre el modal con los UTM guardados en la sesión en la URL; el formulario además los lee de `sessionStorage`, así que la atribución se conserva aunque se llegue por otro camino. El acceso a la carpeta de venta es independiente y libre (`/ceibo/brochure`).
- **Acceso desde `/proyectos`:** la tarjeta del proyecto tiene un botón secundario «Quiero recibir novedades» junto a «Descubrir el proyecto». Navega a `/ceibo/registro` (la página del proyecto con el registro ya abierto) y agrega a la URL los UTM guardados en la sesión; evento de analytics `source: 'projects-card'`.
- **Sin email por defecto.** Guardar en la planilla es lo único necesario. El módulo `notify.js` se conserva: se activa con el secret `LEADS_NOTIFY_EMAIL=on` (más las credenciales de Resend). Si el aviso fallara, el registro se conserva y se loguea `[leads] notify_failed <ID>`.
- **Guardar primero.** Si el almacenamiento falla o no está configurado, la persona ve un error (nunca un falso éxito) y puede escribir por WhatsApp.

### Autorizaciones comerciales

Dos casillas **independientes, desmarcadas por defecto**, en la etapa «Un último paso.» («Elegí qué querés recibir. Podés no marcar nada.»):

1. **«Novedades de Ceibo Vidal»** · «Disponibilidad, avances y oportunidades comerciales del proyecto» → columnas **X** (`Sí`/`No`) y **Y** (fecha).
2. **«Futuros desarrollos de Raíces»** · «Información sobre nuestros próximos proyectos inmobiliarios» → columnas **Q** (`Sí`/`No`) y **R** (fecha).

El título dice qué se autoriza a recibir y la descripción lo detalla sin repetirlo; la etapa las presenta con «Elegí qué querés recibir. Podés no marcar nada.».

- Marcar una no marca la otra. Ninguna es condición para registrarse.
- La fecha se escribe **solo** si la autorización es afirmativa. Si no se marcó, queda `No` y la fecha vacía.
- Solo un `true` booleano cuenta como autorización; el backend no interpreta `"true"`, `1` ni `"on"`.
- El texto de confirmación depende de lo elegido y nunca promete novedades que no se autorizaron: con ninguna casilla, informa que no recibirá novedades; con una, nombra cuál; con ambas, nombra las dos.
- **Para el equipo comercial:** enviar comunicaciones comerciales solo a quienes tengan `Sí` en la columna correspondiente (X para novedades de Ceibo Vidal, Q para futuros desarrollos). Las filas anteriores a este cambio (y las consultas de contacto) tienen esas columnas vacías = **sin autorización registrada**.

### Recuperar un contacto que no quedó en la planilla

Si el email salió pero Sheets falló (fila «falla | enviado» de la tabla), el equipo recibe igual la consulta y queda constancia por tres vías:

1. **Log del worker**: `[contact] store_failed <ID>` (Cloudflare → Workers → Logs; solo ID, sin datos personales).
2. **Asunto del email**: termina en `· NO REGISTRADA EN PLANILLA`.
3. **Cuerpo del email**: pie con `ID · Ingreso · Canal`, el aviso «NO quedó registrada en la planilla» y, en la última línea, **la fila completa (26 columnas A–Z) separada por tabulaciones**.

Para cargarla a mano: abrir el email, copiar la última línea (la fila), ir a la primera fila libre de la pestaña `LEADS`, seleccionar la celda de la columna A y pegar con «Pegar solo valores» (Cmd/Ctrl+Shift+V). Verificar que el ID (columna A) no esté ya en la planilla para no duplicar. Si el email también hubiera fallado (502), la persona ve el error y reintenta con el mismo `submissionId`: no hay nada que recuperar. Cuando la planilla no está configurada el email es idéntico al de siempre, sin pie.

## 4. Estructura de la planilla (26 columnas, A–Z)

Archivo: **Raíces Desarrollos — CRM Comercial** · pestaña: **LEADS** · fila 1 = encabezados (`docs/leads/LEADS-encabezados.csv`).

| Col | Encabezado | Quién lo completa |
| --- | --- | --- |
| A | ID | Sistema (`CV-…`, `RD-…`). Cargas manuales: cualquier ID único, p. ej. `MAN-001` |
| B | Fecha de ingreso | Sistema (Buenos Aires, `AAAA-MM-DD hh:mm:ss`) |
| C | Proyecto | Sistema (`Ceibo Vidal` o `Institucional`) |
| D | Nombre y apellido | Persona |
| E | Email | Persona |
| F | Teléfono | Persona (solo registro de interés) |
| G | Tipologías de interés | Persona (solo registro; separadas por coma) |
| H | Finalidad | Persona (solo registro) |
| I | Origen declarado | Persona (solo registro). La categoría (`Instagram`, `Recomendación`, `Otro`…). Si eligió Recomendación u Otro y escribió algo: `Recomendación: Juan Pérez`. Sin texto, solo la categoría. No es el canal detectado (columna J) |
| J | Canal de captación (detectado) | Sistema |
| K | Comentarios | Persona (en contacto: el mensaje) |
| L | Estado comercial | Sistema: `Nuevo`. Luego, equipo |
| M–P | Responsable, Última interacción, Próximo seguimiento, Observaciones internas | Equipo |
| Q | Autoriza novedades | Sistema (`Sí`/`No`) — **futuros desarrollos de Raíces** |
| R | Fecha de autorización | Sistema (solo si Q = `Sí`) |
| S–W | utm_source, utm_medium, utm_campaign, utm_content, utm_term | Sistema |
| **X** | **Autoriza novedades del proyecto** | Sistema (`Sí`/`No`) — **novedades comerciales de Ceibo Vidal** |
| **Y** | **Fecha de autorización del proyecto** | Sistema (solo si X = `Sí`) |
| **Z** | **Tipo de captación** | Sistema: `Formulario de contacto` · `Registro de interés`. Carga manual: `Carga manual` |

Estados: Nuevo · Contactado · Interesado · Reunión coordinada · Negociación · Reserva · Venta concretada · Perdido.

**No cambiar el orden ni insertar columnas entre A y Z**: el worker escribe por posición (`A:Z`). Las 23 primeras columnas mantienen su orden original. Se pueden agregar columnas a la derecha de Z. Si se cambia la estructura, actualizar `COLUMNS` en `functions/leads/model.js` (el rango sale de ahí).

Recomendado en la planilla: validación de datos con lista en L (estados) y en Z (los tres tipos), formato condicional por estado, congelar fila 1 y filtros.

### Migración del esquema de 23 a 26 columnas (a coordinar desde ChatGPT)

1. En la fila 1 de la pestaña `LEADS` agregar, en este orden y con estos textos exactos: **X1** `Autoriza novedades del proyecto`, **Y1** `Fecha de autorización del proyecto`, **Z1** `Tipo de captación`.
2. Opcional: lista desplegable en Z con `Formulario de contacto`, `Registro de interés`, `Carga manual`.
3. Las filas existentes (incluidas las de prueba) quedan con X–Z vacías. No hace falta completarlas. Si se quiere, rellenar Z de las anteriores a mano.
4. Confirmar con `node scripts/check-sheets.mjs secrets/raices-leads.json <ID>`: debe decir que los **26** encabezados coinciden. Hasta entonces el script **no escribe** (se detiene al detectar la diferencia), y no se debe desplegar el código nuevo: el worker escribiría 26 valores contra una planilla de 23 encabezados.
5. Recién ahí, pruebas de escritura: `--insert-test` (registro de interés) y `--insert-test-contact` (consulta), con datos inventados. Borrar las filas `Persona de Prueba (BORRAR)`.

## 5. Contactos únicos e historial comercial

La planilla es un **historial de interacciones**, no una lista de contactos: cada envío legítimo es una fila nueva y **nunca se sobrescribe ni elimina**. Una persona que se registra para recibir novedades y después envía una consulta tiene dos filas (Z = `Registro de interés` y `Formulario de contacto`), con su fecha, canal y UTM cada una. Lo único que se evita son los duplicados accidentales (reintentos y doble clic) mediante el `submissionId`.

Cómo identificar contactos únicos sin CRM relacional:

- **Clave:** el email (el backend lo guarda siempre en minúsculas y sin espacios). Para quienes dejaron teléfono, la clave alternativa es el teléfono normalizado a dígitos (`=REGEXREPLACE(F2;"\D";"")`).
- **Contar contactos únicos:** `=COUNTUNIQUE(FILTER(LEADS!E2:E; LEADS!E2:E<>""))`.
- **Ver el historial de una persona:** `=FILTER(LEADS!A:Z; LEADS!E:E="persona@email.com")`, o un filtro por la columna E.
- **Lista de contactos para campañas:** en otra pestaña (por ejemplo `CONTACTOS`), `=UNIQUE(FILTER(LEADS!E2:E; LEADS!X2:X="Sí"))` para quienes autorizaron novedades de Ceibo Vidal, o con `LEADS!Q2:Q="Sí"` para futuros desarrollos. Una persona que autorizó una vez y luego envió una consulta sigue figurando por su fila de registro: la autorización se lee de la fila donde se dio (la consulta no la revoca ni la otorga).
- **Retirar una autorización:** no se edita la fila original (es el historial de lo que se declaró). Agregar una nota en *Observaciones internas* y excluir ese email de la pestaña de campañas (o sumar una columna a la derecha de Z, p. ej. «Baja de novedades», fuera del alcance del backend).

No se implementó un CRM relacional ni una tabla de contactos: sería complejidad innecesaria con este volumen. Si crece, el camino es un `store` nuevo (PostgreSQL) con una tabla `contacts` y otra `interactions`; el modelo ya separa ambas ideas.

## 6. Cómo conectar Google Sheets

1. **Crear la planilla** con la cuenta de Google de Raíces (no una personal). Renombrar la primera pestaña a `LEADS` e importar `docs/leads/LEADS-encabezados.csv` (26 columnas).
   > **Estado actual:** proyecto de Google Cloud **`raices-web-prod`**, Google Sheets API habilitada, cuenta de servicio **`raices-leads-writer@raices-web-prod.iam.gserviceaccount.com`** con rol Editor solo sobre la planilla. Clave en `secrets/raices-leads.json` (ignorada por git). Planilla: `1Nc-Os6mAvg__5zUX-4AaqRrDisjSCy3zBpfXb-vhjfw`, pestaña `LEADS`. La conexión y la escritura se verificaron con el esquema de 23 columnas; la planilla real **todavía debe ampliarse a 26** (sección 4). Pendiente: cargar los secrets en Cloudflare y desplegar el worker.
2. **Cuenta de servicio.** En [Google Cloud Console](https://console.cloud.google.com): proyecto → habilitar **Google Sheets API** → *Credenciales* → **Cuenta de servicio** (sin roles de proyecto) → *Claves* → JSON. Es una credencial: no se sube al repo ni se comparte.
3. **Compartir la planilla** con el `client_email` del JSON como **Editor**. La planilla no se publica ni se comparte con "cualquiera con el enlace".
4. **ID de la planilla**: el tramo entre `/d/` y `/edit` de su URL.
5. **Cargar los secrets en el worker.** Atajo: verificar con `node scripts/check-sheets.mjs secrets/raices-leads.json <ID>` y cargar con `node scripts/set-lead-secrets.mjs secrets/raices-leads.json <ID> <URL_planilla>`. Manualmente, con `wrangler login` hecho:

   ```bash
   wrangler secret put GOOGLE_SERVICE_ACCOUNT_EMAIL --name raices-contact   # client_email del JSON
   wrangler secret put GOOGLE_PRIVATE_KEY --name raices-contact             # private_key del JSON, tal cual (con los \n)
   wrangler secret put GOOGLE_SHEET_ID --name raices-contact
   ```

   Estos secrets los usan **los dos formularios**: con ellos cargados, el contacto empieza a registrar también en la planilla.
6. **Desplegar** el worker: `wrangler deploy --name raices-contact functions/contact-worker.js`. Debe tener también `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` y `ALLOWED_ORIGIN` (ver `functions/README.md`).
7. **Frontend**: `NEXT_PUBLIC_FORM_ENDPOINT` = URL del worker (contacto: la raíz; registro: `…/leads`). Declararla en el workflow de GitHub Actions o como variable del repositorio (hoy `deploy.yml` define `NEXT_PUBLIC_BASE_PATH`, la del brochure y la de precios).
8. **Probar** con datos inventados (sección 11) y borrar las filas de prueba.

## 7. Variables de entorno

| Variable | Dónde | Obligatoria | Uso |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_FORM_ENDPOINT` | Build del sitio | Sí | URL del worker. Contacto: `{URL}`; registro: `{URL}/leads` |
| `NEXT_PUBLIC_LEADS_ENDPOINT` | Build del sitio | No | Endpoint alternativo para el registro de interés |
| `NEXT_PUBLIC_CEIBO_VIDAL_BROCHURE_URL` | Build del sitio | Sí | Destino de `/ceibo/brochure` (archivo público de Drive) |
| `NEXT_PUBLIC_CEIBO_VIDAL_PRICES_URL` | Build del sitio | Sí | Destino de `/ceibo/precios` (ChatGPT Site, https) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEET_ID` | Secrets del worker | Para el registro. Opcionales para el contacto | Escritura en Sheets |
| `GOOGLE_SHEET_TAB` | Secret del worker | No | Pestaña (por defecto `LEADS`) |
| `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` | Secrets del worker | Sí para el contacto | Email del formulario de contacto |
| `LEADS_NOTIFY_EMAIL` | Secret del worker | No (apagado) | `on` activa un aviso por email de cada registro de interés |
| `LEADS_TO_EMAIL`, `LEADS_SHEET_URL` | Secrets del worker | No | Solo con el aviso activo |
| `ALLOWED_ORIGIN` | Secret del worker | Sí en producción | Único origen que puede enviar (`https://www.raices.dev`) |

Nunca hay credenciales en el frontend ni en el repo. `.env*` está en `.gitignore`; `.env.example` solo documenta nombres.

## 8. Enlaces para compartir

```
Instagram (bio):      https://www.raices.dev/ig
WhatsApp, carpeta:    https://www.raices.dev/wa/brochure
WhatsApp, precios:    https://www.raices.dev/wa/precios
WhatsApp, registro:   https://www.raices.dev/wa/interes
WhatsApp, sitio:      https://www.raices.dev/wa/web
Registro (enlace largo, otra campaña): https://www.raices.dev/ceibo/registro/?utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal
Presentación:         https://www.raices.dev/proyectos/ceibo-vidal/?utm_source=instagram&utm_medium=social&utm_campaign=ceibo_vidal
```

**Enlaces cortos (`/ig`, `/wa/brochure`, `/wa/precios`, `/wa/interes`, `/wa/web`).** Son los que se pegan en Instagram y WhatsApp. Un 302 de Vercel (`vercel.json`, lista en `app/lib/short-links.js`) los manda a la ruta que ya existía, con los UTM de la campaña en la query y la barra final del sitio. No son páginas, no están en el menú y no cambian el destino de `/ceibo/brochure`, `/ceibo/precios` ni `/ceibo/interes`.

| Se comparte | Llega a | UTM |
| --- | --- | --- |
| `/ig` | `/` | `instagram / social / raices_institucional / bio_home` |
| `/wa/brochure` | `/ceibo/brochure/` | `whatsapp / direct / ceibo_lanzamiento_dic_2026 / envio_directo_brochure` |
| `/wa/precios` | `/ceibo/precios/` | `whatsapp / direct / ceibo_lanzamiento_dic_2026 / envio_directo_precios` |
| `/wa/interes` | `/ceibo/interes/` | `whatsapp / direct / ceibo_lanzamiento_dic_2026 / envio_directo_interes` |
| `/wa/web` | `/` | `whatsapp / direct / raices_institucional / envio_directo_home` |

Con y sin barra final responden igual. El 302 no ejecuta el sitio: no hay page view ni evento ahí, y el aviso de cookies sigue en el destino. `/ig` y `/wa/web` llegan a `/` y la home cuenta un solo `page_view`. Brochure y precios miden una sola vez, como una visita directa con esos UTM, y después siguen a Drive o al sitio de precios. `/wa/interes` hereda el replace de `/ceibo/interes`: los cuatro UTM de esta campaña pisan a los defaults `ceibo_vidal`. Para sumar una campaña se edita `app/lib/short-links.js` y el mismo redirect en `vercel.json` (`npm run test:analytics` avisa si no coinciden) y se vuelve a publicar el frontend.

En `next dev` y en GitHub Pages el 302 no existe: esas rutas dan 404. El export estático no puede emitirlo. La vista previa de WhatsApp o Instagram sigue el 302 y usa las etiquetas de la página de destino; el texto que se pega sigue siendo el enlace corto.

**`/ceibo/interes`.** Es la ruta a la que llega `/wa/interes`. Redirige a `/ceibo/registro/` con UTM, así la atribución llega a las columnas S–W igual que con el enlace largo. Implementación: `app/(es)/[alias]/interes/page.jsx` (se genera para todo proyecto con `lead.shortLink`; los valores de respaldo están en `app/content/ceibo-vidal.ts`: `utm_source=whatsapp`, `utm_medium=direct`, `utm_campaign=ceibo_vidal`). Como el sitio es `output: 'export'`, no hay redirección de servidor: un script en línea ejecuta `location.replace` antes de hidratar (sin pantalla intermedia ni entrada extra en el historial; sin JavaScript, un enlace «Registrar mi interés» que lleva solo esos tres defaults).

El orden al armar la query es: lo ya guardado en la pestaña, y encima los `utm_*` de esta URL. Los defaults de WhatsApp ocupan el lugar de lo guardado **solo** cuando la pestaña no tiene ninguno. Una visita nueva a `/ceibo/interes?utm_content=envio_directo` queda `whatsapp / direct / ceibo_vidal` más ese `utm_content`. La misma URL, abierta en una pestaña que ya entró por Instagram, conserva la campaña de Instagram y solo actualiza las claves que el enlace trae. No se copian otros parámetros (`mensaje`, `asunto`). La vista previa de WhatsApp sale de las etiquetas Open Graph de esta misma página; `noindex`. `/ceibo/registro` no cambia. Para otras campañas (Instagram, GYD, un evento) se usa el enlace largo, con los cinco parámetros si hacen falta.

La estrategia de la planilla no cambia: último toque explícito dentro de la pestaña. La columna I sigue siendo el origen declarado y la J el canal detectado (`utm_source / utm_medium`, `Referido: dominio` o `Directo / sin datos`).

Otras campañas: cambiar `utm_source`/`utm_medium`/`utm_campaign` (y opcionalmente `utm_content`, `utm_term`). Si el sitio se sirve bajo `/Raices-Web` (GitHub Pages sin dominio propio), agregar ese prefijo. `/ceibo/registro` tiene `noindex`: se comparte por enlace, no hace falta que lo indexe un buscador.

### Carpeta de venta (acceso libre)

- `https://www.raices.dev/ceibo/brochure` es una página estática (`app/(es)/[alias]/brochure`) que registra `brochure_opened` y redirige con `location.replace` al destino configurado. Nunca pide completar un formulario.
- **El destino no sale de la URL ni de parámetros**: solo de `NEXT_PUBLIC_CEIBO_VIDAL_BROCHURE_URL`, que debe ser `https://` en `drive.google.com` o `docs.google.com` (si no, el build falla). No hay redirección abierta.
- Destino actual: `https://drive.google.com/file/d/1T11WRige7ta4UVce6g6nHshmuk0WwiI6/view`. Sin la variable, redirige al PDF del sitio. Para actualizar el PDF conservando el enlace: en Drive, *Administrar versiones → Subir nueva versión* sobre el mismo archivo.
- **Un solo acceso:** todos los botones y enlaces del sitio apuntan a `/ceibo/brochure` (`entry.brochure.href`), nunca al PDF ni a Drive: el botón «Ver carpeta de venta» del hero de la página del proyecto, el enlace de la pantalla de gracias del registro y el de «no disponible». Así `brochure_opened` se registra siempre y hay un único lugar donde cambia el destino. Verificado el 2 dic 2026 en desktop y mobile contra un Drive simulado: la ruta, el hero y la pantalla de gracias terminan en el enlace de Drive, y la página del proyecto no contiene enlaces directos al PDF. El enlace del hero usa `next/link`, por lo que respeta el prefijo `/Raices-Web` si se publica sin dominio propio.
- **Configuración:** `NEXT_PUBLIC_CEIBO_VIDAL_BROCHURE_URL` está en `.env.example`, en `.env.local` y en el paso de build de `.github/workflows/deploy.yml`. Es una variable de **build**: el destino queda escrito en `/ceibo/brochure` al publicar. Cambiar el *contenido* del PDF en Drive (misma versión del archivo, mismo ID) se ve de inmediato y **sin redeploy**; cambiar a *otro* archivo de Drive (otro ID) sí requiere actualizar la variable y volver a publicar.
- **Limitación honesta:** GitHub Pages no puede emitir un HTTP 302; es una redirección del lado del cliente (ningún navegador la cachea como 301). La vista previa de WhatsApp/Instagram funciona. Para un 302 real, usar una *Redirect Rule* de Cloudflare.

### Precios y disponibilidad (acceso libre)

- `https://www.raices.dev/ceibo/precios` (con o sin barra final) es una página estática (`app/(es)/[alias]/precios`) que emite `prices_opened` y redirige con `location.replace` al destino configurado. No replica la lista: el sitio externo sigue siendo la fuente.
- El script va en el `<head>` del layout y corre antes del primer pintado, así no aparece una pantalla intermedia. `PricesRedirect` repite la navegación solo si ese script no llegó a salir, sin volver a emitir el evento.
- **El destino no sale de la URL ni de parámetros**: solo de `NEXT_PUBLIC_CEIBO_VIDAL_PRICES_URL`, que debe ser `https://` en `chatgpt.site` (si falta o el dominio no corresponde, el build falla). No hay redirección abierta.
- **UTM.** Si la visita trae `utm_*` (por ejemplo `?utm_source=whatsapp&utm_medium=direct&utm_campaign=ceibo_vidal`), se copian al destino. El resto de los parámetros no se reenvía. Un hash de la visita también se conserva.
- **Sin acceso público desde el sitio:** desde la auditoría SEO v2 se retiró el botón «Ver precios y disponibilidad» (la lista externa es la única fuente de precios y el sitio no la enlaza ni publica precios propios). `/ceibo/precios` sigue funcionando como enlace corto para compartir por WhatsApp: quien entra es redirigido en la misma pestaña y se emite `prices_opened`. Los datos `entry.prices` siguen en `content/ceibo-vidal.ts` solo para esa redirección.
- **Configuración:** la variable está en `.env.example` y en el paso de build de `.github/workflows/deploy.yml`. Es de **build**: cambiar el destino exige rebuild. En Vercel hay que definirla en Production (y Preview, si se usan) antes de publicar.
- **Vista previa.** `noindex`. Título e imagen Open Graph salen de esta página, para cuando el enlace se comparte por WhatsApp.

## 9. Analytics

Google Analytics 4 está integrado en el mismo `app/lib/analytics.js`. No hay un segundo sistema. El catálogo, el consentimiento, los parámetros y lo que hay que configurar en la consola están en [`docs/ANALYTICS_SYSTEM.md`](ANALYTICS_SYSTEM.md).

La planilla no cambia: los UTM y el canal de captación siguen yendo solo al backend. GA4 no recibe nombre, email, teléfono, mensaje, detalle de «Recomendación» u «Otro», ni el id del lead. `generate_lead` se emite una vez por envío que el backend confirmó.

## 10. Seguridad

- Validación en frontend (UX) y backend (la que vale): formato de email, teléfono (7–15 dígitos), catálogo cerrado para tipologías/finalidad/origen/motivo, límites de longitud (nombre 120, email 254, teléfono 30, detalle de origen 150, comentarios 2000, mensaje de contacto 5000, UTM 100), tope por pedido (12 KB registro, 10 KB contacto). El detalle solo se acepta si el origen es `recomendacion` u `otro`; en cualquier otro caso se descarta. El recorte de espacios del detalle ocurre al validar o enviar, no mientras se escribe.
- Sanitización: se eliminan caracteres de control; los valores se guardan como texto (`valueInputOption=RAW`) y toda celda que empiece con `= + - @` (o tab/CR) se guarda con un apóstrofo delante (el teléfono admite `+` inicial). Los emails son texto plano.
- Anti-spam: honeypot, tiempo mínimo de completado (3 s), CORS restringido a `ALLOWED_ORIGIN`, límite por IP (registro 8 / contacto 5 por 10 min, en memoria del worker).
- Sin falso éxito en ninguno de los dos formularios.
- Logs: solo códigos de error e ID de la fila. Nunca nombre, email, teléfono ni mensaje.
- La planilla es privada (compartida por email, nunca por enlace público). Ninguna credencial viaja en el bundle del frontend.
- **La política de privacidad (`/privacidad`) es un borrador y debe ser revisada por un profesional antes de publicar** (`leadContent.privacyPage` en `app/content/leads.ts`, con un `TODO(legal)`): faltan razón social, domicilio y, si corresponde, la inscripción de la base de datos ante la AAIP. Describe los datos y el uso de **ambos** formularios y las dos autorizaciones. Hoy no está enlazada desde el pie del sitio, solo desde el registro de interés.

## 11. Pruebas

- `npm run test:leads` (40 casos): esquema A–Z, guardado de ambos formularios, autorizaciones independientes y fechas, contacto con proyecto/institucional sin inventar datos, errores parciales en las cuatro combinaciones, reintentos y doble clic sin duplicados, validación, honeypot, origen, tamaño, rate limit, firma JWT y append `A:Z` con `fetch` simulado, aviso por email apagado por defecto, el envío de `/contacto` por Resend intacto, y el detalle de origen (con texto, sin texto, payload anterior, sanitización, UTM y el contacto sin mezclar ese campo). `node --test app/lib/heard-from.test.mjs` cubre el recorte del detalle en el cliente. `QA_BASE=http://127.0.0.1:3456 node scripts/qa-interest-origin.mjs` recorre la etapa en el navegador (teclado real, persistencia, capturas).
- Flujo completo local sin credenciales: `npm run dev:leads-api` (los mismos handlers, planilla en memoria volcada a `tmp-qa/leads-dev.json`, emails impresos en consola; `FAIL_STORE=1` / `FAIL_NOTIFY=1` simulan caídas) y, en el build del sitio, `NEXT_PUBLIC_FORM_ENDPOINT=http://localhost:8787`.
- Contra la planilla real (solo con los **26** encabezados y datos inventados): `node scripts/check-sheets.mjs secrets/raices-leads.json <ID> [--show-last | --insert-test | --insert-test-contact]`. Si los encabezados no coinciden, el script lista las columnas que difieren y **no escribe**.

## 12. Cargar un contacto manualmente (WhatsApp, Instagram, teléfono)

1. En la pestaña **LEADS**, escribir en la primera fila vacía.
2. Completar al menos: **ID** (único, p. ej. `MAN-001`; un ID ya existente se trata como duplicado), **Fecha de ingreso**, **Proyecto**, **Nombre**, **Estado comercial** (`Nuevo`), **Tipo de captación** = `Carga manual` y lo que se sepa.
3. En **Canal de captación** poner `manual / whatsapp` (o `manual / instagram`).
4. Dejar vacíos los campos que no se conozcan, incluidas las autorizaciones (solo marcar `Sí` si la persona lo autorizó expresamente).

## 13. Agregar un proyecto nuevo

1. `functions/leads/catalog.js` → nueva entrada en `PROJECTS` (`name`, `idPrefix` único, `contactSubject` = texto del selector «Motivo», `typologies`).
2. `app/content/contact.ts` → agregar el motivo en `subjects`.
3. `app/content/<proyecto>.ts` → bloques `lead` (con `alias`, `href: routes.interest(alias)`, `invite`, `seo`, textos y tipologías), `contact` y `brochure`.
4. Registrarlo en `app/content/projects.ts`. La página del proyecto y las rutas `/{alias}/registro`, `/{alias}/brochure` y, si tiene `prices`, `/{alias}/precios` se generan solas. Redeploy del worker y del sitio.

## 14. Pendientes

- [ ] **Redesplegar el worker `raices-contact-form`** para que el detalle de Recomendación / Otro se guarde en la columna I. El código de `functions/contact-worker.js` no cambia de ruta: el comportamiento nuevo está en `functions/leads/model.js`, que el worker ya importa. Hasta el despliegue, un formulario nuevo sigue siendo aceptado por el worker publicado (ignora `heardFromDetail` y guarda solo la categoría). No se desplegó en este cambio. Comando usado la última vez, con `--keep-vars` para no tocar los secrets:

  ```bash
  npx wrangler deploy functions/contact-worker.js --name raices-contact-form --compatibility-date 2026-11-05 --keep-vars
  ```

  Rollback, si la versión nueva fallara: `npx wrangler rollback --name raices-contact-form` (vuelve a la versión anterior en Cloudflare; no borra secrets). Conviene anotar el deployment id activo antes de desplegar (`npx wrangler deployments list --name raices-contact-form`).

- [ ] **Coordinar la ampliación de la planilla a 26 columnas** (sección 4) y recién entonces probar escritura con el esquema nuevo.
- [ ] Cargar los secrets de Google en Cloudflare (`scripts/set-lead-secrets.mjs`) y desplegar el worker. Hasta ese momento el contacto sigue como antes (solo email).
- [ ] Verificar el remitente/dominio en Resend y `CONTACT_TO_EMAIL` (los necesita el contacto).
- [ ] Definir `NEXT_PUBLIC_FORM_ENDPOINT` en el build de producción y declararla en el workflow de GitHub Actions.
- [ ] Revisión legal de `/privacidad`; decidir si se enlaza desde el pie.
- [ ] Validación de datos (estados, tipo de captación) y formato condicional en la planilla.
- [ ] Opcional: regla de Rate Limiting de Cloudflare (el límite del código es por instancia y se reinicia).
- [ ] En Vercel Production, definir `NEXT_PUBLIC_GA_MEASUREMENT_ID` y completar la consola de GA4 (`docs/ANALYTICS_SYSTEM.md`). No definirla en Preview.
- [ ] **Mejora futura (no implementada): aviso interno por WhatsApp de las consultas del formulario de contacto.** Hoy cada consulta llega por email (Resend) y queda en la planilla. La idea es sumar un aviso al equipo comercial por WhatsApp cuando entra una consulta, para acortar el tiempo de respuesta. A definir antes de implementarlo: (a) canal: WhatsApp Business Platform (Cloud API de Meta, requiere número verificado y una plantilla de mensaje aprobada, porque es un mensaje iniciado por la empresa) o un proveedor intermedio; (b) destinatarios (un número o un grupo: la Cloud API no escribe en grupos); (c) contenido: conviene enviar solo un aviso con el ID del contacto, el proyecto y el motivo, sin datos personales ni el mensaje completo, y leer el detalle en el email o la planilla; (d) dónde vive: en el worker, como paso posterior y no bloqueante al guardado (igual que `notify.js`: si el aviso falla, la consulta no se pierde y se loguea); (e) secrets nuevos en Cloudflare (token y ID del número). No cambia el esquema de 26 columnas ni el formulario.
- [ ] Prueba real de punta a punta con ambos formularios y borrar las filas de prueba (hoy hay filas de prueba `Persona de Prueba (BORRAR)` del esquema de 23 columnas). El registro en inglés (`/en/ceibo/register/`) usa el mismo contrato y los mismos ids; los tests de `scripts/qa-interest-en.mjs` interceptan el endpoint y no escriben en la planilla.

## 15. Resultados de las pruebas reales (2 dic 2026)

Ejecutadas contra la planilla real con datos inventados («Persona de Prueba (BORRAR)», `prueba@example.com`), después de que la fila 1 quedó con los 26 encabezados.

| Prueba | Resultado |
| --- | --- |
| `check-sheets.mjs` (solo lectura) | ✓ Acceso a la pestaña `LEADS`; los 26 encabezados coinciden con `COLUMNS` |
| `--insert-test` (registro de interés, por el handler real) | ✓ Fila agregada (fila 4) |
| `--insert-test-contact` (consulta, por el handler real, sin email) | ✓ Fila agregada (fila 5) |
| Lectura posterior (`tmp-qa/readback.mjs`, solo lectura) | Valores verificados columna por columna (abajo) |

**Registro de interés (fila 4):** `C` Proyecto = `Ceibo Vidal`; `A` ID `CV-…`; `Z` = `Registro de interés`; `L` = `Nuevo`; `G/H/I` tipologías, finalidad y origen completos; `J` canal = `prueba / script` y `S`/`T` = `prueba`/`script` (UTM). Autorizaciones **independientes**: la prueba autoriza solo las novedades del proyecto → `X` = `Sí` con fecha en `Y`, mientras `Q` = `No` y `R` vacía (no se registra fecha sin autorización). Teléfono con `+` conservado; el comentario que empezaba con `=` quedó neutralizado con apóstrofo (`'=1+1…`), es decir, como texto y no como fórmula.

**Contacto (fila 5):** `C` = `Ceibo Vidal`; `Z` = `Formulario de contacto`; el mensaje está en `K` Comentarios; UTM en `S`/`T`; teléfono, tipologías, finalidad y origen **vacíos**; `Q`, `R`, `X` e `Y` **vacías** (una consulta no es una autorización comercial).

**Cobertura de las combinaciones de autorización.** La prueba real ejercita «solo proyecto». Las demás (ambas, solo Raíces, ninguna) y el rechazo de valores no booleanos se verifican en `functions/leads/leads.test.mjs` con almacenamiento en memoria, y la interfaz las envía como se vio en las pruebas de Playwright (ambas marcadas → `projectConsent` y `raicesConsent` en `true`).

**Limpieza pendiente (manual):** hay cuatro filas con «(BORRAR)» (2 a 5); las dos primeras son de verificaciones anteriores. Borrarlas desde Sheets antes de publicar. No hay secrets cargados en Cloudflare ni deploy.

**Regresión visual por `.page-enter`** (`animation-fill-mode: backwards`). Se compararon capturas de página completa de las 5 rutas × 1440/768/390 px entre el CSS anterior (`both`) y el nuevo: las diferencias son equivalentes al ruido de dos corridas idénticas del CSS anterior (≤ 0,05 % de píxeles, salvo la animación del hero en la home a 1440 px, que varía igual en ambas). La entrada de página se conserva (opacidad 0 → 1 y desplazamiento de 12 px en ~600 ms) y al terminar `<main>` queda sin `transform`.
