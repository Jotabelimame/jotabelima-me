import type { StreetGroup } from '../types'
import {
  haversineMeters,
  normalizeStreetKey,
  SAME_LOCATION_RADIUS_M,
} from './geo'

/**
 * Espelha a lógica Python `verificar_local_existente`:
 * reaproveita um grupo de rua se o rótulo for igual ou se o GPS
 * estiver dentro do raio da rua já registrada na operação.
 */
export function verificarLocalExistente(
  streets: StreetGroup[],
  streetLabel: string,
  location: { lat: number; lng: number },
): StreetGroup | null {
  const key = normalizeStreetKey(streetLabel)
  const byLabel = streets.find((s) => s.key === key)
  if (byLabel) return byLabel

  let best: StreetGroup | null = null
  let bestDist = Infinity
  for (const street of streets) {
    const dist = haversineMeters(street.location, location)
    if (dist <= SAME_LOCATION_RADIUS_M && dist < bestDist) {
      best = street
      bestDist = dist
    }
  }
  return best
}
