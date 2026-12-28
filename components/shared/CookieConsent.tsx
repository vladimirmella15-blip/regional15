'use client'

import { useEffect, useState } from 'react'

type Vista = 'banner' | 'personalizar'

interface PreferenciasCookies {
  necessary: true
  analytics: boolean
  advertising: boolean
  updatedAt: string
}

const STORAGE_KEY = 'regional15_cookie_consent_v1'

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)
  const [vista, setVista] = useState<Vista>('banner')
  const [analytics, setAnalytics] = useState(false)
  const [advertising, setAdvertising] = useState(false)

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY)
      if (guardado) {
        const prefs = JSON.parse(guardado) as Partial<PreferenciasCookies>
        setAnalytics(Boolean(prefs.analytics))
        setAdvertising(Boolean(prefs.advertising))
      } else {
        setVisible(true)
      }
    } catch {
      setVisible(true)
    }
  }, [])

  const guardar = (prefs: { analytics: boolean; advertising: boolean }) => {
    const datos: PreferenciasCookies = {
      necessary: true,
      analytics: prefs.analytics,
      advertising: prefs.advertising,
      updatedAt: new Date().toISOString(),
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(datos))
    } catch {
      // Si el navegador bloquea el almacenamiento, la elección aplica solo a esta visita.
    }
    window.dispatchEvent(new CustomEvent('regional15:cookie-consent', { detail: datos }))
    setVisible(false)
    setVista('banner')
  }

  if (!visible) return null

  return (
    <div
      className={`cookie-consent${vista === 'personalizar' ? ' cookie-custom' : ''}`}
      role="region"
      aria-label="Preferencias de cookies"
    >
      {vista === 'banner' ? (
        <>
          <div className="cookie-copy">
            <h2>Tu privacidad importa</h2>
            <p>
              Utilizamos cookies necesarias para el funcionamiento del sitio y, con tu permiso, para
              estadísticas y publicidad.
            </p>
          </div>
          <div className="cookie-actions">
            <button
              type="button"
              className="cookie-btn ghost"
              onClick={() => guardar({ analytics: false, advertising: false })}
            >
              Rechazar opcionales
            </button>
            <button
              type="button"
              className="cookie-btn ghost"
              onClick={() => setVista('personalizar')}
            >
              Personalizar
            </button>
            <button
              type="button"
              className="cookie-btn primary"
              onClick={() => guardar({ analytics: true, advertising: true })}
            >
              Aceptar todas
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="cookie-copy">
            <h2>Personalizar cookies</h2>
            <p>
              Elige qué cookies opcionales deseas permitir. Las cookies necesarias siempre estarán
              activas para el funcionamiento del sitio.
            </p>
          </div>

          <div className="cookie-options">
            <div className="cookie-option cookie-option-fixed">
              <div>
                <strong>Necesarias</strong>
                <span>Imprescindibles para navegar y usar el sitio.</span>
              </div>
              <span className="cookie-always">Siempre activas</span>
            </div>

            <button
              type="button"
              className="cookie-option"
              role="switch"
              aria-checked={analytics}
              onClick={() => setAnalytics(v => !v)}
            >
              <div>
                <strong>Estadísticas</strong>
                <span>Nos ayudan a medir y mejorar el sitio.</span>
              </div>
              <span className={`cookie-switch${analytics ? ' on' : ''}`} aria-hidden="true">
                <span className="cookie-knob" />
              </span>
            </button>

            <button
              type="button"
              className="cookie-option"
              role="switch"
              aria-checked={advertising}
              onClick={() => setAdvertising(v => !v)}
            >
              <div>
                <strong>Publicidad</strong>
                <span>Permiten mostrar contenido y campañas personalizadas.</span>
              </div>
              <span className={`cookie-switch${advertising ? ' on' : ''}`} aria-hidden="true">
                <span className="cookie-knob" />
              </span>
            </button>
          </div>

          <div className="cookie-actions">
            <button type="button" className="cookie-btn ghost" onClick={() => setVista('banner')}>
              Volver
            </button>
            <button
              type="button"
              className="cookie-btn primary"
              onClick={() => guardar({ analytics, advertising })}
            >
              Guardar preferencias
            </button>
          </div>
        </>
      )}
    </div>
  )
}
