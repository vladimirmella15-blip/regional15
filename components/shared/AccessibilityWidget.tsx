'use client'

import { useEffect, useRef, useState } from 'react'

type ToggleKey =
  | 'contrast'
  | 'invert'
  | 'grayscale'
  | 'lightbg'
  | 'readable'
  | 'links'
  | 'stop'
  | 'mask'
  | 'bigcursor'
  | 'hideimg'
  | 'dyslexia'
  | 'uheaders'
  | 'focus'
  | 'spacing'
  | 'hidevideo'
  | 'leftalign'

type GroupId = 'visual' | 'lectura' | 'movimiento'

const CLASS_MAP: Record<ToggleKey, string> = {
  contrast: 'acc-high-contrast',
  invert: 'acc-invert',
  grayscale: 'acc-grayscale',
  lightbg: 'acc-light-bg',
  readable: 'acc-readable',
  links: 'acc-highlight-links',
  stop: 'acc-stop-animations',
  mask: 'acc-mask',
  bigcursor: 'acc-big-cursor',
  hideimg: 'acc-hide-images',
  dyslexia: 'acc-dyslexia',
  uheaders: 'acc-underline-headers',
  focus: 'acc-focus-visible',
  spacing: 'acc-wide-spacing',
  hidevideo: 'acc-hide-videos',
  leftalign: 'acc-align-left',
}

const GROUPS: { id: GroupId; label: string }[] = [
  { id: 'visual', label: 'Visual' },
  { id: 'lectura', label: 'Lectura' },
  { id: 'movimiento', label: 'Movimiento y navegación' },
]

const STORAGE_PREFIX = 'acc-'
const FONT_STEP_KEY = 'acc-fontstep'
const SPEECH_RATE_KEY = 'acc-speechrate'
const FONT_SIZES = ['', '17px', '18.75px', '20px']
const SPEECH_RATES = [0.75, 1, 1.25, 1.5]

interface ToggleDef {
  key: ToggleKey
  label: string
  group: GroupId
  icon: React.ReactNode
}

const TOGGLES: ToggleDef[] = [
  {
    key: 'contrast',
    group: 'visual',
    label: 'Alto contraste',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm0-14c-3.31 0-6 2.69-6 6s2.69 6 6 6V6z" />
      </svg>
    ),
  },
  {
    key: 'grayscale',
    group: 'visual',
    label: 'Escala de grises',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm0-6.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
      </svg>
    ),
  },
  {
    key: 'invert',
    group: 'visual',
    label: 'Contraste invertido',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18v-16c4.42 0 8 3.58 8 8s-3.58 8-8 8z" />
      </svg>
    ),
  },
  {
    key: 'lightbg',
    group: 'visual',
    label: 'Fondo claro',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v3M12 19v3M4.93 4.93l2.12 2.12M16.95 16.95l2.12 2.12M2 12h3M19 12h3M4.93 19.07l2.12-2.12M16.95 7.05l2.12-2.12" />
      </svg>
    ),
  },
  {
    key: 'readable',
    group: 'lectura',
    label: 'Texto legible (espaciado)',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 7h2.5L5 3.5 1.5 7H4v10H1.5L5 20.5 8.5 17H6V7zm5-2h10v2H11V5zm0 6h7v2h-7v-2zm0 6h10v2H11v-2z" />
      </svg>
    ),
  },
  {
    key: 'spacing',
    group: 'lectura',
    label: 'Espaciado de texto amplio',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 4h16M4 9h12M4 14h16M4 19h10" />
      </svg>
    ),
  },
  {
    key: 'dyslexia',
    group: 'lectura',
    label: 'Fuente disléxica',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M9 4v3h5v12h3V7h5V4H9zm-6 8h3v7h3v-7h3v-2H3v2z" />
      </svg>
    ),
  },
  {
    key: 'leftalign',
    group: 'lectura',
    label: 'Alinear texto a la izquierda',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 6h16M4 12h10M4 18h14" />
      </svg>
    ),
  },
  {
    key: 'uheaders',
    group: 'lectura',
    label: 'Subrayar encabezados',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M4 6h16M4 12h16M4 18h10" />
      </svg>
    ),
  },
  {
    key: 'links',
    group: 'lectura',
    label: 'Resaltar enlaces',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
  },
  {
    key: 'stop',
    group: 'movimiento',
    label: 'Detener animaciones',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <rect x="6" y="6" width="4" height="12" rx="1" />
        <rect x="14" y="6" width="4" height="12" rx="1" />
      </svg>
    ),
  },
  {
    key: 'hidevideo',
    group: 'movimiento',
    label: 'Ocultar videos',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="13" height="14" rx="2" />
        <path d="M16 10l5-3v10l-5-3" />
        <path d="M3 3l18 18" />
      </svg>
    ),
  },
  {
    key: 'focus',
    group: 'movimiento',
    label: 'Resaltar foco del teclado',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    ),
  },
  {
    key: 'mask',
    group: 'movimiento',
    label: 'Máscara de lectura',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <rect x="1.5" y="9" width="21" height="6" rx="3" opacity="0.45" />
      </svg>
    ),
  },
  {
    key: 'bigcursor',
    group: 'movimiento',
    label: 'Cursor grande',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="12" r="6.5" />
        <path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22" />
      </svg>
    ),
  },
  {
    key: 'hideimg',
    group: 'movimiento',
    label: 'Ocultar imágenes',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="M21 15l-5-5L5 21" />
        <path d="M3.5 3.5l17 17" />
      </svg>
    ),
  },
]

