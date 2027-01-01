'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  MI_CENTRO_EVENT,
  MI_CENTRO_KEY,
  MI_CENTRO_VACIO,
  guardarMiCentro,
  leerMiCentro,
  normalizarEstadoMiCentro,
  type MiCentroState,
} from '@/lib/mi-centro'

type Actualizador = Partial<MiCentroState> | ((prev: MiCentroState) => MiCentroState)

export function useMiCentro() {
  const [state, setState] = useState<MiCentroState>({ ...MI_CENTRO_VACIO, favoritos: [] })
  const [ready, setReady] = useState(false)
  const stateRef = useRef<MiCentroState>(state)

  useEffect(() => {
    const inicial = leerMiCentro()
    stateRef.current = inicial
    setState(inicial)
    setReady(true)

    const onUpdate = (event: Event) => {
      const detail = (event as CustomEvent<MiCentroState | undefined>).detail
      const siguiente = detail ? normalizarEstadoMiCentro(detail) : leerMiCentro()
      stateRef.current = siguiente
      setState(siguiente)
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key !== MI_CENTRO_KEY) return
      const siguiente = leerMiCentro()
      stateRef.current = siguiente
      setState(siguiente)
    }

    window.addEventListener(MI_CENTRO_EVENT, onUpdate)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(MI_CENTRO_EVENT, onUpdate)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const update = useCallback((actualizador: Actualizador) => {
    const prev = stateRef.current
    const propuesto = typeof actualizador === 'function' ? actualizador(prev) : { ...prev, ...actualizador }
    const siguiente = normalizarEstadoMiCentro(propuesto)
    stateRef.current = siguiente
    setState(siguiente)
    guardarMiCentro(siguiente)
  }, [])

  return { state, ready, update }
}
