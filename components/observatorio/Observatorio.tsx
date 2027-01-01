'use client'

import { useEffect, useMemo, useState } from 'react'
import MapaEscolar from '@/components/observatorio/MapaEscolar'
import { urlCentro } from '@/lib/slug'
import { normalizar } from '@/lib/texto'
import {
  NIVELES,
  PERIODO_ACTUAL,
  type MatriculaCelda,
  type NivelKey,
  type PeriodoMatricula,
} from '@/lib/matricula'
import type { CentroObservatorio, CentrosResumen } from '@/lib/observatorio'

interface ObservatorioProps {
  centros: CentrosResumen
}

type DistritoFiltro = 'todos' | '1501' | '1502' | '1503' | '1504' | '1505' | '1506'
type NivelFiltro = 'todos' | NivelKey

const DISTRITOS: { code: Exclude<DistritoFiltro, 'todos'>; name: string }[] = [
  { code: '1501', name: 'Los Alcarrizos' },
  { code: '1502', name: 'Santo Domingo Centro' },
  { code: '1503', name: 'Santo Domingo Sur-Central' },
  { code: '1504', name: 'Santo Domingo Noroeste' },
  { code: '1505', name: 'Santo Domingo Oeste / Herrera' },
  { code: '1506', name: 'Pedro Brand' },
]

const NIVEL_NOMBRE: Record<NivelKey, string> = {
  inicial: 'Inicial',
  primario: 'Primario',
  secundario: 'Secundario',
  adultos: 'Adultos',
}

function fmt(n: number): string {
  return n.toLocaleString('es-DO')
}

function celdaDe(periodo: PeriodoMatricula, distrito: DistritoFiltro, nivel: NivelFiltro): MatriculaCelda {
  if (distrito !== 'todos' && nivel !== 'todos') {
    return periodo.porDistritoNivel[distrito]?.[nivel] ?? { total: 0 }
  }
  if (distrito !== 'todos') {
    return periodo.porDistrito[distrito] ?? { total: 0 }
  }
  if (nivel !== 'todos') {
    return periodo.porNivel[nivel] ?? { total: 0 }
  }
  return {
    total: periodo.total,
    femenino: periodo.porSexo?.femenino,
    masculino: periodo.porSexo?.masculino,
  }
}

