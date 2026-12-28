'use client'

import React, { useState, useEffect, useRef } from 'react'
import { cifrasOficiales } from '@/lib/cifras'
import { PERIODO_ACTUAL } from '@/lib/matricula'

interface StatsBarProps {
  stats?: Record<string, number>
}

const STAT_KEYS = ['distritos', 'centros_total', 'estudiantes_total', 'estudiantes_publica', 'estudiantes_masculino', 'galas'] as const

const STAT_LABELS: Record<string, string> = {
  distritos: 'Distritos Educativos',
  centros_total: 'Centros Educativos',
  estudiantes_total: 'Matrícula Total',
  estudiantes_publica: 'Matrícula Femenina',
  estudiantes_masculino: 'Matrícula Masculina',
  galas: 'Galas de Arte',
}

// Las cifras se calculan desde los listados y el padron oficial, no desde
// content.json: asi no se vuelven a quedar viejas. Ver lib/cifras.ts.
const NOTAS: Record<string, string> = {
  centros_total: 'Públicos, semioficiales y privados',
  estudiantes_total: `Cifra oficial ${PERIODO_ACTUAL.periodo}`,
  estudiantes_publica: `Matrícula femenina ${PERIODO_ACTUAL.periodo}`,
  estudiantes_masculino: `Matrícula masculina ${PERIODO_ACTUAL.periodo}`,
}

const STORAGE_KEY = 'regional15_stats_counted'

function NotaTexto({ texto }: { texto: string }) {
  const periodo = PERIODO_ACTUAL.periodo
  if (!texto.includes(periodo)) return <>{texto}</>
  const [antes, despues] = texto.split(periodo)
  return <>{antes}<span className="stats-item-periodo">{periodo}</span>{despues}</>
}

function StatItem({
  val,
  label,
  index,
  nota,
}: {
  val: number
  label: string
  index: number
  nota?: string
}) {
  const [count, setCount] = useState(0)
  const elementRef = useRef<HTMLDivElement>(null)
  const animatedRef = useRef(false)

  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY)
    if (stored === 'true') {
      setCount(val)
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !animatedRef.current) {
        animatedRef.current = true
        setTimeout(() => {
          const duration = 1600
          const stepTime = 16
          const steps = duration / stepTime
          const stepVal = val / steps
          let current = 0
          const timer = setInterval(() => {
            current += stepVal
            if (current >= val) {
              setCount(val)
              clearInterval(timer)
            } else {
              setCount(Math.floor(current))
            }
          }, stepTime)
          sessionStorage.setItem(STORAGE_KEY, 'true')
        }, index * 90)
      }
    }, { threshold: 0.1 })

    if (elementRef.current) observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [val, index])

  return (
    <div className="stats-item" ref={elementRef}>
      <div className="stats-item-num">{count.toLocaleString('es-DO')}</div>
      <div className="stats-item-label">{label}</div>
      {nota && <div className="stats-item-nota"><NotaTexto texto={nota} /></div>}
    </div>
  )
}

export default function StatsBar({ stats }: StatsBarProps) {
  // Las cifras oficiales se calculan y tienen prioridad sobre content.json, que
  // quedo viejo (decia 1.443 centros cuando ya hay 1.489). Lo demas que traiga
  // el panel de administracion (por ejemplo el numero de galas) se respeta.
  const c = cifrasOficiales()
  const resueltas = {
    distritos: 6,
    centros_total: c.centros_total,
    estudiantes_total: PERIODO_ACTUAL.total,
    estudiantes_publica: PERIODO_ACTUAL.porSexo?.femenino ?? 0,
    estudiantes_masculino: PERIODO_ACTUAL.porSexo?.masculino ?? 0,
    galas: 3,
    ...(stats || {}),
  }
  // La matricula no se toma de content.json: asi no vuelve a quedarse en el
  // ano anterior cuando el panel de administracion trae valores viejos.
  resueltas.estudiantes_total = PERIODO_ACTUAL.total
  resueltas.estudiantes_publica = PERIODO_ACTUAL.porSexo?.femenino ?? 0
  resueltas.estudiantes_masculino = PERIODO_ACTUAL.porSexo?.masculino ?? 0

  const entries = STAT_KEYS
    .filter(k => resueltas[k] !== undefined)
    .map(k => ({ key: k, val: resueltas[k], label: STAT_LABELS[k], nota: NOTAS[k] }))

  return (
    <section className="stats-bar" role="region" aria-label="Estadísticas de la Regional 15">
      <div className="container">
        <div className="stats-bar-head">
          <span className="stats-bar-kicker">Regional 15 en cifras</span>
          <h2 className="stats-bar-title">
            Datos oficiales del año escolar <span>{PERIODO_ACTUAL.periodo}</span>
          </h2>
        </div>
        <div className="stats-bar-grid">
          {entries.map((entry, i) => (
            <StatItem
              key={entry.key}
              val={entry.val}
              label={entry.label}
              index={i}
              nota={entry.nota}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
