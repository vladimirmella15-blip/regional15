'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import type { VideoItem } from '@/data/videos'
import { PERIODO_ACTUAL } from '@/lib/matricula'
import { imagenSrc, noticiaPath, type NoticiaCompleta } from '@/lib/noticias'
import { obtenerRelacionados, type ContenidoRelacionado, type EventoRelacionado } from '@/lib/relacionados'
import {
  DISTRITOS_MI,
  abrirMiCentro,
  enlaceComoLlegar,
  nombreDistrito,
} from '@/lib/mi-centro'
import { useMiCentro } from './useMiCentro'

const FALLBACK_POSTER = '/assets/img/hero_banner.png'

function fmt(n: number | null | undefined): string {
  if (n == null) return '-'
  return n.toLocaleString('es-DO')
}

export default function MiCentroHome() {
  const { state, ready } = useMiCentro()
  const [contenido, setContenido] = useState<{ noticias: NoticiaCompleta[]; eventos: EventoRelacionado[] } | null>(null)
  const [videoActivo, setVideoActivo] = useState<VideoItem | null>(null)

  const tieneSeleccion = Boolean(state.centro || state.distrito)

  useEffect(() => {
    if (!ready || !tieneSeleccion) return
    let cancelado = false
    fetch('/api/content')
      .then(res => res.json())
      .then(data => {
        if (cancelado) return
        setContenido({
          noticias: Array.isArray(data.noticias) ? data.noticias : [],
          eventos: Array.isArray(data.eventos) ? data.eventos : [],
        })
      })
      .catch(() => {
        if (!cancelado) setContenido({ noticias: [], eventos: [] })
      })
    return () => { cancelado = true }
  }, [ready, tieneSeleccion, state.centro?.codigo, state.distrito])

  useEffect(() => {
    if (!videoActivo) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoActivo(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [videoActivo])

  const relacionados = useMemo<ContenidoRelacionado | null>(() => {
    if (!contenido) return null
    return obtenerRelacionados({
      centroNombre: state.centro?.nombre,
      sector: state.centro?.sector,
      distrito: state.distrito || state.centro?.distrito,
      distritoNombre: state.centro?.distritoNombre || nombreDistrito(state.distrito),
    }, contenido)
  }, [contenido, state.centro, state.distrito])

  if (!ready || !tieneSeleccion) return null

  const centro = state.centro
  const distrito = DISTRITOS_MI.find(d => d.codigo === state.distrito)
  const datosDistrito = distrito ? PERIODO_ACTUAL.porDistrito[distrito.sigerd] : null
  const nombreZona = centro?.distritoNombre || nombreDistrito(state.distrito)

  return (
    <section className="mi-centro-home" aria-labelledby="mi-centro-home-title">
      <div className="container">
        <div className="mi-centro-home-head">
          <div>
            <span className="section-eyebrow">Tu acceso personal</span>
            <h2 id="mi-centro-home-title">Mi Centro</h2>
          </div>
          <button type="button" className="mi-centro-home-config" onClick={abrirMiCentro}>
            Cambiar mi centro
          </button>
        </div>

        <div className="mi-centro-home-grid">
          <div className="mi-centro-home-card">
            {centro ? (
              <>
                <div className="mi-centro-home-card-top">
                  <span className="mi-centro-home-tag">Tu centro</span>
                  <span className="mi-centro-code">SIGERD {centro.codigo}</span>
                </div>
                <h3>{centro.nombre}</h3>
                <div className="mi-centro-home-chips">
                  {centro.tipo && <span>{centro.tipo}</span>}
                  {centro.nivel && <span>{centro.nivel}</span>}
                  {centro.tanda && <span>{centro.tanda}</span>}
                  <span>{centro.distritoNombre}</span>
                </div>
                <div className="mi-centro-home-stats">
                  <div>
                    <span>Matrícula</span>
                    <strong>{fmt(centro.matricula)}</strong>
                  </div>
                  <div>
                    <span>Secciones</span>
                    <strong>{fmt(centro.secciones)}</strong>
                  </div>
                </div>
                {(centro.direccion || centro.sector) && (
                  <p className="mi-centro-home-address">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {centro.direccion || centro.sector}
                    {centro.sector && centro.direccion && centro.sector !== centro.direccion ? `, ${centro.sector}` : ''}
                  </p>
                )}
                <div className="mi-centro-home-contact">
                  <a href="tel:8096863598">809-686-3598</a>
                  <a href="mailto:contacto@regional15.edu.do">contacto@regional15.edu.do</a>
                </div>
                <div className="mi-centro-home-actions">
                  <a href={centro.url} className="mi-centro-btn mi-centro-btn--primary">Ver ficha</a>
                  <a href={enlaceComoLlegar(centro)} target="_blank" rel="noopener noreferrer" className="mi-centro-btn">Cómo llegar</a>
                  <a href="tel:8096863598" className="mi-centro-btn">Llamar</a>
                </div>
              </>
            ) : (
              <>
                <div className="mi-centro-home-card-top">
                  <span className="mi-centro-home-tag">Tu distrito</span>
                  <span className="mi-centro-code">{state.distrito}</span>
                </div>
                <h3>{nombreDistrito(state.distrito)}</h3>
                <p className="mi-centro-home-desc">
                  Este es tu distrito educativo. Explora sus centros, su mapa y el contenido relacionado.
                </p>
                <div className="mi-centro-home-stats mi-centro-home-stats--distrito">
                  <div>
                    <span>Matrícula</span>
                    <strong>{fmt(datosDistrito?.total)}</strong>
                  </div>
                  <div>
                    <span>Femenina</span>
                    <strong>{fmt(datosDistrito?.femenino)}</strong>
                  </div>
                  <div>
                    <span>Masculina</span>
                    <strong>{fmt(datosDistrito?.masculino)}</strong>
                  </div>
                </div>
                <div className="mi-centro-home-actions">
                  <a href="/distritos" className="mi-centro-btn mi-centro-btn--primary">Ver distrito</a>
                  <a href="/mapa" className="mi-centro-btn">Explorar mapa</a>
                  <button type="button" className="mi-centro-btn" onClick={abrirMiCentro}>Elegir un centro</button>
                </div>
              </>
            )}
          </div>

          <div className="mi-centro-home-related">
            <div className="mi-centro-rel-block">
              <div className="mi-centro-rel-head">
                <h3>Noticias relacionadas</h3>
                <a href="/noticias">Ver todas</a>
              </div>
              {relacionados ? (
                <div className="mi-centro-news-row">
                  {relacionados.noticias.map(n => (
                    <a key={n.id} href={noticiaPath(n.id)} className="mi-centro-news-card">
                      <div className="mi-centro-news-img">
                        {n.imagen && (
                          <Image
                            src={imagenSrc(n.imagen)}
                            alt=""
                            fill
                            sizes="(max-width: 800px) 100vw, 220px"
                            style={{ objectFit: 'cover' }}
                          />
                        )}
                      </div>
                      <div className="mi-centro-news-body">
                        {n.categoria && <span>{n.categoria}</span>}
                        <strong>{n.titulo}</strong>
                        {n.fecha && <small>{n.fecha}</small>}
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mi-centro-rel-empty">Cargando contenido relacionado...</p>
              )}
              {relacionados && relacionados.noticias.length === 0 && (
                <p className="mi-centro-rel-empty">Pronto publicaremos noticias de esta zona.</p>
              )}
            </div>

            <div className="mi-centro-rel-two">
              <div className="mi-centro-rel-block">
                <div className="mi-centro-rel-head">
                  <h3>Eventos</h3>
                  <a href="/eventos">Ver todos</a>
                </div>
                {relacionados && relacionados.eventos.length > 0 ? (
                  <ul className="mi-centro-event-list">
                    {relacionados.eventos.map((ev, idx) => (
                      <li key={ev.id || idx}>
                        <a href="/eventos">
                          <span className="mi-centro-event-date">{ev.fecha || 'Evento'}</span>
                          <strong>{ev.titulo}</strong>
                          {ev.ubicacion && <small>{ev.ubicacion}</small>}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mi-centro-rel-empty">Próximamente habrá eventos relacionados con tu zona.</p>
                )}
              </div>

              <div className="mi-centro-rel-block">
                <div className="mi-centro-rel-head">
                  <h3>Videos</h3>
                  <a href="/#videos">Ver galería</a>
                </div>
                {relacionados && relacionados.videos.length > 0 ? (
                  <div className="mi-centro-video-list">
                    {relacionados.videos.map(v => (
                      <button
                        key={v.id}
                        type="button"
                        className="mi-centro-video-card"
                        onClick={() => setVideoActivo(v)}
                      >
                        <span className="mi-centro-video-thumb">
                          <img src={v.poster || FALLBACK_POSTER} alt="" loading="lazy" />
                          <span className="mi-centro-video-play" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                          </span>
                        </span>
                        <span className="mi-centro-video-title">{v.titulo}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mi-centro-rel-empty">Próximamente habrá videos de tu zona.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {videoActivo && (
        <div
          className="mi-centro-video-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={videoActivo.titulo}
          onClick={() => setVideoActivo(null)}
        >
          <div className="mi-centro-video-modal" onClick={e => e.stopPropagation()}>
            <div className="mi-centro-video-modal-head">
              <strong>{videoActivo.titulo}</strong>
              <button type="button" onClick={() => setVideoActivo(null)} aria-label="Cerrar video">×</button>
            </div>
            <video
              controls
              autoPlay
              playsInline
              poster={videoActivo.poster || FALLBACK_POSTER}
              src={videoActivo.src}
            />
          </div>
        </div>
      )}
    </section>
  )
}
