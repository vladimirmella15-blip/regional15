// Ficha de un centro educativo.
//
// Es una de las paginas del sitio que se renderiza en el servidor, lo que
// permite que Google lea cada centro y que cada uno tenga su propia direccion
// compartible:
//
//   /centros/liceo-patria-mirabal-16394
//
// El codigo SIGERD va al final de la URL y es la referencia estable: si el
// nombre del centro cambia, el enlace sigue funcionando.

import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  centroPorSlug,
  todosLosCentrosPublicos,
  type CentroPublico,
} from '@/lib/centros-publico'
import { SITE_URL } from '@/lib/sitio'
import { PERIODO_ACTUAL } from '@/lib/matricula'
import { getContent } from '@/lib/content'
import { obtenerRelacionados, type EventoRelacionado } from '@/lib/relacionados'
import { centrosCercanos } from '@/lib/centros-cercanos'
import { imagenSrc, type NoticiaCompleta } from '@/lib/noticias'
import GuardarMiCentro from '@/components/mi-centro/GuardarMiCentro'
import { type MiCentroCentro } from '@/lib/mi-centro'

// Los miles de centros se generan en build. Es lo que hace que la pagina sea
// indexable sin depender de una base de datos.
export function generateStaticParams() {
  return todosLosCentrosPublicos().map(c => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const centro = centroPorSlug(slug)
  if (!centro) return { title: 'Centro no encontrado | Regional 15' }

  const partes: string[] = []
  if (centro.nivel) partes.push(centro.nivel)
  if (centro.distritoNombre) partes.push(`Distrito ${centro.distrito} ${centro.distritoNombre}`)
  if (centro.ubicacion?.sector) partes.push(`Sector ${centro.ubicacion.sector}`)

  const titulo = `${centro.nombre} (${centro.codigo}) | Regional 15 MINERD`
  const descripcion = `${partes.join(' ')}. Código SIGERD ${centro.codigo}.${
    centro.matricula != null ? ` ${centro.matricula.toLocaleString('es-DO')} estudiantes.` : ''
  }`

  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: centro.url },
    openGraph: {
      title: titulo,
      description: descripcion,
      type: 'website',
      url: `${SITE_URL}${centro.url}`,
      locale: 'es_DO',
    },
  }
}

function datosEstructurados(centro: CentroPublico) {
  return {
    '@context': 'https://schema.org',
    '@type': 'School',
    name: centro.nombre,
    url: `${SITE_URL}${centro.url}`,
    ...(centro.codigo ? { identifier: centro.codigo } : {}),
    ...(centro.coords ? { geo: { '@type': 'GeoCoordinates', latitude: centro.coords.lat, longitude: centro.coords.lng } } : {}),
    address: {
      '@type': 'PostalAddress',
      streetAddress: centro.ubicacion?.direccion || undefined,
      addressLocality: centro.distritoNombre,
      addressRegion: 'Santo Domingo',
      addressCountry: 'DO',
    },
    ...(centro.nivel ? { educationalLevel: centro.nivel } : {}),
    ...(centro.ubicacion?.sector ? { description: `Sector ${centro.ubicacion.sector}` } : {}),
    ...(centro.matricula != null ? { numberOfStudents: centro.matricula } : {}),
    ...(centro.secciones != null ? { classroomCount: centro.secciones } : {}),
    ...(centro.tipoResuelto !== 'Público' ? { isAccessibleForFree: centro.tipoResuelto === 'Privado' ? 'False' : 'True' } : {}),
  }
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: React.ReactNode }) {
  if (valor == null || valor === '') return null
  return (
    <div className="centro-dato">
      <dt>{etiqueta}</dt>
      <dd>{valor}</dd>
    </div>
  )
}

function fmt(valor: number | null | undefined): string {
  if (valor == null) return '-'
  return valor.toLocaleString('es-DO')
}

