import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { DailySummary, Operation } from '../types'
import { seedOperations } from '../data/seed'

interface OpsDB extends DBSchema {
  operations: {
    key: string
    value: Operation
    indexes: { 'by-number': string; 'by-created': string }
  }
}

const DB_NAME = 'tapa-buraco-ops-taquaritinga'
const DB_VERSION = 1
const SEEDED_KEY = 'tbt-ops-seeded-v1'

let dbPromise: Promise<IDBPDatabase<OpsDB>> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<OpsDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('operations', { keyPath: 'id' })
        store.createIndex('by-number', 'number', { unique: true })
        store.createIndex('by-created', 'createdAt')
      },
    })
  }
  return dbPromise
}

export async function ensureSeedData(): Promise<void> {
  if (localStorage.getItem(SEEDED_KEY) === '1') return
  const db = await getDb()
  const count = await db.count('operations')
  if (count === 0) {
    const tx = db.transaction('operations', 'readwrite')
    await Promise.all(seedOperations.map((o) => tx.store.put(o)))
    await tx.done
  }
  localStorage.setItem(SEEDED_KEY, '1')
}

export async function listOperations(): Promise<Operation[]> {
  await ensureSeedData()
  const db = await getDb()
  const all = await db.getAll('operations')
  return all.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export async function getOperation(id: string): Promise<Operation | undefined> {
  await ensureSeedData()
  const db = await getDb()
  return db.get('operations', id)
}

export async function saveOperation(operation: Operation): Promise<void> {
  const db = await getDb()
  await db.put('operations', {
    ...operation,
    updatedAt: new Date().toISOString(),
  })
}

export async function getActiveOperationId(): Promise<string | null> {
  return localStorage.getItem('tbt-active-operation')
}

export async function setActiveOperationId(id: string | null): Promise<void> {
  if (id) localStorage.setItem('tbt-active-operation', id)
  else localStorage.removeItem('tbt-active-operation')
}

function isSameDay(iso: string, now = new Date()): boolean {
  const d = new Date(iso)
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

export async function getDailySummary(): Promise<DailySummary> {
  const ops = await listOperations()
  const today = ops.filter((o) => isSameDay(o.createdAt) || isSameDay(o.updatedAt))
  const areaM2 = today.reduce(
    (sum, o) => sum + o.streets.reduce((s, st) => s + st.estimatedAreaM2, 0),
    0,
  )
  const massKg = today.reduce((sum, o) => sum + (o.truckMassKg ?? 0), 0)
  const streets = new Set(
    today.flatMap((o) => o.streets.map((s) => s.key)),
  )
  return {
    operationsToday: today.length,
    mediaToday: today.reduce((sum, o) => sum + o.media.length, 0),
    areaKm2: areaM2 / 1_000_000,
    massKg,
    streetsCovered: streets.size,
  }
}
