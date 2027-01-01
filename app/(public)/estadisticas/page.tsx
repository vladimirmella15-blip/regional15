import type { Metadata } from 'next'
import Observatorio from '@/components/observatorio/Observatorio'
import { centrosPorDistrito } from '@/data/centros'
import { centrosPrivadosPorDistrito } from '@/data/centros-privados'
import { centrosPrivadosAdicionalesPorDistrito } from '@/data/centros-adicionales-privados'
import { SITE_NAME, SITE_URL } from '@/lib/sitio'

export const metadata: Metadata = {
  title: 'Observatorio Educativo | Regional 15',
  description:
    'Datos oficiales de matrícula y centros educativos de la Regional 15 de Educación: distribución por distrito, nivel educativo y comparativo entre años escolares.',
  alternates: { canonical: '/estadisticas' },
  openGraph: {
    title: 'Observatorio Educativo | Regional 15',
    description:
      'Matrícula oficial y centros educativos de la Regional 15 por distrito y nivel, con comparativo entre años escolares.',
    url: `${SITE_URL}/estadisticas`,
    siteName: SITE_NAME,
    locale: 'es_DO',
    type: 'website',
  },
}

interface DistritoCentros {
  publicos: number
  privados: number
  semioficiales: number
  total: number
}

function calcularCentros() {
  const vistos = new Set<string>()
  const porDistrito: Record<string, DistritoCentros> = {}
  const vacio = (): DistritoCentros => ({ publicos: 0, privados: 0, semioficiales: 0, total: 0 })

  const suma = { total: 0, publicos: 0, privados: 0, semioficiales: 0 }

  const agregar = (codigoDistrito: string, codigo: string | undefined, tipo: string | undefined) => {
    // El total oficial cuenta centros con codigo SIGERD; se excluyen los que no
    // tienen codigo para que la suma por tipo coincida con el total regional.
    if (!codigo) return
    const clave = `c:${codigo}`
    if (vistos.has(clave)) return
    vistos.add(clave)

    const code = codigoDistrito.replace('-', '')
    const acc = porDistrito[code] || (porDistrito[code] = vacio())
    const t = (tipo || '').toLowerCase()

    acc.total += 1
    suma.total += 1
    if (t.includes('priv')) {
      acc.privados += 1
      suma.privados += 1
    } else if (t.includes('semi')) {
      acc.semioficiales += 1
      suma.semioficiales += 1
    } else {
      acc.publicos += 1
      suma.publicos += 1
    }
  }

  centrosPorDistrito.forEach(d => {
    d.centros.forEach(c => agregar(d.codigo, c.codigo, c.tipo || 'Público'))
  })
  ;[...centrosPrivadosPorDistrito, ...centrosPrivadosAdicionalesPorDistrito].forEach(d => {
    d.centros.forEach(c => agregar(d.codigo, c.codigo, c.tipo || 'Privado'))
  })

  return { ...suma, porDistrito }
}

export default function EstadisticasPage() {
  const centros = calcularCentros()
  return <Observatorio centros={centros} />
}
