import { SITE_URL } from '@/lib/sitio'

export interface NoticiaGaleriaItem {
  src: string
  caption: string
}

export interface NoticiaRelacionada {
  id: string
  titulo: string
  fecha: string
  categoria: string
  imagen: string
}

export interface NoticiaCompleta {
  id: string
  fecha: string
  categoria: string
  titulo: string
  descripcion: string
  contenido_completo: string
  imagen: string
  galeria?: NoticiaGaleriaItem[]
  video?: string
  enlace: string
  texto_enlace: string
  autor?: string
}

export function noticiaPath(id: string) {
  return `/noticias/${encodeURIComponent(id)}`
}

export function noticiaUrl(id: string) {
  return `${SITE_URL}${noticiaPath(id)}`
}

export function imagenSrc(src: string) {
  if (!src) return ''
  if (src.startsWith('/') || src.startsWith('http')) return src
  return '/' + src
}

export function noticiaImagenUrl(src: string) {
  if (!src) return ''
  if (/^https?:\/\//i.test(src)) return src
  return `${SITE_URL}/${src.replace(/^\/+/, '')}`
}
