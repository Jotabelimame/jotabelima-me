import type { Occurrence } from '../types'
import { TAQUARITINGA_CENTER } from '../lib/geo'

const now = Date.now()
const day = 24 * 60 * 60 * 1000

export const seedOccurrences: Occurrence[] = [
  {
    id: 'seed-1',
    protocol: 'TAQ-2026-100001',
    description:
      'Buraco profundo na pista, risco para motociclistas especialmente à noite.',
    address: 'Av. Dr. Horácio Ramalho, 320 — Centro',
    neighborhood: 'Centro',
    severity: 'alta',
    status: 'aberta',
    location: {
      lat: TAQUARITINGA_CENTER.lat + 0.0021,
      lng: TAQUARITINGA_CENTER.lng - 0.0014,
    },
    createdAt: new Date(now - 1 * day).toISOString(),
    updatedAt: new Date(now - 1 * day).toISOString(),
  },
  {
    id: 'seed-2',
    protocol: 'TAQ-2026-100002',
    description: 'Cratera na entrada do bairro, após chuvas recentes.',
    address: 'Rua H, 192 — Caic',
    neighborhood: 'Caic',
    severity: 'alta',
    status: 'em_analise',
    location: {
      lat: TAQUARITINGA_CENTER.lat - 0.0032,
      lng: TAQUARITINGA_CENTER.lng + 0.0041,
    },
    createdAt: new Date(now - 3 * day).toISOString(),
    updatedAt: new Date(now - 2 * day).toISOString(),
    notes: 'Equipe técnica designada para vistoria.',
  },
  {
    id: 'seed-3',
    protocol: 'TAQ-2026-100003',
    description: 'Buraco médio próximo ao meio-fio, dificulta o estacionamento.',
    address: 'Rua Barão do Rio Branco, 145 — Centro',
    neighborhood: 'Centro',
    severity: 'media',
    status: 'em_execucao',
    location: {
      lat: TAQUARITINGA_CENTER.lat + 0.0008,
      lng: TAQUARITINGA_CENTER.lng + 0.0019,
    },
    createdAt: new Date(now - 6 * day).toISOString(),
    updatedAt: new Date(now - 1 * day).toISOString(),
    notes: 'Equipe de tapa-buraco em campo.',
  },
  {
    id: 'seed-4',
    protocol: 'TAQ-2026-100004',
    description: 'Afundamento asfáltico reparado com massa asfáltica a frio.',
    address: 'Rua XV de Novembro, 80 — Jardim América',
    neighborhood: 'Jardim América',
    severity: 'baixa',
    status: 'concluida',
    location: {
      lat: TAQUARITINGA_CENTER.lat - 0.0015,
      lng: TAQUARITINGA_CENTER.lng - 0.003,
    },
    createdAt: new Date(now - 12 * day).toISOString(),
    updatedAt: new Date(now - 4 * day).toISOString(),
    notes: 'Serviço concluído e liberado ao tráfego.',
  },
  {
    id: 'seed-5',
    protocol: 'TAQ-2026-100005',
    description: 'Vários buracos em sequência na via de acesso ao bairro.',
    address: 'Rua I, 312 — Caic',
    neighborhood: 'Caic',
    severity: 'media',
    status: 'aberta',
    location: {
      lat: TAQUARITINGA_CENTER.lat - 0.004,
      lng: TAQUARITINGA_CENTER.lng + 0.0035,
    },
    createdAt: new Date(now - 0.5 * day).toISOString(),
    updatedAt: new Date(now - 0.5 * day).toISOString(),
  },
]
