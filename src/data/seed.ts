import type { Operation } from '../types'
import { TAQUARITINGA_CENTER } from '../lib/geo'

const now = Date.now()
const day = 24 * 60 * 60 * 1000

/** Mini PNG 1x1 para não inflar o seed (placeholders de demo) */
const TINY_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

export const seedOperations: Operation[] = [
  {
    id: 'op-seed-047',
    number: '047/2026',
    title: 'Operação Centro / Sesquicentenário',
    status: 'em_revisao',
    createdAt: new Date(now - 0.2 * day).toISOString(),
    updatedAt: new Date(now - 0.05 * day).toISOString(),
    truckMassKg: 8960,
    notes: 'Equipe manhã — Sec. Serviços Municipais',
    media: [
      {
        id: 'm1',
        kind: 'foto',
        dataUrl: TINY_PNG,
        thumbnailUrl: TINY_PNG,
        capturedAt: new Date(now - 0.18 * day).toISOString(),
        location: {
          lat: TAQUARITINGA_CENTER.lat + 0.0012,
          lng: TAQUARITINGA_CENTER.lng - 0.0008,
        },
        streetKey: 'rua-alecio-boreli',
        streetLabel: 'Rua Alécio Boreli',
        neighborhood: 'Jd Sesquicentenário',
      },
      {
        id: 'm2',
        kind: 'foto',
        dataUrl: TINY_PNG,
        thumbnailUrl: TINY_PNG,
        capturedAt: new Date(now - 0.15 * day).toISOString(),
        location: {
          lat: TAQUARITINGA_CENTER.lat + 0.00125,
          lng: TAQUARITINGA_CENTER.lng - 0.00075,
        },
        streetKey: 'rua-alecio-boreli',
        streetLabel: 'Rua Alécio Boreli',
        neighborhood: 'Jd Sesquicentenário',
      },
      {
        id: 'm3',
        kind: 'foto',
        dataUrl: TINY_PNG,
        thumbnailUrl: TINY_PNG,
        capturedAt: new Date(now - 0.12 * day).toISOString(),
        location: {
          lat: TAQUARITINGA_CENTER.lat + 0.0004,
          lng: TAQUARITINGA_CENTER.lng + 0.0011,
        },
        streetKey: 'av-dr-horacio-ramalho',
        streetLabel: 'Av. Dr. Horácio Ramalho',
        neighborhood: 'Centro',
      },
    ],
    streets: [
      {
        key: 'rua-alecio-boreli',
        label: 'Rua Alécio Boreli',
        neighborhood: 'Jd Sesquicentenário',
        location: {
          lat: TAQUARITINGA_CENTER.lat + 0.0012,
          lng: TAQUARITINGA_CENTER.lng - 0.0008,
        },
        mediaIds: ['m1', 'm2'],
        qrPayload:
          'Tapa Buraco Taquaritinga\nOperação 047/2026\nRua Alécio Boreli — Jd Sesquicentenário',
        estimatedAreaM2: 185,
      },
      {
        key: 'av-dr-horacio-ramalho',
        label: 'Av. Dr. Horácio Ramalho',
        neighborhood: 'Centro',
        location: {
          lat: TAQUARITINGA_CENTER.lat + 0.0004,
          lng: TAQUARITINGA_CENTER.lng + 0.0011,
        },
        mediaIds: ['m3'],
        qrPayload:
          'Tapa Buraco Taquaritinga\nOperação 047/2026\nAv. Dr. Horácio Ramalho — Centro',
        estimatedAreaM2: 96,
      },
    ],
  },
  {
    id: 'op-seed-046',
    number: '046/2026',
    title: 'Operação Caic',
    status: 'enviada',
    createdAt: new Date(now - 1.2 * day).toISOString(),
    updatedAt: new Date(now - 1 * day).toISOString(),
    sentAt: new Date(now - 1 * day).toISOString(),
    truckMassKg: 7420,
    media: [],
    streets: [
      {
        key: 'rua-h',
        label: 'Rua H',
        neighborhood: 'Caic',
        location: {
          lat: TAQUARITINGA_CENTER.lat - 0.003,
          lng: TAQUARITINGA_CENTER.lng + 0.004,
        },
        mediaIds: [],
        qrPayload: 'Tapa Buraco Taquaritinga\nOperação 046/2026\nRua H — Caic',
        estimatedAreaM2: 210,
      },
    ],
  },
]
