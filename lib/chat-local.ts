// Respuestas locales del chatbot de la Regional 15.
//
// Funciona sin clave de IA: usa el indice real de centros educativos, las
// preguntas frecuentes y el contenido publicado (servicios, programas,
// noticias, eventos). Si hay AI_API_KEY configurada, /api/chat intenta primero
// el modelo y usa esto como respaldo cuando falla.

import faqData from '@/data/faq'
import { getContent } from '@/lib/content'
import {
  buscarCentro,
  buscarCentros,
  estadisticas,
  totalCentros,
  type CentroIndice,
} from '@/lib/centros-index'
import { normalizar } from '@/lib/texto'

const BASE = 'https://www.regional15.edu.do'
const fmt = (n: number) => n.toLocaleString('es-DO')

const DISTRITOS = [
  { codigo: '15-01', nombre: 'Los Alcarrizos', claves: ['15-01', '1501', 'los alcarrizos', 'alcarrizos'] },
  { codigo: '15-02', nombre: 'Santo Domingo Centro', claves: ['15-02', '1502', 'santo domingo centro', 'distrito nacional'] },
  { codigo: '15-03', nombre: 'Santo Domingo Sur-Central', claves: ['15-03', '1503', 'sur-central', 'sur central'] },
  { codigo: '15-04', nombre: 'Santo Domingo Noroeste', claves: ['15-04', '1504', 'noroeste', 'cristo rey'] },
  { codigo: '15-05', nombre: 'Herrera', claves: ['15-05', '1505', 'herrera'] },
  { codigo: '15-06', nombre: 'Pedro Brand', claves: ['15-06', '1506', 'pedro brand'] },
]

const STOP_WORDS = new Set([
  'centro', 'centros', 'colegio', 'colegios', 'escuela', 'escuelas', 'liceo', 'liceos',
  'instituto', 'institutos', 'academia', 'academias', 'educativo', 'educativos', 'educativa',
  'publico', 'publicos', 'publica', 'publicas', 'privado', 'privados', 'privada', 'privadas',
  'semioficial', 'semioficiales', 'nivel', 'niveles', 'que', 'cual', 'cuales', 'como', 'donde',
  'hay', 'dame', 'muestra', 'muestrame', 'busca', 'buscar', 'lista', 'listado', 'sobre', 'para',
  'por', 'favor', 'me', 'puedes', 'decir', 'informacion', 'datos', 'dato', 'tienes', 'tiene',
  'hay', 'son', 'los', 'las', 'del', 'una', 'unos', 'unas', 'por', 'con', 'sin', 'mas', 'muy',
  'algunos', 'algunas', 'quiero', 'necesito', 'saber', 'ver', 'en', 'de', 'la', 'el', 'un', 'una',
  'es', 'y', 'o', 'a', 'al', 'se', 'su', 'sus', 'lo', 'le', 'les', 'mi', 'mis', 'tu', 'tus',
  'cuantos', 'cuantas', 'cuanto', 'cuanta', 'cantidad', 'total', 'regional', '15', 'santo',
  'domingo', 'zona', 'zonal', 'sector', 'barrio', 'cerca', 'cercanos', 'cercanas', 'grandes',
  'pequenos', 'pequenas', 'adultos', 'inicial', 'primaria', 'secundaria', 'tecnico', 'tecnica',
  'politecnico', 'politecnicos', 'preescolar', 'bachillerato', 'basica', 'educacion',
  'estudiante', 'estudiantes', 'alumno', 'alumnos', 'alumnas', 'docente', 'docentes',
  'seccion', 'secciones', 'servicio', 'servicios', 'programa', 'programas', 'noticia',
  'noticias', 'evento', 'eventos', 'ultima', 'ultimas', 'ultimo', 'ultimos', 'reciente',
  'recientes', 'novedad', 'novedades',
])

function datosContenido() {
  try {
    return getContent()
  } catch {
    return null
  }
}

function esSaludo(q: string) {
  return /^(hola+|buen(os|as)|buen dia|saludos|hey|que tal)(\b|[!,.])/.test(q.trim())
}

function detectarDistrito(q: string) {
  for (const d of DISTRITOS) {
    if (d.claves.some(c => q.includes(c))) return d
  }
  return null
}

