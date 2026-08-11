/** Centro aproximado de Taquaritinga-SP */
export const TAQUARITINGA_CENTER = {
  lat: -21.4065,
  lng: -48.5056,
} as const

export const DEFAULT_MAP_ZOOM = 14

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
      maximumAge: 10000,
      ...options,
    })
  })
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<{ address: string; neighborhood: string } | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=pt-BR`
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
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
    const road = data.address?.road
    const number = data.address?.house_number
    const neighborhood =
      data.address?.suburb ||
      data.address?.neighbourhood ||
      data.address?.city_district ||
      'Taquaritinga'
    const address = road
      ? `${road}${number ? `, ${number}` : ''} — Taquaritinga-SP`
      : data.display_name || 'Taquaritinga-SP'
    return { address, neighborhood }
  } catch {
    return null
  }
}
