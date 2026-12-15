// components/landing/BuscarCentroSection.tsx
'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { centrosPorDistrito } from '@/data/centros'
import { centrosPrivadosPorDistrito } from '@/data/centros-privados'
import { centrosPrivadosAdicionalesPorDistrito } from '@/data/centros-adicionales-privados'
import centrosNuevos from '@/data/centros-nuevos-2026-2027.json'
import { ubicacionesPorCodigo } from '@/data/ubicaciones'
import { normalizar } from '@/lib/texto'
import { urlCentro } from '@/lib/slug'
import {
  etiquetaEstado,
  matriculaCentro,
  PERIODO_MATRICULA_CENTROS,
} from '@/lib/matricula-centros'

const PAGE_SIZE = 12

interface CentroItem {
  codigo?: string
  nombre: string
  nivel?: string
  sector?: string
  tipo: 'Público' | 'Privado' | 'Semioficial'
  secciones?: number
  matricula?: number
  periodo?: string
  estado?: string
  distrito?: string
  distritoCodigo?: string
}

function claseEstado(estado?: string): string {
  if (estado === 'Autorizado') return 'ok'
  if (estado === 'No autorizado') return 'no'
  if (estado === 'Cerrado') return 'cerrado'
  return 'temporal'
}

function todosLosCentros(): CentroItem[] {
  const items: CentroItem[] = []
  centrosPorDistrito.forEach(d => {
    d.centros.forEach(c => {
      items.push({
        codigo: c.codigo,
        nombre: c.nombre,
        nivel: c.nivel,
        sector: c.sector || (c.codigo ? ubicacionesPorCodigo[c.codigo]?.sector : undefined),
        secciones: c.secciones,
        matricula: c.matricula,
        tipo: c.tipo || 'Público',
        distrito: d.nombre,
        distritoCodigo: d.codigo,
      })
    })
  })
  centrosPrivadosPorDistrito.concat(centrosPrivadosAdicionalesPorDistrito).forEach(d => {
    d.centros.forEach(c => {
      items.push({
        codigo: c.codigo,
        nombre: c.nombre,
        nivel: c.nivel,
        sector: c.sector || (c.codigo ? ubicacionesPorCodigo[c.codigo]?.sector : undefined),
        matricula: c.matricula,
        tipo: 'Privado',
        distrito: d.nombre,
        distritoCodigo: d.codigo,
      })
    })
  })
  for (const c of centrosNuevos.centros) {
    items.push({
      codigo: c.codigo,
      nombre: c.nombre,
      tipo: c.tipo as 'Público' | 'Privado' | 'Semioficial',
      distrito: c.distritoNombre,
      distritoCodigo: c.distrito,
      matricula: c.matricula,
      secciones: c.secciones,
      periodo: c.periodo,
      estado: c.estado,
    })
  }
  // Hay centros que aparecen en más de un listado (público/privado o niveles).
  // Se conserva un solo registro por código para no duplicar matrícula.
  const vistos = new Set<string>()
  return items
    .filter(c => {
      if (!c.codigo) return true
      if (vistos.has(c.codigo)) return false
      vistos.add(c.codigo)
      return true
    })
    .map(c => {
      const oficial = matriculaCentro(c.codigo)
      return {
        ...c,
        matricula: oficial?.m,
        secciones: oficial?.s,
        estado: oficial?.estado,
        periodo: oficial ? PERIODO_MATRICULA_CENTROS : undefined,
      }
    })
}

