'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import ShareButton from '@/components/ShareButton'
import { imagenSrc, noticiaPath, type NoticiaCompleta, type NoticiaRelacionada } from '@/lib/noticias'

interface NoticiaDetalleProps {
  noticia: NoticiaCompleta
  shareUrl: string
  relacionadas?: NoticiaRelacionada[]
}

export default function NoticiaDetalle({ noticia, shareUrl, relacionadas = [] }: NoticiaDetalleProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    setCurrentImageIndex(0)
  }, [noticia.id])

  const images = noticia.galeria && noticia.galeria.length > 0
    ? noticia.galeria
    : (noticia.imagen ? [{ src: noticia.imagen, caption: noticia.titulo }] : [])
  const currentImage = images[currentImageIndex]

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  return (
    <article className="noticia-detalle">
      <a href="/noticias" className="noticia-detalle-volver">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        Volver a Noticias
      </a>

      <div className="noticia-detalle-cabecera">
        <div className="noticia-detalle-meta">
          {noticia.categoria && <span className="news-card-v3-tag">{noticia.categoria}</span>}
          {noticia.fecha && <span className="noticia-detalle-fecha">{noticia.fecha}</span>}
        </div>
        <h1>{noticia.titulo}</h1>
        {noticia.descripcion && <p className="noticia-detalle-lead">{noticia.descripcion}</p>}
        <div className="noticia-detalle-acciones">
          <div className="noticia-detalle-share">
            <ShareButton title={noticia.titulo} text={noticia.descripcion} url={shareUrl} />
            <a
              className="noticia-whatsapp-btn"
              href={`https://wa.me/?text=${encodeURIComponent(`${noticia.titulo} ${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Compartir por WhatsApp"
            >
              <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              WhatsApp
            </a>
          </div>
          {noticia.autor && <span className="noticia-detalle-autor">{noticia.autor}</span>}
        </div>
      </div>

      {noticia.video && (
        <div className="modal-video">
          <video
            src={imagenSrc(noticia.video)}
            controls
            playsInline
            preload="metadata"
            aria-label={`Video: ${noticia.titulo}`}
          />
        </div>
      )}

      {images.length > 0 && (
        <div className="noticia-detalle-galeria">
          <div className="gallery-main">
            {currentImage && (
              <Image
                src={imagenSrc(currentImage.src)}
                alt={currentImage.caption || noticia.titulo}
                fill
                sizes="(max-width: 900px) 100vw, 900px"
                style={{ objectFit: 'cover' }}
                priority
              />
            )}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="gallery-nav prev"
                  onClick={handlePrevImage}
                  aria-label="Imagen anterior"
                  style={{ zIndex: 10 }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="gallery-nav next"
                  onClick={handleNextImage}
                  aria-label="Imagen siguiente"
                  style={{ zIndex: 10 }}
                >
                  ›
                </button>
                <div className="gallery-counter" style={{ zIndex: 10 }}>
                  {currentImageIndex + 1} / {images.length}
                </div>
              </>
            )}
          </div>

          {currentImage?.caption && (
            <p className="gallery-caption">{currentImage.caption}</p>
          )}

          {images.length > 1 && (
            <div className="gallery-thumbnails">
              {images.map((img, idx) => (
                <button
                  type="button"
                  key={idx}
                  className={`gallery-thumb ${idx === currentImageIndex ? 'active' : ''}`}
                  onClick={() => setCurrentImageIndex(idx)}
                  title={img.caption}
                  aria-label={`Ver imagen ${idx + 1}`}
                  style={{ position: 'relative' }}
                >
                  <Image
                    src={imagenSrc(img.src)}
                    alt={img.caption || `${noticia.titulo} - imagen ${idx + 1}`}
                    fill
                    sizes="80px"
                    style={{ objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="noticia-detalle-texto">
        {noticia.contenido_completo ? (
          noticia.contenido_completo.includes('<') ? (
            <div dangerouslySetInnerHTML={{ __html: noticia.contenido_completo }} />
          ) : (
            noticia.contenido_completo.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))
          )
        ) : (
          <p>{noticia.descripcion}</p>
        )}
      </div>

      <div className="noticia-detalle-pie">
        <ShareButton title={noticia.titulo} text={noticia.descripcion} url={shareUrl} />
        {noticia.enlace && (
          <a
            href={noticia.enlace}
            target="_blank"
            rel="noopener noreferrer"
            className="hero-btn-primary"
            style={{ display: 'inline-flex', marginLeft: 'auto' }}
          >
            {noticia.texto_enlace || 'Más información'}
          </a>
        )}
      </div>

      {relacionadas.length > 0 && (
        <section className="noticia-relacionadas" aria-labelledby="noticias-relacionadas-titulo">
          <h2 id="noticias-relacionadas-titulo">Noticias relacionadas</h2>
          <div className="noticia-relacionadas-grid">
            {relacionadas.map(rel => (
              <a key={rel.id} href={noticiaPath(rel.id)} className="noticia-relacionada">
                {rel.imagen && (
                  <div className="noticia-relacionada-img">
                    <Image
                      src={imagenSrc(rel.imagen)}
                      alt={rel.titulo}
                      fill
                      sizes="(max-width: 700px) 100vw, 280px"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                )}
                <div className="noticia-relacionada-body">
                  <div className="noticia-relacionada-meta">
                    {rel.categoria && <span className="noticia-relacionada-tag">{rel.categoria}</span>}
                    {rel.fecha && <span className="noticia-relacionada-fecha">{rel.fecha}</span>}
                  </div>
                  <h3>{rel.titulo}</h3>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
