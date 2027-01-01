import { todosLosCentrosPublicos, type CentroPublico } from './centros-publico'

export interface CentroCercano {
  codigo: string
  nombre: string
  url: string
  nivel: string | null
  distrito: string
  distritoNombre: string
  distanciaKm: number | null
}

let cache: Map<string, CentroCercano[]> | null = null

function distanciaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371
  const rad = (grados: number) => (grados * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const lat1 = rad(a.lat)
  const lat2 = rad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

function construirMapa(): Map<string, CentroCercano[]> {
  if (cache) return cache
  const conCoords = todosLosCentrosPublicos().filter(c => c.codigo && c.coords)
  const mapa = new Map<string, CentroCercano[]>()
  for (const origen of conCoords) {
    const cercanos: Array<CentroCercano & { _km: number }> = []
    for (const destino of conCoords) {
      if (destino.codigo === origen.codigo) continue
      const km = distanciaKm(origen.coords!, destino.coords!)
      if (km > 45) continue
      cercanos.push({
        codigo: destino.codigo!,
        nombre: destino.nombre,
        url: destino.url,
        nivel: destino.nivel ?? null,
        distrito: destino.distrito,
        distritoNombre: destino.distritoNombre,
        distanciaKm: Math.round(km * 10) / 10,
        _km: km,
      })
    }
    cercanos.sort((a, b) => a._km - b._km)
    mapa.set(origen.codigo!, cercanos.slice(0, 8).map(({ _km, ...resto }) => resto))
  }
  cache = mapa
  return mapa
}

export function centrosCercanos(
  centro: CentroPublico,
  limite = 6,
): { lista: CentroCercano[]; porDistancia: boolean } {
  if (centro.codigo && centro.coords) {
    const lista = construirMapa().get(centro.codigo) || []
    if (lista.length > 0) return { lista: lista.slice(0, limite), porDistancia: true }
  }
  const lista = todosLosCentrosPublicos()
    .filter(c => c.codigo && c.codigo !== centro.codigo && c.distrito === centro.distrito)
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .slice(0, limite)
    .map(c => ({
      codigo: c.codigo!,
      nombre: c.nombre,
      url: c.url,
      nivel: c.nivel ?? null,
      distrito: c.distrito,
      distritoNombre: c.distritoNombre,
      distanciaKm: null,
    }))
  return { lista, porDistancia: false }
}
