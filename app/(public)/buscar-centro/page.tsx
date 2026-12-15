import type { Metadata } from 'next'
import BuscarCentroSection from '@/components/landing/BuscarCentroSection'
import { SectionQRShare } from '@/components/shared/SectionQR'

export const metadata: Metadata = {
  title: 'Buscar Centro Educativo | Regional 15',
  description:
    'Encuentra centros educativos públicos y privados de la Regional 15 por nombre, código SIGERD o sector, con matrícula y secciones por distrito.',
  alternates: { canonical: '/buscar-centro' },
}

export default function BuscarCentroPage() {
  return (
    <main className="page-main">
      <BuscarCentroSection />
      <SectionQRShare
        slug="buscar-centro"
        label="Buscar Centro Educativo"
        description="Escanea el código para buscar centros educativos de la Regional 15 desde tu teléfono."
      />
    </main>
  )
}
