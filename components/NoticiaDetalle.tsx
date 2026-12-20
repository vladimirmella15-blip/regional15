'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import ShareButton from '@/components/ShareButton'
import { imagenSrc, type NoticiaCompleta } from '@/lib/noticias'

interface NoticiaDetalleProps {
  noticia: NoticiaCompleta
  shareUrl: string
}

export default function NoticiaDetalle({ noticia, shareUrl }: NoticiaDetalleProps) {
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
          <ShareButton title={noticia.titulo} text={noticia.descripcion} url={shareUrl} />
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
    </article>
  )
}
