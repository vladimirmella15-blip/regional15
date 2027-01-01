'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { guideForPath } from '@/data/module-guides'

const STORAGE_PREFIX = 'r15-guide-v1-'

interface RectState {
  top: number
  left: number
  right: number
  bottom: number
  width: number
  height: number
}

interface TipPos {
  left: number
  top: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

export default function ModuleGuide() {
  const pathname = usePathname()
  const guide = guideForPath(pathname)
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [rect, setRect] = useState<RectState | null>(null)
  const [missingTarget, setMissingTarget] = useState(false)
  const [tipPos, setTipPos] = useState<TipPos | null>(null)
  const tooltipRef = useRef<HTMLElement>(null)

  const steps = guide?.steps ?? []
  const current = steps[step] ?? null
  const lastStep = step >= steps.length - 1

  useEffect(() => {
    setStep(0)
    setRect(null)
    setMissingTarget(false)
    setTipPos(null)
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

  // Busca el elemento del paso, desplaza la vista hasta el y actualiza el
  // recuadro de resalte mientras el usuario hace scroll.
  useEffect(() => {
    setRect(null)
    setMissingTarget(false)
    setTipPos(null)
    if (!open || !guide || !current) return

    let cancelled = false
    let el: Element | null = null
    let attempts = 0
    let retryTimer: number | null = null
    let rafId: number | null = null

    const update = () => {
      if (cancelled || !el || !el.isConnected) return
      const r = el.getBoundingClientRect()
      setRect({ top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height })
    }

    const scheduleUpdate = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        update()
      })
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const scrollToTarget = (node: Element) => {
      const position = window.getComputedStyle(node).position
      if (position === 'fixed' || position === 'sticky') return
      const header = document.querySelector('header')
      const headerHeight = header ? header.getBoundingClientRect().height : 68
      const r = node.getBoundingClientRect()
      const vh = window.innerHeight
      const elementTop = r.top + window.scrollY
      const targetY = r.height > vh * 0.7
        ? elementTop - headerHeight - 24
        : elementTop - Math.max(headerHeight + 24, (vh - r.height) / 2)
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh)
      const finalY = clamp(targetY, 0, maxScroll)
      if (Math.abs(window.scrollY - finalY) > 6) {
        window.scrollTo({ top: finalY, behavior: reduceMotion ? 'auto' : 'smooth' })
      }
    }

    const attach = (node: Element) => {
      el = node
      setMissingTarget(false)
      scrollToTarget(node)
      update()
      window.addEventListener('scroll', scheduleUpdate, true)
      window.addEventListener('resize', scheduleUpdate)
    }

    const tryFind = () => {
      if (cancelled) return
      const node = current.target ? document.querySelector(current.target) : null
      if (node && node.getClientRects().length > 0) {
        attach(node)
        return
      }
      attempts += 1
      if (attempts < 30) {
        retryTimer = window.setTimeout(tryFind, 180)
      } else {
        setMissingTarget(true)
        setRect(null)
      }
    }

    tryFind()

    return () => {
      cancelled = true
      if (retryTimer !== null) clearTimeout(retryTimer)
      if (rafId !== null) cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', scheduleUpdate, true)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [open, guide, step, current])

  // Calcula la posicion del cartel junto al elemento resaltado.
  useEffect(() => {
    if (!open || !guide) return
    const raf = window.requestAnimationFrame(() => {
      const tip = tooltipRef.current
      if (!tip) return
      const vw = window.innerWidth
      const vh = window.innerHeight
      const tw = tip.offsetWidth
      const th = tip.offsetHeight
      const margin = 12
      const gap = 14

      if (!rect || missingTarget) {
        setTipPos({
          left: Math.max(margin, Math.round((vw - tw) / 2)),
          top: Math.max(margin, vh - th - 20),
        })
        return
      }

      const left = clamp(Math.round(rect.left + (rect.width - tw) / 2), margin, vw - tw - margin)
      const spaceBelow = vh - rect.bottom - gap - margin
      const spaceAbove = rect.top - gap - margin
      let top: number

      if (spaceBelow >= th + 8) {
        top = rect.bottom + gap
      } else if (spaceAbove >= th + 8) {
        top = rect.top - gap - th
      } else {
        top = rect.top < vh * 0.35 ? vh - th - margin : margin
      }

      setTipPos({ left, top: clamp(Math.round(top), margin, vh - th - margin) })
    })
    return () => window.cancelAnimationFrame(raf)
  }, [open, guide, step, rect, missingTarget])

  if (!guide || !open || !current) return null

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

  const vw = typeof window !== 'undefined' ? window.innerWidth : 0
  const vh = typeof window !== 'undefined' ? window.innerHeight : 0
  const hasTarget = Boolean(rect && !missingTarget)
  const topCut = rect ? clamp(rect.top, 0, vh) : 0
  const bottomCut = rect ? clamp(rect.bottom, 0, vh) : 0
  const leftCut = rect ? clamp(rect.left, 0, vw) : 0
  const rightCut = rect ? clamp(rect.right, 0, vw) : 0
  const cutHeight = Math.max(0, bottomCut - topCut)
  const cutWidth = Math.max(0, rightCut - leftCut)
  const spotTop = Math.max(0, topCut - 4)
  const spotLeft = Math.max(0, leftCut - 4)
  const spotRight = Math.min(vw, rightCut + 4)
  const spotBottom = Math.min(vh, bottomCut + 4)

  return (
    <>
      {hasTarget ? (
        <>
          <div className="module-tour-shade" style={{ top: 0, left: 0, right: 0, height: topCut }} aria-hidden="true" />
          <div className="module-tour-shade" style={{ top: bottomCut, left: 0, right: 0, bottom: 0 }} aria-hidden="true" />
          <div className="module-tour-shade" style={{ top: topCut, left: 0, width: leftCut, height: cutHeight }} aria-hidden="true" />
          <div className="module-tour-shade" style={{ top: topCut, left: rightCut, right: 0, height: cutHeight }} aria-hidden="true" />
          <div
            className="module-tour-spotlight"
            style={{
              top: spotTop,
              left: spotLeft,
              width: Math.max(0, spotRight - spotLeft),
              height: Math.max(0, spotBottom - spotTop),
            }}
            aria-hidden="true"
          />
        </>
      ) : (
        <div className="module-tour-shade" style={{ inset: 0 }} aria-hidden="true" />
      )}

      <aside
        ref={tooltipRef}
        className="module-guide module-guide--tour"
        style={{
          left: tipPos?.left ?? 12,
          top: tipPos?.top ?? 12,
          visibility: tipPos ? 'visible' : 'hidden',
        }}
        role="region"
        aria-label={`Guía interactiva de ${guide.module}`}
      >
        <div className="module-guide-top">
          <span className="module-guide-badge">Guía interactiva</span>
          <span className="module-guide-module">{guide.module}</span>
          <span className="module-guide-progress">{step + 1} de {steps.length}</span>
          <button
            type="button"
            className="module-guide-skip"
            onClick={closeAndRemember}
            title="Omitir y no volver a mostrar esta guía"
          >
            Omitir
          </button>
        </div>
        <strong className="module-guide-title">{current.title}</strong>
        <p className="module-guide-text">{current.text}</p>
        <div className="module-guide-actions">
          <span className="module-guide-dots" aria-hidden="true">
            {steps.map((_, i) => (
              <span key={i} className={i === step ? 'is-active' : ''} />
            ))}
          </span>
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
        <p className="module-guide-foot">
          {missingTarget
            ? 'Si la omites, no volverá a mostrarse en este módulo. Puedes reabrirla desde "Guía de esta página" en el pie.'
            : 'Este es el apartado señalado en pantalla. Si la omites, no volverá a mostrarse en este módulo.'}
        </p>
      </aside>
    </>
  )
}
