'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { guideForPath } from '@/data/module-guides'

const STORAGE_PREFIX = 'r15-guide-v1-'

export default function ModuleGuide() {
  const pathname = usePathname()
  const guide = guideForPath(pathname)
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    setStep(0)
    if (!guide) {
      setOpen(false)
      return
    }
    let dismissed = false
    try {
      dismissed = localStorage.getItem(STORAGE_PREFIX + guide.id) === '1'
    } catch {
      dismissed = false
    }
    setOpen(!dismissed)
  }, [guide])

  useEffect(() => {
    const openGuide = () => {
      if (!guide) return
      setStep(0)
      setOpen(true)
    }
    window.addEventListener('r15-open-guide', openGuide)
    return () => window.removeEventListener('r15-open-guide', openGuide)
  }, [guide])

  if (!guide || !open) return null

  const steps = guide.steps
  const lastStep = step >= steps.length - 1
  const current = steps[step]

  const closeAndRemember = () => {
    setOpen(false)
    try {
      localStorage.setItem(STORAGE_PREFIX + guide.id, '1')
    } catch {
      // Si el navegador bloquea localStorage, la guia solo se oculta en esta visita.
    }
  }

  const goNext = () => {
    if (lastStep) closeAndRemember()
    else setStep(s => s + 1)
  }

  return (
    <aside className="module-guide" role="region" aria-label={`Guía rápida de ${guide.module}`}>
      <div className="module-guide-top">
        <span className="module-guide-badge">Guía rápida</span>
        <span className="module-guide-module">{guide.module}</span>
        <span className="module-guide-progress">{step + 1} de {steps.length}</span>
        <button type="button" className="module-guide-skip" onClick={closeAndRemember} title="Omitir y no volver a mostrar esta guía">
          Omitir
        </button>
      </div>
      <strong className="module-guide-title">{current.title}</strong>
      <p className="module-guide-text">{current.text}</p>
      <div className="module-guide-actions">
        <span className="module-guide-hint">Si la omites, no volverá a mostrarse en este módulo.</span>
        <div className="module-guide-nav">
          {step > 0 && (
            <button type="button" className="module-guide-btn" onClick={() => setStep(s => s - 1)}>
              Anterior
            </button>
          )}
          <button type="button" className="module-guide-btn primary" onClick={goNext}>
            {lastStep ? 'Entendido' : 'Siguiente'}
          </button>
        </div>
      </div>
    </aside>
  )
}
