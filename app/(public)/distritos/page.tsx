import type { Metadata } from 'next'
import DistritosSection from '@/components/landing/DistritosSection'
import { SectionQR, SectionQRShare } from '@/components/shared/SectionQR'

export const metadata: Metadata = {
  title: 'Nuestros Distritos | Regional 15',
  description:
    'Conoce los seis distritos educativos de la Regional 15: Los Alcarrizos, Santo Domingo Centro, Sur-Central, Noroeste, Herrera y Pedro Brand.',
  alternates: { canonical: '/distritos' },
}

export default function DistritosPage() {
  return (
    <main style={{ marginTop: '80px' }}>
      <section className="section" style={{ background: 'linear-gradient(135deg, var(--blue-dark) 0%, #002a5c 100%)', padding: '70px 0 60px', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-orb hero-orb-gold" style={{ position: 'absolute', top: '-30%', right: '-10%', width: '450px', height: '450px', borderRadius: '50%', background: 'radial-gradient(circle, var(--gold), transparent)' }} />
        <div className="hero-orb hero-orb-red" style={{ position: 'absolute', bottom: '-20%', left: '-5%', width: '380px', height: '380px', borderRadius: '50%', background: 'radial-gradient(circle, var(--red), transparent)' }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <span className="section-eyebrow" style={{ color: 'var(--gold)', marginBottom: '12px', display: 'block' }}>ORGANIGRAMA TERRITORIAL</span>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'white', margin: '0 0 14px', fontWeight: 800, fontFamily: "'Outfit', sans-serif", lineHeight: 1.1 }}>Nuestros Distritos</h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.82)', maxWidth: '620px', lineHeight: 1.7, margin: 0 }}>
            La Regional 15 supervisa y coordina la educación en seis distritos que abarcan Los Alcarrizos, Santo Domingo, Santo Domingo Oeste y Pedro Brand.
          </p>
          <SectionQR slug="distritos" label="Nuestros Distritos" />
        </div>
      </section>

      <DistritosSection hideHeader />

      <SectionQRShare
        slug="distritos"
        label="Nuestros Distritos"
        description="Escanea el código para conocer los seis distritos educativos de la Regional 15."
      />
    </main>
  )
}
