'use client'

import type { MiCentroCentro } from '@/lib/mi-centro'
import { useMiCentro } from './useMiCentro'

export default function GuardarMiCentro({ centro }: { centro: MiCentroCentro }) {
  const { state, ready, update } = useMiCentro()
  const esMiCentro = ready && state.centro?.codigo === centro.codigo
  const esFavorito = ready && state.favoritos.some(c => c.codigo === centro.codigo)

  const usarComoMiCentro = () => {
    update(prev => ({
      ...prev,
      distrito: centro.distrito || prev.distrito,
      centro,
      favoritos: prev.favoritos.some(c => c.codigo === centro.codigo)
        ? prev.favoritos
        : [...prev.favoritos, centro],
    }))
  }

  const alternarFavorito = () => {
    update(prev => ({
      ...prev,
      favoritos: prev.favoritos.some(c => c.codigo === centro.codigo)
        ? prev.favoritos.filter(c => c.codigo !== centro.codigo)
        : [...prev.favoritos, centro],
    }))
  }

  return (
    <>
      <button
        type="button"
        className={`centro-btn centro-btn--primary${esMiCentro ? ' is-active' : ''}`}
        onClick={usarComoMiCentro}
        aria-pressed={esMiCentro}
        title={esMiCentro ? 'Este centro está guardado como Mi Centro' : 'Usar este centro como Mi Centro'}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V21h14V9.5" />
          <path d="M9.5 21v-6h5v6" />
        </svg>
        {esMiCentro ? 'Es mi centro' : 'Usar como mi centro'}
      </button>
      <button
        type="button"
        className={`centro-btn${esFavorito ? ' is-active' : ''}`}
        onClick={alternarFavorito}
        aria-pressed={esFavorito}
        title={esFavorito ? 'Quitar de favoritos' : 'Guardar en favoritos de Mi Centro'}
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill={esFavorito ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z" />
        </svg>
        {esFavorito ? 'Guardado en favoritos' : 'Guardar en favoritos'}
      </button>
    </>
  )
}