function textoPlano(html?: string): string {
  return (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

export default async function CentroPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const centro = centroPorSlug(slug)
  if (!centro) notFound()

  const telefonoRegional = '8096863598'
  const enlaceMaps = centro.ubicacion?.enlace ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([centro.nombre, centro.codigo, 'República Dominicana'].filter(Boolean).join(' '))}`
  const enlaceLlegar = centro.coords
    ? `https://www.google.com/maps/dir/?api=1&destination=${centro.coords.lat},${centro.coords.lng}`
    : enlaceMaps
  const enlaceWhatsApp = `https://wa.me/?text=${encodeURIComponent(`${centro.nombre} (${centro.codigo}) - ${SITE_URL}${centro.url}`)}`

  const titulo = centro.nombre
    .replace(/^(Liceo|Centro Educativo|Escuela Primaria|Escuela|Colegio|Instituto)\s+/i, '')
    .replace(/\s*\(Básica de Adultos\)\s*$/i, '')
    .trim()

  const distritoKey = centro.distrito.replace('-', '')
  const distritoCelda = PERIODO_ACTUAL.porDistrito[distritoKey]
  const distritoMatricula = distritoCelda?.total ?? 0
  const distritoCentros = todosLosCentrosPublicos().filter(c => c.distrito === centro.distrito).length
  const promedioPorSeccion = centro.secciones && centro.secciones > 0 && centro.matricula != null
    ? Math.round(centro.matricula / centro.secciones)
    : null
  const participacion = distritoMatricula > 0 && centro.matricula != null
    ? ((centro.matricula / distritoMatricula) * 100).toFixed(1)
    : null

  const cerca = centrosCercanos(centro, 6)
  const contenido = getContent()
  const noticias = (contenido.noticias || []) as unknown as NoticiaCompleta[]
  const eventos = (contenido.eventos || []) as unknown as EventoRelacionado[]
  const relacionados = obtenerRelacionados(
    {
      centroNombre: centro.nombre,
      sector: centro.ubicacion?.sector,
      distrito: centro.distrito,
      distritoNombre: centro.distritoNombre,
    },
    { noticias, eventos },
  )

  const centroMi: MiCentroCentro = {
    codigo: centro.codigo || '',
    nombre: centro.nombre,
    slug: centro.slug,
    url: centro.url,
    distrito: centro.distrito,
    distritoNombre: centro.distritoNombre,
    nivel: centro.nivel ?? null,
    tipo: centro.tipoResuelto,
    tanda: centro.tanda ?? null,
    matricula: centro.matricula ?? null,
    secciones: centro.secciones ?? null,
    sector: centro.ubicacion?.sector ?? null,
    direccion: centro.ubicacion?.direccion ?? null,
    coords: centro.coords,
    enlace: centro.ubicacion?.enlace ?? null,
  }

  return (
    <main className="centro-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados(centro)) }}
      />

      <section className="centro-hero">
        <div className="container">
          <nav aria-label="Ruta de navegación" className="centro-hero-nav">
            <Link href="/mapa">← Volver al mapa de centros</Link>
          </nav>
          <span className="centro-hero-kicker">Ficha de centro educativo</span>
          <h1>{titulo}</h1>
          <div className="centro-hero-tags">
            <span className="centro-tag centro-tag-code">Código SIGERD {centro.codigo}</span>
            <span className="centro-tag">{centro.tipoResuelto}</span>
            {centro.nivel && <span className="centro-tag">{centro.nivel}</span>}
            {centro.tanda && <span className="centro-tag">Turno {centro.tanda}</span>}
            <span className="centro-tag">
              Distrito {centro.distrito} {centro.distritoNombre}
            </span>
          </div>

          <div className="centro-hero-acciones">
            <a className="centro-btn centro-btn--primary" href={enlaceLlegar} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 11l19-9-9 19-2-8-8-2z" />
              </svg>
              Cómo llegar
            </a>
            <a className="centro-btn" href={`tel:${telefonoRegional}`}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
              </svg>
              Llamar
            </a>
            <a className="centro-btn centro-btn--wa" href={enlaceWhatsApp} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              Compartir
            </a>
            <GuardarMiCentro centro={centroMi} />
          </div>
        </div>
      </section>

      <section className="centro-stats-band" aria-label="Estadísticas del centro y de su distrito">
        <div className="container">
          <div className="centro-stats-grid">
            <div className="centro-stat">
              <span>Matrícula del centro</span>
              <strong>{fmt(centro.matricula)}</strong>
              <small>{centro.periodo ? `Periodo ${centro.periodo}` : 'Estudiantes registrados'}</small>
            </div>
            <div className="centro-stat">
              <span>Secciones</span>
              <strong>{fmt(centro.secciones)}</strong>
              <small>Secciones oficiales</small>
            </div>
            <div className="centro-stat">
              <span>Estudiantes por sección</span>
              <strong>{promedioPorSeccion != null ? fmt(promedioPorSeccion) : '-'}</strong>
              <small>Promedio del centro</small>
            </div>
            <div className="centro-stat">
              <span>Centros en el distrito</span>
              <strong>{fmt(distritoCentros)}</strong>
              <small>Distrito {centro.distrito} {centro.distritoNombre}</small>
            </div>
            <div className="centro-stat">
              <span>Matrícula del distrito</span>
              <strong>{fmt(distritoMatricula)}</strong>
              <small>Año escolar {PERIODO_ACTUAL.periodo}</small>
            </div>
            <div className="centro-stat">
              <span>Participación en el distrito</span>
              <strong>{participacion != null ? `${participacion}%` : '-'}</strong>
              <small>Del total de estudiantes del distrito</small>
            </div>
          </div>
        </div>
      </section>

      <section className="section centro-ficha-section" style={{ background: 'var(--bg-body)' }}>
        <div className="container">
          <div className="centro-ficha">
            <div>
              <h2 className="centro-ficha-titulo">Datos del centro</h2>
              <dl className="centro-datos">
                <Dato etiqueta="Código SIGERD" valor={<code>{centro.codigo}</code>} />
                <Dato etiqueta="Nivel" valor={centro.nivel} />
                <Dato etiqueta="Turno (tanda)" valor={centro.tanda} />
                <Dato etiqueta="Modalidad" valor={centro.tipoResuelto} />
                <Dato etiqueta="Distrito educativo" valor={`${centro.distrito} ${centro.distritoNombre}`} />
                <Dato etiqueta="Sector" valor={centro.ubicacion?.sector} />
                <Dato etiqueta="Dirección" valor={centro.ubicacion?.direccion} />
                <Dato etiqueta="Secciones" valor={centro.secciones?.toLocaleString('es-DO')} />
                <Dato
                  etiqueta="Matrícula"
                  valor={
                    centro.matricula != null ? (
                      <>
                        {centro.matricula.toLocaleString('es-DO')} estudiantes
                        {centro.periodo && (
                          <span style={{ display: 'block', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                            Periodo {centro.periodo}
                          </span>
                        )}
                      </>
                    ) : null
                  }
                />
                <Dato etiqueta="Teléfono de la Regional" valor={<a href={`tel:${telefonoRegional}`} style={{ color: 'var(--blue-mid)', fontWeight: 600 }}>809-686-3598</a>} />
                <Dato etiqueta="Correo electrónico" valor={<a href="mailto:contacto@regional15.edu.do" style={{ color: 'var(--blue-mid)', fontWeight: 600 }}>contacto@regional15.edu.do</a>} />
              </dl>

              <div className="centro-datos-acciones">
                <a
                  className="centro-boton-maps"
                  href={enlaceLlegar}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Cómo llegar
                </a>
                <a className="centro-boton-maps centro-boton-maps--outline" href={`tel:${telefonoRegional}`}>
                  Llamar a la Regional
                </a>
              </div>

              {centro.matriculaOficial != null && centro.matriculaOficial !== centro.matricula && (
                <p className="centro-Nota">
                  La matrícula oficial de la Regional 15 para este centro es de{' '}
                  {centro.matriculaOficial.toLocaleString('es-DO')} estudiantes.
                </p>
              )}
            </div>

            <aside className="centro-lado">
              {centro.coords ? (
                <>
                  <h2 className="centro-ficha-titulo">Ubicación</h2>
                  <div className="centro-mapa">
                    <iframe
                      title={`Mapa de ${centro.nombre}`}
                      width="100%"
                      height="260"
                      style={{ border: 0, borderRadius: '10px', display: 'block' }}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      src={`https://www.google.com/maps?q=${centro.coords.lat},${centro.coords.lng}&z=17&output=embed`}
                    />
                  </div>
                  {centro.ubicacion?.sector && (
                    <p className="centro-sector">Sector {centro.ubicacion.sector}</p>
                  )}
                </>
              ) : (
                <p className="centro-Nota">
                  Este centro todavía no tiene una ubicación verificada en el mapa. Puedes buscarlo por su
                  nombre o código SIGERD en Google Maps con el enlace de arriba.
                </p>
              )}
            </aside>
          </div>
        </div>
      </section>

      <section className="centro-relacionados-section">
        <div className="container">
          <div className="centro-rel-head">
            <span className="section-eyebrow">Contenido relacionado</span>
            <h2>Noticias, eventos y videos</h2>
            <p>Contenido de la Regional 15 relacionado con este centro y su distrito.</p>
          </div>

          <div className="centro-rel-grid">
            <div className="centro-rel-news">
              <h3>Noticias relacionadas</h3>
              <div className="centro-rel-news-grid">
                {relacionados.noticias.map(n => (
                  <a key={n.id} href={`/noticias/${encodeURIComponent(n.id)}`} className="centro-rel-news-card">
                    <div className="centro-rel-news-img">
                      {n.imagen && (
                        <Image
                          src={imagenSrc(n.imagen)}
                          alt={n.titulo}
                          fill
                          sizes="(max-width: 700px) 100vw, 260px"
                          style={{ objectFit: 'cover' }}
                        />
                      )}
                    </div>
                    <div className="centro-rel-news-body">
                      <div className="centro-rel-news-meta">
                        {n.categoria && <span className="centro-rel-tag">{n.categoria}</span>}
                        {n.fecha && <small>{n.fecha}</small>}
                      </div>
                      <strong>{n.titulo}</strong>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <aside className="centro-rel-side">
              <h3>Eventos relacionados</h3>
              {relacionados.eventos.length > 0 ? (
                <div className="centro-rel-eventos">
                  {relacionados.eventos.map((ev, idx) => (
                    <a key={ev.id || idx} href="/eventos" className="centro-rel-evento">
                      <span className="centro-rel-evento-fecha">{ev.fecha || 'Evento'}</span>
                      <strong>{ev.titulo}</strong>
                      {ev.ubicacion && <small>{ev.ubicacion}</small>}
                      {ev.descripcion && <p>{textoPlano(ev.descripcion).slice(0, 120)}</p>}
                    </a>
                  ))}
                </div>
              ) : (
                <p className="centro-rel-empty">Pronto publicaremos eventos relacionados con este centro y su distrito.</p>
              )}
            </aside>
          </div>

          {relacionados.videos.length > 0 && (
            <div className="centro-rel-videos">
              <h3>Videos relacionados</h3>
              <div className="centro-rel-videos-grid">
                {relacionados.videos.map(video => (
                  <div key={video.id} className="centro-rel-video-card">
                    <video
                      controls
                      preload="none"
                      playsInline
                      poster={video.poster || '/assets/img/hero_banner.png'}
                      src={video.src}
                      aria-label={video.titulo}
                    />
                    <strong>{video.titulo}</strong>
                    <p>{video.descripcion}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="centro-cercanos-section">
        <div className="container">
          <div className="centro-rel-head">
            <span className="section-eyebrow">Entorno</span>
            <h2>{cerca.porDistancia ? 'Centros cercanos' : 'Otros centros del distrito'}</h2>
            <p>
              {cerca.porDistancia
                ? 'Otros centros educativos de la Regional 15 cercanos a esta ubicación.'
                : 'Otros centros educativos del mismo distrito.'}
            </p>
          </div>
          <div className="centro-cercanos-grid">
            {cerca.lista.map(c => (
              <a key={c.codigo} href={c.url} className="centro-cercano-card">
                <div className="centro-cercano-top">
                  <span className="centro-cercano-code">{c.codigo}</span>
                  {c.distanciaKm != null
                    ? <span className="centro-cercano-km">A {c.distanciaKm.toFixed(1)} km</span>
                    : <span className="centro-cercano-km">{c.distritoNombre}</span>}
                </div>
                <strong>{c.nombre}</strong>
                <small>{c.nivel || 'Centro educativo'}</small>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