function detectarNivel(q: string): string | null {
  if (/\b(liceo|liceos|secundaria|secundarias|bachillerato|politecnico|politecnicos)\b/.test(q)) return 'Secundaria'
  if (/\b(tecnico|tecnica|tecnico-profesional)\b/.test(q)) return 'tecnico'
  if (/\b(adultos|adulto|basica de adultos)\b/.test(q)) return 'adultos'
  if (/\b(inicial|preescolar|kinder)\b/.test(q)) return 'Inicial'
  if (/\bprimaria|primarias\b/.test(q)) return 'Primaria'
  return null
}

function detectarTipo(q: string): string | null {
  if (/\bprivad[oa]s?\b/.test(q)) return 'Privado'
  if (/\bpublic[oa]s?\b/.test(q)) return 'Público'
  if (/\bsemioficial(es)?\b/.test(q)) return 'Semioficial'
  return null
}

function terminosRestantes(q: string) {
  return q
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2 && !STOP_WORDS.has(t))
}

function nivelExactoParaEstadistica(nivel: string | null) {
  if (!nivel) return undefined
  if (nivel === 'Inicial') return 'Inicial'
  if (nivel === 'Primaria') return 'Primaria'
  if (nivel === 'Secundaria') return 'Secundaria'
  if (nivel === 'adultos') return 'Educación de Adultos'
  return undefined
}

function formatoFicha(c: CentroIndice) {
  const lineas = [
    `- Nombre: ${c.nombre}`,
    `- Código SIGERD: ${c.codigo}`,
    `- Nivel: ${c.nivel || 'No especificado'}`,
    `- Tipo: ${c.tipo}`,
    `- Distrito: ${c.distrito} ${c.distritoNombre}`,
  ]
  if (c.sector) lineas.push(`- Sector: ${c.sector}`)
  if (c.direccion) lineas.push(`- Dirección: ${c.direccion}`)
  if (c.matricula != null) lineas.push(`- Matrícula: ${fmt(c.matricula)} estudiantes${c.periodo ? ` (${c.periodo})` : ''}`)
  if (c.secciones != null) lineas.push(`- Secciones: ${c.secciones}`)
  return `${lineas.join('\n')}\n\nPuedes ubicarlo en el mapa: ${BASE}/mapa`
}

function formatearListaCentros(lista: CentroIndice[]) {
  return lista
    .map(c => {
      const extras = [`código ${c.codigo}`, c.nivel || 'nivel no especificado', c.tipo, c.distritoNombre]
      if (c.sector) extras.push(`sector ${c.sector}`)
      if (c.matricula != null) extras.push(`${fmt(c.matricula)} estudiantes`)
      return `- ${c.nombre} (${extras.join(', ')})`
    })
    .join('\n')
}

function responderEstadisticas(distrito: { codigo: string; nombre: string } | null, nivel: string | null, tipo: string | null) {
  const data = datosContenido()
  const cfg = data?.config?.stats

  if (!distrito && !nivel && !tipo) {
    const centros = cfg?.centros_total ?? totalCentros()
    const estudiantes = cfg?.estudiantes_total
    const textoEst = estudiantes ? ` y ${fmt(estudiantes)} estudiantes` : ''
    return `La Regional 15 tiene ${fmt(centros)} centros educativos${textoEst} distribuidos en 6 distritos educativos.\n\nPuedes buscar un centro en ${BASE}/buscar-centro o verlos en el mapa: ${BASE}/mapa`
  }

  const e = estadisticas({
    distrito: distrito?.codigo,
    nivel: nivelExactoParaEstadistica(nivel),
    tipo: tipo || undefined,
  })
  const filtros: string[] = []
  if (distrito) filtros.push(`en ${distrito.nombre}`)
  if (nivel) filtros.push(`de nivel ${nivel}`)
  if (tipo) filtros.push(`del tipo ${tipo}`)
  const donde = filtros.length ? ` ${filtros.join(', ')}` : ''

  if (e.centros === 0) {
    return `No encontré centros${donde} con los datos disponibles. Prueba con otro filtro en ${BASE}/buscar-centro`
  }

  return `Según el directorio de la Regional 15 hay ${fmt(e.centros)} centros${donde}, con una matrícula de ${fmt(e.total_matricula)} estudiantes.\n\nPuedes ver el listado completo en ${BASE}/buscar-centro o en el mapa: ${BASE}/mapa`
}

