import { useEffect, useState, useTransition } from 'react'
import type { Occurrence, StatusCounts } from '../types'
import {
  getStatusCounts,
  listOccurrences,
  ensureSeedData,
} from '../lib/storage'

export function useOccurrences() {
  const [items, setItems] = useState<Occurrence[]>([])
  const [counts, setCounts] = useState<StatusCounts | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  async function refresh() {
    try {
      await ensureSeedData()
      const [list, statusCounts] = await Promise.all([
        listOccurrences(),
        getStatusCounts(),
      ])
      startTransition(() => {
        setItems(list)
        setCounts(statusCounts)
        setError(null)
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  return { items, counts, loading, error, refresh }
}