function coincideNivel(nivelCentro: string, filtro: NivelFiltro): boolean {
  if (filtro === 'todos') return true
  const texto = normalizar(nivelCentro)
  if (filtro === 'inicial') return texto.includes('inicial')
  if (filtro === 'primario') return texto.includes('primaria') || texto.includes('primario')
  if (filtro === 'secundario') return texto.includes('secundaria') || texto.includes('secundario')
  return texto.includes('adulto')
}

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export default function Observatorio({ centros }: ObservatorioProps) {
  const [distrito, setDistrito] = useState<DistritoFiltro>('todos')
  const [nivel, setNivel] = useState<NivelFiltro>('todos')
  const [listo, setListo] = useState(false)
  const [shareMsg, setShareMsg] = useState('')
  const [distritoAbierto, setDistritoAbierto] = useState<string | null>(null)
  const [consultaCentro, setConsultaCentro] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const d = params.get('distrito')
    const n = params.get('nivel')
    if (d && DISTRITOS.some(item => item.code === d)) setDistrito(d as DistritoFiltro)
    if (n && NIVELES.some(item => item.key === n)) setNivel(n as NivelFiltro)
    setListo(true)
  }, [])

  useEffect(() => {
    if (!listo) return
    const params = new URLSearchParams()
    if (distrito !== 'todos') params.set('distrito', distrito)
    if (nivel !== 'todos') params.set('nivel', nivel)
    const query = params.toString()
    window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`)
  }, [distrito, nivel, listo])

  const resumen = useMemo(() => {
    const actual = celdaDe(PERIODO_ACTUAL, distrito, nivel)
    const femenino = actual.femenino ?? 0
    const masculino = actual.masculino ?? 0
    return {
      total: actual.total,
      femenino,
      masculino,
    }
  }, [distrito, nivel])

  const distritoSeleccionado = DISTRITOS.find(d => d.code === distrito)

  const alcance = distrito === 'todos' && nivel === 'todos'
    ? 'Regional 15'
    : distrito !== 'todos' && nivel !== 'todos'
      ? `Distrito ${distrito.slice(0, 2)}-${distrito.slice(2)} ${distritoSeleccionado?.name ?? ''} - ${NIVEL_NOMBRE[nivel as NivelKey]}`
      : distrito !== 'todos'
        ? `Distrito ${distrito.slice(0, 2)}-${distrito.slice(2)} ${distritoSeleccionado?.name ?? ''}`
        : `Nivel ${NIVEL_NOMBRE[nivel as NivelKey]}`

  const barrasDistrito = useMemo(() => {
    const filas = DISTRITOS.map(d => {
      const c = celdaDe(PERIODO_ACTUAL, d.code, nivel)
      return { ...d, total: c.total, femenino: c.femenino ?? 0, masculino: c.masculino ?? 0 }
    })
    const max = Math.max(...filas.map(f => f.total), 1)
    return { filas, max }
  }, [nivel])

  const barrasNivel = useMemo(() => {
    const filas = NIVELES.map(n => {
      const c = celdaDe(PERIODO_ACTUAL, distrito, n.key)
      return { key: n.key, nombre: n.nombre, total: c.total, femenino: c.femenino ?? 0, masculino: c.masculino ?? 0 }
    })
    const max = Math.max(...filas.map(f => f.total), 1)
    return { filas, max }
  }, [distrito])

  const centrosVisibles = distrito === 'todos'
    ? centros.total
    : centros.porDistrito[distrito]?.total ?? 0

  const pctFemenino = resumen.total > 0 ? (resumen.femenino / resumen.total) * 100 : 0
  const pctMasculino = resumen.total > 0 ? (resumen.masculino / resumen.total) * 100 : 0
  const pctTotalDistrito = pctFemenino + pctMasculino || 1

  const abiertoInfo = DISTRITOS.find(d => d.code === distritoAbierto) ?? null
  const abiertoMatricula = distritoAbierto ? celdaDe(PERIODO_ACTUAL, distritoAbierto as DistritoFiltro, 'todos') : null
  const abiertoCentrosResumen = distritoAbierto ? centros.porDistrito[distritoAbierto] : null

  const centrosAbiertos = useMemo(() => {
    if (!distritoAbierto) return { lista: [] as CentroObservatorio[], totalNivel: 0 }
    const base = centros.detalle[distritoAbierto] ?? []
    const porNivel = base.filter(c => coincideNivel(c.nivel, nivel))
    const q = normalizar(consultaCentro.trim())
    const lista = q
      ? porNivel.filter(c => normalizar(c.nombre).includes(q) || c.codigo.includes(q))
      : porNivel
    return { lista, totalNivel: porNivel.length }
  }, [centros, distritoAbierto, nivel, consultaCentro])

  const limpiarFiltros = () => {
    setDistrito('todos')
    setNivel('todos')
  }

  const toggleDistrito = (code: string) => {
    if (distritoAbierto === code) {
      setDistritoAbierto(null)
      return
    }
    setDistritoAbierto(code)
    setConsultaCentro('')
  }

  const descargarCsv = () => {
    const lines: string[] = []
    const add = (...cells: (string | number)[]) => lines.push(cells.map(csvCell).join(','))

    add('Observatorio Educativo Regional 15')
    add('Año escolar', PERIODO_ACTUAL.periodo)
    add('Filtro distrito', alcance)
    add('Filtro nivel', nivel === 'todos' ? 'Todos' : NIVEL_NOMBRE[nivel as NivelKey])
    add('')
    add('Resumen')
    add('Matrícula total', resumen.total)
    add('Matrícula femenina', resumen.femenino)
    add('Matrícula masculina', resumen.masculino)
    add('Centros educativos', centrosVisibles)
    add('Distritos educativos', DISTRITOS.length)
    add('')
    add('Matrícula por distrito', 'Total', 'Femenino', 'Masculino')
    barrasDistrito.filas.forEach(f => add(f.name, f.total, f.femenino, f.masculino))
    add('')
    add('Matrícula por nivel', 'Total', 'Femenino', 'Masculino')
    barrasNivel.filas.forEach(f => add(f.nombre, f.total, f.femenino, f.masculino))
    add('')
    add('Centros educativos', 'Públicos', 'Privados', 'Semioficiales', 'Total')
    DISTRITOS.forEach(d => {
      const c = centros.porDistrito[d.code] ?? { publicos: 0, privados: 0, semioficiales: 0, total: 0 }
      add(d.name, c.publicos, c.privados, c.semioficiales, c.total)
    })
    add('Total regional', centros.publicos, centros.privados, centros.semioficiales, centros.total)

    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `observatorio-regional15-${PERIODO_ACTUAL.periodo}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const compartir = async () => {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Observatorio Educativo Regional 15',
          text: `Matrícula y centros educativos de la Regional 15 (${PERIODO_ACTUAL.periodo}).`,
          url,
        })
        return
      }
    } catch (err) {
      // Si el usuario cancela el dialogo nativo se termina sin mostrar aviso.
      if ((err as DOMException | undefined)?.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(url)
      setShareMsg('Enlace copiado al portapapeles.')
    } catch {
      setShareMsg('Copia el enlace desde la barra de direcciones.')
    }
    window.setTimeout(() => setShareMsg(''), 2800)
  }

  return (
    <main className="page-main obs-page">
      <section className="obs-hero">
        <div className="container">
          <span className="obs-hero-eyebrow">Datos abiertos</span>
          <h1>Observatorio Educativo</h1>
          <p>
            Consulta la matrícula oficial del año escolar {PERIODO_ACTUAL.periodo}, la distribución de los centros
            educativos y el mapa escolar de los seis distritos de la Regional 15.
          </p>
        </div>
      </section>

      <section className="obs-section">
        <div className="container">
          <div className="obs-toolbar">
            <div className="obs-filters" role="search" aria-label="Filtros del observatorio">
              <label className="obs-field">
                <span>Distrito</span>
                <select value={distrito} onChange={e => setDistrito(e.target.value as DistritoFiltro)}>
                  <option value="todos">Todos los distritos</option>
                  {DISTRITOS.map(d => (
                    <option key={d.code} value={d.code}>
                      {d.code.slice(0, 2)}-{d.code.slice(2)} {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="obs-field">
                <span>Nivel educativo</span>
                <select value={nivel} onChange={e => setNivel(e.target.value as NivelFiltro)}>
                  <option value="todos">Todos los niveles</option>
                  {NIVELES.map(n => (
                    <option key={n.key} value={n.key}>{n.nombre}</option>
                  ))}
                </select>
              </label>
              {(distrito !== 'todos' || nivel !== 'todos') && (
                <button type="button" className="obs-clear" onClick={limpiarFiltros}>
                  Limpiar filtros
                </button>
              )}
            </div>
            <div className="obs-actions">
              <button type="button" className="obs-action" onClick={descargarCsv}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M4 21h16" />
                </svg>
                Descargar CSV
              </button>
              <button type="button" className="obs-action" onClick={compartir}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                  <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
                </svg>
                Compartir
              </button>
            </div>
          </div>
          {shareMsg && <p className="obs-feedback" role="status">{shareMsg}</p>}

          <div className="obs-scope">
            <span>Mostrando:</span>
            <strong>{alcance}</strong>
            <span className="obs-scope-period">Año escolar {PERIODO_ACTUAL.periodo}</span>
          </div>

          <div className="obs-kpis">
            <div className="obs-kpi">
              <span className="obs-kpi-label">Matrícula total</span>
              <strong className="obs-kpi-value">{fmt(resumen.total)}</strong>
              <span className="obs-kpi-sub">Estudiantes en {alcance}</span>
            </div>
            <div className="obs-kpi">
              <span className="obs-kpi-label">Matrícula femenina</span>
              <strong className="obs-kpi-value">{fmt(resumen.femenino)}</strong>
              <span className="obs-kpi-sub">{pctFemenino.toFixed(1)}% del total</span>
            </div>
            <div className="obs-kpi">
              <span className="obs-kpi-label">Matrícula masculina</span>
              <strong className="obs-kpi-value">{fmt(resumen.masculino)}</strong>
              <span className="obs-kpi-sub">{pctMasculino.toFixed(1)}% del total</span>
            </div>
            <div className="obs-kpi">
              <span className="obs-kpi-label">Centros educativos</span>
              <strong className="obs-kpi-value">{fmt(centrosVisibles)}</strong>
              <span className="obs-kpi-sub">
                {distrito === 'todos' ? 'En los 6 distritos educativos' : `En ${distritoSeleccionado?.name ?? 'el distrito'}`}
              </span>
            </div>
            <div className="obs-kpi">
              <span className="obs-kpi-label">Distritos educativos</span>
              <strong className="obs-kpi-value">{DISTRITOS.length}</strong>
              <span className="obs-kpi-sub">Cobertura regional</span>
            </div>
          </div>

          <div className="obs-grid">
            <section className="obs-card" aria-labelledby="obs-distritos-title">
              <div className="obs-card-head">
                <div>
                  <h2 id="obs-distritos-title">Matrícula por distrito</h2>
                  <p>
                    {nivel === 'todos'
                      ? 'Total de estudiantes por distrito educativo.'
                      : `Estudiantes de ${NIVEL_NOMBRE[nivel as NivelKey]} por distrito educativo.`}
                  </p>
                </div>
                {distrito !== 'todos' && (
                  <button type="button" className="obs-link-btn" onClick={() => setDistrito('todos')}>
                    Ver todos
                  </button>
                )}
              </div>
              <div className="obs-bars" role="group" aria-label="Matrícula por distrito">
                {barrasDistrito.filas.map(fila => {
                  const activo = distrito === fila.code
                  const ancho = Math.max((fila.total / barrasDistrito.max) * 100, 2)
                  return (
                    <button
                      key={fila.code}
                      type="button"
                      className={`obs-bar-row${activo ? ' is-active' : ''}`}
                      onClick={() => setDistrito(activo ? 'todos' : fila.code)}
                      aria-pressed={activo}
                      title={`${fila.name}: ${fmt(fila.total)} estudiantes. Toca para filtrar.`}
                    >
                      <span className="obs-bar-label">
                        <span className="obs-bar-code">{fila.code.slice(0, 2)}-{fila.code.slice(2)}</span>
                        <span>{fila.name}</span>
                      </span>
                      <span className="obs-bar-track">
                        <span className="obs-bar-fill" style={{ width: `${ancho}%` }} />
                      </span>
                      <span className="obs-bar-value">{fmt(fila.total)}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            <div className="obs-stack">
              <section className="obs-card" aria-labelledby="obs-niveles-title">
                <div className="obs-card-head">
                  <div>
                    <h2 id="obs-niveles-title">Matrícula por nivel</h2>
                    <p>
                      {distrito === 'todos'
                        ? 'Distribución regional por nivel educativo.'
                        : `Distribución por nivel en ${distritoSeleccionado?.name ?? 'el distrito seleccionado'}.`}
                    </p>
                  </div>
                  {nivel !== 'todos' && (
                    <button type="button" className="obs-link-btn" onClick={() => setNivel('todos')}>
                      Ver todos
                    </button>
                  )}
                </div>
                <div className="obs-bars obs-bars--nivel" role="group" aria-label="Matrícula por nivel educativo">
                  {barrasNivel.filas.map(fila => {
                    const activo = nivel === fila.key
                    const ancho = Math.max((fila.total / barrasNivel.max) * 100, 2)
                    return (
                      <button
                        key={fila.key}
                        type="button"
                        className={`obs-bar-row${activo ? ' is-active' : ''}`}
                        onClick={() => setNivel(activo ? 'todos' : fila.key)}
                        aria-pressed={activo}
                        title={`${fila.nombre}: ${fmt(fila.total)} estudiantes. Toca para filtrar.`}
                      >
                        <span className="obs-bar-label">
                          <span>{fila.nombre}</span>
                        </span>
                        <span className="obs-bar-track">
                          <span className="obs-bar-fill" style={{ width: `${ancho}%` }} />
                        </span>
                        <span className="obs-bar-value">{fmt(fila.total)}</span>
                      </button>
                    )
                  })}
                </div>
              </section>

              <section className="obs-card" aria-labelledby="obs-sexo-title">
                <div className="obs-card-head">
                  <div>
                    <h2 id="obs-sexo-title">Composición por sexo</h2>
                    <p>Distribución de la matrícula seleccionada.</p>
                  </div>
                </div>
                <div
                  className="obs-sexo-bar"
                  role="img"
                  aria-label={`Matrícula femenina ${fmt(resumen.femenino)} (${pctFemenino.toFixed(1)}%), masculina ${fmt(resumen.masculino)} (${pctMasculino.toFixed(1)}%)`}
                >
                  <span className="obs-sexo-fem" style={{ width: `${(pctFemenino / pctTotalDistrito) * 100}%` }} />
                  <span className="obs-sexo-masc" style={{ width: `${(pctMasculino / pctTotalDistrito) * 100}%` }} />
                </div>
                <ul className="obs-sexo-legend">
                  <li>
                    <i className="obs-dot fem" aria-hidden="true" />
                    Femenino
                    <strong>{fmt(resumen.femenino)}</strong>
                    <small>{pctFemenino.toFixed(1)}%</small>
                  </li>
                  <li>
                    <i className="obs-dot masc" aria-hidden="true" />
                    Masculino
                    <strong>{fmt(resumen.masculino)}</strong>
                    <small>{pctMasculino.toFixed(1)}%</small>
                  </li>
                </ul>
              </section>
            </div>
          </div>

          <section className="obs-card" aria-labelledby="obs-estudiantes-title">
            <div className="obs-card-head">
              <div>
                <h2 id="obs-estudiantes-title">Estudiantes por distrito</h2>
                <p>Toca un distrito para desplegar sus centros educativos y consultar su matrícula por nivel.</p>
              </div>
            </div>
            <div className="obs-accordion">
              {DISTRITOS.map(d => {
                const abierto = distritoAbierto === d.code
                const fila = barrasDistrito.filas.find(f => f.code === d.code)
                const resumenCentros = centros.porDistrito[d.code] ?? { publicos: 0, privados: 0, semioficiales: 0, total: 0 }
                const panelId = `obs-centros-panel-${d.code}`
                const centrosNivel = PERIODO_ACTUAL.porDistritoNivel[d.code] ?? {}
                return (
                  <div key={d.code} className={`obs-acc-item${abierto ? ' is-open' : ''}${distrito === d.code ? ' is-selected' : ''}`}>
                    <button
                      type="button"
                      className="obs-acc-head"
                      onClick={() => toggleDistrito(d.code)}
                      aria-expanded={abierto}
                      aria-controls={panelId}
                    >
                      <span className="obs-acc-title">
                        <strong>
                          <span className="obs-code">{d.code.slice(0, 2)}-{d.code.slice(2)}</span> {d.name}
                        </strong>
                        <small>{abierto ? 'Toca para ocultar los centros educativos' : 'Toca para ver los centros educativos'}</small>
                      </span>
                      <span className="obs-acc-stats">
                        <span className="obs-acc-stat">
                          <span>Estudiantes</span>
                          <strong>{fmt(fila?.total ?? 0)}</strong>
                        </span>
                        <span className="obs-acc-stat">
                          <span>Centros</span>
                          <strong>{fmt(resumenCentros.total)}</strong>
                        </span>
                        <span className="obs-acc-chevron" aria-hidden="true">
                          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </span>
                      </span>
                    </button>

                    {abierto && (
                      <div className="obs-acc-panel" id={panelId}>
                        <div className="obs-acc-summary">
                          <div>
                            <span>Matrícula total</span>
                            <strong>{fmt(abiertoMatricula?.total ?? 0)}</strong>
                          </div>
                          <div>
                            <span>Femenina</span>
                            <strong>{fmt(abiertoMatricula?.femenino ?? 0)}</strong>
                          </div>
                          <div>
                            <span>Masculina</span>
                            <strong>{fmt(abiertoMatricula?.masculino ?? 0)}</strong>
                          </div>
                          <div>
                            <span>Centros educativos</span>
                            <strong>{fmt(abiertoCentrosResumen?.total ?? centrosAbiertos.totalNivel)}</strong>
                          </div>
                        </div>

                        <div className="obs-acc-levels" role="group" aria-label={`Matrícula por nivel en ${d.name}`}>
                          {NIVELES.map(n => {
                            const c = centrosNivel[n.key]
                            const activo = nivel === n.key
                            return (
                              <button
                                key={n.key}
                                type="button"
                                className={`obs-level-chip${activo ? ' is-active' : ''}`}
                                onClick={() => setNivel(activo ? 'todos' : n.key)}
                                aria-pressed={activo}
                                title={`Filtrar por nivel ${n.nombre}`}
                              >
                                {n.nombre} <strong>{fmt(c?.total ?? 0)}</strong>
                              </button>
                            )
                          })}
                        </div>

                        <div className="obs-acc-toolbar">
                          <label className="obs-acc-search">
                            <span className="obs-sr-only">Buscar centro educativo en {d.name}</span>
                            <input
                              type="search"
                              value={consultaCentro}
                              onChange={e => setConsultaCentro(e.target.value)}
                              placeholder="Buscar centro por nombre o código SIGERD"
                            />
                          </label>
                          <span className="obs-acc-count" role="status">
                            {centrosAbiertos.lista.length} de {centrosAbiertos.totalNivel} centros
                            {nivel !== 'todos' ? ` de ${NIVEL_NOMBRE[nivel as NivelKey]}` : ''}
                          </span>
                        </div>

                        <div className="obs-acc-table-wrap">
                          {centrosAbiertos.lista.length === 0 ? (
                            <p className="obs-acc-empty">
                              No se encontraron centros educativos con los filtros seleccionados.
                            </p>
                          ) : (
                            <table className="obs-table obs-table--centros">
                              <caption className="obs-sr-only">Centros educativos de {d.name}</caption>
                              <thead>
                                <tr>
                                  <th scope="col">Código</th>
                                  <th scope="col">Centro educativo</th>
                                  <th scope="col">Nivel</th>
                                  <th scope="col">Tipo</th>
                                  <th scope="col">Matrícula</th>
                                </tr>
                              </thead>
                              <tbody>
                                {centrosAbiertos.lista.map(c => (
                                  <tr key={c.codigo}>
                                    <td>{c.codigo}</td>
                                    <td className="obs-center-cell">
                                      <a className="obs-center-link" href={urlCentro(c.nombre, c.codigo)}>
                                        {c.nombre}
                                      </a>
                                    </td>
                                    <td>{c.nivel}</td>
                                    <td>
                                      <span className={`obs-tipo obs-tipo--${c.tipo === 'Privado' ? 'privado' : c.tipo === 'Semioficial' ? 'semi' : 'publico'}`}>
                                        {c.tipo}
                                      </span>
                                    </td>
                                    <td className="obs-current">{fmt(c.matricula)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          <section className="obs-card obs-map-card" aria-labelledby="obs-mapa-title">
            <div className="obs-card-head">
              <div>
                <h2 id="obs-mapa-title">Mapa escolar interactivo</h2>
                <p>
                  Ubica los centros educativos de la Regional 15 en el mapa. Busca por nombre o código, filtra por
                  distrito, nivel o tipo y compara hasta tres centros.
                </p>
              </div>
              <div className="obs-centers-links">
                <a href="/mapa" className="obs-link-btn">Abrir mapa completo</a>
              </div>
            </div>
            <MapaEscolar />
          </section>

          <section className="obs-card" aria-labelledby="obs-centros-title">
            <div className="obs-card-head">
              <div>
                <h2 id="obs-centros-title">Centros educativos</h2>
                <p>Distribución de los centros de la Regional 15 por distrito y tipo de gestión.</p>
              </div>
              <div className="obs-centers-links">
                <a href="/mapa" className="obs-link-btn">Ver mapa</a>
                <a href="/buscar-centro" className="obs-link-btn">Buscar centro</a>
              </div>
            </div>

            <div className="obs-centers-summary">
              <div>
                <span>Total de centros</span>
                <strong>{fmt(centros.total)}</strong>
              </div>
              <div>
                <span>Públicos</span>
                <strong>{fmt(centros.publicos)}</strong>
              </div>
              <div>
                <span>Privados</span>
                <strong>{fmt(centros.privados)}</strong>
              </div>
              <div>
                <span>Semioficiales</span>
                <strong>{fmt(centros.semioficiales)}</strong>
              </div>
            </div>

            <div
              className="obs-centros-bar"
              role="img"
              aria-label={`Centros públicos ${fmt(centros.publicos)}, privados ${fmt(centros.privados)}, semioficiales ${fmt(centros.semioficiales)}`}
            >
              <span className="seg publico" style={{ width: `${(centros.publicos / Math.max(centros.total, 1)) * 100}%` }} />
              <span className="seg privado" style={{ width: `${(centros.privados / Math.max(centros.total, 1)) * 100}%` }} />
              <span className="seg semi" style={{ width: `${(centros.semioficiales / Math.max(centros.total, 1)) * 100}%` }} />
            </div>
            <div className="obs-legend" aria-hidden="true">
              <span><i className="obs-legend swatch publico" /> Públicos</span>
              <span><i className="obs-legend swatch privado" /> Privados</span>
              <span><i className="obs-legend swatch semi" /> Semioficiales</span>
            </div>

            <div className="obs-table-wrap">
              <table className="obs-table">
                <caption className="obs-sr-only">Centros educativos por distrito y tipo de gestión</caption>
                <thead>
                  <tr>
                    <th scope="col">Distrito educativo</th>
                    <th scope="col">Públicos</th>
                    <th scope="col">Privados</th>
                    <th scope="col">Semioficiales</th>
                    <th scope="col">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {DISTRITOS.map(d => {
                    const c = centros.porDistrito[d.code] ?? { publicos: 0, privados: 0, semioficiales: 0, total: 0 }
                    return (
                      <tr key={d.code} className={distrito === d.code ? 'is-selected' : ''}>
                        <th scope="row">
                          <span className="obs-code">{d.code.slice(0, 2)}-{d.code.slice(2)}</span> {d.name}
                        </th>
                        <td>{fmt(c.publicos)}</td>
                        <td>{fmt(c.privados)}</td>
                        <td>{fmt(c.semioficiales)}</td>
                        <td className="obs-current"><strong>{fmt(c.total)}</strong></td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Regional 15</th>
                    <td>{fmt(centros.publicos)}</td>
                    <td>{fmt(centros.privados)}</td>
                    <td>{fmt(centros.semioficiales)}</td>
                    <td className="obs-current"><strong>{fmt(centros.total)}</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <p className="obs-source">
            <strong>Fuente:</strong> matrícula oficial {PERIODO_ACTUAL.periodo} de la Regional 15 de Educación. Centros
            educativos: listados oficiales de la Regional 15. Las cifras pueden variar según la actualización de los
            registros oficiales.
          </p>
        </div>
      </section>
    </main>
  )
}