function responderCentros(q: string, original: string): string | null {
  const codigo = original.match(/\b(\d{5})\b/)
  if (codigo) {
    const c = buscarCentro(codigo[1])
    if (!c) return `No encontré un centro con el código SIGERD ${codigo[1]}. Verifica que sean los 5 dígitos o búscalo por nombre en ${BASE}/buscar-centro`
    return `Encontré este centro educativo:\n${formatoFicha(c)}`
  }

  const esTemaCentros = /\b(centro|centros|colegio|colegios|escuela|escuelas|liceo|liceos|instituto|institutos|academia|academias|matricula|estudiantes|alumnos|docentes|secciones)\b/.test(q)
  const quiereEstadistica = /\b(cuantos|cuantas|cuanto|cuanta|cantidad|total|estadistica|estadisticas|resumen)\b/.test(q)
  if (!esTemaCentros && !quiereEstadistica) return null

  const distrito = detectarDistrito(q)
  const nivel = detectarNivel(q)
  const tipo = detectarTipo(q)
  let tokens = terminosRestantes(q)
  // Quitar nombres de distritos ya detectados de los terminos de busqueda.
  if (distrito) {
    const claves = new Set(distrito.claves.flatMap(c => c.split(/[^a-z0-9]+/)).filter(Boolean))
    tokens = tokens.filter(t => !claves.has(t))
  }
  const termino = tokens.join(' ')

  if (quiereEstadistica && !termino) {
    return responderEstadisticas(distrito, nivel, tipo)
  }

  const base = {
    distrito: distrito?.codigo,
    nivel: nivel || undefined,
    tipo: tipo || undefined,
    texto: termino || undefined,
    limite: 8,
  }
  let lista = buscarCentros(base)
  if (lista.length === 0 && base.nivel) lista = buscarCentros({ ...base, nivel: undefined })
  if (lista.length === 0 && base.texto) lista = buscarCentros({ ...base, texto: undefined })

  if (lista.length === 0) {
    return `No encontré centros educativos con esos criterios. Puedes intentar con el nombre, sector o código SIGERD en ${BASE}/buscar-centro`
  }

  const partes: string[] = []
  if (distrito) partes.push(`en ${distrito.nombre}`)
  if (nivel) partes.push(`de nivel ${nivel}`)
  if (tipo) partes.push(`del tipo ${tipo}`)
  if (termino) partes.push(`relacionados con "${termino}"`)
  const criterio = partes.length ? ` ${partes.join(', ')}` : ''

  const encabezado = termino
    ? `Encontré estos centros${criterio}:`
    : `Estos son algunos centros${criterio}:`

  return `${encabezado}\n\n${formatearListaCentros(lista)}\n\nVer todos: ${BASE}/buscar-centro\nMapa de centros: ${BASE}/mapa`
}

function buscarFaq(q: string): string | null {
  const palabras = q.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2)
  let mejor: { score: number; answer: string } | null = null

  for (const categoria of faqData) {
    for (const item of categoria.items) {
      const pregunta = normalizar(item.question)
      const respuesta = normalizar(item.answer)
      let score = 0
      if (pregunta === q) score += 100
      else if (pregunta.includes(q) || q.includes(pregunta)) score += 45
      for (const palabra of palabras) {
        if (pregunta.includes(palabra)) score += 8
        else if (respuesta.includes(palabra)) score += 3
      }
      for (const keyword of item.keywords) {
        const k = normalizar(keyword)
        if (k && (q.includes(k) || k.includes(q))) score += 10
      }
      if (!mejor || score > mejor.score) mejor = { score, answer: item.answer }
    }
  }

  return mejor && mejor.score >= 18 ? mejor.answer : null
}

