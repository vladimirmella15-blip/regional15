// components/NoticiasSection.tsx
'use client'

import { useEffect, useMemo, useState } from 'react'
import NewsCard from '@/components/NewsCard'
import NewsModal from '@/components/NewsModal'
import { normalizar } from '@/lib/texto'

interface GalleryImage {
  src: string
  caption: string
}

interface NewsItem {
  id: string
  titulo: string
  fecha: string
  categoria: string
  descripcion: string
  contenido_completo: string
  imagen: string
  galeria?: GalleryImage[]
  video?: string
  enlace: string
  texto_enlace: string
  autor?: string
}

interface NoticiasProps {
  noticias?: NewsItem[]
}

interface PeriodoNoticia {
  key: string
  label: string
  sort: number
}

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

function parsePeriodo(fecha: string): PeriodoNoticia | null {
  if (!fecha) return null
  const texto = normalizar(fecha)
  const yearMatch = texto.match(/\b(20\d{2})\b/)
  const year = yearMatch ? Number(yearMatch[1]) : 2026
  let mesIdx = -1
  for (let i = 0; i < MESES.length; i++) {
    if (new RegExp(`\\b${MESES[i]}\\b`).test(texto)) {
      mesIdx = i
      break
    }
  }
  if (mesIdx === -1 && /\bsetiembre\b/.test(texto)) mesIdx = 8
  if (mesIdx === -1) return null
  const mes = MESES[mesIdx]
  return {
    key: `${year}-${String(mesIdx + 1).padStart(2, '0')}`,
    label: `${mes.charAt(0).toUpperCase()}${mes.slice(1)} ${year}`,
    sort: year * 12 + mesIdx,
  }
}

