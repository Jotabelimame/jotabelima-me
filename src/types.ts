export type OccurrenceStatus =
  | 'aberta'
  | 'em_analise'
  | 'em_execucao'
  | 'concluida'

export type OccurrenceSeverity = 'baixa' | 'media' | 'alta'

export interface GeoPoint {
  lat: number
  lng: number
  accuracy?: number
}

export interface Occurrence {
  id: string
  protocol: string
  description: string
  address: string
  neighborhood: string
  severity: OccurrenceSeverity
  status: OccurrenceStatus
  photoDataUrl?: string
  location: GeoPoint
  reporterName?: string
  reporterContact?: string
  createdAt: string
  updatedAt: string
  notes?: string
}

export interface StatusCounts {
  aberta: number
  em_analise: number
  em_execucao: number
  concluida: number
  total: number
}
