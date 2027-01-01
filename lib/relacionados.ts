import { videos, type VideoItem } from '@/data/videos'
import type { NoticiaCompleta } from '@/lib/noticias'
import { normalizar } from '@/lib/texto'

export interface EventoRelacionado {
  id?: string
  titulo: string
  descripcion?: string
  fecha?: string
  ubicacion?: string
  tipo?: string
  emoji?: string
  abreviatura?: string
}

export interface ContextoRelacion {
  centroNombre?: string | null
  sector?: string | null
  distrito?: string | null
  distritoNombre?: string | null
}

export interface ContenidoRelacionado {
  noticias: NoticiaCompleta[]
  eventos: EventoRelacionado[]
  videos: VideoItem[]
}

const GENERICAS = new Set([
  'centro', 'escuela', 'liceo', 'colegio', 'instituto', 'politecnico', 'politecnica',
  'educativo', 'educativa', 'educacion', 'nacional', 'regional', 'primaria', 'primario',
  'secundaria', 'secundario', 'inicial', 'adultos', 'adulto', 'basica', 'basico',
  'nivel', 'general', 'santo', 'domingo', 'jose', 'juan', 'manuel', 'maria', 'santa',
  'san', 'nuevo', 'nueva', 'nuestra', 'senora', 'del', 'las', 'los', 'por', 'para',
  'con', 'una', 'uno', 'sobre', 'entre', 'desde', 'hasta',
])

const DISTRITO_ALIAS: Record<string, string[]> = {
  '15-01': ['los alcarrizos', 'alcarrizos'],
  '15-02': ['santo domingo centro', 'distrito nacional'],
  '15-03': ['santo domingo sur-central', 'sur-central'],
  '15-04': ['santo domingo noroeste', 'noroeste', 'cristo rey'],
  '15-05': ['santo domingo oeste', 'herrera'],
  '15-06': ['pedro brand', 'la cuaba'],
}

export function construirClaves(ctx: ContextoRelacion): string[] {
  const claves = new Set<string>()
  const agregarFrase = (valor?: string | null) => {
    const texto = normalizar(valor || '').trim()
    if (texto.length >= 4 && !GENERICAS.has(texto)) claves.add(texto)
  }
  const agregarPalabras = (valor?: string | null) => {
    normalizar(valor || '').split(/[^a-z0-9]+/).forEach(palabra => {
      if (palabra.length >= 4 && !GENERICAS.has(palabra)) claves.add(palabra)
    })
  }

  agregarPalabras(ctx.centroNombre)
  agregarPalabras(ctx.sector)
  agregarFrase(ctx.sector)
  agregarFrase(ctx.distritoNombre)
  ;(ctx.distritoNombre || '').split('/').forEach(parte => agregarFrase(parte))
  if (ctx.distrito) {
    DISTRITO_ALIAS[ctx.distrito]?.forEach(agregarFrase)
  }
  return Array.from(claves)
}

function puntuar(texto: string, claves: string[]): number {
  if (!texto || claves.length === 0) return 0
  let score = 0
  for (const clave of claves) {
    if (texto.includes(clave)) score += clave.includes(' ') ? 2 : 1
  }
  return score
}

function sinHtml(texto?: string): string {
  return (texto || '').replace(/<[^>]*>/g, ' ')
}

function ordenarPorCoincidencia<T>(
  items: T[],
  textoDe: (item: T) => string,
  claves: string[],
  limite: number,
): T[] {
  const evaluados = items.map((item, index) => ({
    item,
    index,
    score: puntuar(normalizar(textoDe(item)), claves),
  }))
  evaluados.sort((a, b) => b.score - a.score || a.index - b.index)
  const coincidentes = evaluados.filter(e => e.score > 0).slice(0, limite)
  const resultado = [...coincidentes]
  for (const e of evaluados) {
    if (resultado.length >= limite) break
    if (!resultado.some(r => r.index === e.index)) resultado.push(e)
  }
  return resultado.map(e => e.item)
}

export function obtenerRelacionados(
  ctx: ContextoRelacion,
  data: { noticias: NoticiaCompleta[]; eventos: EventoRelacionado[] },
  limites: { noticias?: number; videos?: number; eventos?: number } = {},
): ContenidoRelacionado {
  const claves = construirClaves(ctx)
  const maxNoticias = limites.noticias ?? 3
  const maxVideos = limites.videos ?? 3
  const maxEventos = limites.eventos ?? 2

  const noticias = ordenarPorCoincidencia(
    data.noticias || [],
    n => `${n.titulo} ${n.descripcion} ${sinHtml(n.contenido_completo)} ${n.categoria} ${n.fecha}`,
    claves,
    maxNoticias,
  )
  const eventos = ordenarPorCoincidencia(
    data.eventos || [],
    e => `${e.titulo} ${sinHtml(e.descripcion)} ${e.ubicacion || ''} ${e.tipo || ''} ${e.fecha || ''}`,
    claves,
    maxEventos,
  )
  const videosRel = ordenarPorCoincidencia(
    videos,
    v => `${v.titulo} ${v.descripcion}`,
    claves,
    maxVideos,
  )

  return { noticias, eventos, videos: videosRel }
}