export function responderLocal(pregunta: string): string {
  const q = normalizar(pregunta).trim()
  if (!q) return 'Por favor escribe tu pregunta.'

  if (esSaludo(q)) {
    return '¡Hola! Soy el asistente virtual de la Regional 15 de Educación. Puedo ayudarte con información sobre centros educativos, matrículas, servicios, programas, eventos, contacto y trámites. ¿Qué necesitas saber?'
  }

  if (/^(gracias|muchas gracias|ok gracias|perfecto gracias)/.test(q)) {
    return '¡Con mucho gusto! Si necesitas algo más sobre la Regional 15, aquí estoy para ayudarte.'
  }

  if (/\b(quien eres|que eres|como te llamas|que puedes hacer|en que me puedes ayudar)\b/.test(q)) {
    return 'Soy el asistente virtual de la Regional 15. Puedo ayudarte a buscar centros educativos por nombre, código SIGERD, distrito, nivel o sector; consultar estadísticas de matrícula; y darte información sobre servicios, programas, noticias, eventos, documentos y contacto.'
  }

  const codigo = pregunta.match(/\b(\d{5})\b/)
  if (codigo) {
    const c = buscarCentro(codigo[1])
    if (!c) return `No encontré un centro con el código SIGERD ${codigo[1]}. Verifica el código o búscalo por nombre en ${BASE}/buscar-centro`
    return `Encontré este centro educativo:\n${formatoFicha(c)}`
  }

  // Distritos (antes que la búsqueda de centros para no confundir "cuántos distritos").
  if (/\b(distritos?|distritales?)\b/.test(q) && /\b(cuantos|cuantas|cuales|lista|listado|son|tiene)\b/.test(q)) {
    return `La Regional 15 tiene 6 distritos educativos:\n${DISTRITOS.map(d => `- ${d.codigo} ${d.nombre}`).join('\n')}\n\nPuedes conocer cada uno en ${BASE}/distritos`
  }

  if (/\b(cupo|cupos|inscripcion|inscribir|inscribirme|matricular|matricula escolar)\b/.test(q)) {
    return `En la Regional 15 hay cupos para todos los estudiantes. Puedes consultar la información de cupos e inscripción en ${BASE}/cupos y buscar tu centro educativo en ${BASE}/buscar-centro`
  }

  if (/\b(salon|salon de eventos|uso del salon|solicitar salon)\b/.test(q)) {
    return `Puedes solicitar el uso del salón de eventos completando el formulario disponible en nuestra página de contacto: ${BASE}/contacto`
  }

  const respuestaCentros = responderCentros(q, pregunta)
  if (respuestaCentros) return respuestaCentros

  const data = datosContenido()
  const palabras = terminosRestantes(q)

  if (data) {
    // Servicios y áreas administrativas
    if (/\b(servicio|servicios|tramite|tramites|certificacion|certificaciones|rrhh|recursos humanos|contabilidad|finanzas|despacho|planificacion|infraestructura|tecnologia educativa|orientacion|psicologia|atencion a la comunidad)\b/.test(q)) {
      const lista = data.servicios || []
      const hallados = palabras.length
        ? lista.filter(s => palabras.some(p => normalizar(`${s.titulo} ${s.descripcion}`).includes(p)))
        : []
      if (hallados.length === 1) {
        return `${hallados[0].titulo}: ${hallados[0].descripcion}\n\nMás información y contacto: ${BASE}/servicios`
      }
      if (hallados.length > 1) {
        return `Encontré estos servicios relacionados:\n${hallados.slice(0, 6).map(s => `- ${s.titulo}: ${s.descripcion}`).join('\n')}\n\nConsulta todos los servicios en ${BASE}/servicios`
      }
      const titulos = lista.map(s => `- ${s.titulo}`).join('\n')
      return `La Regional 15 ofrece estos servicios y áreas administrativas:\n${titulos}\n\nConsulta detalles y contactos en ${BASE}/servicios y los documentos en ${BASE}/catalogos`
    }

    // Programas educativos
    if (/\b(programa|programas|prece|digitales|sigacom|edyntra|gala regional|expoferia|alimentacion escolar|educacion inclusiva|jornada extendida|club escolar)\b/.test(q)) {
      const lista = data.programas || []
      const hallados = palabras.length
        ? lista.filter(p => palabras.some(w => normalizar(`${p.titulo} ${p.descripcion}`).includes(w)))
        : []
      if (hallados.length === 1) {
        return `${hallados[0].titulo}: ${hallados[0].descripcion}\n\nMás información: ${BASE}/programas`
      }
      if (hallados.length > 1) {
        return `Encontré estos programas:\n${hallados.slice(0, 6).map(p => `- ${p.titulo}: ${p.descripcion}`).join('\n')}\n\nConsulta todos los programas en ${BASE}/programas`
      }
      return `La Regional 15 impulsa estos programas educativos:\n${lista.map(p => `- ${p.titulo}`).join('\n')}\n\nConoce todos los detalles en ${BASE}/programas`
    }

    // Noticias
    if (/\b(noticia|noticias|novedad|novedades|comunicado|comunicados|ultimas|recientes)\b/.test(q)) {
      const lista = data.noticias || []
      const temas = palabras.filter(p => !['noticia', 'noticias', 'ultima', 'ultimas', 'reciente', 'recientes', 'novedad', 'novedades'].includes(p))
      const filtradas = temas.length
        ? lista.filter(n => temas.some(t => normalizar(`${n.titulo} ${n.descripcion}`).includes(t)))
        : []
      const mostradas = (filtradas.length ? filtradas : lista.slice(0, 3)).slice(0, 3)
      if (mostradas.length === 0) {
        return `No encontré noticias sobre ese tema. Puedes ver todas las noticias en ${BASE}/noticias`
      }
      const encabezado = filtradas.length ? 'Noticias relacionadas:' : 'Últimas noticias de la Regional 15:'
      return `${encabezado}\n${mostradas.map(n => `- ${n.titulo}: ${BASE}/noticias/${n.id}`).join('\n')}\n\nTodas las noticias: ${BASE}/noticias`
    }

    // Eventos y calendario
    if (/\b(evento|eventos|calendario|actividades|proximos eventos)\b/.test(q)) {
      if (/\bcalendario\b/.test(q)) {
        return `Puedes consultar el calendario escolar y las fechas importantes en ${BASE}/calendario`
      }
      const eventos = (data.eventos || []).slice(0, 4)
      if (eventos.length === 0) {
        return `Puedes ver los eventos y actividades en ${BASE}/eventos y el calendario en ${BASE}/calendario`
      }
      return `Próximos eventos y actividades:\n${eventos.map(e => `- ${e.titulo}${e.fecha ? ` (${e.fecha})` : ''}`).join('\n')}\n\nTodos los eventos: ${BASE}/eventos\nCalendario: ${BASE}/calendario`
    }
  }

  // Contacto y datos institucionales
  if (/\b(horario|hora|abren|cierran|atienden|atencion)\b/.test(q)) {
    return 'Nuestro horario de atención es de lunes a viernes de 8:00 a.m. a 4:00 p.m., con horario extendido hasta las 6:00 p.m. Puedes contactarnos en el 809-686-3598 o en contacto@regional15.edu.do, o visitarnos en Calle Arzobispo Portes, Santo Domingo 10208.'
  }
  if (/\b(telefono|telefonos|llamar|numero|contacto|contactar|correo|email|direccion|ubicacion|donde queda|donde estan|como llegar)\b/.test(q)) {
    return `Puedes contactar a la Regional 15 de Educación en:\n- Teléfonos: 809-686-3598 y 809-686-9004\n- Correo: contacto@regional15.edu.do\n- Dirección: Calle Arzobispo Portes, Santo Domingo 10208, República Dominicana\n\nMás información: ${BASE}/contacto`
  }
  if (/\b(director|eddy|chavez)\b/.test(q)) {
    return `El director regional es el Lic. Eddy Chávez Placencio. Puedes conocer su semblanza y trayectoria en ${BASE}/director`
  }
  if (/\b(transparencia|poa|informe|informes|documento|documentos|presupuesto|rendicion)\b/.test(q)) {
    return `Los documentos institucionales, informes de gestión y el POA están disponibles en el Portal de Transparencia: ${BASE}/transparencia. También puedes consultar los catálogos y manuales en ${BASE}/catalogos`
  }
  if (/\b(medio ambiente|ambiental|ambientales|huerto|huertos|ecologia|reciclaje|reforestacion|ecoheroes)\b/.test(q)) {
    return `Conoce los proyectos de educación ambiental, huertos escolares, Ecoheroes y las jornadas ecológicas en ${BASE}/medio-ambiente`
  }
  if (/\b(catalogo|catalogos|manual|manuales)\b/.test(q)) {
    return `Puedes leer los catálogos de servicios, manuales y documentos institucionales sin salir de la página en ${BASE}/catalogos`
  }
  if (/\b(galeria|fotos|fotografias|videos|multimedia)\b/.test(q)) {
    return `Puedes ver las fotos y videos de nuestras actividades en la galería: ${BASE}/galeria`
  }
  if (/\b(mapa|ubicar centros|localizador)\b/.test(q)) {
    return `Explora el Mapa de Centros Educativos de la Regional 15 en ${BASE}/mapa`
  }
  if (/\b(accesibilidad|inclusiva|discapacidad)\b/.test(q)) {
    return `Conoce las opciones de accesibilidad del portal y nuestro compromiso con una web inclusiva en ${BASE}/accesibilidad`
  }
  if (/\b(nosotros|quienes somos|historia|mision|vision|valores)\b/.test(q)) {
    return `Conoce la Regional 15 de Educación, su misión, visión, valores y estructura en ${BASE}/nosotros`
  }

  const faq = buscarFaq(q)
  if (faq) return faq

  return 'No encontré una respuesta exacta para esa pregunta. Puedo ayudarte con información sobre centros educativos, servicios, programas, noticias, eventos, documentos y contacto. También puedes escribirnos a contacto@regional15.edu.do o llamar al 809-686-3598.'
}
