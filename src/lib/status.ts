import type { OccurrenceStatus, OccurrenceSeverity } from '../types'

export const STATUS_LABEL: Record<OccurrenceStatus, string> = {
  aberta: 'Aberta',
  em_analise: 'Em análise',
  em_execucao: 'Em execução',
  concluida: 'Concluída',
}

export const STATUS_ORDER: OccurrenceStatus[] = [
  'aberta',
  'em_analise',
  'em_execucao',
  'concluida',
]

export const SEVERITY_LABEL: Record<OccurrenceSeverity, string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
}

export function nextStatus(current: OccurrenceStatus): OccurrenceStatus | null {
  const idx = STATUS_ORDER.indexOf(current)
  if (idx < 0 || idx >= STATUS_ORDER.length - 1) return null
  return STATUS_ORDER[idx + 1]
}
