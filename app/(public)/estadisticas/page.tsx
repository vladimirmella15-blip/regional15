import type { Metadata } from 'next'
import Observatorio from '@/components/observatorio/Observatorio'
import { centrosPorDistrito } from '@/data/centros'
import { centrosPrivadosPorDistrito } from '@/data/centros-privados'
import { centrosPrivadosAdicionalesPorDistrito } from '@/data/centros-adicionales-privados'
import { matriculaCentro } from '@/lib/matricula-centros'
import { SITE_NAME, SITE_URL } from '@/lib/sitio'
import type { CentroObservatorio, CentrosResumen } from '@/lib/observatorio'

export const metadata: Metadata = {
  title: 'Observatorio Educativo | Regional 15',
  description:
    'Datos oficiales de matrícula y centros educativos de la Regional 15 de Educación: distribución por distrito, nivel educativo, centros desplegables y mapa escolar interactivo.',
  alternates: { canonical: '/estadisticas' },
  openGraph: {
    title: 'Observatorio Educativo | Regional 15',
    description:
      'Matrícula oficial, centros educativos por distrito y nivel, y mapa escolar interactivo de la Regional 15.',
    url: `${SITE_URL}/estadisticas`,
    siteName: SITE_NAME,
    locale: 'es_DO',
    type: 'website',
  },
}

function calcularCentros(): CentrosResumen {
  const vistos = new Set<string>()
  const porDistrito: CentrosResumen['porDistrito'] = {}
  const detalle: CentrosResumen['detalle'] = {}
  const vacio = () => ({ publicos: 0, privados: 0, semioficiales: 0, total: 0 })
  const suma = { total: 0, publicos: 0, privados: 0, semioficiales: 0 }

  const agregar = (
    codigoDistrito: string,
    codigo: string | undefined,
    nombre: string,
    nivel: string | undefined,
    tipo: string | undefined,
    matricula: number | undefined,
  ) => {
    // El total oficial cuenta centros con codigo SIGERD; se excluyen los que no
    // tienen codigo para que la suma por tipo coincida con el total regional.
    if (!codigo) return
    const clave = `c:${codigo}`
    if (vistos.has(clave)) return
    vistos.add(clave)

    const code = codigoDistrito.replace('-', '')
    const acc = porDistrito[code] || (porDistrito[code] = vacio())
    const det = detalle[code] || (detalle[code] = [])

    const t = (tipo || '').toLowerCase()
    let tipoFinal: CentroObservatorio['tipo'] = 'Público'
    acc.total += 1
    suma.total += 1
    if (t.includes('priv')) {
      tipoFinal = 'Privado'
      acc.privados += 1
      suma.privados += 1
    } else if (t.includes('semi')) {
      tipoFinal = 'Semioficial'
      acc.semioficiales += 1
      suma.semioficiales += 1
    } else {
      acc.publicos += 1
      suma.publicos += 1
    }

    det.push({
      codigo,
      nombre,
      nivel: nivel || 'No especificado',
      tipo: tipoFinal,
      matricula: matriculaCentro(codigo)?.m ?? matricula ?? 0,
    })
  }

  centrosPorDistrito.forEach(d => {
    d.centros.forEach(c => agregar(d.codigo, c.codigo, c.nombre, c.nivel, c.tipo || 'Público', c.matricula))
  })
  ;[...centrosPrivadosPorDistrito, ...centrosPrivadosAdicionalesPorDistrito].forEach(d => {
    d.centros.forEach(c => agregar(d.codigo, c.codigo, c.nombre, c.nivel, c.tipo || 'Privado', c.matricula))
  })

  Object.values(detalle).forEach(lista => {
    lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
  })

  return { ...suma, porDistrito, detalle }
}

export default function EstadisticasPage() {
  const centros = calcularCentros()
  return <Observatorio centros={centros} />
}
