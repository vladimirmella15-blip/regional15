export interface CentroObservatorio {
  codigo: string
  nombre: string
  nivel: string
  tipo: 'Público' | 'Privado' | 'Semioficial'
  matricula: number
}

export interface CentrosDistritoResumen {
  publicos: number
  privados: number
  semioficiales: number
  total: number
}

export interface CentrosResumen {
  total: number
  publicos: number
  privados: number
  semioficiales: number
  porDistrito: Record<string, CentrosDistritoResumen>
  detalle: Record<string, CentroObservatorio[]>
}