export function NoticiasSection({ noticias: initialNoticias }: NoticiasProps) {
  const [noticias, setNoticias] = useState<NewsItem[]>(initialNoticias || [])
  const [selectedNoticia, setSelectedNoticia] = useState<NewsItem | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [categoria, setCategoria] = useState('todas')
  const [periodo, setPeriodo] = useState('todos')
  const [orden, setOrden] = useState<'recientes' | 'antiguos'>('recientes')

  useEffect(() => {
    if (initialNoticias?.length) return

    fetch('/api/content')
      .then((res) => res.json())
      .then((data) => {
        if (data.noticias) {
          setNoticias(data.noticias)
        }
      })
      .catch((err) => console.error('Error loading news:', err))
  }, [initialNoticias])

  useEffect(() => {
    if (initialNoticias?.length) setNoticias(initialNoticias)
  }, [initialNoticias])

  const enriquecidas = useMemo(() => noticias.map((noticia, index) => ({
    noticia,
    index,
    periodo: parsePeriodo(noticia.fecha),
    texto: normalizar([
      noticia.titulo,
      noticia.descripcion,
      noticia.categoria,
      noticia.fecha,
      (noticia.contenido_completo || '').replace(/<[^>]*>/g, ' '),
    ].join(' ')),
  })), [noticias])

  const categorias = useMemo(() => {
    const set = new Set<string>()
    noticias.forEach(n => { if (n.categoria) set.add(n.categoria) })
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'))
  }, [noticias])

  const periodos = useMemo(() => {
    const mapa = new Map<string, PeriodoNoticia>()
    enriquecidas.forEach(({ periodo }) => {
      if (periodo) mapa.set(periodo.key, periodo)
    })
    return Array.from(mapa.values()).sort((a, b) => b.sort - a.sort)
  }, [enriquecidas])

  const filtradas = useMemo(() => {
    const q = normalizar(query.trim())
    const resultado = enriquecidas.filter(({ noticia, periodo: p, texto }) => {
      if (q && !texto.includes(q)) return false
      if (categoria !== 'todas' && noticia.categoria !== categoria) return false
      if (periodo !== 'todos' && p?.key !== periodo) return false
      return true
    })

    resultado.sort((a, b) => {
      const pa = a.periodo?.sort ?? -1
      const pb = b.periodo?.sort ?? -1
      if (pa !== pb) return orden === 'recientes' ? pb - pa : pa - pb
      return orden === 'recientes' ? a.index - b.index : b.index - a.index
    })

    return resultado.map(item => item.noticia)
  }, [enriquecidas, query, categoria, periodo, orden])

  const hayFiltros = Boolean(query.trim()) || categoria !== 'todas' || periodo !== 'todos' || orden !== 'recientes'

  const limpiarFiltros = () => {
    setQuery('')
    setCategoria('todas')
    setPeriodo('todos')
    setOrden('recientes')
  }

  const handleOpenNoticia = (noticia: NewsItem) => {
    setSelectedNoticia(noticia)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setTimeout(() => setSelectedNoticia(null), 300)
  }

  return (
    <section className="noticias-section section" id="noticias">
      <div className="container-lg">
        <div className="section-header">
          <div className="section-eyebrow" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/></svg>
            Últimas Noticias y Eventos
          </div>
          <h2>Eventos y Comunicados Destacados</h2>
          <p className="section-description">
            Conoce las iniciativas más recientes, logros institucionales y eventos principales de la Regional 15.
            Nos comprometemos a mantener a nuestra comunidad educativa informada sobre las actividades que transforman
            la educación en nuestros seis distritos.
          </p>
          <div className="section-divider"></div>
        </div>

        {noticias.length > 0 && (
          <>
            <div className="noticias-toolbar" role="search" aria-label="Buscar y filtrar noticias">
              <div className="noticias-search">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Buscar por título, categoría, fecha o contenido"
                  aria-label="Buscar noticias"
                />
                {query && (
                  <button type="button" className="noticias-search-clear" onClick={() => setQuery('')} aria-label="Limpiar búsqueda">
                    ×
                  </button>
                )}
              </div>

              <label className="noticias-filter">
                <span>Categoría</span>
                <select value={categoria} onChange={e => setCategoria(e.target.value)} aria-label="Filtrar por categoría">
                  <option value="todas">Todas las categorías</option>
                  {categorias.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </label>

              <label className="noticias-filter">
                <span>Fecha</span>
                <select value={periodo} onChange={e => setPeriodo(e.target.value)} aria-label="Filtrar por fecha">
                  <option value="todos">Todas las fechas</option>
                  {periodos.map(p => (
                    <option key={p.key} value={p.key}>{p.label}</option>
                  ))}
                </select>
              </label>

              <label className="noticias-filter noticias-filter--orden">
                <span>Orden</span>
                <select value={orden} onChange={e => setOrden(e.target.value as 'recientes' | 'antiguos')} aria-label="Ordenar noticias">
                  <option value="recientes">Más recientes</option>
                  <option value="antiguos">Más antiguas</option>
                </select>
              </label>

              {hayFiltros && (
                <button type="button" className="noticias-clear" onClick={limpiarFiltros}>
                  Limpiar filtros
                </button>
              )}
            </div>

            <div className="noticias-results-bar" role="status" aria-live="polite">
              <span>
                Mostrando <strong>{filtradas.length}</strong> de {noticias.length} noticias
              </span>
              {query.trim() && <span className="noticias-active-chip">Búsqueda: {query.trim()}</span>}
              {categoria !== 'todas' && <span className="noticias-active-chip">Categoría: {categoria}</span>}
              {periodo !== 'todos' && (
                <span className="noticias-active-chip">{periodos.find(p => p.key === periodo)?.label ?? 'Fecha seleccionada'}</span>
              )}
            </div>
          </>
        )}

        {noticias.length === 0 ? (
          <div className="noticias-empty-state">
            <p>No hay noticias disponibles en este momento.</p>
          </div>
        ) : filtradas.length > 0 ? (
          <div className="noticias-grid">
            {filtradas.map((noticia) => (
              <NewsCard
                key={noticia.id}
                noticia={noticia}
                onClick={() => handleOpenNoticia(noticia)}
              />
            ))}
          </div>
        ) : (
          <div className="noticias-empty-state">
            <p>No se encontraron noticias con los filtros seleccionados.</p>
            <button type="button" className="noticias-empty-btn" onClick={limpiarFiltros}>
              Limpiar filtros
            </button>
          </div>
        )}

        <NewsModal
          noticia={selectedNoticia}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
        />
      </div>
    </section>
  )
}

export default NoticiasSection
