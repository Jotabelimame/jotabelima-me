export type MediaKind = 'foto' | 'video'

export type OperationStatus = 'em_campo' | 'em_revisao' | 'enviada'

export interface GeoPoint {
  lat: number
  lng: number
  accuracy?: number
}

export interface MediaItem {
  id: string
  kind: MediaKind
  dataUrl: string
  thumbnailUrl: string
  capturedAt: string
  location: GeoPoint
  streetKey: string
  streetLabel: string
  neighborhood: string
}

export interface StreetGroup {
  key: string
  label: string
  neighborhood: string
  location: GeoPoint
  mediaIds: string[]
  qrPayload: string
  estimatedAreaM2: number
}

export interface Operation {
  id: string
  number: string
  title: string
  status: OperationStatus
  createdAt: string
  updatedAt: string
  truckMassKg: number | null
  media: MediaItem[]
  streets: StreetGroup[]
  notes?: string
  sentAt?: string
}

export interface DailySummary {
  operationsToday: number
  mediaToday: number
  areaKm2: number
  massKg: number
  streetsCovered: number
}
