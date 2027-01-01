export interface ModuleGuideStep {
  title: string
  text: string
  /** Selector del elemento de la pagina que se resalta en este paso. */
  target?: string
}

export interface ModuleGuideDef {
  id: string
  path: string
  module: string
  steps: ModuleGuideStep[]
}

// Guias interactivas por modulo. Cada paso resalta y desplaza la vista al
// elemento indicado. Se muestran una sola vez y el usuario puede omitirlas;
// desde el pie de pagina puede volver a abrir la guia del modulo.
export const MODULE_GUIDES: ModuleGuideDef[] = [
  {
    id: 'inicio',
    path: '/',
    module: 'Inicio',
    steps: [
      {
        title: 'Contenido reciente',
        text: 'Aquí se muestran las noticias, fotos y videos más recientes de la Regional 15.',
        target: '.hero-art',
      },
      {
        title: 'Busca tu centro o servicio',
        text: 'Usa estos accesos rápidos para explorar el mapa, consultar cupos, buscar un centro o solicitar servicios.',
        target: '.quick-links',
      },
      {
        title: 'Datos oficiales',
        text: 'Desde esta tarjeta entras al Observatorio Educativo, con matrícula, centros por distrito y mapa escolar.',
        target: '.quick-card[href="/estadisticas"]',
      },
      {
        title: 'Guarda tu centro o distrito',
        text: 'Con Mi Centro puedes elegir tu centro educativo o distrito y ver contenido relacionado. Se guarda solo en este dispositivo.',
        target: '.mi-centro-fab',
      },
    ],
  },
  {
    id: 'mapa',
    path: '/mapa',
    module: 'Mapa de centros',
    steps: [
      {
        title: 'Filtra el mapa',
        text: 'Usa estos controles para buscar por nombre o código y filtrar por distrito, nivel, tipo, matrícula o turno.',
        target: '.mapa-controles',
      },
      {
        title: 'Explora los puntos',
        text: 'Aquí está el mapa: toca un punto para ver la ficha del centro o selecciona varios para compararlos.',
        target: '.mapa-lienzo',
      },
      {
        title: 'Cerca de ti',
        text: 'Con este botón puedes ordenar los centros por distancia a tu ubicación actual.',
        target: '.mapa-cerca-btn',
      },
    ],
  },
  {
    id: 'buscar-centro',
    path: '/buscar-centro',
    module: 'Buscar centro',
    steps: [
      {
        title: 'Busca o combina filtros',
        text: 'Escribe el nombre, código SIGERD o sector y combina distrito, tipo, estado y orden en estos filtros.',
        target: '.buscar-centro-filtros',
      },
      {
        title: 'Revisa cada centro',
        text: 'Cada tarjeta muestra la matrícula y las secciones oficiales 2026-2027; abre la ficha para ver más detalles.',
        target: '.buscar-centro-grid',
      },
    ],
  },
  {
    id: 'noticias',
    path: '/noticias',
    module: 'Noticias',
    steps: [
      {
        title: 'Busca y filtra noticias',
        text: 'Escribe una palabra clave y filtra por categoría, fecha o antigüedad. La lista se actualiza al instante.',
        target: '.noticias-toolbar',
      },
      {
        title: 'Revisa los resultados',
        text: 'Aquí aparecen las noticias que coinciden con tu búsqueda y los filtros seleccionados.',
        target: '.noticias-grid',
      },
      {
        title: 'Abre y comparte',
        text: 'Toca una tarjeta para leer la noticia completa y usa Compartir o WhatsApp.',
        target: '.news-card-v3',
      },
    ],
  },
  {
    id: 'estadisticas',
    path: '/estadisticas',
    module: 'Observatorio Educativo',
    steps: [
      {
        title: 'Filtra por distrito y nivel',
        text: 'Usa estos filtros para actualizar las cifras principales y las gráficas de matrícula.',
        target: '.obs-filters',
      },
      {
        title: 'Despliega los centros educativos',
        text: 'En Estudiantes por distrito, toca un distrito para ver sus centros educativos y buscar por nombre o código.',
        target: '.obs-acc-item',
      },
      {
        title: 'Explora el mapa escolar',
        text: 'Aquí está el mapa escolar interactivo para ubicar centros, filtrar por distrito o tipo y comparar hasta tres centros.',
        target: '.obs-map-card .mapa-lienzo',
      },
    ],
  },
  {
    id: 'accesibilidad',
    path: '/accesibilidad',
    module: 'Accesibilidad',
    steps: [
      {
        title: 'Abre las opciones',
        text: 'Este botón flotante abre el panel de accesibilidad en cualquier página del portal.',
        target: '.accw-float',
      },
      {
        title: 'Perfiles y ajustes',
        text: 'En el panel encontrarás perfiles rápidos, ajustes de contraste, lectura, movimiento y navegación.',
        target: '#funciones-widget',
      },
      {
        title: 'Atajo de teclado',
        text: 'Recuerda que también puedes abrir o cerrar el panel con la combinación Alt + A.',
        target: '.accw-float',
      },
    ],
  },
  {
    id: 'cupos',
    path: '/cupos',
    module: 'Cupos escolares',
    steps: [
      {
        title: 'Mira el video',
        text: 'Usa las flechas para recorrer los videos informativos sobre cupos y el año escolar.',
        target: '.cupos-video-wrap',
      },
      {
        title: 'Consulta la información',
        text: 'Aquí se muestran los detalles y las garantías del proceso de cupos escolares.',
        target: '.cupos-content',
      },
      {
        title: 'Solicita tu cupo',
        text: 'Pulsa este botón para abrir el formulario de solicitud de cupo.',
        target: '.cupos-btn',
      },
    ],
  },
  {
    id: 'servicios',
    path: '/servicios',
    module: 'Servicios',
    steps: [
      {
        title: 'Explora servicios y áreas',
        text: 'Cada tarjeta presenta un servicio educativo o un área administrativa disponible.',
        target: 'main > section:nth-of-type(2) .anchor-card',
      },
      {
        title: 'Contáctanos',
        text: 'Si necesitas orientación sobre un servicio, usa este botón para ir al formulario de contacto.',
        target: 'main a.hero-btn-primary',
      },
    ],
  },
  {
    id: 'programas',
    path: '/programas',
    module: 'Programas',
    steps: [
      {
        title: 'Programas destacados',
        text: 'Aquí se presentan PRECE, la Gala Regional de Artes, ExpoFeria y los demás programas educativos.',
        target: '.anchor-card',
      },
      {
        title: 'Solicita información',
        text: 'Usa este botón para comunicarte con la Regional 15 si deseas más información sobre un programa.',
        target: 'main a.hero-btn-primary',
      },
    ],
  },
  {
    id: 'eventos',
    path: '/eventos',
    module: 'Eventos',
    steps: [
      {
        title: 'Actividades y logros',
        text: 'Aquí se listan las iniciativas y los eventos institucionales más recientes.',
        target: '.eventos-page-grid',
      },
      {
        title: 'Revisa cada evento',
        text: 'Cada tarjeta muestra el tipo de actividad, la fecha y una descripción del evento.',
        target: '.event-card-v2',
      },
    ],
  },
  {
    id: 'calendario',
    path: '/calendario',
    module: 'Calendario',
    steps: [
      {
        title: 'Navega por mes y filtra',
        text: 'Usa las flechas para cambiar de mes y los filtros para ver todas las efemérides dominicanas o solo las actividades.',
        target: '#calendario .calendar-wrap',
      },
      {
        title: 'Consulta los eventos',
        text: 'Toca un día para ver sus efemérides y actividades, o revisa la lista de efemérides del mes debajo del calendario.',
        target: '#calendario .calendar-grid',
      },
    ],
  },
  {
    id: 'galeria',
    path: '/galeria',
    module: 'Galería',
    steps: [
      {
        title: 'Recorre la galería',
        text: 'Aquí se reúnen las fotos y los videos de las actividades de la Regional 15.',
        target: '.galeria-page-grid',
      },
      {
        title: 'Amplía una imagen',
        text: 'Toca cualquier imagen para verla en grande y usa las flechas del visor para avanzar.',
        target: '.galeria-page-card',
      },
    ],
  },
  {
    id: 'contacto',
    path: '/contacto',
    module: 'Contacto',
    steps: [
      {
        title: 'Datos y ubicación',
        text: 'Aquí encuentras los teléfonos, el correo, la dirección y el horario de atención.',
        target: '.contact-info',
      },
      {
        title: 'Escríbenos',
        text: 'Usa este formulario para enviar tus consultas o solicitudes.',
        target: '#contact-form',
      },
    ],
  },
  {
    id: 'transparencia',
    path: '/transparencia',
    module: 'Transparencia',
    steps: [
      {
        title: 'Aviso de mantenimiento',
        text: 'En esta sección se informa el estado de los informes y del POA de la Regional 15.',
        target: '.transp-mantenimiento',
      },
      {
        title: 'Solicitudes de información',
        text: 'Desde este acceso puedes ir al portal SAIP para solicitar información pública.',
        target: 'a[href="https://saip.gob.do/"]',
      },
    ],
  },
  {
    id: 'distritos',
    path: '/distritos',
    module: 'Distritos',
    steps: [
      {
        title: 'Los seis distritos',
        text: 'Aquí se muestran los seis distritos educativos que conforman la Regional 15.',
        target: '.org-children',
      },
      {
        title: 'Consulta sus centros',
        text: 'Usa el botón de cada distrito para abrir su información y el listado de centros educativos.',
        target: '.org-btn',
      },
    ],
  },
  {
    id: 'director',
    path: '/director',
    module: 'Director regional',
    steps: [
      {
        title: 'Semblanza',
        text: 'Esta sección presenta la trayectoria y los datos del director regional, Eddy Chávez Placencio.',
        target: '.director-section',
      },
      {
        title: 'Trayectoria y mensajes',
        text: 'Explora aquí la trayectoria profesional completa y los mensajes institucionales.',
        target: '.tabs-header',
      },
    ],
  },
  {
    id: 'nosotros',
    path: '/nosotros',
    module: 'Nosotros',
    steps: [
      {
        title: 'Quiénes somos',
        text: 'Aquí se presentan la misión, la visión y los valores de la Regional 15.',
        target: 'main > section:nth-of-type(2)',
      },
      {
        title: 'Dirección regional',
        text: 'En esta sección se destaca la dirección regional y su equipo.',
        target: 'main > section:nth-of-type(3)',
      },
    ],
  },
  {
    id: 'catalogos',
    path: '/catalogos',
    module: 'Catálogos',
    steps: [
      {
        title: 'Documentos por categoría',
        text: 'Aquí se agrupan los catálogos, manuales y documentos institucionales disponibles.',
        target: '.badge-grid',
      },
      {
        title: 'Abrir un documento',
        text: 'Toca cualquier tarjeta para abrir el visor del documento o descargarlo.',
        target: '.catalogo-card',
      },
    ],
  },
  {
    id: 'medio-ambiente',
    path: '/medio-ambiente',
    module: 'Medio Ambiente',
    steps: [
      {
        title: 'Huertos y jornadas',
        text: 'Esta sección presenta el compromiso ambiental y los huertos escolares de la Regional 15.',
        target: 'main > section:nth-of-type(2)',
      },
      {
        title: 'Videos y galería',
        text: 'Aquí puedes ver los videos, la galería de huertos y los reconocimientos recibidos.',
        target: '.video-player-container',
      },
    ],
  },
]

export function guideForPath(pathname: string | null | undefined): ModuleGuideDef | undefined {
  if (!pathname) return undefined
  const normalizado = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return MODULE_GUIDES.find(guide => guide.path === normalizado)
}