const PRESETS: { id: string; label: string; keys: ToggleKey[]; textStep: number }[] = [
  { id: 'baja-vision', label: 'Baja visión', keys: ['contrast', 'links'], textStep: 2 },
  { id: 'lectura-facil', label: 'Lectura fácil', keys: ['readable', 'spacing', 'leftalign'], textStep: 1 },
  { id: 'movimiento-reducido', label: 'Movimiento reducido', keys: ['stop', 'hidevideo'], textStep: 0 },
]

export default function AccessibilityWidget() {
  const [open, setOpen] = useState(false)
  const [activeKeys, setActiveKeys] = useState<Set<ToggleKey>>(new Set())
  const [textStep, setTextStep] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [speechRate, setSpeechRate] = useState(1)
  const panelRef = useRef<HTMLElement>(null)
  const floatRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const active = new Set<ToggleKey>()
    ;(Object.keys(CLASS_MAP) as ToggleKey[]).forEach(key => {
      if (localStorage.getItem(STORAGE_PREFIX + key) === 'true') active.add(key)
    })
    const fs = parseInt(localStorage.getItem(FONT_STEP_KEY) || '0', 10)
    const savedRate = parseFloat(localStorage.getItem(SPEECH_RATE_KEY) || '1')
    setActiveKeys(active)
    setTextStep(Number.isFinite(fs) ? Math.min(3, Math.max(0, fs)) : 0)
    setSpeechRate(SPEECH_RATES.includes(savedRate) ? savedRate : 1)
  }, [])

  useEffect(() => {
    ;(Object.keys(CLASS_MAP) as ToggleKey[]).forEach(key => {
      const on = activeKeys.has(key)
      document.body.classList.toggle(CLASS_MAP[key], on)
      localStorage.setItem(STORAGE_PREFIX + key, String(on))
    })
    document.documentElement.style.scrollBehavior = activeKeys.has('stop') ? 'auto' : ''
  }, [activeKeys])

  useEffect(() => {
    if (activeKeys.has('dyslexia') && !document.getElementById('acc-dyslexia-font')) {
      const link = document.createElement('link')
      link.id = 'acc-dyslexia-font'
      link.rel = 'stylesheet'
      link.href = 'https://fonts.googleapis.com/css2?family=OpenDyslexic:wght@400;700&display=swap'
      document.head.appendChild(link)
    } else if (!activeKeys.has('dyslexia')) {
      document.getElementById('acc-dyslexia-font')?.remove()
    }
  }, [activeKeys])

  const [maskY, setMaskY] = useState(-1000)

  useEffect(() => {
    if (!activeKeys.has('mask')) {
      setMaskY(-1000)
      return
    }
    const onMove = (e: PointerEvent) => setMaskY(e.clientY)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [activeKeys])

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SIZES[textStep] || ''
    localStorage.setItem(FONT_STEP_KEY, String(textStep))
  }, [textStep])

  useEffect(() => {
    localStorage.setItem(SPEECH_RATE_KEY, String(speechRate))
  }, [speechRate])

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => panelRef.current?.focus())
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'KeyA') {
        e.preventDefault()
        setOpen(o => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    if (!panel) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setOpen(false)
        requestAnimationFrame(() => floatRef.current?.focus())
        return
      }
      if (e.key !== 'Tab') return
      const focusables = Array.from(
        panel.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
      ).filter(el => el.offsetParent !== null)
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
    panel.addEventListener('keydown', onKeyDown)
    return () => panel.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const handleToggle = (key: ToggleKey) => {
    setActiveKeys(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const changeTextStep = (delta: number) => {
    setTextStep(prev => Math.min(3, Math.max(0, prev + delta)))
  }

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setActiveKeys(new Set(preset.keys))
    setTextStep(preset.textStep)
  }

  const presetActive = (preset: (typeof PRESETS)[number]) =>
    preset.textStep === textStep &&
    preset.keys.length === activeKeys.size &&
    preset.keys.every(key => activeKeys.has(key))

  const resetAll = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeaking(false)
    setPaused(false)
    setActiveKeys(new Set())
    setTextStep(0)
    setSpeechRate(1)
  }

  const handleReadPage = () => {
    if (!('speechSynthesis' in window)) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      setPaused(false)
      return
    }
    const root = document.getElementById('main-content') || document.body
    const text = Array.from(root.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, blockquote, td, th'))
      .filter(el => !el.closest('[aria-hidden="true"]') && !el.closest('.module-guide') && !el.closest('button') && el.getClientRects().length > 0)
      .map(el => (el.textContent || '').trim())
      .filter(Boolean)
      .join('. ')
    if (!text) return
    const utter = new SpeechSynthesisUtterance(text)
    utter.lang = 'es-DO'
    utter.rate = speechRate
    utter.onend = () => {
      setSpeaking(false)
      setPaused(false)
    }
    utter.onerror = () => {
      setSpeaking(false)
      setPaused(false)
    }
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utter)
    setSpeaking(true)
    setPaused(false)
  }

  const togglePause = () => {
    if (!speaking || !('speechSynthesis' in window)) return
    if (paused) {
      window.speechSynthesis.resume()
      setPaused(false)
    } else {
      window.speechSynthesis.pause()
      setPaused(true)
    }
  }

  const changeSpeechRate = (delta: number) => {
    const idx = SPEECH_RATES.indexOf(speechRate)
    const next = Math.min(SPEECH_RATES.length - 1, Math.max(0, (idx === -1 ? 1 : idx) + delta))
    setSpeechRate(SPEECH_RATES[next])
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      setPaused(false)
    }
  }

  const closeAndFocus = () => {
    setOpen(false)
    requestAnimationFrame(() => floatRef.current?.focus())
  }

  const activeCount = activeKeys.size + (textStep > 0 ? 1 : 0)

  return (
    <>
      {open && <div className="accw-backdrop" onClick={closeAndFocus} aria-hidden="true" />}

      {activeKeys.has('mask') && (
        <div
          className="accw-mask"
          aria-hidden="true"
          style={{ transform: `translateY(${maskY - 44}px)` }}
        />
      )}

      <button
        ref={floatRef}
        className="accw-float"
        onClick={() => setOpen(o => !o)}
        aria-label={open ? 'Cerrar opciones de accesibilidad' : 'Abrir opciones de accesibilidad'}
        aria-expanded={open}
        title="Opciones de accesibilidad"
      >
        <span className="accw-float-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9.2" />
            <circle cx="12" cy="6.7" r="1.8" fill="currentColor" stroke="none" />
            <path d="M7.3 10.1c1.6-.45 3.15-.65 4.7-.65s3.1.2 4.7.65" />
            <path d="M12 9.6v5.1" />
            <path d="M8.8 19.2l3.2-6 3.2 6" />
          </svg>
        </span>
        <span className="accw-float-label">Accesibilidad</span>
        {activeCount > 0 && (
          <span className="accw-active-count" aria-hidden="true">{activeCount}</span>
        )}
      </button>

      {open && (
        <aside
          ref={panelRef}
          className="accw-panel"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Opciones de accesibilidad"
        >
          <div className="accw-header">
            <div>
              <strong>Accesibilidad</strong>
              <small>Ajusta el portal a tus necesidades</small>
            </div>
            <button className="accw-close" onClick={closeAndFocus} aria-label="Cerrar panel de accesibilidad">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="accw-body">
            <div className="accw-presets" role="group" aria-label="Perfiles rápidos">
              <span className="accw-presets-label">Perfiles rápidos</span>
              {PRESETS.map(preset => (
                <button
                  key={preset.id}
                  type="button"
                  className={`accw-preset${presetActive(preset) ? ' on' : ''}`}
                  onClick={() => applyPreset(preset)}
                  aria-pressed={presetActive(preset)}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {GROUPS.map(group => (
              <div className="accw-group" key={group.id}>
                <div className="accw-group-label">{group.label}</div>
                {TOGGLES.filter(t => t.group === group.id).map(t => (
                  <button
                    key={t.key}
                    type="button"
                    className="accw-row"
                    role="switch"
                    aria-checked={activeKeys.has(t.key)}
                    onClick={() => handleToggle(t.key)}
                  >
                    <span className="accw-row-icon" aria-hidden="true">{t.icon}</span>
                    <span className="accw-row-label">{t.label}</span>
                    <span className={`accw-switch${activeKeys.has(t.key) ? ' on' : ''}`} aria-hidden="true">
                      <span className="accw-knob" />
                    </span>
                  </button>
                ))}

                {group.id === 'lectura' && (
                  <>
                    <div className="accw-row accw-row--static">
                      <span className="accw-row-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M9 4v3h5v12h3V7h5V4H9zm-6 8h3v7h3v-7h3v-2H3v2z" />
                        </svg>
                      </span>
                      <span className="accw-row-label">Tamaño del texto</span>
                      <span className="accw-fs-ctrl">
                        <button onClick={() => changeTextStep(-1)} aria-label="Reducir tamaño del texto" disabled={textStep === 0}>
                          A−
                        </button>
                        <button onClick={() => changeTextStep(1)} aria-label="Aumentar tamaño del texto" disabled={textStep === 3}>
                          A+
                        </button>
                      </span>
                    </div>

                    <button type="button" className="accw-row" onClick={handleReadPage} aria-pressed={speaking}>
                      <span className="accw-row-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M3 9v6h4l5 5V4L7 9H3z" />
                          <path d="M16.5 12a4.5 4.5 0 0 0-2.5-4.02v8.04A4.5 4.5 0 0 0 16.5 12z" />
                          <path d="M14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                        </svg>
                      </span>
                      <span className="accw-row-label">{speaking ? 'Detener lectura' : 'Leer página en voz alta'}</span>
                    </button>

                    {speaking && (
                      <button type="button" className="accw-row" onClick={togglePause} aria-pressed={paused}>
                        <span className="accw-row-icon" aria-hidden="true">
                          {paused ? (
                            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                          ) : (
                            <svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                          )}
                        </span>
                        <span className="accw-row-label">{paused ? 'Continuar lectura' : 'Pausar lectura'}</span>
                      </button>
                    )}

                    <div className="accw-row accw-row--static">
                      <span className="accw-row-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 10v4h4l5 4V6L8 10H4z" />
                          <path d="M16 9a4.5 4.5 0 0 1 0 6" />
                        </svg>
                      </span>
                      <span className="accw-row-label">Velocidad de voz</span>
                      <span className="accw-fs-ctrl">
                        <button onClick={() => changeSpeechRate(-1)} aria-label="Voz más lenta" disabled={speechRate <= SPEECH_RATES[0]}>
                          −
                        </button>
                        <span className="accw-speed-value">{speechRate}x</span>
                        <button onClick={() => changeSpeechRate(1)} aria-label="Voz más rápida" disabled={speechRate >= SPEECH_RATES[SPEECH_RATES.length - 1]}>
                          +
                        </button>
                      </span>
                    </div>
                  </>
                )}
              </div>
            ))}

            <details className="accw-shortcuts">
              <summary>Atajos de teclado</summary>
              <p><kbd>Alt</kbd> + <kbd>A</kbd> Abrir o cerrar este panel</p>
              <p><kbd>Esc</kbd> Cerrar el panel</p>
              <p><kbd>Tab</kbd> Recorrer las opciones</p>
            </details>
          </div>

          <div className="accw-footer">
            <a className="accw-statement" href="/accesibilidad">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
              </svg>
              Enunciado de accesibilidad
            </a>
            <button type="button" className="accw-reset" onClick={resetAll}>
              Restablecer todo
            </button>
          </div>
        </aside>
      )}

      <style>{`
        .accw-backdrop { position: fixed; inset: 0; z-index: 1000; background: transparent; }
        .accw-mask {
          position: fixed; top: 0; left: 0; right: 0; z-index: 2147483000;
          height: 88px; pointer-events: none;
          background: rgba(255, 235, 59, 0.16);
          border-top: 2px solid rgba(0,0,0,0.45);
          border-bottom: 2px solid rgba(0,0,0,0.45);
        }
        .accw-float {
          position: fixed; left: 25px; bottom: 100px; z-index: 1003;
          height: 56px; min-width: 56px; padding: 0 18px 0 11px;
          border: 2px solid rgba(255,255,255,0.92);
          border-radius: 28px; cursor: pointer;
          background: #0b2d52;
          color: #fff; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 6px 18px rgba(11,45,82,0.26);
          transition: transform .2s ease, background .2s ease, box-shadow .2s ease;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
        }
        .accw-float:hover {
          transform: translateY(-2px);
          background: #1d5183;
          box-shadow: 0 10px 24px rgba(11,45,82,0.32);
        }
        .accw-float:active { transform: translateY(0); }
        .accw-float:focus-visible { outline: 3px solid #c9973f; outline-offset: 3px; }
        .accw-float-icon { display: flex; align-items: center; justify-content: center; }
        .accw-float-icon svg { width: 32px; height: 32px; display: block; }
        .accw-float-label {
          color: #fff; font-size: 0.82rem; font-weight: 700; letter-spacing: 0;
          white-space: nowrap; line-height: 1;
        }
        .accw-active-count {
          position: absolute; top: -5px; right: -4px;
          min-width: 19px; height: 19px; padding: 0 5px;
          border-radius: 10px; border: 2px solid #fff;
          background: #c9973f; color: #0b2d52;
          font-size: 10.5px; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          line-height: 1;
        }
        .accw-panel {
          position: fixed; left: 20px; bottom: 168px; z-index: 1002;
          width: min(372px, calc(100vw - 24px)); max-height: min(640px, calc(100vh - 200px));
          background: #fff; color: #0f172a; border-radius: 14px;
          border: 1px solid #dfe4eb;
          box-shadow: 0 14px 40px rgba(11,45,82,0.2);
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          overflow: hidden; display: flex; flex-direction: column;
          animation: accwIn .22s ease; outline: none;
        }
        .accw-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 16px; gap: 10px;
          background: #0b2d52; color: #fff;
          flex-shrink: 0;
        }
        .accw-header strong { display: block; font-family: 'Source Serif 4', Georgia, serif; font-size: 17px; line-height: 1.25; }
        .accw-header small { font-size: 11.5px; color: rgba(255,255,255,0.78); }
        .accw-close {
          width: 32px; height: 32px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.22);
          background: transparent; color: #fff; cursor: pointer;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .accw-close:hover { background: rgba(255,255,255,0.14); }
        .accw-close:focus-visible { outline: 2px solid #e4c58a; outline-offset: 2px; }
        .accw-body { overflow-y: auto; padding: 10px 12px 8px; }
        .accw-presets { display: flex; flex-wrap: wrap; gap: 6px; padding: 2px 2px 10px; }
        .accw-presets-label { width: 100%; font-size: 10.5px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; color: #68788b; padding: 0 2px 2px; }
        .accw-preset {
          padding: 6px 10px; border-radius: 16px; border: 1px solid #d5dfe9;
          background: #f7f9fc; color: #0b2d52; font-family: inherit;
          font-size: 12px; font-weight: 700; cursor: pointer;
        }
        .accw-preset:hover { background: #e8f0f8; border-color: #9fb6ce; }
        .accw-preset.on { background: #0b2d52; color: #fff; border-color: #0b2d52; }
        .accw-preset:focus-visible { outline: 2px solid #1d5183; outline-offset: 2px; }
        .accw-group { padding-bottom: 4px; }
        .accw-group + .accw-group { border-top: 1px solid #edf1f5; margin-top: 4px; }
        .accw-group-label {
          padding: 8px 6px 3px; font-size: 10.5px; font-weight: 800;
          letter-spacing: .1em; text-transform: uppercase; color: #68788b;
        }
        .accw-row {
          display: flex; align-items: center; gap: 12px; width: 100%;
          padding: 8px 8px; border: none; background: none; cursor: pointer;
          border-radius: 8px; font-family: inherit; font-size: 13.5px; text-align: left;
          color: #0f172a; transition: background .15s ease;
        }
        .accw-row--static { cursor: default; }
        .accw-row:hover:not(.accw-row--static) { background: #eef4ff; }
        .accw-row:focus-visible { outline: 2px solid #1d5183; outline-offset: -2px; }
        .accw-row-icon { width: 26px; height: 26px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: #0b2d52; }
        .accw-row-icon svg { width: 19px; height: 19px; }
        .accw-row-label { flex: 1; line-height: 1.35; }
        .accw-switch {
          width: 36px; height: 20px; border-radius: 10px; background: #cbd5e1;
          position: relative; flex-shrink: 0; transition: background .2s ease;
        }
        .accw-switch.on { background: #1d5183; }
        .accw-knob {
          position: absolute; top: 2px; left: 2px; width: 16px; height: 16px;
          border-radius: 50%; background: #fff; transition: left .2s ease;
          box-shadow: 0 1px 3px rgba(0,0,0,0.25);
        }
        .accw-switch.on .accw-knob { left: 18px; }
        .accw-fs-ctrl { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .accw-fs-ctrl button {
          padding: 4px 10px; border-radius: 7px; border: 1.5px solid #cbd5e1;
          background: #fff; color: #0b2d52; font-family: inherit; font-weight: 700;
          font-size: 12.5px; cursor: pointer; transition: background .15s ease;
        }
        .accw-fs-ctrl button:hover:not(:disabled) { background: #0b2d52; color: #fff; border-color: #0b2d52; }
        .accw-fs-ctrl button:disabled { opacity: .4; cursor: default; }
        .accw-speed-value { min-width: 38px; text-align: center; font-size: 12px; font-weight: 700; color: #0b2d52; }
        .accw-shortcuts { margin: 6px 4px 2px; padding-top: 8px; border-top: 1px solid #edf1f5; font-size: 12.5px; color: #364356; }
        .accw-shortcuts summary { cursor: pointer; font-weight: 700; color: #0b2d52; padding: 3px 2px; }
        .accw-shortcuts p { margin: 6px 2px 0; font-size: 12px; color: #536072; }
        .accw-shortcuts kbd {
          display: inline-block; padding: 1px 5px; border: 1px solid #cfd8e3;
          border-bottom-width: 2px; border-radius: 4px; background: #f7f9fc;
          font-family: inherit; font-size: 11px; font-weight: 700; color: #0b2d52;
        }
        .accw-footer { border-top: 1px solid #e8ecf1; padding: 10px 14px; flex-shrink: 0; display: flex; flex-direction: column; gap: 8px; }
        .accw-statement {
          display: flex; align-items: center; justify-content: center; gap: 6px;
          font-family: inherit; font-size: 12.5px; font-weight: 600; color: #1d5183;
          text-decoration: underline; padding: 4px;
        }
        .accw-statement:hover { color: #0b2d52; }
        .accw-reset {
          width: 100%; padding: 9px; border-radius: 8px; border: 1.5px solid #b3262e;
          background: #fff; color: #8f1d24; font-family: inherit; font-weight: 600;
          font-size: 13px; cursor: pointer; transition: background .15s ease;
        }
        .accw-reset:hover { background: #fbe8e9; }
        @keyframes accwIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @media (max-width: 768px) {
          .accw-float { left: 17px; bottom: 78px; width: 54px; height: 54px; min-width: 54px; padding: 0; border-radius: 50%; }
          .accw-float-icon svg { width: 29px; height: 29px; }
          .accw-float-label { display: none; }
          .accw-panel { left: 12px; bottom: 140px; width: min(372px, calc(100vw - 24px)); max-height: min(68vh, calc(100vh - 220px)); }
        }
      `}</style>
    </>
  )
}
