export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}_${crypto.randomUUID()}`
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
}

export function createOperationNumber(
  existing: string[],
  date = new Date(),
): string {
  const year = date.getFullYear()
  const sameYear = existing
    .map((n) => n.match(/^(\d{3})\/(\d{4})$/))
    .filter((m): m is RegExpMatchArray => m != null && m[2] === String(year))
    .map((m) => Number(m[1]))
  const next = (sameYear.length ? Math.max(...sameYear) : 0) + 1
  return `${String(next).padStart(3, '0')}/${year}`
}
