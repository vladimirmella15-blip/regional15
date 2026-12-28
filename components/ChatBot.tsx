'use client'
import { useState, useMemo, useRef, useEffect, useCallback } from 'react'
import faqData, { FAQItem } from '@/data/faq'

const COLORS = {
  primary: '#0b2d52',
  primaryLight: '#1d5183',
  accent: '#b3262e',
  bg: '#ffffff',
  hover: '#f1f4f8',
  border: '#dfe4eb',
  text: '#17202e',
  textMuted: '#536072',
}

type Msg = { role: 'user' | 'bot'; text: string }

const PATRONES_CENTROS = [
  /\b\d{5}\b/,
  /\b(centro|colegio|escuela|liceo|liceos|academia|instituto|privad[oa]s?|p[uú]blic[oa]s?)\b/i,
  /\b(distrito|distritos|matr[ií]cula|inscripci[óo]n|cupos?|nivel|niveles|sector|barrio|padr[óo]n)\b/i,
  /\b(cerca|cercan[oa]s|m[áa]s grandes|m[áa]s peque[ñn]os|cu[áa]ntos|cu[áa]nta)\b/i,
]

const esConsultaDeCentro = (texto: string) => PATRONES_CENTROS.some(re => re.test(texto))

function TypingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: 3, padding: '4px 0' }}>
      {[0, 1, 2].map(i => (
        <span key={i} style={{
          width: 6, height: 6, borderRadius: '50%', background: COLORS.primaryLight,
          animation: `typingDot 1.4s ${i * 0.2}s infinite`,
        }} />
      ))}
    </span>
  )
}

