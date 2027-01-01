// Efemerides dominicanas que se muestran cada anio en el calendario.
// Incluye fechas fijas de caracter nacional, cultural, religioso y educativo,
// ademas de las fechas moviles que dependen de la Pascua o del calendario.

export type EfemerideTipo =
  | 'feriado'
  | 'patria'
  | 'educativa'
  | 'cultural'
  | 'religiosa'
  | 'familia'
  | 'internacional'
  | 'ambiente'

export interface EfemerideBase {
  mes: number
  dia: number
  titulo: string
  descripcion: string
  tipo: EfemerideTipo
}

export interface EfemerideFecha extends EfemerideBase {
  year: number
  fecha: string
  movil?: boolean
}

export const EFEMERIDES_COLOR: Record<EfemerideTipo, string> = {
  feriado: '#b3262e',
  patria: '#8f1d24',
  educativa: '#1d5183',
  cultural: '#5f587a',
  religiosa: '#3f6e75',
  familia: '#2f6f5e',
  internacional: '#64748b',
  ambiente: '#2f6f5e',
}

export const EFEMERIDES_TIPO_LABEL: Record<EfemerideTipo, string> = {
  feriado: 'Feriado nacional',
  patria: 'Fecha patriótica',
  educativa: 'Fecha educativa',
  cultural: 'Fecha cultural',
  religiosa: 'Fecha religiosa',
  familia: 'Fecha familiar',
  internacional: 'Fecha internacional',
  ambiente: 'Medio ambiente',
}

const FIJAS: EfemerideBase[] = [
  // Enero
  { mes: 0, dia: 1, titulo: 'Año Nuevo', descripcion: 'Inicio del nuevo año civil en la República Dominicana y el mundo.', tipo: 'feriado' },
  { mes: 0, dia: 6, titulo: 'Día de los Santos Reyes', descripcion: 'Celebración tradicional de la llegada de los Reyes Magos, especialmente esperada por los niños.', tipo: 'feriado' },
  { mes: 0, dia: 21, titulo: 'Nuestra Señora de la Altagracia', descripcion: 'Día de la patrona de la República Dominicana, venerada en Higüey.', tipo: 'feriado' },
  { mes: 0, dia: 26, titulo: 'Natalicio de Juan Pablo Duarte', descripcion: 'Se conmemora el nacimiento del padre de la patria dominicana en 1813.', tipo: 'feriado' },
  { mes: 0, dia: 31, titulo: 'Día Nacional de la Juventud', descripcion: 'Se reconoce el aporte de la juventud dominicana al desarrollo del país.', tipo: 'educativa' },

  // Febrero
  { mes: 1, dia: 25, titulo: 'Natalicio de Matías Ramón Mella', descripcion: 'Nacimiento de uno de los padres de la patria, en 1816.', tipo: 'feriado' },
  { mes: 1, dia: 27, titulo: 'Día de la Independencia Nacional', descripcion: 'Se conmemora la proclamación de la independencia dominicana en 1844.', tipo: 'feriado' },

  // Marzo
  { mes: 2, dia: 6, titulo: 'Natalicio de José Francisco Peña Gómez', descripcion: 'Nacimiento del líder político dominicano en 1937.', tipo: 'patria' },
  { mes: 2, dia: 8, titulo: 'Día Internacional de la Mujer', descripcion: 'Se reconoce la lucha de las mujeres por la igualdad de derechos y oportunidades.', tipo: 'internacional' },
  { mes: 2, dia: 9, titulo: 'Natalicio de Francisco del Rosario Sánchez', descripcion: 'Nacimiento de uno de los padres de la patria, en 1817.', tipo: 'patria' },
  { mes: 2, dia: 19, titulo: 'Batalla del 19 de Marzo', descripcion: 'Victoria dominicana en Azua durante la Guerra de la Independencia.', tipo: 'patria' },
  { mes: 2, dia: 30, titulo: 'Batalla del 30 de Marzo', descripcion: 'Victoria dominicana en Santiago durante la Guerra de la Independencia.', tipo: 'patria' },

  // Abril
  { mes: 3, dia: 14, titulo: 'Día de las Américas', descripcion: 'Se celebra la unión de los países del continente americano.', tipo: 'internacional' },
  { mes: 3, dia: 18, titulo: 'Día Nacional del Locutor', descripcion: 'Se reconoce la labor de los locutores dominicanos.', tipo: 'cultural' },
  { mes: 3, dia: 23, titulo: 'Día Internacional del Libro', descripcion: 'Se fomenta la lectura y se celebra la importancia del libro.', tipo: 'educativa' },
  { mes: 3, dia: 24, titulo: 'Revolución de Abril de 1965', descripcion: 'Se recuerda la gesta patriótica y democrática de abril de 1965.', tipo: 'patria' },

  // Mayo
  { mes: 4, dia: 1, titulo: 'Día del Trabajo', descripcion: 'Reconocimiento a la clase trabajadora dominicana y del mundo.', tipo: 'feriado' },

  // Junio
  { mes: 5, dia: 5, titulo: 'Día Mundial del Medio Ambiente', descripcion: 'Se promueve la protección y conservación del medio ambiente.', tipo: 'ambiente' },
  { mes: 5, dia: 30, titulo: 'Natalicio de Juan Bosch', descripcion: 'Nacimiento del escritor y expresidente dominicano en 1909.', tipo: 'cultural' },
  { mes: 5, dia: 30, titulo: 'Día del Maestro Dominicano', descripcion: 'Se reconoce la labor de las maestras y maestros dominicanos.', tipo: 'educativa' },

  // Agosto
  { mes: 7, dia: 16, titulo: 'Día de la Restauración de la Independencia', descripcion: 'Se conmemora el inicio de la Guerra de la Restauración en 1863.', tipo: 'feriado' },

  // Septiembre
  { mes: 8, dia: 8, titulo: 'Natalicio de Gregorio Luperón', descripcion: 'Nacimiento del héroe de la Restauración en 1839.', tipo: 'patria' },
  { mes: 8, dia: 24, titulo: 'Nuestra Señora de las Mercedes', descripcion: 'Día de la patrona de las Fuerzas Armadas y de la República Dominicana.', tipo: 'feriado' },

  // Octubre
  { mes: 9, dia: 12, titulo: 'Día de la Raza y de la Identidad Nacional', descripcion: 'Se conmemora el encuentro de culturas y la identidad dominicana.', tipo: 'feriado' },
  { mes: 9, dia: 24, titulo: 'Día de las Naciones Unidas', descripcion: 'Se recuerda la fundación de la Organización de las Naciones Unidas en 1945.', tipo: 'internacional' },

  // Noviembre
  { mes: 10, dia: 2, titulo: 'Día de los Difuntos', descripcion: 'Jornada de recordación de los fieles difuntos.', tipo: 'religiosa' },
  { mes: 10, dia: 6, titulo: 'Día de la Constitución', descripcion: 'Se conmemora la promulgación de la primera Constitución dominicana en 1844.', tipo: 'feriado' },
  { mes: 10, dia: 25, titulo: 'Día Internacional de la Eliminación de la Violencia contra la Mujer', descripcion: 'Se promueve la prevención y erradicación de la violencia contra las mujeres.', tipo: 'internacional' },

  // Diciembre
  { mes: 11, dia: 1, titulo: 'Independencia Efímera', descripcion: 'Se recuerda la independencia de España proclamada por José Núñez de Cáceres en 1821.', tipo: 'patria' },
  { mes: 11, dia: 10, titulo: 'Día de los Derechos Humanos', descripcion: 'Se conmemora la Declaración Universal de los Derechos Humanos de 1948.', tipo: 'internacional' },
  { mes: 11, dia: 24, titulo: 'Nochebuena', descripcion: 'Víspera de la celebración de la Navidad.', tipo: 'religiosa' },
  { mes: 11, dia: 25, titulo: 'Navidad', descripcion: 'Celebración cristiana del nacimiento de Jesús.', tipo: 'feriado' },
  { mes: 11, dia: 31, titulo: 'Fin de Año', descripcion: 'Último día del año, tiempo de balance y celebración en familia.', tipo: 'cultural' },
]

