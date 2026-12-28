'use client'

import React, { useState, useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { cifrasOficiales } from '@/lib/cifras'
import { PERIODO_ACTUAL } from '@/lib/matricula'

interface StatsBarProps {
  stats?: Record<string, number>
}

const STAT_KEYS = ['distritos', 'centros_total', 'estudiantes_total', 'estudiantes_publica', 'estudiantes_masculino', 'galas'] as const

const statsMeta: Record<string, { label: string; icon: string; accent: string; nota?: string }> = {
  distritos: {
    label: 'Distritos Educativos',
    accent: '#d6b06a',
    icon: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z',
  },
  centros_total: {
    label: 'Centros Educativos',
    accent: '#8db4d8',
    icon: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zM7 7h10v2H7V7zm0 4h10v2H7v-2zm0 4h7v2H7v-2z',
  },
  estudiantes_total: {
    label: 'Matrícula Total',
    accent: '#7fbda3',
    icon: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
  },
  estudiantes_publica: {
    label: 'Matrícula Femenina',
    accent: '#d0a0ab',
    icon: 'M12 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm-1 9h2v2h2v2h-2v5h-2v-5H9v-2h2v-2z',
  },
  estudiantes_masculino: {
    label: 'Matrícula Masculina',
    accent: '#8ea9cf',
    icon: 'M14 2h8v8h-2V5.41l-5.29 5.3-1.42-1.42L18.59 4H14V2zM9 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  },
  galas: {
    label: 'Galas de Arte',
    accent: '#a99bc7',
    icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  },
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

function StatCard({
  val,
  label,
  icon,
  accent,
  index,
  nota,
}: {
  val: number
  label: string
  icon: string
  accent: string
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
          const duration = 2000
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
        }, index * 120)
      }
    }, { threshold: 0.1 })

    if (elementRef.current) observer.observe(elementRef.current)
    return () => observer.disconnect()
  }, [val, index])

  return (
    <div
      className="stats-card"
      ref={elementRef}
      style={{ '--stats-accent': accent, animationDelay: `${index * 0.08}s` } as CSSProperties}
    >
      <div className="stats-card-top">
        <span className="stats-card-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d={icon} />
          </svg>
        </span>
        <span className="stats-card-label">{label}</span>
      </div>
      <div className="stats-card-num">{count.toLocaleString('es-DO')}</div>
      {nota && <div className="stats-card-nota">{nota}</div>}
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
    .map(k => ({ key: k, val: resueltas[k], ...statsMeta[k], nota: NOTAS[k] }))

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
            <StatCard
              key={entry.key}
              val={entry.val}
              label={entry.label}
              icon={entry.icon}
              accent={entry.accent}
              index={i}
              nota={entry.nota}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
