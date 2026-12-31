// Videoteca de la Regional 15.
//
// El orden de la lista no manda: VideoGallery ordena por `fecha` de más
// reciente a más antigua. Así, cuando se agregue un video nuevo, basta con
// ponerle su fecha para que aparezca primero.

export interface VideoItem {
  id: string
  src: string
  poster?: string
  titulo: string
  descripcion: string
  fecha?: string
  orientacion?: 'vertical' | 'horizontal'
}

export const videos: VideoItem[] = [
  {
    id: 'vid-premio-prece-2025-regional15',
    src: '/assets/videos/premio-prece-2025-regional15.mp4',
    poster: '/assets/videos/posters/premio-prece-2025-regional15.jpg',
    titulo: 'Regional 15 recibe el reconocimiento del PRECE 2025',
    descripcion: 'Entrega del reconocimiento del Premio a la Calidad Educativa (PRECE) 2025, categoría Medalla de Bronce, a la Dirección Regional de Educación 15, Santo Domingo III.',
    fecha: '2026-12-31',
    orientacion: 'horizontal',
  },
  {
    id: 'vid-acuerdo-regional15-zoodom-2026',
    src: '/assets/videos/acuerdo-regional15-zoodom-2026.mp4',
    poster: '/assets/videos/posters/acuerdo-regional15-zoodom-2026.jpg',
    titulo: 'Regional 15 de Educación y ZOODOM firman acuerdo para fortalecer la educación ambiental',
    descripcion: 'El director regional Eddy Chávez Placencio y el director general del Zoológico Nacional, Nayib Aude, firman el acuerdo de colaboración interinstitucional.',
    fecha: '2026-12-20',
    orientacion: 'vertical',
  },
  {
    id: 'vid-jornada-limpieza-playas-2026',
    src: '/assets/videos/jornada-limpieza-playas-2026.mp4',
    poster: '/assets/videos/posters/jornada-limpieza-playas-2026.jpg',
    titulo: 'Jornada de limpieza de playas: la Regional 15 predica con el ejemplo',
    descripcion: 'El director regional Eddy Chávez, junto a técnicos y personal administrativo, participó en la jornada de limpieza de playas para promover la conciencia ambiental y la responsabilidad social.',
    fecha: '2026-12-14',
    orientacion: 'vertical',
  },
  {
    id: 'vid-rally-regional-ecologico-2026',
    src: '/assets/videos/rally-regional-ecologico-2026.mp4',
    poster: '/assets/videos/posters/rally-regional-ecologico-2026.jpg',
    titulo: '5.º Rally Regional Ecológico y Cultural: la aventura del conocimiento está en marcha',
    descripcion: 'Estudiantes de la Regional 15 recorren las estaciones del rally, superan retos y ponen a prueba sus conocimientos sobre las especies endémicas e introducidas y la riqueza ecológica y cultural del país.',
    fecha: '2026-12-10',
    orientacion: 'vertical',
  },
  {
    id: 'vid-dia-de-la-familia-2026',
    src: '/assets/videos/dia-de-la-familia.mp4',
    poster: '/assets/videos/posters/dia-de-la-familia.jpg',
    titulo: '¡Celebramos el Día de la Familia en el Politécnico Madre Rafaela Ybarra!',
    descripcion: 'Familias, estudiantes y docentes compartieron una jornada de integración y convivencia que resalta el papel de la familia en la formación académica y humana.',
    fecha: '2026-11-23',
    orientacion: 'horizontal',
  },
  {
    id: 'vid-2026-11-12-1',
    src: '/assets/videos/novedades-2026-11-12-1.mp4',
    poster: '/assets/videos/posters/novedades-2026-11-12-1.jpg',
    titulo: 'Novedades de la Regional 15: mensaje y recorrido institucional',
    descripcion: 'Un recorrido por las instalaciones y los mensajes del equipo de la Regional 15 durante noviembre de 2026.',
    fecha: '2026-11-12',
    orientacion: 'vertical',
  },
  {
    id: 'vid-2026-11-12-2',
    src: '/assets/videos/novedades-2026-11-12-2.mp4',
    poster: '/assets/videos/posters/novedades-2026-11-12-2.jpg',
    titulo: 'Inducción de la plataforma Edyntra al equipo regional',
    descripcion: 'Jornada de inducción y acompañamiento para el uso de la plataforma Edyntra en los procesos de la Regional 15.',
    fecha: '2026-11-12',
    orientacion: 'vertical',
  },
  {
    id: 'vid-complejo-pedro-martinez',
    src: '/assets/videos/complejo-pedro-martinez-inauguracion.mp4',
    poster: '/assets/videos/posters/complejo-pedro-martinez-inauguracion.jpg',
    titulo: 'Inauguración del Complejo Educativo y Deportivo Pedro Martínez',
    descripcion: 'Autoridades, estudiantes y comunidad educativa durante el acto inaugural del Complejo Educativo y Deportivo Pedro Martínez.',
    fecha: '2026-10-01',
  },
  {
    id: 'vid-huertos-escolares',
    src: '/assets/videos/huertos-escolares.mp4',
    poster: '/assets/videos/posters/huertos-escolares.jpg',
    titulo: 'Huertos escolares: aprendizaje y sostenibilidad',
    descripcion: 'Estudiantes y docentes comparten cómo los huertos escolares fortalecen el aprendizaje y el cuidado del medio ambiente.',
    fecha: '2026-09-16',
  },
  {
    id: 'vid-inauguracion-huerto-costa-rica',
    src: '/assets/videos/inauguracion-huerto-costa-rica.mp4',
    poster: '/assets/videos/posters/inauguracion-huerto-costa-rica.jpg',
    titulo: 'Inauguración del huerto escolar de la Escuela Primaria de Costa Rica',
    descripcion: 'Apertura de un nuevo espacio de aprendizaje ambiental en la Escuela Primaria de Costa Rica.',
    fecha: '2026-09-16',
  },
  {
    id: 'vid-reconocimiento-huertos',
    src: '/assets/videos/reconocimiento-estudiantes-destacadas-huertos.mp4',
    poster: '/assets/videos/posters/reconocimiento-estudiantes-destacadas-huertos.jpg',
    titulo: 'Reconocimiento a estudiantes destacadas en los huertos escolares',
    descripcion: 'Estudiantes de la Regional 15 reciben reconocimiento por su compromiso con los huertos escolares.',
    fecha: '2026-09-16',
  },
  {
    id: 'vid-188-cdn',
    src: '/assets/videos/188.mp4',
    poster: '/assets/videos/posters/188.jpg',
    titulo: 'Entrevista en CDN: regreso a clases y novedades de la Regional 15',
    descripcion: 'La Regional 15 presenta los avances del regreso a clases y las novedades del año escolar 2026-2027.',
    fecha: '2026-09-01',
  },
  {
    id: 'vid-primera-semana',
    src: '/assets/videos/primera-semana-de-clase.mp4',
    poster: '/assets/videos/posters/primera-semana-de-clase.jpg',
    titulo: 'Primera semana de clases: alegría y compromiso',
    descripcion: 'Estudiantes, docentes y familias vivieron una primera semana de clases llena de entusiasmo y esperanza.',
    fecha: '2026-08-30',
  },
  {
    id: 'vid-ano-escolar-cuenta-regresiva',
    src: '/assets/videos/video-ano-escolar-2026.mp4',
    poster: '/assets/videos/posters/video-ano-escolar-2026.jpg',
    titulo: 'La cuenta regresiva para el inicio del año escolar 2026-2027',
    descripcion: 'La comunidad educativa se prepara para recibir un nuevo año escolar en la Regional 15.',
    fecha: '2026-08-30',
  },
  {
    id: 'vid-sheila-esther',
    src: '/assets/videos/ano-escolar-1505-estudiante-sheila-esther.mp4',
    poster: '/assets/videos/posters/ano-escolar-1505-estudiante-sheila-esther.jpg',
    titulo: 'Año escolar 1505: testimonio de la estudiante Sheila Esther',
    descripcion: 'Sheila Esther, estudiante del Distrito 15-05, comparte su experiencia al inicio del año escolar 2026-2027.',
    fecha: '2026-08-30',
  },
  {
    id: 'vid-dinamica-mochila',
    src: '/assets/videos/dinamica-1-que-hay-en-tu-mochila.mp4',
    poster: '/assets/videos/posters/dinamica-1-que-hay-en-tu-mochila.jpg',
    titulo: 'Dinámica #1: ¿Qué hay en tu mochila?',
    descripcion: 'Una actividad lúdica para conocer a los estudiantes y empezar el año escolar con buen ánimo.',
    fecha: '2026-08-30',
  },
  {
    id: 'vid-prepara-sabatino',
    src: '/assets/videos/video-prepara.mp4',
    poster: '/assets/videos/posters/video-prepara.jpg',
    titulo: 'Prepara Sabatino: bienvenida al año escolar 2026-2027',
    descripcion: 'El Centro Educativo Benito Juárez da la bienvenida a las familias del programa Prepara Sabatino.',
    fecha: '2026-08-30',
  },
  {
    id: 'vid-inscripcion',
    src: '/assets/videos/Incripcion.mp4',
    poster: '/assets/videos/posters/Incripcion.jpg',
    titulo: 'Invitación al proceso de inscripción del año escolar',
    descripcion: 'El director regional invita a las familias a completar el proceso de inscripción y asegurar el cupo de sus hijos.',
    fecha: '2026-07-01',
  },
]
