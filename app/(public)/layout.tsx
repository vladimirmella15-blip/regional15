'use client'

import { useState, useEffect } from 'react'
import TopBar from '@/components/landing/TopBar'
import Header from '@/components/landing/Header'
import Footer from '@/components/landing/Footer'
import AccessibilityWidget from '@/components/shared/AccessibilityWidget'
import ChatBot from '@/components/ChatBot'
import EncuestaModal from '@/components/landing/EncuestaModal'
import { Snowfall, ChristmasTopBar } from '@/components/shared/ChristmasDecorations'
import CookieConsent from '@/components/shared/CookieConsent'
import ModuleGuide from '@/components/shared/ModuleGuide'
import MiCentroWidget from '@/components/mi-centro/MiCentroWidget'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  // Close mobile nav on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false)
        document.getElementById('hamburger')?.classList.remove('open')
        document.getElementById('mobile-nav')?.classList.remove('open')
        document.getElementById('hamburger')?.setAttribute('aria-expanded', 'false')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const handleHamburger = () => {
    setMobileOpen(prev => {
      const next = !prev
      const hamburger = document.getElementById('hamburger')
      const mobileNav = document.getElementById('mobile-nav')
      hamburger?.classList.toggle('open', next)
      hamburger?.setAttribute('aria-expanded', String(next))
      mobileNav?.classList.toggle('open', next)
      return next
    })
  }

  const handleMobileNavClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).id === 'mobile-nav') {
      setMobileOpen(false)
      document.getElementById('hamburger')?.classList.remove('open')
      document.getElementById('mobile-nav')?.classList.remove('open')
      document.getElementById('hamburger')?.setAttribute('aria-expanded', 'false')
    }
  }

  const handleMobileLinkClick = () => {
    setMobileOpen(false)
    document.getElementById('hamburger')?.classList.remove('open')
    document.getElementById('mobile-nav')?.classList.remove('open')
    document.getElementById('hamburger')?.setAttribute('aria-expanded', 'false')
  }

  return (
    <>
      <ChristmasTopBar />
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <Snowfall />
      <TopBar />
      <Header
        mobileOpen={mobileOpen}
        handleHamburger={handleHamburger}
        handleMobileNavClick={handleMobileNavClick}
        handleMobileLinkClick={handleMobileLinkClick}
      />
      <div id="main-content" tabIndex={-1}>
        <ModuleGuide />
        {children}
      </div>
      <Footer />
      <MiCentroWidget />
      <AccessibilityWidget />
      <ChatBot />
      <EncuestaModal />
      <CookieConsent />
    </>
  )
}
