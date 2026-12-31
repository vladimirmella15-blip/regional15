'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'

interface CuposVideoContent {
  badge: string
  titulo: string
  subtitulo: string
  parrafos: { pre: string; strong: string; pos: string }[]
  destacadoTitulo: string
  destacadoTexto: string
  garantias: string[]
  cierre: string
  lema: string
}

interface CuposVideo {
  id: string
  src: string
  poster?: string
  orientacion?: 'horizontal' | 'vertical'
  mostrarCollage?: boolean
  cta?: { texto: string; url: string; externo?: boolean }
  content: CuposVideoContent
}

const cuposVideos: CuposVideo[] = [
  {
    id: 'cupos-vid-cierre-2026',
    src: '/assets/videos/cierre-ano-2026-regional15.mp4',
    poster: '/assets/videos/posters/cierre-ano-2026-regional15.jpg',
    orientacion: 'horizontal',
    mostrarCollage: false,
    cta: { texto: 'Ver noticia del PRECE 2025', url: '/noticias/noticia-55' },
    content: {
      badge: 'CIERRE DE AÑO 2026',
      titulo: '¡Cerramos el 2026 con trabajo, equipo y resultados!',
      subtitulo: 'Mensaje del director regional, Eddy Chávez Placencio, a la comunidad educativa.',
      parrafos: [
        {
          pre: 'Al finalizar el ',
          strong: 'año 2026',
          pos: ', la Regional 15 presenta a su comunidad educativa el trabajo realizado durante el año, con compromiso, dedicación y resultados.',
        },
        {
          pre: 'El director regional, ',
          strong: 'Eddy Chávez Placencio',
          pos: ', comparte un mensaje de cierre en el que destaca el esfuerzo del equipo, los logros alcanzados y la importancia de seguir avanzando unidos.',
        },
        {
          pre: '',
          strong: 'La Regional 15 cierra el año 2026 reiterando su compromiso de seguir fortaleciendo la calidad educativa en los seis distritos y en cada centro educativo.',
          pos: '',
        },
      ],
      destacadoTitulo: 'Un año de logros y compromiso',
      destacadoTexto:
        'Durante el año 2026, la Regional 15 mantuvo su compromiso con la calidad educativa y el fortalecimiento institucional, con el trabajo colectivo de los equipos técnicos, docentes, estudiantes y familias que conforman la comunidad educativa.',
      garantias: [
        'Trabajo en equipo',
        'Resultados que se ven',
        'Compromiso con la educación',
      ],
      cierre: 'REGIONAL 15 | MINISTERIO DE EDUCACIÓN',
      lema: '¡Todos somos Regional 15!',
    },
  },
  {
    id: 'cupos-vid-1',
    src: '/assets/videos/video-ano-escolar-2026.mp4',
    cta: { texto: 'Solicitar mi cupo', url: 'https://ser15.store/att_form_y2lqj2a', externo: true },
    content: {
      badge: 'CUPOS ESCOLARES 2026',
      titulo: '¡En la Regional 15 hay cupos para todos!',
      subtitulo: 'Ningún estudiante se queda fuera.',
      parrafos: [
        {
          pre: 'Por mandato de nuestro ',
          strong: 'Sr. Presidente de la República, Luis Abinader Corona',
          pos: ', y bajo las orientaciones de nuestro ',
        },
        {
          pre: '',
          strong: 'Sr. Ministro de Educación, Luis Miguel De Camps',
          pos: ', en la ',
        },
        {
          pre: '',
          strong: 'Regional 15 reafirmamos nuestro compromiso de garantizar el derecho a la educación de todos nuestros estudiantes.',
          pos: '',
        },
      ],
      destacadoTitulo: '¡Hay cupos para todos!',
      destacadoTexto:
        'Cada estudiante tiene un lugar en nuestras aulas. Estamos preparados para recibir, acompañar y garantizar el acceso a una educación de calidad.',
      garantias: [
        'La educación es un derecho',
        'El acceso está garantizado',
        '¡Hay cupos para todos!',
      ],
      cierre: 'REGIONAL 15 | MINISTERIO DE EDUCACIÓN',
      lema: '¡Todos somos Regional 15!',
    },
  },
  {
    id: 'cupos-vid-2',
    src: '/assets/videos/primera-semana-de-clase.mp4',
    cta: { texto: 'Solicitar mi cupo', url: 'https://ser15.store/att_form_y2lqj2a', externo: true },
    content: {
      badge: 'PRIMERA SEMANA DE CLASE',
      titulo: '¡Una semana llena de éxitos en el inicio del año escolar 2026-2027!',
      subtitulo: 'Estudiantes, docentes y comunidad unidos con gran motivación y esperanza.',
      parrafos: [
        {
          pre: 'En la ',
          strong: 'Regional 15 de Educación',
          pos: ' cerramos una semana llena de alegría, entusiasmo y grandes expectativas, acompañando a nuestra comunidad educativa en el arranque del nuevo año escolar.',
        },
        {
          pre: '',
          strong: 'Estudiantes, docentes, familias y autoridades',
          pos: ' se integraron masivamente en cada centro educativo, reafirmando el compromiso de trabajar juntos por una educación de calidad.',
        },
        {
          pre: '',
          strong: 'Seguimos avanzando, porque estamos más listos que nunca.',
          pos: '',
        },
      ],
      destacadoTitulo: 'Una gestión de éxito',
      destacadoTexto:
        'Tuvimos un año exitoso donde masivamente los estudiantes, docentes y la comunidad se integraron con gran motivación y esperanza, consolidando el crecimiento y la calidad educativa.',
      garantias: [
        'Gran integración de la comunidad',
        'Motivación y esperanza en las aulas',
        'Más listos que nunca',
      ],
      cierre: 'REGIONAL 15 | MINISTERIO DE EDUCACIÓN',
      lema: '¡Juntos por una educación de calidad!',
    },
  },
]

