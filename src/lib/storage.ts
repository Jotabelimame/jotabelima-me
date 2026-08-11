import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Occurrence, StatusCounts } from '../types'
import { seedOccurrences } from '../data/seed'

interface TapaBuracoDB extends DBSchema {
  occurrences: {
    key: string
    value: Occurrence
    indexes: { 'by-protocol': string; 'by-status': string; 'by-created': string }
  }
}

const DB_NAME = 'tapa-buraco-taquaritinga'
const DB_VERSION = 1
const SEEDED_KEY = 'tbt-seeded-v1'

let dbPromise: Promise<IDBPDatabase<TapaBuracoDB>> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<TapaBuracoDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('occurrences', { keyPath: 'id' })
        store.createIndex('by-protocol', 'protocol', { unique: true })
        store.createIndex('by-status', 'status')
        store.createIndex('by-created', 'createdAt')
      },
    })
  }
  return dbPromise
}

export async function ensureSeedData(): Promise<void> {
  if (localStorage.getItem(SEEDED_KEY) === '1') return
  const db = await getDb()
  const count = await db.count('occurrences')
  if (count === 0) {
    const tx = db.transaction('occurrences', 'readwrite')
    await Promise.all(seedOccurrences.map((o) => tx.store.put(o)))
    await tx.done
  }
  localStorage.setItem(SEEDED_KEY, '1')
}

export async function listOccurrences(): Promise<Occurrence[]> {
  await ensureSeedData()
  const db = await getDb()
  const all = await db.getAll('occurrences')
  return all.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export async function getOccurrence(id: string): Promise<Occurrence | undefined> {
  await ensureSeedData()
  const db = await getDb()
  return db.get('occurrences', id)
}

export async function findByProtocol(
  protocol: string,
): Promise<Occurrence | undefined> {
  await ensureSeedData()
  const db = await getDb()
  const normalized = protocol.trim().toUpperCase()
  return db.getFromIndex('occurrences', 'by-protocol', normalized)
}

export async function saveOccurrence(occurrence: Occurrence): Promise<void> {
  const db = await getDb()
  await db.put('occurrences', occurrence)
}

export async function updateOccurrenceStatus(
  id: string,
  status: Occurrence['status'],
  notes?: string,
): Promise<Occurrence | undefined> {
  const db = await getDb()
  const current = await db.get('occurrences', id)
  if (!current) return undefined
  const updated: Occurrence = {
    ...current,
    status,
    notes: notes ?? current.notes,
    updatedAt: new Date().toISOString(),
  }
  await db.put('occurrences', updated)
  return updated
}

export async function getStatusCounts(): Promise<StatusCounts> {
  const items = await listOccurrences()
  const counts: StatusCounts = {
    aberta: 0,
    em_analise: 0,
    em_execucao: 0,
    concluida: 0,
    total: items.length,
  }
  for (const item of items) {
    counts[item.status] += 1
  }
  return counts
}
