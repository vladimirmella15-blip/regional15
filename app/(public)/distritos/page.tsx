import type { Metadata } from 'next'
import DistritosSection from '@/components/landing/DistritosSection'
import { SectionQRShare } from '@/components/shared/SectionQR'

export const metadata: Metadata = {
  title: 'Nuestros Distritos | Regional 15',
  description:
    'Conoce los seis distritos educativos de la Regional 15: Los Alcarrizos, Santo Domingo Centro, Sur-Central, Noroeste, Herrera y Pedro Brand.',
  alternates: { canonical: '/distritos' },
}

export default function DistritosPage() {
  return (
    <main className="page-main">
      <DistritosSection />
      <SectionQRShare
        slug="distritos"
        label="Nuestros Distritos"
        description="Escanea el código para conocer los seis distritos educativos de la Regional 15."
      />
    </main>
  )
}
