'use client'

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import Image from 'next/image'
import MagneticButton from '@/components/shared/MagneticButton'
import LetterReveal from '@/components/shared/LetterReveal'
import { fechaDeItem, formatearFechaItem, ordenarPorFecha } from '@/lib/galeria'
import { PERIODO_ACTUAL } from '@/lib/matricula'
import { videos } from '@/data/videos'
import ChristmasTree from '@/components/landing/ChristmasTree'

const slidesData = [
  {
    src: '/assets/img/cupos.png',
    title: '¡Garantizando el derecho a la educación!',
    text: 'La Regional 15 asegura cupos escolares en sus seis distritos educativos para que cada estudiante inicie el año escolar en condiciones oportunas.',
  },
  {
    src: '/assets/img/cupo2.png',
    title: 'Cupos Escolares 2026: Hay cupo para todos',
    text: 'EN LA REGIONAL 15 TENEMOS CUPOS PARA TODOS NUESTROS ESTUDIANTES Y NINGÚN ESTUDIANTE SE QUEDARÁ FUERA, HAY CUPO PARA TODOS. TODOS SOMOS REGIONAL 15.',
  },
  {
    src: '/assets/img/feria_pedagogica_2026_full.jpeg',
    title: '«Travesía del Arte, de Quisqueya a Francia»',
    text: 'La 3ra Gala Regional de Artes en el Palacio de Bellas Artes exhibió el talento estudiantil en música, danza, teatro y artes visuales.',
  },
  {
    src: '/assets/img/feria_pedagogica_2026.jpeg',
    title: 'Innovación Pedagógica en los 6 Distritos',
    text: 'La ExpoFeria 2026 promueve la innovación y el intercambio de buenas prácticas pedagógicas en toda la Regional 15.',
  },
  {
    src: '/assets/img/presidente_con_director.jpg',
    title: 'Presidente Luis Abinader junto al Director Eddy Chávez',
    text: 'El presidente de la República acompañó al director regional en la entrega de centros educativos.',
  },
  {
    src: '/assets/img/ministro_con_director.jpg',
    title: 'Ministro Luis Miguel De Camps y Director Eddy Chávez',
    text: 'Trabajando articuladamente por la calidad educativa en los distritos de la Regional 15.',
  },
  {
    src: '/assets/img/director_exponiendo.jpg',
    title: 'Eddy Chávez, Director Regional 15',
    text: 'Exponiendo los logros y avances de la gestión educativa en los 6 distritos.',
  },
  {
    src: '/assets/img/Convenio.jpg',
    title: 'Alianzas Estratégicas para la Educación',
    text: 'La Regional 15 formaliza convenios para impulsar formación docente, tecnología educativa e inclusión.',
  },
  {
    src: '/assets/img/rozamaec.png',
    title: 'Gala Regional de Artes',
    text: 'Celebrando el talento artístico de los estudiantes en el Palacio de Bellas Artes.',
  },
  {
    src: '/assets/img/region_ozama.png',
    title: 'Foro Regional Ozama',
    text: 'La Regional 15 participó en el Foro Regional Ozama por la Consulta Nacional para la Transformación Educativa en UNICARIBE.',
  },
  {
    src: '/assets/img/clubescolar.png',
    title: 'XVII Modelo Regional de las Naciones Unidas',
    text: 'Estudiantes de la Regional 15 fortalecen liderazgo, oratoria y diplomacia en el Modelo UN. 6 de 9 delegados internacionales pertenecen a la Regional 15.',
  },
  {
    src: '/assets/img/reconocimiento_tecnicos_jubilados_2026.jpg',
    title: 'Reconocimiento a Técnicos Docentes Jubilados',
    text: 'La Regional 15 reconoció la trayectoria y dedicación de los técnicos docentes que culminaron su carrera educativa.',
  },
  {
    src: '/assets/img/expo_feria_jovenes_adultos_2026_2.jpg',
    title: 'Expo Feria del Subsistema de Jóvenes y Adultos',
    text: 'La Regional 15 promueve la educación inclusiva para jóvenes y adultos en los 6 distritos educativos de su jurisdicción.',
  },
  {
    src: '/assets/img/modernizacion_actas.png',
    title: 'Modernización y Digitalización de Actas',
    text: 'La Regional 15 impulsa la digitalización de actas escolares para optimizar los procesos administrativos.',
  },
  {
    src: '/assets/img/rendicion_primaria.png',
    title: 'Rendición de Resultados del Nivel Primario',
    text: 'La Regional 15 presenta los resultados educativos del nivel primario, destacando avances en calidad y cobertura.',
  },
  {
    src: '/assets/img/alianza_unnatec.png',
    title: 'Alianza Estratégica Regional 15 con UNNATEC',
    text: 'La Regional 15 formaliza alianza con UNNATEC para impulsar formación docente, tecnología educativa e inclusión.',
  },
  {
    src: '/assets/img/se.png',
    title: 'Goal Summer English Camp',
    text: 'La Regional 15 aperturó el Goal Summer English Camp para fortalecer las habilidades de inglés de los estudiantes con actividades dinámicas y aprendizaje colaborativo.',
  },
  {
    src: '/assets/img/se2.png',
    title: 'Goal Summer English Camp: Participantes',
    text: 'Estudiantes de la Regional 15 desarrollan sus competencias comunicativas en inglés durante el campamento de verano.',
  },
  {
    src: '/assets/img/eh.jpeg',
    title: 'Ecoheroes',
    text: 'Estudiantes de la Regional 15 lideran iniciativas ambientales como Ecoheroes, promoviendo conciencia ecológica y liderazgo juvenil.',
  },
]

