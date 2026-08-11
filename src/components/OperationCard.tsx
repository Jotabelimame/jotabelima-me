import { Link } from 'react-router-dom'
import type { Operation } from '../types'
import { StatusPill } from './StatusPill'
import { setActiveOperationId } from '../lib/storage'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function OperationCard({
  operation,
  onSelect,
}: {
  operation: Operation
  onSelect?: () => void
}) {
  const area = operation.streets.reduce((s, st) => s + st.estimatedAreaM2, 0)

  return (
    <Link
      to="/album"
      className="op-card"
      onClick={() => {
        void setActiveOperationId(operation.id)
        onSelect?.()
      }}
    >
      <div className="op-card-top">
        <div>
          <div className="op-number">Operação {operation.number}</div>
          <div className="meta">{operation.title}</div>
        </div>
        <StatusPill status={operation.status} />
      </div>
      <div className="meta">
        {operation.streets.length} rua(s) · {operation.media.length} mídia(s) · ~
        {area} m²
        {operation.truckMassKg != null
          ? ` · ${operation.truckMassKg.toLocaleString('pt-BR')} kg`
          : ''}
      </div>
      <div className="meta">{formatDate(operation.updatedAt)}</div>
    </Link>
  )
}