export default function BuscarCentroSection({ hideHeader = false }: { hideHeader?: boolean }) {
  const [query, setQuery] = useState('')
  const [distrito, setDistrito] = useState('todos')
  const [tipo, setTipo] = useState<'Todos' | 'Público' | 'Privado' | 'Semioficial'>('Todos')
  const [estado, setEstado] = useState('Todos')
  const [orden, setOrden] = useState<'nombre' | 'matricula' | 'distrito'>('nombre')
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [centros, setCentros] = useState<CentroItem[]>([])

  useEffect(() => {
    setCentros(todosLosCentros())
  }, [])

  const distritos = useMemo(() => {
    const map = new Map<string, string>()
    centros.forEach(c => {
      if (c.distrito && c.distritoCodigo) map.set(c.distritoCodigo, c.distrito)
    })
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [centros])

  const q = normalizar(query.trim())
  const filtrados = useMemo(() => {
    return centros.filter(c => {
      if (distrito !== 'todos' && c.distritoCodigo !== distrito) return false
      if (tipo !== 'Todos' && c.tipo !== tipo) return false
      if (estado !== 'Todos' && (c.estado || '') !== estado) return false
      if (!q) return true
      return (
        normalizar(c.nombre).includes(q) ||
        normalizar(c.codigo).includes(q) ||
        normalizar(c.sector).includes(q) ||
        normalizar(c.nivel).includes(q)
      )
    })
  }, [centros, distrito, tipo, estado, q])

  const ordenados = useMemo(() => {
    const copia = [...filtrados]
    if (orden === 'matricula') {
      copia.sort((a, b) => (b.matricula || 0) - (a.matricula || 0) || a.nombre.localeCompare(b.nombre))
    } else if (orden === 'distrito') {
      copia.sort((a, b) =>
        (a.distritoCodigo || '').localeCompare(b.distritoCodigo || '') ||
        a.nombre.localeCompare(b.nombre)
      )
    } else {
      copia.sort((a, b) => a.nombre.localeCompare(b.nombre))
    }
    return copia
  }, [filtrados, orden])

  const totalMatricula = useMemo(
    () => filtrados.reduce((suma, c) => suma + (c.matricula || 0), 0),
    [filtrados]
  )
  const totalSecciones = useMemo(
    () => filtrados.reduce((suma, c) => suma + (c.secciones || 0), 0),
    [filtrados]
  )
  const sinDatos = useMemo(
    () => filtrados.filter(c => !c.periodo).length,
    [filtrados]
  )

  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [q, distrito, tipo, estado, orden])

  const shown = ordenados.slice(0, visible)
  const hayFiltros = Boolean(q) || distrito !== 'todos' || tipo !== 'Todos' || estado !== 'Todos'

  const limpiarFiltros = () => {
    setQuery('')
    setDistrito('todos')
    setTipo('Todos')
    setEstado('Todos')
  }

  return (
    <section id="buscar-centro" className="section buscar-centro-section" aria-label="Buscar centro educativo">
      <div className="container">
        {!hideHeader && (
          <div className="section-header">
            <span className="section-eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Búsqueda de Centros
            </span>
            <h2>Buscar Centro Educativo</h2>
            <p>Encuentra centros públicos y privados de la Regional 15 por nombre, código SIGERD o sector, con la matrícula y las secciones oficiales de 2026-2027.</p>
            <div className="section-divider"></div>
          </div>
        )}

        {/* ── FILTROS ── */}
        <div className="buscar-centro-filtros" role="search">
          <div className="buscar-centro-search">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="search"
              placeholder="Nombre del centro, código SIGERD o sector…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              aria-label="Buscar centro educativo por nombre, código o sector"
            />
            {query && (
              <button type="button" className="buscar-centro-clear" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">&times;</button>
            )}
          </div>
          <select
            value={distrito}
            onChange={e => setDistrito(e.target.value)}
            aria-label="Filtrar por distrito"
          >
            <option value="todos">Todos los distritos</option>
            {distritos.map(([cod, nom]) => (
              <option key={cod} value={cod}>{cod} · {nom}</option>
            ))}
          </select>
          <select
            value={tipo}
            onChange={e => setTipo(e.target.value as typeof tipo)}
            aria-label="Filtrar por tipo de centro"
          >
            {(['Todos', 'Público', 'Privado', 'Semioficial'] as const).map(t => (
              <option key={t} value={t}>{t === 'Todos' ? 'Público y privado' : t}</option>
            ))}
          </select>
          <select
            value={estado}
            onChange={e => setEstado(e.target.value)}
            aria-label="Filtrar por estado de autorización"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Autorizado">Autorizado</option>
            <option value="Centro Autorizado temporalmente">Autorización temporal</option>
            <option value="No autorizado">No autorizado</option>
            <option value="Cerrado">Cerrado</option>
          </select>
          <select
            value={orden}
            onChange={e => setOrden(e.target.value as typeof orden)}
            aria-label="Ordenar los resultados"
          >
            <option value="nombre">Ordenar por nombre</option>
            <option value="matricula">Mayor matrícula primero</option>
            <option value="distrito">Por distrito</option>
          </select>
          {hayFiltros && (
            <button type="button" className="buscar-centro-clear-filtros" onClick={limpiarFiltros}>
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="buscar-centro-resumen" role="status">
          <p className="buscar-centro-count">
            {filtrados.length.toLocaleString('es-DO')} centros {q && `para «${query}»`}
            {distrito !== 'todos' && ` · ${distritos.find(([c]) => c === distrito)?.[1]}`}
          </p>
          <p className="buscar-centro-totales">
            <strong>{totalMatricula.toLocaleString('es-DO')}</strong> estudiantes
            {' · '}
            <strong>{totalSecciones.toLocaleString('es-DO')}</strong> secciones
            <span className="buscar-centro-periodo">{PERIODO_MATRICULA_CENTROS}</span>
            {sinDatos > 0 && (
              <span className="buscar-centro-sin-datos">
                {sinDatos} centros sin matrícula {PERIODO_MATRICULA_CENTROS}
              </span>
            )}
          </p>
        </div>

        {/* ── RESULTADOS ── */}
        {filtrados.length === 0 ? (
          <div className="buscar-centro-empty">
            <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="var(--gray-mid)" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <p>No se encontraron centros que coincidan con tu búsqueda.</p>
            <p className="buscar-centro-empty-sub">Prueba con otro nombre, código SIGERD o sector.</p>
          </div>
        ) : (
          <>
            <div className="buscar-centro-grid">
              {shown.map((c, i) => {
                const ubicacion = c.codigo ? ubicacionesPorCodigo[c.codigo] : undefined
                const sector = c.sector || ubicacion?.sector
                const direccion = ubicacion?.direccion
                const tienePin = Boolean(ubicacion?.enlace)
                const enlaceMaps = ubicacion?.enlace || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([c.nombre, c.codigo, c.distritoCodigo, c.distrito, 'República Dominicana'].filter(Boolean).join(' '))}`
                return (
                  <article className="buscar-centro-card" key={`${c.codigo || ''}-${c.nombre}-${i}`}>
                    <div className="buscar-centro-card-top">
                      <span className="buscar-centro-code">{c.codigo || '-'}</span>
                      {c.nivel && <span className="buscar-centro-nivel">{c.nivel}</span>}
                      <span className={`buscar-centro-tipo tipo-${c.tipo === 'Público' ? 'pub' : c.tipo === 'Privado' ? 'priv' : 'semi'}`}>{c.tipo}</span>
                      {c.estado && (
                        <span className={`buscar-centro-estado estado-${claseEstado(c.estado)}`}>
                          {etiquetaEstado(c.estado)}
                        </span>
                      )}
                    </div>
                    <h3>{c.nombre}</h3>
                    <p className="buscar-centro-meta">
                      {c.secciones != null ? `${c.secciones} secciones · ` : ''}
                      {c.matricula != null
                        ? `${c.matricula.toLocaleString('es-DO')} estudiantes${c.periodo ? ` · ${c.periodo}` : ''}`
                        : `Sin matrícula ${PERIODO_MATRICULA_CENTROS}`}
                    </p>
                    {c.distrito && (
                      <span className="buscar-centro-distrito">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/></svg>
                        Distrito {c.distritoCodigo} · {c.distrito}
                      </span>
                    )}
                    {sector && (
                      <span className="buscar-centro-sector">
                        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        Sector {sector}
                      </span>
                    )}
                    {direccion && <span className="buscar-centro-address">{direccion}</span>}
                    <div className="buscar-centro-acciones">
                      <a className="buscar-centro-maps" href={urlCentro(c.nombre, c.codigo || '')}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                        Ficha
                      </a>
                      <a className="buscar-centro-maps" href={enlaceMaps} target="_blank" rel="noopener noreferrer" aria-label={`${tienePin ? 'Ver' : 'Buscar'} ${c.nombre} en Google Maps`}>
                        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        {tienePin ? 'Ver en Google Maps' : 'Buscar en Google Maps'}
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
            {shown.length < filtrados.length && (
              <div className="buscar-centro-more-wrap">
                <button type="button" className="buscar-centro-more" onClick={() => setVisible(v => v + PAGE_SIZE)}>
                  Mostrar más centros ({filtrados.length - shown.length} restantes)
                </button>
              </div>
            )}
          </>
        )}

        <p className="buscar-centro-note">
          Matrícula y secciones oficiales del año escolar {PERIODO_MATRICULA_CENTROS}, según la Regional 15.
          {' '}La Regional 15 administra más de 1,400 centros en 6 distritos.
        </p>
      </div>
    </section>
  )
}
