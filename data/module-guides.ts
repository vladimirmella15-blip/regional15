export interface ModuleGuideStep {
  title: string
  text: string
}

export interface ModuleGuideDef {
  id: string
  path: string
  module: string
  steps: ModuleGuideStep[]
}

// Guias breves por modulo. Se muestran una sola vez y el usuario puede
// omitirlas; desde el pie de pagina puede volver a abrir la guia del modulo.
export const MODULE_GUIDES: ModuleGuideDef[] = [
  {
    id: 'inicio',
    path: '/',
    module: 'Inicio',
    steps: [
      {
        title: 'Contenido reciente',
        text: 'En la portada encontrarás las noticias, fotos y videos más recientes de la Regional 15.',
      },
      {
        title: 'Busca tu centro o servicio',
        text: 'Usa los accesos rápidos para explorar el mapa de centros, consultar cupos, buscar un centro o solicitar servicios.',
      },
      {
        title: 'Datos oficiales',
        text: 'En el Observatorio Educativo puedes consultar la matrícula y los centros de la Regional 15 por distrito y nivel, con mapa escolar incluido.',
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
        text: 'Usa los filtros de distrito, nivel, tipo o matrícula para mostrar solo los centros que te interesan.',
      },
      {
        title: 'Busca o toca un punto',
        text: 'Escribe un nombre, sector o código SIGERD, o toca un punto del mapa para ver la ficha del centro.',
      },
      {
        title: 'Cerca de ti y compartir',
        text: 'Activa Cerca de mí para ordenar los centros por distancia o comparte el mapa con los filtros aplicados.',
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
        text: 'Escribe el nombre, código SIGERD o sector y combina distrito, tipo, estado y orden de los resultados.',
      },
      {
        title: 'Revisa cada centro',
        text: 'Cada tarjeta muestra la matrícula y las secciones oficiales 2026-2027; abre la ficha para ver más detalles.',
      },
    ],
  },
  {
    id: 'noticias',
    path: '/noticias',
    module: 'Noticias',
    steps: [
      {
        title: 'Últimas noticias',
        text: 'Las noticias más recientes aparecen primero en el listado.',
      },
      {
        title: 'Abre y comparte',
        text: 'Entra a cada noticia para leerla completa y usa el botón Compartir para enviarla por WhatsApp o copiar el enlace.',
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
        text: 'Combina los filtros para actualizar las cifras principales y las gráficas de matrícula.',
      },
      {
        title: 'Despliega los centros educativos',
        text: 'En Estudiantes por distrito, toca un distrito para ver sus centros educativos, buscar por nombre o código y consultar la matrícula por nivel.',
      },
      {
        title: 'Explora el mapa escolar',
        text: 'Desliza hasta el mapa escolar interactivo para ubicar centros, filtrar por distrito o tipo y comparar hasta tres centros.',
      },
    ],
  },
  {
    id: 'accesibilidad',
    path: '/accesibilidad',
    module: 'Accesibilidad',
    steps: [
      {
        title: 'Perfiles rápidos',
        text: 'En el botón flotante de accesibilidad puedes activar perfiles para baja visión, lectura fácil o movimiento reducido.',
      },
      {
        title: 'Ajustes personalizados',
        text: 'Combina opciones de contraste, texto, lectura, movimiento y navegación según tus necesidades.',
      },
      {
        title: 'Lectura en voz alta',
        text: 'Escucha la página y ajusta la velocidad de la voz. También puedes abrir el panel con Alt + A.',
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
        text: 'En la sección de cupos puedes ver los videos informativos con las flechas laterales.',
      },
      {
        title: 'Consulta la información',
        text: 'Revisa los detalles y las garantías del proceso de cupos escolares.',
      },
      {
        title: 'Solicita tu cupo',
        text: 'Pulsa el botón Solicitar mi cupo para abrir el formulario de solicitud.',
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
        text: 'Navega por los servicios educativos y las áreas administrativas disponibles.',
      },
      {
        title: 'Encuentra lo que necesitas',
        text: 'Cada tarjeta indica el servicio, cómo contactarte y los enlaces relacionados.',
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
        text: 'Conoce PRECE, la Gala Regional de Artes, ExpoFeria y los programas educativos de la Regional 15.',
      },
      {
        title: 'Enlaces e información',
        text: 'Accede a las plataformas institucionales o solicita más información desde el botón de contacto.',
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
        text: 'Consulta las iniciativas y los eventos institucionales más recientes de la Regional 15.',
      },
      {
        title: 'Revisa cada evento',
        text: 'Usa las tarjetas para conocer la fecha y la descripción de cada actividad.',
      },
    ],
  },
  {
    id: 'calendario',
    path: '/calendario',
    module: 'Calendario',
    steps: [
      {
        title: 'Navega por mes',
        text: 'Usa las flechas para cambiar de mes o el botón Hoy para volver a la fecha actual.',
      },
      {
        title: 'Consulta los eventos',
        text: 'Selecciona un día para ver sus actividades y revisa abajo los próximos eventos.',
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
        text: 'Explora las fotos y los videos de las actividades de la Regional 15.',
      },
      {
        title: 'Amplía una imagen',
        text: 'Toca una imagen para verla en grande y usa las flechas para avanzar o cerrar.',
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
        text: 'Encuentra los teléfonos, el correo y la dirección de la Regional 15.',
      },
      {
        title: 'Escríbenos',
        text: 'Usa el formulario para enviar tus consultas o solicitudes.',
      },
    ],
  },
  {
    id: 'transparencia',
    path: '/transparencia',
    module: 'Transparencia',
    steps: [
      {
        title: 'Acceso a la información',
        text: 'Consulta los documentos y enlaces oficiales del portal de transparencia.',
      },
      {
        title: 'Solicitudes',
        text: 'Usa el Portal MINERD, SAIP o escribe a contacto@regional15.edu.do para solicitar información pública.',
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
        text: 'Conoce los seis distritos educativos que conforman la Regional 15.',
      },
      {
        title: 'Datos por distrito',
        text: 'Revisa la información de centros y matrícula correspondiente a cada distrito.',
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
        text: 'Conoce la trayectoria profesional del director regional, Eddy Chávez Placencio.',
      },
      {
        title: 'Mensajes y frases',
        text: 'Revisa sus mensajes y frases institucionales.',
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
        text: 'Conoce la misión, la visión y los valores de la Regional 15.',
      },
      {
        title: 'Estructura y programas',
        text: 'Revisa el organigrama, la dirección regional y las iniciativas educativas.',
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
        text: 'Explora los catálogos, manuales y documentos institucionales disponibles.',
      },
      {
        title: 'Abrir un documento',
        text: 'Toca un documento para verlo o descargarlo.',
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
        text: 'Conoce el programa de educación ambiental y los huertos escolares de la Regional 15.',
      },
      {
        title: 'Videos y galería',
        text: 'Mira los videos, la galería de huertos y los reconocimientos recibidos.',
      },
    ],
  },
]

export function guideForPath(pathname: string | null | undefined): ModuleGuideDef | undefined {
  if (!pathname) return undefined
  const normalizado = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return MODULE_GUIDES.find(guide => guide.path === normalizado)
}
