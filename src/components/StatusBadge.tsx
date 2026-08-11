import type { OccurrenceStatus } from '../types'
import { STATUS_LABEL } from '../lib/status'

export function StatusBadge({ status }: { status: OccurrenceStatus }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABEL[status]}</span>
}