export default function CuposSection({ initialId }: { initialId?: string }) {
  const initialIndex = initialId ? cuposVideos.findIndex(video => video.id === initialId) : 0
  const [activeIndex, setActiveIndex] = useState(initialIndex >= 0 ? initialIndex : 0)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const activeVideo = cuposVideos[activeIndex]
  const activeContent = activeVideo.content

  useEffect(() => {
    // Al cambiar de slide, pausa y reinicia los videos ocultos.
    videoRefs.current.forEach((v, i) => {
      if (!v) return
      v.pause()
      if (i !== activeIndex) {
        v.currentTime = 0
      }
    })
  }, [activeIndex])

  const goTo = (index: number) => {
    const next = (index + cuposVideos.length) % cuposVideos.length
    setActiveIndex(next)
  }

  const setRef = (index: number) => (el: HTMLVideoElement | null) => {
    videoRefs.current[index] = el
  }

  return (
    <section id="cupos" className="cupos-section" aria-label="Mensaje de cierre de año y cupos escolares de la Regional 15">
      <div className="container">
        <div className="cupos-inner">
          <div className="cupos-media">
            <div
              className="cupos-video-wrap animate-on-scroll"
              style={activeVideo.orientacion === 'horizontal' ? { aspectRatio: '16 / 9' } : undefined}
            >
              <div className="cupos-video-slider">
                {cuposVideos.map((video, i) => (
                  <div
                    key={video.id}
                    className={`cupos-slide ${i === activeIndex ? 'active' : ''}`}
                    aria-hidden={i !== activeIndex}
                  >
                    <video
                      ref={setRef(i)}
                      src={video.src}
                      poster={video.poster}
                      className="cupos-video"
                      playsInline
                      loop
                      controls
                      preload="metadata"
                      aria-label={video.content.titulo}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  className="cupos-slider-arrow cupos-prev"
                  onClick={() => goTo(activeIndex - 1)}
                  aria-label="Video anterior"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="cupos-slider-arrow cupos-next"
                  onClick={() => goTo(activeIndex + 1)}
                  aria-label="Video siguiente"
                >
                  ›
                </button>

                <div className="cupos-slider-dots" role="tablist" aria-label="Videos">
                  {cuposVideos.map((video, i) => (
                    <button
                      key={video.id}
                      type="button"
                      className={`cupos-dot ${i === activeIndex ? 'active' : ''}`}
                      onClick={() => goTo(i)}
                      aria-label={`Ver video: ${video.content.titulo}`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div
              className="cupos-collage"
              style={activeVideo.mostrarCollage === false ? { display: 'none' } : undefined}
            >
              <div className="cupos-photo-main">
                <Image
                  src="/assets/img/cupos.png"
                  alt="Cupos escolares disponibles en la Regional 15"
                  width={700}
                  height={460}
                  sizes="(max-width: 768px) 100vw, 40vw"
                  style={{ objectFit: 'cover' }}
                  className="cupos-img"
                />
              </div>
              <div className="cupos-photo-sec">
                <Image
                  src="/assets/img/cupo2.png"
                  alt="Estudiantes de la Regional 15 asegurados con su cupo escolar"
                  width={480}
                  height={340}
                  sizes="(max-width: 768px) 100vw, 28vw"
                  style={{ objectFit: 'cover' }}
                  className="cupos-img"
                />
              </div>
            </div>
          </div>

          <div className="cupos-content">
            <span className="cupos-badge">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>
              {activeContent.badge}
            </span>
            <h2 className="cupos-title">{activeContent.titulo}</h2>
            <p className="cupos-subtitle">{activeContent.subtitulo}</p>

            {activeContent.parrafos.map((parrafo, idx) => (
              <p key={idx} className="cupos-parrafo">
                {parrafo.pre}
                <strong>{parrafo.strong}</strong>
                {parrafo.pos}
              </p>
            ))}

            <div className="cupos-destacado">
              <div className="cupos-destacado-icon">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
              </div>
              <div>
                <strong className="cupos-destacado-title">{activeContent.destacadoTitulo}</strong>
                <p className="cupos-destacado-text">
                  {activeContent.destacadoTexto}
                </p>
              </div>
            </div>

            <div className="cupos-garantias">
              {activeContent.garantias.map((garantia, idx) => (
                <div key={idx} className="cupos-garantia">
                  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  {garantia}
                </div>
              ))}
            </div>

            {activeVideo.cta && (
              <a
                href={activeVideo.cta.url}
                {...(activeVideo.cta.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="cupos-btn"
              >
                {activeVideo.cta.texto}
                {activeVideo.cta.externo ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                )}
              </a>
            )}

            <div className="cupos-cierre">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              <strong>{activeContent.cierre}</strong>
            </div>
            <div className="cupos-lema">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              {activeContent.lema}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
