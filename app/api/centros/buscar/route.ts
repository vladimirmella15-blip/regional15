import { NextRequest, NextResponse } from 'next/server'
import { todosLosCentrosPublicos, type CentroPublico } from '@/lib/centros-publico'
import { normalizar } from '@/lib/texto'
import type { MiCentroCentro } from '@/lib/mi-centro'

function compactar(c: CentroPublico): MiCentroCentro {
  return {
    codigo: c.codigo || '',
    nombre: c.nombre,
    slug: c.slug,
    url: c.url,
    distrito: c.distrito,
    distritoNombre: c.distritoNombre,
    nivel: c.nivel ?? null,
    tipo: c.tipoResuelto,
    tanda: c.tanda ?? null,
    matricula: c.matricula ?? null,
    secciones: c.secciones ?? null,
    sector: c.ubicacion?.sector ?? null,
    direccion: c.ubicacion?.direccion ?? null,
    coords: c.coords,
    enlace: c.ubicacion?.enlace ?? null,
  }
}

export async function GET(request: NextRequest) {
  const q = normalizar((request.nextUrl.searchParams.get('q') || '').trim())
  if (q.length < 2) return NextResponse.json({ centros: [] })

  const todos = todosLosCentrosPublicos()
  const resultados = todos
    .map(c => {
      const nombre = normalizar(c.nombre)
      const codigo = c.codigo || ''
      const distrito = normalizar(`${c.distritoNombre} ${c.distrito}`)
      const sector = normalizar(c.ubicacion?.sector || '')
      let score = 0
      if (codigo.startsWith(q)) score += 5
      else if (codigo.includes(q)) score += 3
      if (nombre.startsWith(q)) score += 4
      else if (nombre.includes(q)) score += 2
      if (distrito.includes(q)) score += 1
      if (sector.includes(q)) score += 1
      return { c, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.c.nombre.localeCompare(b.c.nombre, 'es'))
    .slice(0, 12)
    .map(({ c }) => compactar(c))

  return NextResponse.json({ centros: resultados })
}
