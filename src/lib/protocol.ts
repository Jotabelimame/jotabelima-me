export function createProtocol(date = new Date()): string {
  const year = date.getFullYear()
  const seq = Math.floor(Math.random() * 900000) + 100000
  return `TAQ-${year}-${String(seq).padStart(6, '0')}`
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `occ_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}
