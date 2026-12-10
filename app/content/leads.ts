import { brand, routes } from './shared';

/**
 * Textos y opciones del REGISTRO DE INTERÉS (pantalla `/{alias}/registro`), comunes a todos los
 * proyectos. No es el formulario de contacto (ese vive en `contactContent`).
 * Lo específico de cada proyecto (título, tipologías) vive en su archivo de `app/content/`.
 * Los `id` deben existir en functions/leads/catalog.js: el backend rechaza cualquier otro valor.
 */
export const leadContent = {
  fields: {
    name: { label: 'Nombre y apellido', autoComplete: 'name', required: 'Escribí tu nombre y apellido.' },
    email: {
      label: 'Correo electrónico',
      placeholder: 'tu@email.com',
      required: 'Escribí tu correo electrónico.',
      invalid: 'Revisá el formato del correo.',
    },
    phone: {
      label: 'Teléfono',
      hint: 'Opcional',
      placeholder: '+54 9 11 …',
      invalid: 'Revisá el teléfono. Podés incluir el código de país (+54…).',
    },
    typologies: { legend: '¿Qué te interesa de Ceibo Vidal?', hint: 'Podés elegir más de una.', required: 'Elegí al menos una opción.' },
    purpose: {
      legend: '¿Estás buscando para vivir o como inversión?',
      options: [
        { id: 'vivienda', label: 'Vivienda propia' },
        { id: 'inversion', label: 'Inversión' },
        { id: 'indeciso', label: 'Todavía no lo decidí' },
      ],
    },
    heardFrom: {
      label: '¿Cómo conociste el proyecto?',
      empty: 'Seleccioná una opción',
      optional: 'Opcional',
      /**
       * `detail` solo en Recomendación y Otro. El id tiene que estar en
       * `HEARD_FROM_WITH_DETAIL` (functions/leads/catalog.js) y en `HEARD_FROM_DETAIL_IDS`.
       */
      options: [
        { id: 'instagram', label: 'Instagram' },
        { id: 'google', label: 'Google' },
        { id: 'web', label: 'Web de Raíces' },
        { id: 'whatsapp', label: 'WhatsApp' },
        {
          id: 'recomendacion',
          label: 'Recomendación',
          detail: {
            label: '¿Quién te recomendó el proyecto?',
            placeholder: 'Nombre de la persona, inmobiliaria, etc.',
          },
        },
        {
          id: 'otro',
          label: 'Otro',
          detail: {
            label: '¿Cómo nos conociste?',
            placeholder: 'Contanos cómo llegaste a nosotros',
          },
        },
      ],
    },
    honeypot: { label: 'Sitio web' },
  },
  privacy: {
    prefix: 'Usaremos tus datos para registrar tu interés y, solo si lo autorizás, enviarte novedades.',
    link: 'Política de privacidad',
    href: routes.privacy,
  },
  /**
   * Experiencia conversacional (`InterestFlow`): una pregunta por pantalla. Los `id` de opciones
   * (tipologías, finalidad, origen) vienen de `fields` y de `entry.lead`, es decir, del catálogo
   * del backend. Las dos autorizaciones (`flow.consents`) son independientes, empiezan desmarcadas
   * y ninguna es condición para registrarse; `thanks.body` nunca promete lo que no se autorizó.
   */
  flow: {
    aria: (project: string) => `Registro de interés en ${project}`,
    close: 'Cerrar',
    back: 'Atrás',
    next: 'Continuar',
    skip: 'Omitir',
    enterHint: 'o Enter',
    progress: (current: number, total: number) => `Paso ${current} de ${total}`,
    steps: {
      typologies: { label: 'Interés', title: '¿Qué te interesa de Ceibo Vidal?', hint: 'Elegí una o varias.' },
      purpose: { label: 'Finalidad', title: '¿Qué tenés en mente?', hint: 'Si todavía no lo sabés, también vale.' },
      heardFrom: { label: 'Origen', title: (project: string) => `¿Cómo conociste ${project}?`, hint: 'Nos ayuda a conocer cómo llegaste hasta nosotros.' },
      name: { label: 'Presentación', title: 'Nos gustaría conocerte.', hint: '¿Cómo te llamás?' },
      contact: { label: 'Contacto', title: 'Sigamos en contacto.', hint: 'Con tu correo alcanza. El teléfono es opcional.' },
      consents: { label: 'Novedades', title: 'Un último paso.', hint: 'Elegí qué querés recibir. Podés no marcar nada.' },
    },
    /**
     * Autorizaciones: el título dice qué se autoriza a recibir y la descripción lo detalla sin
     * repetirlo. Independientes, voluntarias y desmarcadas por defecto.
     */
    consents: {
      project: {
        title: (project: string) => `Novedades de ${project}`,
        text: 'Disponibilidad, avances y oportunidades comerciales del proyecto',
      },
      raices: {
        title: `Futuros desarrollos de ${brand.shortName}`,
        text: 'Información sobre nuestros próximos proyectos inmobiliarios',
      },
    },
    thanks: {
      kicker: 'Interés registrado',
      title: (firstName: string) => (firstName ? `Gracias, ${firstName}.` : 'Gracias.'),
      body: (project: string, consents: { project: boolean; raices: boolean }) => {
        if (consents.project && consents.raices) {
          return `Te vamos a escribir con las novedades de ${project} y de los próximos desarrollos de ${brand.name}.`;
        }
        if (consents.project) return `Te vamos a escribir con las novedades de ${project}.`;
        if (consents.raices) return `Te vamos a escribir solo cuando haya novedades de próximos desarrollos de ${brand.name}.`;
        return 'No vas a recibir novedades porque no marcaste ninguna autorización. Si cambiás de idea, escribinos.';
      },
      summary: {
        interest: 'Tu interés',
        news: 'Novedades',
        none: 'Ninguna',
        project: (project: string) => project,
        raices: 'Futuros desarrollos',
      },
      backToProject: (project: string) => `Volver a ${project}`,
    },
    /** Sin endpoint configurado: se avisa al abrir, antes de que la persona complete nada. */
    unavailable: {
      kicker: 'Registro en línea',
      title: 'Todavía no está disponible.',
      body: (project: string) =>
        `Estamos terminando de habilitarlo. Mientras tanto, escribinos por WhatsApp y te mantenemos al tanto de ${project} personalmente.`,
      cta: 'Escribir por WhatsApp',
      message: (project: string) => `Hola, quiero recibir novedades de ${project}.`,
    },
  },
  submit: 'Registrar mi interés',
  sending: 'Registrando…',
  errors: {
    generic: 'No pudimos registrar tu interés. Revisá tu conexión e intentá de nuevo en unos minutos, o escribinos por WhatsApp.',
    rate: 'Recibimos muchos envíos desde tu conexión. Esperá unos minutos o escribinos por WhatsApp.',
    unconfigured: 'El registro de interés todavía no está activo. Escribinos por WhatsApp y te atendemos personalmente.',
    summary: 'Revisá los campos marcados.',
  },
  whatsapp: {
    alternative: 'Si preferís, escribinos directamente.',
    thanksCta: 'Seguir por WhatsApp',
    thanksMessage: (project: string) => `Hola, acabo de registrar mi interés en ${project} en la web.`,
  },
  brochure: { label: 'Carpeta de venta', cta: 'Ver carpeta de venta' },
  requiredMark: 'Obligatorio',
  privacyPage: {
    seo: {
      title: 'Política de privacidad',
      description: `Cómo ${brand.name} usa los datos que se envían por el formulario de contacto y el registro de interés.`,
    },
    kicker: 'Legal',
    title: 'Política de privacidad.',
    lead: 'Qué datos recibimos a través de los formularios, para qué los usamos y cómo ejercer tus derechos.',
    /**
     * TODO(legal): BORRADOR sujeto a revisión por un profesional antes de publicar. Debe reflejar
     * exactamente los datos que recopilan los formularios (functions/leads/model.js) y la situación
     * registral de la empresa (razón social, domicilio y, de corresponder, inscripción de la base
     * de datos ante la AAIP). No inventar esos datos: completarlos con la información real.
     */
    sections: [
      {
        title: 'Responsable',
        body: [
          'Vidal 3849 S.A., que opera bajo la marca Raíces Developers (Buenos Aires, Argentina), es responsable del tratamiento de los datos personales que recopilamos a través de nuestros sitios y formularios.',
        ],
      },
      {
        title: 'Qué datos recopilamos',
        body: [
          'Formulario de contacto: nombre, correo electrónico, motivo de la consulta y el mensaje que escribas. Tu consulta llega al equipo por correo electrónico y además se registra en una planilla de trabajo, asociada al proyecto cuando corresponde.',
          'Registro de interés: nombre y apellido, correo electrónico, teléfono (opcional), tipo de unidad que te interesa, si buscás para vivir o invertir (opcional), cómo conociste el proyecto (opcional; si elegís Recomendación u Otro podés agregar un detalle breve) y las autorizaciones que elijas, con su fecha.',
          'En ambos casos, si llegás desde un enlace con parámetros de campaña (utm_source, utm_medium, utm_campaign, utm_content, utm_term) o desde otro sitio, guardamos esos datos junto con tu registro para saber qué canales funcionan. Esa atribución queda en el registro y no depende de cookies. La medición de visitas del sitio, si la aceptás, está descrita en «Analítica y cookies».',
        ],
      },
      {
        title: 'Para qué los usamos',
        body: [
          'Consulta: para responderte y acompañarte en tu consulta. Enviar una consulta no implica que aceptes recibir comunicaciones comerciales.',
          'Registro de interés: para conocer qué tipo de unidad buscás. La atención comercial es personal, hecha por el equipo de Raíces.',
          'Solo si lo autorizás de forma expresa, y por separado, para enviarte (a) información y novedades comerciales del proyecto y (b) novedades sobre futuros desarrollos de Raíces. Cada autorización es independiente, opcional, está desmarcada por defecto y no condiciona tu registro. No te enviamos comunicaciones comerciales sin la autorización correspondiente.',
        ],
      },
      {
        title: 'Con quién los compartimos',
        body: [
          'Los datos se guardan en una planilla de trabajo del equipo comercial, de acceso restringido, y las consultas se envían además por un servicio de correo electrónico. Esos proveedores tratan los datos solo para prestarnos el servicio. No los vendemos ni los cedemos a terceros con fines publicitarios.',
        ],
      },
      {
        title: 'Analítica y cookies',
        body: [
          'Si lo aceptás, medimos las visitas al sitio con Google Analytics 4 (Google LLC), usando la etiqueta de Google (gtag.js) recién después de esa aceptación. La medición queda limitada a estadísticas del sitio: no activamos remarketing, publicidad personalizada, Google Signals ni seguimiento publicitario.',
          'Google Analytics puede guardar una cookie (por ejemplo _ga) en tu navegador para distinguir visitas. No le enviamos tu nombre, correo, teléfono, mensajes ni el contenido de los formularios.',
          'Podés aceptar o rechazar esa medición, y cambiar de idea después, desde el aviso o el enlace «Cookies» del pie. Esa elección es independiente de las autorizaciones de los formularios de contacto y de registro de interés.',
          'Si rechazás, no cargamos la etiqueta de Google ni enviamos eventos. Los parámetros de campaña que guardamos junto con un formulario, cuando lo enviás, no dependen de esta medición.',
        ],
      },
      {
        title: 'Tus derechos',
        body: [
          'Podés solicitar el acceso, la rectificación o la supresión de tus datos, y retirar cualquiera de tus autorizaciones en cualquier momento, escribiéndonos al correo de contacto de este sitio.',
          'La Agencia de Acceso a la Información Pública (AAIP) es el órgano de control de la Ley 25.326 y atiende las denuncias y reclamos por incumplimientos de la normativa de protección de datos personales.',
        ],
      },
    ],
  },
} as const;
