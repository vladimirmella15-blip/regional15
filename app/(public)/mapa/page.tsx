'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { SectionQR, SectionQRShare } from '@/components/shared/SectionQR'

// MapLibre toca `window`, asi que el mapa no se monta en el servidor. El CSS de
// maplibre-gl entra con el chunk de la pagina /mapa y no pesa en la home.
const MapaCentros = dynamic(() => import('@/components/mapa/MapaCentros'), {
  ssr: false,
  loading: () => <div className="mapa-carga">Cargando el mapa de centros…</div>,
})

export default function MapaPage() {
  useEffect(() => {
    document.title = 'Mapa de Centros Educativos | Regional 15'
  }, [])

  return (
    <main className="pagina-mapa">
      <section className="mapa-hero">
        <div className="container">
          <span className="mapa-hero-eyebrow">Localizador de centros</span>
          <h1>
            Mapa de Centros Educativos
          </h1>
          <p>
            Ubica los centros de los seis distritos educativos de la Regional 15 sobre el mapa. Filtra por
            distrito, nivel, tipo o cantidad de estudiantes, o busca por nombre, sector o código SIGERD.
            Toca un punto para ver su ficha con matrícula y secciones del año escolar 2026-2027.
          </p>
          <SectionQR slug="mapa" label="Mapa de Centros" />
        </div>
      </section>

      <section className="mapa-seccion">
        <div className="container-lg">
          <MapaCentros />
        </div>
      </section>

      <SectionQRShare slug="mapa" label="Mapa de Centros Educativos" />
    </main>
  )
}
