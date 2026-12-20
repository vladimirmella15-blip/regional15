import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getContent } from '@/lib/content'
import NoticiaDetalle from '@/components/NoticiaDetalle'
import {
  noticiaUrl,
  noticiaImagenUrl,
  type NoticiaCompleta,
} from '@/lib/noticias'
import { SITE_NAME } from '@/lib/sitio'

export const dynamic = 'force-dynamic'

function getNoticia(id: string): NoticiaCompleta | undefined {
  const data = getContent()
  const noticias = data.noticias as unknown as NoticiaCompleta[]
  return noticias.find((n) => n.id === id)
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const noticia = getNoticia(id)
  if (!noticia) return { title: 'Noticia no encontrada | Regional 15' }

  const url = noticiaUrl(noticia.id)
  const imagen = noticiaImagenUrl(noticia.imagen)
  const descripcion = noticia.descripcion || noticia.titulo

  return {
    title: `${noticia.titulo} | Regional 15`,
    description: descripcion,
    alternates: { canonical: `/noticias/${noticia.id}` },
    openGraph: {
      title: noticia.titulo,
      description: descripcion,
      url,
      siteName: SITE_NAME,
      locale: 'es_DO',
      type: 'article',
      images: imagen ? [{ url: imagen, alt: noticia.titulo }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: noticia.titulo,
      description: descripcion,
      images: imagen ? [imagen] : undefined,
    },
  }
}

export default async function NoticiaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const noticia = getNoticia(id)
  if (!noticia) notFound()

  return (
    <main className="page-main">
      <NoticiaDetalle noticia={noticia} shareUrl={noticiaUrl(noticia.id)} />
    </main>
  )
}
