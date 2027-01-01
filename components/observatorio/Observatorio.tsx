'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  NIVELES,
  PERIODO_ACTUAL,
  PERIODO_BASE,
  type MatriculaCelda,
  type NivelKey,
  type PeriodoMatricula,
} from '@/lib/matricula'

interface CentrosDistritoResumen {
  publicos: number
  privados: number
  semioficiales: number
  total: number
}

interface CentrosResumen {
  total: number
  publicos: number
  privados: number
  semioficiales: number
  porDistrito: Record<string, CentrosDistritoResumen>
}

interface ObservatorioProps {
  centros: CentrosResumen
}

type DistritoFiltro = 'todos' | '1501' | '1502' | '1503' | '1504' | '1505' | '1506'
type NivelFiltro = 'todos' | NivelKey

const DISTRITOS: { code: Exclude<DistritoFiltro, 'todos'>; name: string; short: string }[] = [
  { code: '1501', name: 'Los Alcarrizos', short: 'Los Alcarrizos' },
  { code: '1502', name: 'Santo Domingo Centro', short: 'Santo Domingo Centro' },
  { code: '1503', name: 'Santo Domingo Sur-Central', short: 'Santo Domingo Sur-Central' },
  { code: '1504', name: 'Santo Domingo Noroeste', short: 'Santo Domingo Noroeste' },
  { code: '1505', name: 'Santo Domingo Oeste / Herrera', short: 'Santo Domingo Oeste' },
  { code: '1506', name: 'Pedro Brand', short: 'Pedro Brand' },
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

function fmtPct(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return '-'
  const signo = n > 0 ? '+' : ''
  return `${signo}${n.toFixed(1)}%`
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

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export default function Observatorio({ centros }: ObservatorioProps) {
  const [distrito, setDistrito] = useState<DistritoFiltro>('todos')
  const [nivel, setNivel] = useState<NivelFiltro>('todos')
  const [listo, setListo] = useState(false)
  const [shareMsg, setShareMsg] = useState('')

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
    const base = celdaDe(PERIODO_BASE, distrito, nivel)
    const femenino = actual.femenino ?? 0
    const masculino = actual.masculino ?? 0
    const diferencia = actual.total - base.total
    const variacion = base.total > 0 ? (diferencia / base.total) * 100 : null
    return {
      total: actual.total,
      base: base.total,
      femenino,
      masculino,
      diferencia,
      variacion,
    }
  }, [distrito, nivel])

  const distritoSeleccionado = DISTRITOS.find(d => d.code === distrito)
  const nivelSeleccionado = NIVELES.find(n => n.key === nivel)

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

  const comparativo = useMemo(() => {
    let filas: { label: string; anterior: number; actual: number }[] = []

    if (distrito !== 'todos' && nivel !== 'todos') {
      const a = celdaDe(PERIODO_BASE, distrito, nivel).total
      const b = celdaDe(PERIODO_ACTUAL, distrito, nivel).total
      filas = [{
        label: `${distritoSeleccionado?.name ?? distrito} - ${NIVEL_NOMBRE[nivel as NivelKey]}`,
        anterior: a,
        actual: b,
      }]
    } else if (distrito !== 'todos') {
      filas = NIVELES.map(n => ({
        label: n.nombre,
        anterior: celdaDe(PERIODO_BASE, distrito, n.key).total,
        actual: celdaDe(PERIODO_ACTUAL, distrito, n.key).total,
      }))
    } else if (nivel !== 'todos') {
      filas = DISTRITOS.map(d => ({
        label: d.name,
        anterior: celdaDe(PERIODO_BASE, d.code, nivel).total,
        actual: celdaDe(PERIODO_ACTUAL, d.code, nivel).total,
      }))
    } else {
      filas = DISTRITOS.map(d => ({
        label: d.name,
        anterior: celdaDe(PERIODO_BASE, d.code, 'todos').total,
        actual: celdaDe(PERIODO_ACTUAL, d.code, 'todos').total,
      }))
    }

    const conDelta = filas.map(f => {
      const diferencia = f.actual - f.anterior
      const variacion = f.anterior > 0 ? (diferencia / f.anterior) * 100 : null
      return { ...f, diferencia, variacion }
    })
    const max = Math.max(...conDelta.flatMap(f => [f.anterior, f.actual]), 1)
    const totalAnterior = conDelta.reduce((acc, f) => acc + f.anterior, 0)
    const totalActual = conDelta.reduce((acc, f) => acc + f.actual, 0)
    return {
      filas: conDelta,
      max,
      totalAnterior,
      totalActual,
      diferenciaTotal: totalActual - totalAnterior,
      variacionTotal: totalAnterior > 0 ? ((totalActual - totalAnterior) / totalAnterior) * 100 : null,
    }
  }, [distrito, nivel, distritoSeleccionado])

  const descripcionComparativo = distrito !== 'todos' && nivel !== 'todos'
    ? `Comparativo del ${alcance} entre ambos años escolares.`
    : distrito !== 'todos'
      ? 'Comparativo por nivel educativo en el distrito seleccionado.'
      : nivel !== 'todos'
        ? 'Comparativo por distrito en el nivel seleccionado.'
        : 'Comparativo por distrito educativo entre ambos años escolares.'

  const pctFemenino = resumen.total > 0 ? (resumen.femenino / resumen.total) * 100 : 0
  const pctMasculino = resumen.total > 0 ? (resumen.masculino / resumen.total) * 100 : 0

  const limpiarFiltros = () => {
    setDistrito('todos')
    setNivel('todos')
  }

  const descargarCsv = () => {
    const lines: string[] = []
    const add = (...cells: (string | number)[]) => lines.push(cells.map(csvCell).join(','))

    add('Observatorio Educativo Regional 15')
    add('Filtro distrito', alcance)
    add('Filtro nivel', nivel === 'todos' ? 'Todos' : NIVEL_NOMBRE[nivel as NivelKey])
    add('')
    add('Resumen', PERIODO_BASE.periodo, PERIODO_ACTUAL.periodo)
    add('Matrícula total', resumen.base, resumen.total)
    add('Diferencia', resumen.diferencia)
    add('Variación porcentual', resumen.variacion === null ? '' : resumen.variacion.toFixed(2))
    add('Matrícula femenina', resumen.femenino)
    add('Matrícula masculina', resumen.masculino)
    add('')
    add('Matrícula actual por distrito', 'Total', 'Femenino', 'Masculino')
    barrasDistrito.filas.forEach(f => add(f.name, f.total, f.femenino, f.masculino))
    add('')
    add('Matrícula actual por nivel', 'Total', 'Femenino', 'Masculino')
    barrasNivel.filas.forEach(f => add(f.nombre, f.total, f.femenino, f.masculino))
    add('')
    add('Comparativo', PERIODO_BASE.periodo, PERIODO_ACTUAL.periodo, 'Diferencia', 'Variación %')
    comparativo.filas.forEach(f => add(f.label, f.anterior, f.actual, f.diferencia, f.variacion === null ? '' : f.variacion.toFixed(2)))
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

  const pctTotalDistrito = pctFemenino + pctMasculino || 1

  return (
    <main className="page-main obs-page">
      <section className="obs-hero">
        <div className="container">
          <span className="obs-hero-eyebrow">Datos abiertos</span>
          <h1>Observatorio Educativo</h1>
          <p>
            Consulta la matrícula oficial, la distribución de los centros educativos y la evolución del
            año escolar en los seis distritos de la Regional 15.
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
              <span className="obs-kpi-label">Variación vs {PERIODO_BASE.periodo}</span>
              <strong className={`obs-kpi-value obs-kpi-delta ${resumen.diferencia < 0 ? 'is-down' : resumen.diferencia > 0 ? 'is-up' : ''}`}>
                {fmtPct(resumen.variacion)}
              </strong>
              <span className="obs-kpi-sub">
                {resumen.diferencia > 0 ? '+' : ''}{fmt(resumen.diferencia)} estudiantes
              </span>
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

          <section className="obs-card" aria-labelledby="obs-comparativo-title">
            <div className="obs-card-head">
              <div>
                <h2 id="obs-comparativo-title">Evolución {PERIODO_BASE.periodo} vs {PERIODO_ACTUAL.periodo}</h2>
                <p>{descripcionComparativo}</p>
              </div>
            </div>
            <div className="obs-table-wrap">
              <table className="obs-table obs-table--comparativo">
                <caption className="obs-sr-only">
                  Comparativo de matrícula entre {PERIODO_BASE.periodo} y {PERIODO_ACTUAL.periodo}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Ámbito</th>
                    <th scope="col">{PERIODO_BASE.periodo}</th>
                    <th scope="col">{PERIODO_ACTUAL.periodo}</th>
                    <th scope="col">Diferencia</th>
                    <th scope="col">Variación</th>
                  </tr>
                </thead>
                <tbody>
                  {comparativo.filas.map(fila => {
                    const anchoBase = Math.max((fila.anterior / comparativo.max) * 100, 0)
                    const anchoActual = Math.max((fila.actual / comparativo.max) * 100, 0)
                    return (
                      <tr key={fila.label}>
                        <th scope="row">
                          <span className="obs-row-label">{fila.label}</span>
                          <span className="obs-mini-bars" aria-hidden="true">
                            <span className="obs-mini-bar base" style={{ width: `${anchoBase}%` }} />
                            <span className="obs-mini-bar actual" style={{ width: `${anchoActual}%` }} />
                          </span>
                        </th>
                        <td>{fmt(fila.anterior)}</td>
                        <td className="obs-current">{fmt(fila.actual)}</td>
                        <td className={fila.diferencia < 0 ? 'obs-neg' : fila.diferencia > 0 ? 'obs-pos' : ''}>
                          {fila.diferencia > 0 ? '+' : ''}{fmt(fila.diferencia)}
                        </td>
                        <td className={fila.variacion !== null && fila.variacion < 0 ? 'obs-neg' : fila.variacion !== null && fila.variacion > 0 ? 'obs-pos' : ''}>
                          {fmtPct(fila.variacion)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                {comparativo.filas.length > 1 && (
                  <tfoot>
                    <tr>
                      <th scope="row">Total</th>
                      <td>{fmt(comparativo.totalAnterior)}</td>
                      <td className="obs-current">{fmt(comparativo.totalActual)}</td>
                      <td className={comparativo.diferenciaTotal < 0 ? 'obs-neg' : comparativo.diferenciaTotal > 0 ? 'obs-pos' : ''}>
                        {comparativo.diferenciaTotal > 0 ? '+' : ''}{fmt(comparativo.diferenciaTotal)}
                      </td>
                      <td className={comparativo.variacionTotal !== null && comparativo.variacionTotal < 0 ? 'obs-neg' : comparativo.variacionTotal !== null && comparativo.variacionTotal > 0 ? 'obs-pos' : ''}>
                        {fmtPct(comparativo.variacionTotal)}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
            <div className="obs-legend" aria-hidden="true">
              <span><i className="obs-legend swatch base" /> {PERIODO_BASE.periodo}</span>
              <span><i className="obs-legend swatch actual" /> {PERIODO_ACTUAL.periodo}</span>
            </div>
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
            <strong>Fuente:</strong> matrícula oficial {PERIODO_ACTUAL.periodo} de la Regional 15 de Educación y padrón
            MINERD {PERIODO_BASE.periodo}. Centros educativos: listados oficiales de la Regional 15. Las cifras pueden
            variar según la actualización de los registros oficiales.
          </p>
        </div>
      </section>
    </main>
  )
}
