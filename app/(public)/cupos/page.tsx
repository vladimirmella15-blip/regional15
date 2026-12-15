import type { Metadata } from 'next'
import CuposSection from '@/components/landing/CuposSection'
import { SectionQRShare } from '@/components/shared/SectionQR'

export const metadata: Metadata = {
  title: 'Cupos Escolares | Regional 15',
  description:
    'Información sobre cupos escolares, disponibilidad e inscripción en los centros educativos de la Regional 15 de Educación.',
  alternates: { canonical: '/cupos' },
}

export default function CuposPage() {
  return (
    <main className="page-main">
      <CuposSection />
      <SectionQRShare
        slug="cupos"
        label="Cupos Escolares"
        description="Escanea el código para consultar la información de cupos escolares de la Regional 15."
      />
    </main>
  )
}
