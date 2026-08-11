import { Link } from 'react-router-dom'
import type { Occurrence } from '../types'
import { StatusBadge } from './StatusBadge'
import { SEVERITY_LABEL } from '../lib/status'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function OccurrenceCard({ occurrence }: { occurrence: Occurrence }) {
  return (
    <Link to={`/ocorrencia/${occurrence.id}`} className="occ-item">
      <div className="occ-top">
        <div>
          <div className="protocol">{occurrence.protocol}</div>
          <div className="meta">
            {occurrence.neighborhood} · {occurrence.address}
          </div>
        </div>
        <StatusBadge status={occurrence.status} />
      </div>
      <div className="meta">
        Severidade {SEVERITY_LABEL[occurrence.severity]} · {formatDate(occurrence.createdAt)}
      </div>
    </Link>
  )
}
