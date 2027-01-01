// components/landing/Header.tsx
'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import SearchBar from '@/components/SearchBar'

interface HeaderProps {
  mobileOpen: boolean
  handleHamburger: () => void
  handleMobileNavClick: (e: React.MouseEvent) => void
  handleMobileLinkClick: () => void
}

interface MegaColumn {
  titulo: string
  enlaces: { label: string; href: string; desc?: string }[]
}

export default function Header({
  mobileOpen,
  handleHamburger,
  handleMobileNavClick,
  handleMobileLinkClick,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('inicio')
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  // Track active section via IntersectionObserver
  useEffect(() => {
    const sections = ['inicio', 'nosotros', 'distritos', 'servicios', 'programas', 'enlaces', 'transparencia', 'noticias', 'eventos', 'testimonios', 'videos', 'galeria', 'calendario', 'contacto']
    const observers: IntersectionObserver[] = []
    sections.forEach(id => {
      const el = document.getElementById(id)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id) },
        { threshold: 0.35 }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach(o => o.disconnect())
  }, [])

  const navItems = [
    { id: 'inicio', label: 'Inicio', href: '/' },
    {
      id: 'nosotros', label: 'Nosotros', href: '/nosotros',
      children: [
        { label: 'Quiénes Somos', href: '/nosotros' },
        { label: 'Director Regional', href: '/director' },
        { label: 'Nuestros Distritos', href: '/distritos' },
        { label: 'Programas Educativos', href: '/programas' },
      ]
    },
    {
      id: 'servicios', label: 'Servicios', href: '/servicios',
      mega: [
        {
          titulo: 'Para las familias',
          enlaces: [
            { label: 'Buscar centro educativo', href: '/buscar-centro', desc: 'Localiza centros por zona o código SIGERD' },
            { label: 'Mapa de centros', href: '/mapa', desc: 'Explora los centros sobre el mapa' },
            { label: 'Observatorio educativo', href: '/estadisticas', desc: 'Cifras de matrícula y centros por distrito y nivel' },
            { label: 'Cupos escolares', href: '/cupos', desc: 'Información de disponibilidad e inscripción' },
            { label: 'Solicitud de certificaciones', href: '/servicios#srv-adm-tramites-y-certificaciones', desc: 'Constancias y documentos escolares' },
            { label: 'Calendario escolar', href: '/calendario', desc: 'Fechas oficiales del año escolar' },
          ],
        },
        {
          titulo: 'Para docentes',
          enlaces: [
            { label: 'Recursos humanos', href: '/servicios#srv-adm-recursos-humanos-rrhh', desc: 'Trámites y gestión docente' },
            { label: 'Plataforma SIGACOM', href: 'https://sigacom.net/', desc: 'Procesos técnicos' },
            { label: 'SER15', href: 'https://ser15.store/', desc: 'Encuestas y seguimiento' },
            { label: 'Programas educativos', href: '/programas', desc: 'PRECE, galas y ferias' },
          ],
        },
        {
          titulo: 'Institucional',
          enlaces: [
              { label: 'Servicios disponibles', href: '/servicios', desc: 'Catálogo de servicios del MINERD' },
              { label: 'Observatorio educativo', href: '/estadisticas', desc: 'Matrícula y centros por distrito y nivel' },
              { label: 'Catálogos de servicios', href: '/catalogos', desc: 'Catálogos, manuales y documentos institucionales' },
              { label: 'Medio Ambiente', href: '/medio-ambiente', desc: 'Educación ambiental y huertos escolares' },
              { label: 'Transparencia', href: '/transparencia', desc: 'Portal de transparencia institucional' },
            { label: 'Noticias', href: '/noticias', desc: 'Últimas novedades de la Regional 15' },
            { label: 'Galería y eventos', href: '/galeria', desc: 'Actividades y fotografías' },
          ],
        },
      ],
    },
    { id: 'noticias', label: 'Noticias', href: '/noticias' },
    { id: 'eventos', label: 'Eventos', href: '/eventos' },
    {
      id: 'programas', label: 'Programas', href: '/programas',
      children: [
        { label: 'Gala Regional de Artes', href: '/programas#gala-regional-de-artes' },
        { label: 'PRECE 2025', href: '/programas' },
        { label: 'ExpoFeria Pedagógica', href: '/programas' },
        { label: 'Educación DIGITALES', href: '/programas#digitales' },
        { label: 'SIGACOM', href: 'https://sigacom.net/' },
        { label: 'Edyntra', href: 'https://www.edyntra.app/' },
      ]
    },
    { id: 'galeria', label: 'Galería', href: '/galeria' },
    { id: 'calendario', label: 'Calendario', href: '/calendario' },
    { id: 'contacto', label: 'Contacto', href: '/contacto' },
  ]

  const handleHashClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const hashIdx = href.indexOf('#')
    if (hashIdx === -1) return
    const id = href.slice(hashIdx + 1)
    const el = document.getElementById(id)
    if (el) {
      e.preventDefault()
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      history.pushState(null, '', href)
    }
  }

  return (
    <>
      <header
        id="main-header"
        role="banner"
        className={scrolled ? 'scrolled' : ''}
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 999,
          background: '#ffffff',
          borderBottom: scrolled ? '1px solid #d6dde6' : '1px solid #e5eaf0',
          boxShadow: scrolled ? '0 6px 20px rgba(15,23,42,0.06)' : 'none',
          height: scrolled ? '60px' : '68px',
          transition: 'height 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
        }}
      >
        <div className="header-inner-v2">
          {/* ── LOGO ── */}
          <a href="/" className="logo-area-v2" aria-label="Regional 15 - Inicio">
            <Image
              src="/assets/img/Regional155.jpg"
              alt="Regional 15"
              width={60}
              height={60}
              style={{
                width: scrolled ? '46px' : '52px',
                height: scrolled ? '46px' : '52px',
                objectFit: 'contain',
                borderRadius: '50%',
                transition: 'width 0.2s ease, height 0.2s ease',
                flexShrink: 0,
              }}
            />
            <div className="logo-divider-v2" />
            <div className="logo-text-v2">
              <span className="logo-tag-v2">MINERD República Dominicana</span>
              <span className="logo-name-v2">Regional 15</span>
            </div>
          </a>

          {/* ── NAVIGATION ── */}
          <nav className="main-nav-v2" role="navigation" aria-label="Navegación principal">
            {navItems.map(item => {
              const hasDropdown = !!(item.children || item.mega)
              return (
                <div
                  key={item.id}
                  className="nav-item-v2"
                  onMouseEnter={() => hasDropdown && setOpenDropdown(item.id)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <a
                    href={item.href}
                    className={`nav-link-v2${activeSection === item.id ? ' active' : ''}`}
                    onClick={(e) => handleHashClick(e, item.href)}
                  >
                    {item.label}
                    {hasDropdown && (
                      <svg viewBox="0 0 12 12" width="10" height="10" style={{ marginLeft: '4px', transition: 'transform 0.2s', transform: openDropdown === item.id ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                        <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                      </svg>
                    )}
                  </a>
                  {item.children && (
                    <div className={`nav-dropdown-v2${openDropdown === item.id ? ' open' : ''}`}>
                      {item.children.map((child, ci) => (
                        <a key={ci} href={child.href} className="nav-dropdown-item-v2" onClick={(e) => handleHashClick(e, child.href)}>
                          <svg viewBox="0 0 8 8" width="6" height="6" style={{ flexShrink: 0 }}><circle cx="4" cy="4" r="3" fill="var(--red)" /></svg>
                          {child.label}
                        </a>
                      ))}
                    </div>
                  )}
                  {item.mega && (
                    <div className={`nav-mega-v2${openDropdown === item.id ? ' open' : ''}`}>
                      {item.mega.map((col: MegaColumn, ci: number) => (
                        <div className="nav-mega-col-v2" key={ci}>
                          <span className="nav-mega-title-v2">{col.titulo}</span>
                          {col.enlaces.map((enlace, ei) => (
                            <a key={ei} href={enlace.href} className="nav-mega-item-v2" onClick={(e) => handleHashClick(e, enlace.href)}>
                              <strong>{enlace.label}</strong>
                              {enlace.desc && <small>{enlace.desc}</small>}
                            </a>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>

          {/* ── RIGHT ACTIONS ── */}
          <div className="header-actions-v2">
            <div className="hdr-search-wrap">
              <SearchBar />
            </div>
            <a href="/buscar-centro" className="hdr-btn-buscar">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              Buscar Centro
            </a>
            <a href="/transparencia" className="hdr-pill-v2 hdr-pill-outline">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
              Transparencia
            </a>
            <a href="https://www.instagram.com/regional_15minerd/" target="_blank" rel="noopener" className="hdr-pill-v2 hdr-pill-instagram">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" /></svg>
              Instagram
            </a>
            <a href="https://www.facebook.com/regional15minerd/" target="_blank" rel="noopener" className="hdr-pill-v2 hdr-pill-facebook">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M9 8H7v3h2v9h3v-9h3l.5-3H12V6c0-.88.72-1 1-1h2V2h-3c-2.76 0-5 2.24-5 5v1z" /></svg>
              Facebook
            </a>
            <a href="/admin" className="hdr-pill-v2 hdr-pill-admin">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              Admin
            </a>

            <button
              className="hamburger-v2"
              id="hamburger"
              onClick={handleHamburger}
              aria-label="Abrir menú"
              aria-expanded={mobileOpen ? 'true' : 'false'}
            >
              <span className={mobileOpen ? 'open' : ''} />
              <span className={mobileOpen ? 'open' : ''} />
              <span className={mobileOpen ? 'open' : ''} />
            </button>
          </div>
        </div>
      </header>

      {/* ── MOBILE NAV ── */}
      <div
        className={`mobile-nav${mobileOpen ? ' open' : ''}`}
        id="mobile-nav"
        role="navigation"
        aria-label="Menú móvil"
        onClick={handleMobileNavClick}
      >
        <div className="mobile-nav-links">
          {navItems.map(item => (
            <React.Fragment key={item.id}>
              <a href={item.href} onClick={handleMobileLinkClick}>{item.label}</a>
              {item.children?.map((child, ci) => (
                <a key={ci} href={child.href} onClick={handleMobileLinkClick} style={{ paddingLeft: '2rem', fontSize: '0.85rem', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <svg viewBox="0 0 8 8" width="6" height="6" style={{ flexShrink: 0 }}><circle cx="4" cy="4" r="3" fill="var(--red)" /></svg>
                  {child.label}
                </a>
              ))}
            </React.Fragment>
          ))}
          <div className="mobile-nav-divider" />
          <a href="/catalogos" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
            Catálogos de Servicios
          </a>
          <a href="/estadisticas" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></svg>
            Observatorio Educativo
          </a>
          <a href="/medio-ambiente" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22V12" /><path d="M12 12c0-4 3-7 8-7 0 5-3 7-8 7z" /><path d="M12 14c0-3-2.5-5-6-5 0 4 2.5 5 6 5z" /></svg>
            Medio Ambiente
          </a>
          <a href="/buscar-centro" className="mobile-cta" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            Buscar Centro Educativo
          </a>
          <a href="/mapa" className="mobile-cta" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></svg>
            Mapa de Centros
          </a>
          <a href="/transparencia" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
            Portal de Transparencia
          </a>
          <a href="https://www.instagram.com/regional_15minerd/" target="_blank" rel="noopener" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069z"/></svg>
            Instagram Oficial
          </a>
          <a href="https://www.ministeriodeeducacion.gob.do" target="_blank" rel="noopener" onClick={handleMobileLinkClick} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6M9 10h.01M15 10h.01" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Portal MINERD
          </a>
          <a href="/admin" onClick={handleMobileLinkClick} style={{ fontWeight: 700, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
            Acceso Administrativo
          </a>
          <a href="/contacto" className="mobile-cta" onClick={handleMobileLinkClick}>Contáctenos</a>
        </div>
      </div>
    </>
  )
}
