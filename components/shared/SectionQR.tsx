import { SITE_URL } from '@/lib/sitio'

interface SectionQRProps {
  slug: string
  label: string
  href?: string
  text?: string
}

function sectionUrl(slug: string, href?: string) {
  if (href) return href
  return slug === 'inicio' ? `${SITE_URL}/` : `${SITE_URL}/${slug}`
}

/**
 * Tarjeta compacta con el QR de una sección, pensada para ir dentro del hero
 * oscuro de cada página (mismo formato que el de Educación Ambiental).
 */
export function SectionQR({ slug, label, href, text = 'Escanea para visitar esta sección' }: SectionQRProps) {
  const url = sectionUrl(slug, href)
  const image = `/assets/img/qr-${slug}.png`

  return (
    <a
      className="section-qr-card"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Abrir ${label}`}
    >
      <img src={image} alt={`Código QR para abrir ${label}`} width={96} height={96} loading="lazy" />
      <span className="section-qr-card-text">
        <strong>{label}</strong>
        <span>{text}</span>
      </span>
    </a>
  )
}

interface SectionQRShareProps {
  slug: string
  label: string
  description?: string
  href?: string
  eyebrow?: string
}

/**
 * Banda completa para compartir una sección con un QR grande (240 px).
 */
export function SectionQRShare({
  slug,
  label,
  description,
  href,
  eyebrow = 'COMPARTE ESTA SECCIÓN',
}: SectionQRShareProps) {
  const url = sectionUrl(slug, href)
  const image = `/assets/img/qr-${slug}.png`

  return (
    <section className="section section-qr-share" aria-label={`Código QR de ${label}`}>
      <div className="container">
        <div className="section-qr-share-inner">
          <div className="section-qr-share-copy">
            <span className="section-eyebrow">{eyebrow}</span>
            <h2>{label}</h2>
            <p>
              {description ?? `Escanea el código para abrir ${label} en el sitio web de la Regional 15.`}
            </p>
          </div>
          <a
            className="section-qr-share-code"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Abrir ${label}`}
          >
            <img src={image} alt={`Código QR para abrir ${label}`} width={240} height={240} loading="lazy" />
          </a>
        </div>
      </div>
    </section>
  )
}
