export interface MiCentroDistrito {
  codigo: string
  sigerd: string
  nombre: string
}

export const DISTRITOS_MI: MiCentroDistrito[] = [
  { codigo: '15-01', sigerd: '1501', nombre: 'Los Alcarrizos' },
  { codigo: '15-02', sigerd: '1502', nombre: 'Santo Domingo Centro' },
  { codigo: '15-03', sigerd: '1503', nombre: 'Santo Domingo Sur-Central' },
  { codigo: '15-04', sigerd: '1504', nombre: 'Santo Domingo Noroeste' },
  { codigo: '15-05', sigerd: '1505', nombre: 'Santo Domingo Oeste / Herrera' },
  { codigo: '15-06', sigerd: '1506', nombre: 'Pedro Brand' },
]

export interface MiCentroCentro {
  codigo: string
  nombre: string
  slug: string
  url: string
  distrito: string
  distritoNombre: string
  nivel?: string | null
  tipo?: string | null
  tanda?: string | null
  matricula?: number | null
  secciones?: number | null
  sector?: string | null
  direccion?: string | null
  coords?: { lat: number; lng: number } | null
  enlace?: string | null
}

export interface MiCentroState {
  distrito: string | null
  centro: MiCentroCentro | null
  favoritos: MiCentroCentro[]
}

export const MI_CENTRO_KEY = 'r15-mi-centro-v1'
export const MI_CENTRO_EVENT = 'r15-mi-centro-update'

export const MI_CENTRO_VACIO: MiCentroState = {
  distrito: null,
  centro: null,
  favoritos: [],
}

function normalizarCentro(valor: unknown): MiCentroCentro | null {
  if (!valor || typeof valor !== 'object') return null
  const c = valor as Partial<MiCentroCentro>
  if (!c.codigo || !c.nombre) return null
  return {
    codigo: String(c.codigo),
    nombre: String(c.nombre),
    slug: String(c.slug || `${c.codigo}`),
    url: String(c.url || `/centros/${c.slug || c.codigo}`),
    distrito: String(c.distrito || ''),
    distritoNombre: String(c.distritoNombre || ''),
    nivel: c.nivel ?? null,
    tipo: c.tipo ?? null,
    tanda: c.tanda ?? null,
    matricula: typeof c.matricula === 'number' ? c.matricula : null,
    secciones: typeof c.secciones === 'number' ? c.secciones : null,
    sector: c.sector ?? null,
    direccion: c.direccion ?? null,
    coords: c.coords && typeof c.coords.lat === 'number' && typeof c.coords.lng === 'number'
      ? { lat: c.coords.lat, lng: c.coords.lng }
      : null,
    enlace: c.enlace ?? null,
  }
}

export function normalizarEstadoMiCentro(valor: unknown): MiCentroState {
  if (!valor || typeof valor !== 'object') return { ...MI_CENTRO_VACIO, favoritos: [] }
  const v = valor as Partial<MiCentroState>
  const favoritosRaw = Array.isArray(v.favoritos) ? v.favoritos : []
  const vistos = new Set<string>()
  const favoritos: MiCentroCentro[] = []
  for (const item of favoritosRaw) {
    const c = normalizarCentro(item)
    if (!c || vistos.has(c.codigo)) continue
    vistos.add(c.codigo)
    favoritos.push(c)
  }
  const centro = normalizarCentro(v.centro)
  const distrito = typeof v.distrito === 'string' && DISTRITOS_MI.some(d => d.codigo === v.distrito)
    ? v.distrito
    : centro?.distrito || null
  return { distrito, centro, favoritos }
}

export function leerMiCentro(): MiCentroState {
  if (typeof window === 'undefined') return { ...MI_CENTRO_VACIO, favoritos: [] }
  try {
    const raw = localStorage.getItem(MI_CENTRO_KEY)
    if (!raw) return { ...MI_CENTRO_VACIO, favoritos: [] }
    return normalizarEstadoMiCentro(JSON.parse(raw))
  } catch {
    return { ...MI_CENTRO_VACIO, favoritos: [] }
  }
}

export function guardarMiCentro(estado: MiCentroState): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(MI_CENTRO_KEY, JSON.stringify(estado))
  } catch {
    // Si el navegador bloquea localStorage, la seleccion dura solo esta visita.
  }
  window.dispatchEvent(new CustomEvent<MiCentroState>(MI_CENTRO_EVENT, { detail: estado }))
}

export function abrirMiCentro(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event('r15-open-mi-centro'))
}

export function enlaceComoLlegar(centro: Pick<MiCentroCentro, 'coords' | 'nombre' | 'codigo'>): string {
  if (centro.coords) {
    return `https://www.google.com/maps/dir/?api=1&destination=${centro.coords.lat},${centro.coords.lng}`
  }
  const consulta = [centro.nombre, centro.codigo, 'República Dominicana'].filter(Boolean).join(' ')
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(consulta)}`
}

export function nombreDistrito(codigo: string | null | undefined): string {
  if (!codigo) return ''
  return DISTRITOS_MI.find(d => d.codigo === codigo)?.nombre || codigo
}
