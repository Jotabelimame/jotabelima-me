import type { MediaItem, MediaKind, Operation, StreetGroup } from '../types'
import { createId, createOperationNumber } from './ids'
import { normalizeStreetKey } from './geo'
import { verificarLocalExistente } from './locationMatch'
import { buildStreetQrPayload } from './qr'
import {
  getActiveOperationId,
  listOperations,
  saveOperation,
  setActiveOperationId,
} from './storage'

const AREA_PER_CAPTURE_M2 = 12

export async function startNewOperation(title?: string): Promise<Operation> {
  const existing = await listOperations()
  const now = new Date().toISOString()
  const number = createOperationNumber(existing.map((o) => o.number))
  const operation: Operation = {
    id: createId('op'),
    number,
    title: title?.trim() || `Operação ${number}`,
    status: 'em_campo',
    createdAt: now,
    updatedAt: now,
    truckMassKg: null,
    media: [],
    streets: [],
  }
  await saveOperation(operation)
  await setActiveOperationId(operation.id)
  return operation
}

export async function getActiveOperation(): Promise<Operation | null> {
  const id = await getActiveOperationId()
  if (!id) return null
  const ops = await listOperations()
  return ops.find((o) => o.id === id) ?? null
}

export async function ensureActiveOperation(): Promise<Operation> {
  const active = await getActiveOperation()
  if (active && active.status !== 'enviada') return active
  return startNewOperation()
}

export async function addCaptureToOperation(input: {
  operationId: string
  kind: MediaKind
  dataUrl: string
  thumbnailUrl: string
  location: { lat: number; lng: number; accuracy?: number }
  streetLabel: string
  neighborhood: string
}): Promise<Operation> {
  const ops = await listOperations()
  const operation = ops.find((o) => o.id === input.operationId)
  if (!operation) throw new Error('Operação não encontrada.')

  const existingStreet = verificarLocalExistente(
    operation.streets,
    input.streetLabel,
    input.location,
  )

  let street: StreetGroup
  if (existingStreet) {
    street = existingStreet
  } else {
    const key = normalizeStreetKey(input.streetLabel)
    const qrPayload = await buildStreetQrPayload({
      operationNumber: operation.number,
      streetLabel: input.streetLabel,
      neighborhood: input.neighborhood,
      lat: input.location.lat,
      lng: input.location.lng,
    })
    street = {
      key,
      label: input.streetLabel,
      neighborhood: input.neighborhood,
      location: {
        lat: input.location.lat,
        lng: input.location.lng,
      },
      mediaIds: [],
      qrPayload,
      estimatedAreaM2: 0,
    }
    operation.streets = [...operation.streets, street]
  }

  const media: MediaItem = {
    id: createId('media'),
    kind: input.kind,
    dataUrl: input.dataUrl,
    thumbnailUrl: input.thumbnailUrl,
    capturedAt: new Date().toISOString(),
    location: input.location,
    streetKey: street.key,
    streetLabel: street.label,
    neighborhood: street.neighborhood,
  }

  operation.media = [media, ...operation.media]
  operation.streets = operation.streets.map((s) => {
    if (s.key !== street.key) return s
    const mediaIds = [...s.mediaIds, media.id]
    return {
      ...s,
      mediaIds,
      estimatedAreaM2: mediaIds.length * AREA_PER_CAPTURE_M2,
    }
  })
  operation.status = 'em_campo'
  operation.updatedAt = new Date().toISOString()
  await saveOperation(operation)
  await setActiveOperationId(operation.id)
  return operation
}

export async function updateTruckMass(
  operationId: string,
  truckMassKg: number,
): Promise<Operation> {
  const ops = await listOperations()
  const operation = ops.find((o) => o.id === operationId)
  if (!operation) throw new Error('Operação não encontrada.')
  operation.truckMassKg = truckMassKg
  operation.status = 'em_revisao'
  await saveOperation(operation)
  return operation
}

export async function markOperationSent(operationId: string): Promise<Operation> {
  const ops = await listOperations()
  const operation = ops.find((o) => o.id === operationId)
  if (!operation) throw new Error('Operação não encontrada.')
  operation.status = 'enviada'
  operation.sentAt = new Date().toISOString()
  await saveOperation(operation)
  return operation
}
