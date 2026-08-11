import type { OperationStatus } from '../types'

const LABEL: Record<OperationStatus, string> = {
  em_campo: 'Em campo',
  em_revisao: 'Em revisão',
  enviada: 'Enviada',
}

export function StatusPill({ status }: { status: OperationStatus }) {
  return <span className={`status-pill status-${status}`}>{LABEL[status]}</span>
}