function isoLocal(fecha: Date): string {
  const y = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// Algoritmo gregoriano de Pascua (Butcher / Meeus).
function calcularPascua(year: number): Date {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month, day)
}

function sumarDias(fecha: Date, dias: number): Date {
  const nueva = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate())
  nueva.setDate(nueva.getDate() + dias)
  return nueva
}

function ultimoDomingo(year: number, mes: number): Date {
  const ultimo = new Date(year, mes + 1, 0)
  const retroceso = ultimo.getDay()
  return new Date(year, mes, ultimo.getDate() - retroceso)
}

function crearEfemeride(year: number, fecha: Date, base: Omit<EfemerideBase, 'mes' | 'dia'>, movil = false): EfemerideFecha {
  return {
    ...base,
    year,
    mes: fecha.getMonth(),
    dia: fecha.getDate(),
    fecha: isoLocal(fecha),
    movil,
  }
}

const MOVIL_DESC = {
  carnaval: 'Día de celebración del carnaval dominicano, expresión de identidad y tradición.',
  juevesSanto: 'Conmemoración cristiana de la Última Cena de Jesús.',
  viernesSanto: 'Conmemoración cristiana de la Pasión y Muerte de Jesús.',
  corpus: 'Celebración católica del Cuerpo y la Sangre de Cristo.',
  madres: 'Homenaje a las madres dominicanas en su día.',
  padres: 'Homenaje a los padres dominicanos en su día.',
}

export function efemeridesDeAnio(year: number): EfemerideFecha[] {
  const pascua = calcularPascua(year)
  const fijas = FIJAS.map(item => crearEfemeride(year, new Date(year, item.mes, item.dia), {
    titulo: item.titulo,
    descripcion: item.descripcion,
    tipo: item.tipo,
  }))

  const moviles: EfemerideFecha[] = [
    crearEfemeride(year, sumarDias(pascua, -47), {
      titulo: 'Carnaval Dominicano',
      descripcion: MOVIL_DESC.carnaval,
      tipo: 'cultural',
    }, true),
    crearEfemeride(year, sumarDias(pascua, -3), {
      titulo: 'Jueves Santo',
      descripcion: MOVIL_DESC.juevesSanto,
      tipo: 'religiosa',
    }, true),
    crearEfemeride(year, sumarDias(pascua, -2), {
      titulo: 'Viernes Santo',
      descripcion: MOVIL_DESC.viernesSanto,
      tipo: 'religiosa',
    }, true),
    crearEfemeride(year, sumarDias(pascua, 60), {
      titulo: 'Corpus Christi',
      descripcion: MOVIL_DESC.corpus,
      tipo: 'religiosa',
    }, true),
    crearEfemeride(year, ultimoDomingo(year, 4), {
      titulo: 'Día de las Madres',
      descripcion: MOVIL_DESC.madres,
      tipo: 'familia',
    }, true),
    crearEfemeride(year, ultimoDomingo(year, 6), {
      titulo: 'Día de los Padres',
      descripcion: MOVIL_DESC.padres,
      tipo: 'familia',
    }, true),
  ]

  return [...fijas, ...moviles].sort((a, b) => a.fecha.localeCompare(b.fecha))
}

export function efemeridesDeMes(year: number, mes: number): EfemerideFecha[] {
  return efemeridesDeAnio(year).filter(e => e.mes === mes)
}
