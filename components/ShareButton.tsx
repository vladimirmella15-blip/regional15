'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import SocialIcons from '@/components/shared/SocialIcons'

interface ShareButtonProps {
  title: string
  text: string
  url?: string
}

function getShareUrl(platform: string, url: string, title: string) {
  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)
  switch (platform) {
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
    case 'twitter':
      return `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`
    case 'whatsapp':
      return `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`
    default:
      return url
  }
}

function fallbackCopy(text: string) {
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.top = '-9999px'
    textarea.style.left = '-9999px'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export default function ShareButton({ title, text, url }: ShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')
  const [shareUrl, setShareUrl] = useState(url || '')
  const [canNativeShare, setCanNativeShare] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = useId()

  useEffect(() => {
    if (!url) setShareUrl(window.location.href)
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [url])

  useEffect(() => {
    if (!open) return
    setCopied(false)
    setError('')
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
      inputRef.current?.select()
    }, 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleCopy = async () => {
    setError('')
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl)
        setCopied(true)
        return
      }
    } catch {
      // Se intenta con el método alternativo de abajo.
    }
    if (fallbackCopy(shareUrl)) {
      setCopied(true)
    } else {
      inputRef.current?.focus()
      inputRef.current?.select()
      setError('Selecciona el enlace y cópialo con Ctrl+C (o mantén pulsado en el móvil).')
    }
  }

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text, url: shareUrl })
      setOpen(false)
    } catch {
      // Si se cancela o falla, el cuadro sigue abierto para copiar el enlace.
    }
  }

  const dialog = open && typeof document !== 'undefined'
    ? createPortal(
        <div
          className="share-dialog-overlay"
          onClick={(e) => {
            e.stopPropagation()
            setOpen(false)
          }}
        >
          <div
            className="share-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Compartir"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="share-dialog-head">
              <h3>Compartir</h3>
              <button
                type="button"
                className="share-dialog-close"
                onClick={() => setOpen(false)}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>

            <p className="share-dialog-title">{title}</p>

            <label className="share-dialog-label" htmlFor={inputId}>
              Enlace de la noticia
            </label>
            <div className="share-dialog-row">
              <input
                id={inputId}
                ref={inputRef}
                className="share-dialog-input"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                onClick={(e) => e.currentTarget.select()}
              />
              <button type="button" className="share-dialog-copy" onClick={handleCopy}>
                {copied ? '¡Copiado!' : 'Copiar enlace'}
              </button>
            </div>

            {error && <p className="share-dialog-error">{error}</p>}
            {copied && <p className="share-dialog-ok">Enlace copiado al portapapeles.</p>}

            <div className="share-dialog-links">
              <a
                href={getShareUrl('facebook', shareUrl, title)}
                target="_blank"
                rel="noopener noreferrer"
                className="share-dialog-social share-dialog-facebook"
              >
                <SocialIcons platform="facebook" size={15} />
                Facebook
              </a>
              <a
                href={getShareUrl('whatsapp', shareUrl, title)}
                target="_blank"
                rel="noopener noreferrer"
                className="share-dialog-social share-dialog-whatsapp"
              >
                <SocialIcons platform="whatsapp" size={15} />
                WhatsApp
              </a>
              <a
                href={getShareUrl('twitter', shareUrl, title)}
                target="_blank"
                rel="noopener noreferrer"
                className="share-dialog-social share-dialog-x"
              >
                <SocialIcons platform="twitter" size={14} />
                X
              </a>
              {canNativeShare && (
                <button type="button" className="share-dialog-social share-dialog-native" onClick={handleNativeShare}>
                  Más opciones…
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )
    : null

  return (
    <>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="Compartir"
          aria-label="Compartir"
          aria-haspopup="dialog"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            background: 'none',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            padding: '6px 14px',
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--text-muted)',
            cursor: 'pointer',
            transition: 'all .15s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#f1f5f9'; (e.currentTarget as HTMLElement).style.color = '#1e293b' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'none'; (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)' }}
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          Compartir
        </button>

        <a
          href={getShareUrl('facebook', shareUrl, title)}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 32, height: 32, borderRadius: '50%', background: '#1877F2', color: '#fff',
            fontSize: 13, transition: 'all .15s',
          }}
          title="Compartir en Facebook"
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1.1)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = '' }}
        >
          <SocialIcons platform="facebook" size={14} />
        </a>

        <a
          href={getShareUrl('whatsapp', shareUrl, title)}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 32, height: 32, borderRadius: '50%', background: '#25D366', color: '#fff',
            fontSize: 13, transition: 'all .15s',
          }}
          title="Compartir en WhatsApp"
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'scale(1.1)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = '' }}
        >
          <SocialIcons platform="whatsapp" size={14} />
        </a>
      </div>
      {dialog}
    </>
  )
}
