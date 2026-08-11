import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { Occurrence } from '../types'
import { DEFAULT_MAP_ZOOM, TAQUARITINGA_CENTER } from '../lib/geo'
import { STATUS_LABEL } from '../lib/status'
import 'leaflet/dist/leaflet.css'

const markerIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:18px;height:18px;border-radius:50%;
    background:#e39b12;border:3px solid #0b1f33;
    box-shadow:0 4px 12px rgba(11,31,51,.35);
  "></div>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

function FitBounds({ items }: { items: Occurrence[] }) {
  const map = useMap()
  useEffect(() => {
    if (items.length === 0) {
      map.setView([TAQUARITINGA_CENTER.lat, TAQUARITINGA_CENTER.lng], DEFAULT_MAP_ZOOM)
      return
    }
    if (items.length === 1) {
      map.setView([items[0].location.lat, items[0].location.lng], 16)
      return
    }
    const bounds = L.latLngBounds(
      items.map((i) => [i.location.lat, i.location.lng] as [number, number]),
    )
    map.fitBounds(bounds.pad(0.2))
  }, [items, map])
  return null
}

export function MapView({
  occurrences,
  interactive = true,
}: {
  occurrences: Occurrence[]
  interactive?: boolean
}) {
  return (
    <div className="map-shell">
      <MapContainer
        center={[TAQUARITINGA_CENTER.lat, TAQUARITINGA_CENTER.lng]}
        zoom={DEFAULT_MAP_ZOOM}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={interactive}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds items={occurrences} />
        {occurrences.map((occ) => (
          <Marker
            key={occ.id}
            position={[occ.location.lat, occ.location.lng]}
            icon={markerIcon}
          >
            <Popup>
              <strong>{occ.protocol}</strong>
              <br />
              {STATUS_LABEL[occ.status]}
              <br />
              {occ.address}
              <br />
              <Link to={`/ocorrencia/${occ.id}`}>Ver detalhes</Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
