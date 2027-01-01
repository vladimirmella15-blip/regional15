'use client'

import dynamic from 'next/dynamic'

const MapaCentros = dynamic(() => import('@/components/mapa/MapaCentros'), {
  ssr: false,
  loading: () => <div className="mapa-carga">Cargando el mapa escolar...</div>,
})

export default function MapaEscolar() {
  return <MapaCentros syncUrl={false} />
}