export default function ChatBot() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'bot', text: '¡Hola! Soy el asistente virtual de la Regional 15. Puedes preguntarme por el listado de centros: por ejemplo, "¿qué liceos hay en Pedro Brand?" o "busca el centro 16394". También respondo las preguntas frecuentes.' },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [selectedSuggestion, setSelectedSuggestion] = useState<FAQItem | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const allItems = useMemo(() => faqData.flatMap(c => c.items), [])

  const suggestions = useMemo(() => {
    if (!input.trim() || esConsultaDeCentro(input)) return []
    const q = input.toLowerCase()
    return allItems.filter(
      item =>
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some(k => k.includes(q))
    ).slice(0, 6)
  }, [input, allItems])

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
    })
  }, [])

  useEffect(scrollToBottom, [msgs, typing])

  const botReply = useCallback((text: string) => {
    return new Promise<void>(resolve => {
      const delay = Math.min(600, 200 + text.length * 8)
      setTimeout(() => {
        setMsgs(prev => [...prev, { role: 'bot', text }])
        setTyping(false)
        resolve()
      }, delay)
    })
  }, [])

  // Normaliza minúsculas y quita tildes/diacríticos para comparar con fidelidad
  const norm = useCallback((s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), [])

  // Simple scoring for fuzzy matching
  const scoreMatch = useCallback((q: string, item: FAQItem): number => {
    const lq = norm(q)
    const lquestion = norm(item.question)
    const lanswer = norm(item.answer)
    let score = 0
    // Exact match on question (insensitive)
    if (lquestion === lq) score += 100
    // Question contains query
    if (lquestion.includes(lq)) score += 50
    // Query allows any/whole question
    if (lq.includes(lquestion) && lq.length <= lquestion.length + 6) score += 30
    // Answer contains query too
    if (lanswer.includes(lq)) score += 35
    // Word-by-word overlap (both directions)
    const words = lq.split(/\s+/).filter(w => w.length > 2)
    const qWords = lquestion.split(/\s+/)
    const matchedWords = words.filter(w => qWords.some(qw => qw.startsWith(w) || w.startsWith(qw)))
    score += matchedWords.length * 10
    // Keyword matches (accent-insensitive)
    const kwMatches = item.keywords.filter(k => {
      const lk = norm(k)
      return lk.includes(lq) || lq.includes(lk)
    }).length
    score += kwMatches * 20
    // Partial keyword matches
    const partialKw = item.keywords.filter(k => {
      const lk = norm(k)
      return words.some(w => lk.startsWith(w) || w.startsWith(lk))
    }).length
    score += partialKw * 6
    return score
  }, [norm])

  const handleSend = useCallback(async (question: string) => {
    const trimmed = question.trim()
    if (!trimmed) return

    setMsgs(prev => [...prev, { role: 'user', text: trimmed }])
    setInput('')
    setSelectedSuggestion(null)
    setTyping(true)

    const consultaDeCentro = esConsultaDeCentro(trimmed)

  // FAQ local con scoring (rápido y confiable para preguntas frecuentes)
  const scored = allItems.map(item => ({ item, score: scoreMatch(trimmed, item) }))
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)

    // El umbral es alto a proposito: con un umbral bajo el FAQ se adelantaba al
    // asistente casi siempre, y por eso el bot no sabia nada de los centros.
    if (!consultaDeCentro && scored.length > 0 && scored[0].score >= 60) {
      await botReply(scored[0].item.answer)
      return
    }

    // Si no hay coincidencia local clara, intenta la API (asistente con IA)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      })
      const data = await res.json()
      if (data.answer && !data.answer.includes('no está configurado')) {
        await botReply(data.answer)
        return
      }
    } catch {}

    if (consultaDeCentro) {
      await botReply('No pude consultar el directorio de centros ahora mismo. Puedes explorar las ubicaciones en el Mapa de Centros: /mapa')
      return
    }

    // Respuesta local incluso con coincidencia débil
    if (scored.length > 0 && scored[0].score >= 24) {
      await botReply(scored[0].item.answer)
      return
    }

    await botReply('No encontré una respuesta para esa pregunta. Prueba con otras palabras, visita la sección correspondiente en nuestro sitio, o contáctanos directamente a través del formulario de contacto.')
  }, [allItems, botReply, scoreMatch])

  const handleSuggestionClick = (item: FAQItem) => {
    setSelectedSuggestion(item)
    handleSend(item.question)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!esConsultaDeCentro(input) && suggestions.length > 0) {
        handleSuggestionClick(suggestions[0])
      } else {
        handleSend(input)
      }
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Abrir asistente virtual"
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          width: 56, height: 56, borderRadius: '50%',
          background: COLORS.primary, color: '#fff',
          border: 'none', cursor: 'pointer', fontSize: 24,
          boxShadow: '0 4px 16px rgba(12,45,107,0.35)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'transform .2s',
        }}
        onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.1)')}
        onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.6 1.3 5 3.4 6.6L4.6 21l3.2-1.7c1.3.4 2.7.6 4.2.6 5.5 0 10-3.9 10-8.7S17.5 3 12 3zM7 12.8a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z"/></svg>
      </button>
    )
  }

  return (
    <>
      <div onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 9998, background: 'rgba(0,0,0,0.25)' }} />

      <div style={{
        position: 'fixed', bottom: 0, right: 0, zIndex: 9999,
        width: '100%', maxWidth: 420, height: 'min(85vh, 640px)',
        background: COLORS.bg, borderRadius: '16px 16px 0 0',
        boxShadow: '0 -8px 32px rgba(0,0,0,0.18)',
        display: 'flex', flexDirection: 'column',
        fontFamily: "'Segoe UI', Arial, sans-serif",
        overflow: 'hidden',
      }}>
        {/* header */}
        <div style={{
          background: COLORS.primary, color: '#fff',
          padding: '14px 20px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.66 15 9.9 9.9 0 0 0-1.3 4.9c0 .2 0 .4.02.6l.05.6.6-.07a9.9 9.9 0 0 0 1.17-.16A10 10 0 1 0 12 2zm0 4.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-4 4.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm8 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-4 4.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/></svg>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Asistente Regional 15</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Preguntas frecuentes y lista de centros</div>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            aria-label="Cerrar"
            style={{
              background: 'rgba(255,255,255,0.2)', border: 'none',
              color: '#fff', borderRadius: '50%', width: 32, height: 32,
              cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        {/* messages */}
        <div ref={listRef} style={{
          flex: 1, overflow: 'auto', padding: '16px',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          {msgs.map((m, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
            }}>
              <div style={{
                maxWidth: '82%',
                padding: '10px 14px',
                borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                background: m.role === 'user' ? COLORS.primary : COLORS.hover,
                color: m.role === 'user' ? '#fff' : COLORS.text,
                fontSize: 13, lineHeight: 1.55, whiteSpace: 'pre-wrap',
              }}>
                {m.text}
              </div>
            </div>
          ))}

          {typing && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div style={{
                padding: '10px 16px', borderRadius: '14px 14px 14px 4px',
                background: COLORS.hover, fontSize: 13,
              }}>
                <TypingDots />
              </div>
            </div>
          )}
        </div>

        {/* suggestions dropdown */}
        {input.trim() && suggestions.length > 0 && !typing && (
          <div style={{
            borderTop: `1px solid ${COLORS.border}`, maxHeight: 200, overflow: 'auto',
            background: COLORS.bg,
          }}>
            {suggestions.map(item => (
              <button
                key={item.id}
                onClick={() => handleSuggestionClick(item)}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  background: 'none', border: 'none', cursor: 'pointer',
                  padding: '9px 16px', fontSize: 12.5, color: COLORS.text,
                  borderBottom: `1px solid ${COLORS.border}`,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = COLORS.hover)}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {item.question}
              </button>
            ))}
          </div>
        )}

        {/* input */}
        <div style={{
          borderTop: `1px solid ${COLORS.border}`, padding: '10px 12px',
          display: 'flex', gap: 8, flexShrink: 0,
        }}>
          <input
            ref={inputRef}
            type="text"
            placeholder="Escribe tu pregunta..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={typing}
            style={{
              flex: 1, padding: '10px 14px', border: `1.5px solid ${COLORS.border}`,
              borderRadius: 10, fontSize: 13, outline: 'none',
              background: typing ? '#f5f5f5' : '#fff',
            }}
          />
          <button
            onClick={() => !esConsultaDeCentro(input) && suggestions.length > 0 ? handleSuggestionClick(suggestions[0]) : handleSend(input)}
            disabled={typing || !input.trim()}
            style={{
              background: input.trim() && !typing ? COLORS.primary : '#ccc',
              border: 'none', borderRadius: 10, color: '#fff',
              width: 42, height: 42, cursor: input.trim() && !typing ? 'pointer' : 'default',
              fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </div>

        {/* keyframes */}
        <style>{`
          @keyframes typingDot {
            0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
            40% { opacity: 1; transform: scale(1); }
          }
        `}</style>
      </div>
    </>
  )
}
