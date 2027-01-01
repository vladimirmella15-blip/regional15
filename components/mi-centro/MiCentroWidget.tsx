'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useMiCentro } from './useMiCentro'
import {
  DISTRITOS_MI,
  MI_CENTRO_VACIO,
  enlaceComoLlegar,
  nombreDistrito,
  type MiCentroCentro,
} from '@/lib/mi-centro'

export default function MiCentroWidget() {
  const pathname = usePathname()
  const { state, ready, update } = useMiCentro()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [resultados, setResultados] = useState<MiCentroCentro[]>([])
  const [buscando, setBuscando] = useState(false)
  const [errorBusqueda, setErrorBusqueda] = useState('')
  const [mensaje, setMensaje] = useState('')
  const buttonRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const abrir = () => {
      setOpen(true)
      setMensaje('')
      window.setTimeout(() => inputRef.current?.focus(), 80)
    }
    window.addEventListener('r15-open-mi-centro', abrir)
    return () => window.removeEventListener('r15-open-mi-centro', abrir)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    const overflowPrevio = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = overflowPrevio
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResultados([])
      setBuscando(false)
      setErrorBusqueda('')
      return
    }
    const controller = new AbortController()
    setBuscando(true)
    setErrorBusqueda('')
    const timer = window.setTimeout(() => {
      fetch(`/api/centros/buscar?q=${encodeURIComponent(q)}`, { signal: controller.signal })
        .then(res => {
          if (!res.ok) throw new Error('Error de búsqueda')
          return res.json()
        })
        .then(data => {
          setResultados(Array.isArray(data.centros) ? data.centros : [])
          setBuscando(false)
        })
        .catch(err => {
          if (err?.name !== 'AbortError') {
            setBuscando(false)
            setErrorBusqueda('No se pudo completar la búsqueda. Intenta de nuevo.')
          }
        })
    }, 260)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  const elegirCentro = (centro: MiCentroCentro) => {
    update(prev => ({
      ...prev,
      distrito: centro.distrito || prev.distrito,
      centro,
      favoritos: prev.favoritos.some(c => c.codigo === centro.codigo)
        ? prev.favoritos
        : [...prev.favoritos, centro],
    }))
    setQuery('')
    setResultados([])
    setMensaje(`${centro.nombre} se guardó como tu centro.`)
  }

  const cambiarDistrito = (valor: string) => {
    update(prev => ({
      ...prev,
      distrito: valor || null,
      centro: valor && prev.centro?.distrito === valor ? prev.centro : null,
    }))
    setMensaje(valor ? `Distrito ${valor} seleccionado.` : '')
  }

  const quitarCentro = () => {
    update(prev => ({ ...prev, centro: null }))
    setMensaje('Se quitó tu centro seleccionado.')
  }

  const usarFavorito = (centro: MiCentroCentro) => {
    update(prev => ({
      ...prev,
      distrito: centro.distrito || prev.distrito,
      centro,
    }))
    setMensaje(`${centro.nombre} es ahora tu centro.`)
  }

  const quitarFavorito = (codigo: string) => {
    update(prev => ({ ...prev, favoritos: prev.favoritos.filter(c => c.codigo !== codigo) }))
  }

  const borrarSeleccion = () => {
    update(() => ({ ...MI_CENTRO_VACIO, favoritos: [] }))
    setQuery('')
    setResultados([])
    setMensaje('Se borraron tus preferencias guardadas.')
  }

  const cerrar = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  const compararUrl = state.favoritos.length >= 2
    ? `/comparar?c=${state.favoritos.slice(0, 3).map(c => c.codigo).join(',')}`
    : ''

  return (
    <>
      {open && <div className="mi-centro-backdrop" onClick={cerrar} aria-hidden="true" />}
      <div className="mi-centro-widget">
        <button
          ref={buttonRef}
          type="button"
          className="mi-centro-fab"
          onClick={() => setOpen(o => !o)}
          aria-label={open ? 'Cerrar Mi Centro' : 'Abrir Mi Centro'}
          aria-expanded={open}
          aria-controls="mi-centro-panel"
          title="Mi Centro"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
            <path d="M9.5 21v-6h5v6" />
          </svg>
          <span className="mi-centro-fab-label">Mi Centro</span>
          {ready && state.centro && <span className="mi-centro-fab-dot" aria-hidden="true" />}
        </button>

        {open && (
          <aside
            id="mi-centro-panel"
            className="mi-centro-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Mi Centro"
          >
            <div className="mi-centro-panel-head">
              <div>
                <span className="mi-centro-panel-kicker">Tu acceso personal</span>
                <h2>Mi Centro</h2>
              </div>
              <button type="button" className="mi-centro-close" onClick={cerrar} aria-label="Cerrar Mi Centro">
                ×
              </button>
            </div>

            <div className="mi-centro-panel-body">
              {mensaje && <p className="mi-centro-msg" role="status">{mensaje}</p>}

              {ready && state.centro ? (
                <div className="mi-centro-selected">
                  <div className="mi-centro-selected-top">
                    <span className="mi-centro-code">SIGERD {state.centro.codigo}</span>
                    <button type="button" className="mi-centro-textbtn" onClick={quitarCentro}>Quitar</button>
                  </div>
                  <strong>{state.centro.nombre}</strong>
                  <p>
                    {state.centro.distritoNombre}
                    {state.centro.nivel ? `, ${state.centro.nivel}` : ''}
                    {state.centro.matricula != null ? `, ${state.centro.matricula.toLocaleString('es-DO')} estudiantes` : ''}
                  </p>
                  <div className="mi-centro-selected-actions">
                    <a href={state.centro.url} className="mi-centro-btn mi-centro-btn--primary">Ver ficha</a>
                    <a href={enlaceComoLlegar(state.centro)} target="_blank" rel="noopener noreferrer" className="mi-centro-btn">Cómo llegar</a>
                  </div>
                </div>
              ) : ready && state.distrito ? (
                <div className="mi-centro-selected">
                  <span className="mi-centro-code">Distrito {state.distrito}</span>
                  <strong>{nombreDistrito(state.distrito)}</strong>
                  <p>Tu distrito está guardado. En la portada verás noticias, eventos y videos relacionados.</p>
                  <div className="mi-centro-selected-actions">
                    <a href="/distritos" className="mi-centro-btn mi-centro-btn--primary">Ver distrito</a>
                    <a href="/mapa" className="mi-centro-btn">Explorar mapa</a>
                  </div>
                </div>
              ) : (
                <p className="mi-centro-intro">
                  Elige tu distrito o busca tu centro educativo. Se guardará solo en este dispositivo.
                </p>
              )}

              <div className="mi-centro-field">
                <label htmlFor="mi-centro-distrito">Mi distrito</label>
                <select
                  id="mi-centro-distrito"
                  value={state.distrito || ''}
                  onChange={e => cambiarDistrito(e.target.value)}
                >
                  <option value="">Selecciona tu distrito</option>
                  {DISTRITOS_MI.map(d => (
                    <option key={d.codigo} value={d.codigo}>{d.codigo} {d.nombre}</option>
                  ))}
                </select>
              </div>

              <div className="mi-centro-search">
                <label htmlFor="mi-centro-buscar">Buscar mi centro educativo</label>
                <div className="mi-centro-search-box">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                  <input
                    id="mi-centro-buscar"
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Nombre o código SIGERD"
                    autoComplete="off"
                  />
                </div>
                {buscando && <p className="mi-centro-hint">Buscando centros...</p>}
                {errorBusqueda && <p className="mi-centro-error">{errorBusqueda}</p>}
                {!buscando && query.trim().length >= 2 && resultados.length === 0 && !errorBusqueda && (
                  <p className="mi-centro-hint">No se encontraron centros con ese nombre o código.</p>
                )}
                {resultados.length > 0 && (
                  <ul className="mi-centro-results">
                    {resultados.map(c => (
                      <li key={c.codigo}>
                        <button type="button" onClick={() => elegirCentro(c)}>
                          <strong>{c.nombre}</strong>
                          <span>{c.codigo}, {c.distritoNombre}{c.nivel ? `, ${c.nivel}` : ''}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mi-centro-favs">
                <div className="mi-centro-favs-head">
                  <span>Centros favoritos</span>
                  {compararUrl && (
                    <a href={compararUrl} className="mi-centro-textbtn">Comparar favoritos</a>
                  )}
                </div>
                {!ready || state.favoritos.length === 0 ? (
                  <p className="mi-centro-hint">
                    Aún no tienes centros guardados. Búscalos arriba o guarda uno desde su ficha.
                  </p>
                ) : (
                  <ul className="mi-centro-fav-list">
                    {state.favoritos.map(c => (
                      <li key={c.codigo}>
                        <div className="mi-centro-fav-info">
                          <strong>{c.nombre}</strong>
                          <span>{c.codigo}, {c.distritoNombre}</span>
                        </div>
                        <div className="mi-centro-fav-actions">
                          <a href={c.url} className="mi-centro-mini-btn">Ver</a>
                          {state.centro?.codigo !== c.codigo && (
                            <button type="button" className="mi-centro-mini-btn" onClick={() => usarFavorito(c)}>Usar</button>
                          )}
                          <button
                            type="button"
                            className="mi-centro-mini-btn mi-centro-mini-btn--danger"
                            onClick={() => quitarFavorito(c.codigo)}
                            aria-label={`Quitar ${c.nombre} de favoritos`}
                          >
                            Quitar
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {(state.centro || state.distrito || state.favoritos.length > 0) && (
                <button type="button" className="mi-centro-clear" onClick={borrarSeleccion}>
                  Borrar mi selección
                </button>
              )}
            </div>

            <p className="mi-centro-privacy">
              Tus preferencias se guardan solo en este dispositivo. No necesitas crear una cuenta.
            </p>
          </aside>
        )}
      </div>
    </>
  )
}
