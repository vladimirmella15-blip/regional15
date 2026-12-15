'use client'

import { useEffect } from 'react'
import ContactForm from '@/components/landing/ContactForm'
import { SectionQR, SectionQRShare } from '@/components/shared/SectionQR'

export default function ContactoPage() {
  useEffect(() => { document.title = 'Contacto Regional 15' }, [])

  return (
    <main style={{ marginTop: '80px' }}>
      <section className="section" style={{ background: 'linear-gradient(135deg, var(--blue-dark) 0%, #002a5c 100%)', padding: '70px 0 60px', position: 'relative', overflow: 'hidden' }}>
        <div className="hero-orb hero-orb-gold" style={{ position: 'absolute', top: '-30%', right: '-10%', width: '450px', height: '450px', borderRadius: '50%', background: 'radial-gradient(circle, var(--gold), transparent)' }} />
        <div className="hero-orb hero-orb-red" style={{ position: 'absolute', bottom: '-20%', left: '-5%', width: '380px', height: '380px', borderRadius: '50%', background: 'radial-gradient(circle, var(--red), transparent)' }} />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <span className="section-eyebrow" style={{ color: 'var(--gold)', marginBottom: '12px', display: 'block' }}>CONTACTO</span>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'white', margin: '0 0 14px', fontWeight: 800, fontFamily: "'Outfit', sans-serif", lineHeight: 1.1 }}>Contáctenos</h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255,255,255,0.82)', maxWidth: '620px', lineHeight: 1.7, margin: 0 }}>
            Estamos para servirle. Comuníquese con la Regional 15 para cualquier consulta, sugerencia o solicitud de información.
          </p>
          <SectionQR slug="contacto" label="Contacto" />
        </div>
      </section>

      <ContactForm />

      <SectionQRShare slug="contacto" label="Contacto" />
    </main>
  )
}