const SLIDE_LIMIT = 12
const INTERVAL_MS = 6500

interface HeroSliderProps {
  stats?: Record<string, number>
  noticias?: any[]
  galeria?: any[]
}

type SlideData = {
  src: string
  title: string
  text: string
  video?: string
  poster?: string
  fecha?: string
}

function fmt(n: number): string {
  if (n >= 100000) return Math.floor(n / 1000) + 'K'
  return n.toLocaleString('es-DO')
}

function HeroVideo({ slide, active }: { slide: SlideData; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const player = ref.current
    if (!player) return
    if (active) {
      player.play().catch(() => {
        // El navegador puede bloquear el autoplay; el póster queda visible.
      })
    } else {
      player.pause()
      try { player.currentTime = 0 } catch {}
    }
  }, [active])

  return (
    <video
      ref={ref}
      src={slide.video}
      poster={slide.poster || slide.src}
      muted
      loop
      playsInline
      preload="metadata"
      className="hero-art-slide-img hero-art-slide-video"
      aria-label={slide.title}
    />
  )
}

export default function HeroSlider({ stats, noticias, galeria }: HeroSliderProps) {
  // Carrusel: se mezclan fotos de la galería, videos y noticias, y se ordenan
  // por fecha. Lo último que se sube es lo primero que se ve. Antes se usaban
  // todas las fotos de la misma noticia, así que el mismo título se repetía
  // varias veces.
  const slides = useMemo<SlideData[]>(() => {
    const normalizarSrc = (src: string) =>
      src.startsWith('/') || src.startsWith('http') ? src : '/' + src

    // Se incluyen todos y el orden final lo decide la fecha de cada contenido.
    const fromVideos: SlideData[] = ordenarPorFecha(videos)
      .filter(video => video.src)
      .map(video => ({
        src: video.poster || video.src,
        video: normalizarSrc(video.src),
        poster: video.poster ? normalizarSrc(video.poster) : undefined,
        title: video.titulo,
        text: video.descripcion,
        fecha: video.fecha,
      }))

    const fromGallery: SlideData[] = ordenarPorFecha(galeria || [])
      .map(item => {
        const src = item?.imagen || item?.src
        if (!src) return null
        const fecha = formatearFechaItem(item)
        return {
          src: normalizarSrc(src),
          title: item.titulo || item.caption || 'Lo más reciente de la Regional 15',
          text: fecha
            ? `Lo más reciente de la Regional 15 ${fecha}`
            : 'Lo más reciente de la Regional 15.',
          fecha: item.fecha || item.created_at,
        }
      })
      .filter(Boolean) as SlideData[]

    // Cada noticia aporta todas sus fotos (galería + portada). La portada usa
    // el titular; las fotos adicionales usan su propio pie de foto.
    const fromNews: SlideData[] = []
    if (noticias) {
      for (const n of noticias) {
        const fecha = n.fecha || n.created_at
        const fotos: { src: string; caption?: string }[] = []
        if (Array.isArray(n.galeria)) {
          for (const g of n.galeria) {
            if (g?.src) fotos.push({ src: g.src, caption: g.caption })
          }
        }
        if (n.imagen && !fotos.some(foto => foto.src === n.imagen)) {
          fotos.unshift({ src: n.imagen, caption: n.titulo })
        }
        fotos.forEach((foto, idx) => {
          fromNews.push({
            src: normalizarSrc(foto.src),
            title: idx === 0 ? n.titulo : (foto.caption || n.titulo),
            text: idx === 0
              ? (n.descripcion || '')
              : (foto.caption ? n.titulo : (n.descripcion || '')),
            fecha,
          })
        })
      }
    }

    const vistos = new Set<string>()
    // Si un video ya usa una imagen como póster, no se repite como foto.
    for (const videoSlide of fromVideos) {
      if (videoSlide.poster) vistos.add(videoSlide.poster)
    }
    const combinadas = [...fromVideos, ...fromGallery, ...fromNews]
      .filter(slide => {
        const clave = slide.video || slide.src
        if (vistos.has(clave)) return false
        vistos.add(clave)
        return true
      })
      .map((slide, index) => ({
        slide,
        index,
        // La regla del sitio: lo último que se sube es lo primero que se ve,
        // sin importar si es foto, video o noticia.
        tiempo: fechaDeItem(slide)?.getTime() ?? 0,
      }))
      .sort((a, b) => b.tiempo - a.tiempo || a.index - b.index)
      .slice(0, SLIDE_LIMIT)
      .map(({ slide }) => slide)

    return combinadas.length > 0 ? combinadas : slidesData
  }, [noticias, galeria])

  const [currentSlide, setCurrentSlide] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const slideTimerRef = useRef<NodeJS.Timeout | null>(null)
  const totalSlides = slides.length

  // Solo se montan el slide activo y sus vecinos (previo y siguiente):
  // menos imágenes, transiciones fluidas y sin cargar 200+ fotos a la vez.
  const visibleIndices = useMemo(() => {
    const set = new Set<number>()
    set.add(currentSlide)
    set.add((currentSlide - 1 + totalSlides) % totalSlides)
    set.add((currentSlide + 1) % totalSlides)
    return set
  }, [currentSlide, totalSlides])

  const goToSlide = useCallback((n: number) => {
    setCurrentSlide((n + totalSlides) % totalSlides)
  }, [totalSlides])

  const stopAuto = useCallback(() => {
    if (slideTimerRef.current) {
      clearInterval(slideTimerRef.current)
      slideTimerRef.current = null
    }
  }, [])

  const currentHasVideo = Boolean(slides[currentSlide]?.video)

  const startAuto = useCallback(() => {
    stopAuto()
    // Los videos tienen más tiempo en pantalla para que se alcancen a ver.
    const intervalo = currentHasVideo ? 12000 : INTERVAL_MS
    slideTimerRef.current = setInterval(() => {
      goToSlide(currentSlide + 1)
    }, intervalo)
  }, [currentSlide, currentHasVideo, stopAuto, goToSlide])

  useEffect(() => {
    startAuto()
    return () => stopAuto()
  }, [startAuto, stopAuto])

  const handlePrev = () => {
    setInteracted(true)
    goToSlide(currentSlide - 1)
  }
  const handleNext = () => {
    setInteracted(true)
    goToSlide(currentSlide + 1)
  }

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev()
      if (e.key === 'ArrowRight') handleNext()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [currentSlide])

  const toggleMore = () => {
    setExpanded((prev) => !prev)
    setInteracted(true)
  }

  const handleDotClick = (idx: number) => {
    setInteracted(true)
    goToSlide(idx)
  }

  return (
    <section id="inicio" className="hero-art" aria-label="Presentación principal">
      <div className="hero-art-inner">
        {/* LEFT COLUMN - ARTISTIC CONTENT */}
        <div className="hero-art-main">
          <ChristmasTree />
          <div className={`hero-art-headings${interacted ? ' interacted' : ''}${expanded ? ' expanded' : ''}`}>
            <p className="hero-art-byline">Portal Oficial Regional 15 de Educación MINERD</p>

            <div className="hero-art-heading">
              <LetterReveal as="h2" className="hero-art-h-s" text="Bienvenidos" delay={150} />
              <LetterReveal as="h2" className="hero-art-h-s hero-art-h-s2" text="a la" delay={390} />
              <LetterReveal as="h1" className="hero-art-h-l" text="Regional 15" accent="15" delay={580} />
            </div>

            <p className="hero-art-bio">
              <strong>¡Feliz Navidad!</strong>{' '}
              Somos la Dirección Regional 15 Santo Domingo de Educación. Que la paz, el amor y la esperanza llenen
              sus hogares y nos inspiren a seguir transformando vidas y creando oportunidades.
            </p>

            <a href="#saber-mas" className="hero-art-link" onClick={(e) => { e.preventDefault(); toggleMore() }}>
              {expanded ? 'Cerrar' : 'Saber más'}
            </a>
          </div>

          <div className={`hero-art-more${expanded ? ' open' : ''}`} id="saber-mas">
            <h4>Compromiso con la educación dominicana</h4>
            <p>Por mandato de nuestro Sr. Presidente de la República, Luis Abinader Corona, y bajo las orientaciones de nuestro Sr. Ministro de Educación, Luis Miguel De Camps, en la Regional 15 reafirmamos nuestro compromiso de garantizar el derecho a la educación de todos nuestros estudiantes.</p>
            <p>Cada estudiante tiene un lugar en nuestras aulas. Estamos preparados para recibir, acompañar y garantizar el acceso a una educación de calidad.</p>
          </div>

          <div className="hero-art-btns">
            <MagneticButton href="/servicios" className="hero-btn-primary">
              Consultar Servicios
            </MagneticButton>
            <MagneticButton href="/buscar-centro" className="hero-btn-secondary">
              Buscar Centro Educativo
            </MagneticButton>
          </div>

          <div className="hero-art-stats">
            <div className="hero-stat">
              <span className="hero-stat-num">{stats?.distritos ?? 6}</span>
              <span className="hero-stat-label">Distritos</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-num">{stats?.centros_total ? fmt(stats.centros_total) : '1,443'}</span>
              <span className="hero-stat-label">Centros</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-num">{fmt(PERIODO_ACTUAL.total)}</span>
              <span className="hero-stat-label">Estudiantes</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - CAROUSEL INSIDE ART FRAME */}
        <div className={`hero-art-imgwrap${interacted ? ' interacted' : ''}`}>
          <div className="hero-art-imgframe">
            {slides.map((slide, idx) => {
              if (!visibleIndices.has(idx)) return null
              return (
                <div key={idx} className={`hero-art-slide${idx === currentSlide ? ' active' : ''}`}>
                  {slide.video ? (
                    <HeroVideo slide={slide} active={idx === currentSlide} />
                  ) : (
                    <Image
                      src={slide.src}
                      alt={slide.title}
                      fill
                      priority={idx === 0}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      style={{ objectFit: 'cover' }}
                      className="hero-art-slide-img"
                    />
                  )}
                  {slide.video && <span className="hero-art-video-badge">Video</span>}
                  {slide.video && (
                    <a href="/#videos" className="hero-art-video-link">
                      Ver completo
                      <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                    </a>
                  )}
                  <div className="hero-art-slide-overlay" />
                  <div className="hero-art-slide-text">
                    <h3>{slide.title}</h3>
                    <p>{slide.text}</p>
                  </div>
                </div>
              )
            })}

            <div className="hero-art-progress">
              <div key={currentSlide} className="hero-art-progress-fill" />
            </div>

            <button className="hero-art-arrow hero-art-prev" onClick={handlePrev} aria-label="Anterior">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z" /></svg>
            </button>
            <button className="hero-art-arrow hero-art-next" onClick={handleNext} aria-label="Siguiente">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" /></svg>
            </button>

            {totalSlides <= 12 ? (
              <div className="hero-art-dots">
                {slides.map((_, idx) => (
                  <span
                    key={idx}
                    className={`hero-art-dot${idx === currentSlide ? ' active' : ''}`}
                    role="tab"
                    aria-label={`Slide ${idx + 1}`}
                    tabIndex={0}
                    onClick={() => handleDotClick(idx)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleDotClick(idx) } }}
                  />
                ))}
              </div>
            ) : (
              <div className="hero-art-counter" aria-live="polite">
                {currentSlide + 1} / {totalSlides}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
