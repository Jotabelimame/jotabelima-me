import { useEffect, useState, useTransition } from 'react'
import type { DailySummary, Operation } from '../types'
import {
  ensureSeedData,
  getDailySummary,
  listOperations,
} from '../lib/storage'
import { getActiveOperation } from '../lib/operations'

export function useOperations() {
  const [items, setItems] = useState<Operation[]>([])
  const [active, setActive] = useState<Operation | null>(null)
  const [summary, setSummary] = useState<DailySummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [, startTransition] = useTransition()

  async function refresh() {
    try {
      await ensureSeedData()
      const [list, day, current] = await Promise.all([
        listOperations(),
        getDailySummary(),
        getActiveOperation(),
      ])
      startTransition(() => {
        setItems(list)
        setSummary(day)
        setActive(current)
        setError(null)
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao carregar.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  return { items, active, summary, loading, error, refresh }
}
