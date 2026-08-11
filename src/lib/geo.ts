/** Centro aproximado de Taquaritinga-SP */
export const TAQUARITINGA_CENTER = {
  lat: -21.4065,
  lng: -48.5056,
} as const

export const DEFAULT_MAP_ZOOM = 14

/** Distância máxima (metros) para considerar o mesmo local/rua */
export const SAME_LOCATION_RADIUS_M = 80

export function getCurrentPosition(
  options?: PositionOptions,
): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Geolocalização não suportada neste dispositivo.'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 5000,
      ...options,
    })
  })
}

export function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371000
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function normalizeStreetKey(label: string): string {
  return label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<{ streetLabel: string; neighborhood: string; fullAddress: string }> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=pt-BR`
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error('geocode fail')
    const data = (await res.json()) as {
      display_name?: string
      address?: {
        road?: string
        suburb?: string
        neighbourhood?: string
        city_district?: string
        house_number?: string
      }
    }
    const road = data.address?.road || 'Via sem nome'
    const number = data.address?.house_number
    const neighborhood =
      data.address?.suburb ||
      data.address?.neighbourhood ||
      data.address?.city_district ||
      'Taquaritinga'
    const streetLabel = number ? `${road}, ${number}` : road
    const fullAddress = `${streetLabel}, ${neighborhood}`
    return { streetLabel, neighborhood, fullAddress }
  } catch {
    return {
      streetLabel: `Ponto ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      neighborhood: 'Taquaritinga',
      fullAddress: `GPS ${lat.toFixed(5)}, ${lng.toFixed(5)} — Taquaritinga`,
    }
  }
}
