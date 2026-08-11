import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import type { Occurrence } from '../types'
import { getOccurrence, updateOccurrenceStatus } from '../lib/storage'
import { StatusBadge } from '../components/StatusBadge'
import { MapView } from '../components/MapView'
import { nextStatus, SEVERITY_LABEL, STATUS_LABEL, STATUS_ORDER } from '../lib/status'

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function Detail() {
  const { id } = useParams()
  const location = useLocation()
  const justCreated = Boolean(
    (location.state as { justCreated?: boolean } | null)?.justCreated,
  )
  const [item, setItem] = useState<Occurrence | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [advancing, setAdvancing] = useState(false)

  useEffect(() => {
    let alive = true
    async function load() {
      if (!id) return
      try {
        const found = await getOccurrence(id)
        if (!alive) return
        if (!found) {
          setError('Ocorrência não encontrada.')
        } else {
          setItem(found)
        }
      } catch (err) {
        if (alive) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar.')
        }
      } finally {
        if (alive) setLoading(false)
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [id])

  async function advance() {
    if (!item) return
    const next = nextStatus(item.status)
    if (!next) return
    setAdvancing(true)
    try {
      const updated = await updateOccurrenceStatus(
        item.id,
        next,
        `Status atualizado para ${STATUS_LABEL[next]}.`,
      )
      if (updated) setItem(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar status.')
    } finally {
      setAdvancing(false)
    }
  }

  if (loading) {
    return (
      <main className="page">
        <div className="loading">Carregando ocorrência…</div>
      </main>
    )
  }

  if (error || !item) {
    return (
      <main className="page">
        <div className="alert">{error || 'Ocorrência não encontrada.'}</div>
        <Link className="btn btn-ghost dark" to="/acompanhar">
          Buscar outro protocolo
        </Link>
      </main>
    )
  }

  const reachedIdx = STATUS_ORDER.indexOf(item.status)

  return (
    <main className="page detail-panel">
      {justCreated && (
        <div className="success">
          Ocorrência registrada com sucesso. Guarde o protocolo{' '}
          <strong>{item.protocol}</strong> para acompanhar.
        </div>
      )}

      <div>
        <div className="meta">Protocolo</div>
        <h1 className="page-title">{item.protocol}</h1>
        <div className="row-actions" style={{ marginTop: '0.5rem' }}>
          <StatusBadge status={item.status} />
          <span className="badge" style={{ background: 'rgba(11,31,51,0.08)', color: 'var(--ink)' }}>
            Severidade {SEVERITY_LABEL[item.severity]}
          </span>
        </div>
      </div>

      <div className="detail-grid">
        <div className="panel">
          <h3>Detalhes</h3>
          <dl className="kv">
            <div>
              <dt>Endereço</dt>
              <dd>{item.address}</dd>
            </div>
            <div>
              <dt>Bairro</dt>
              <dd>{item.neighborhood}</dd>
            </div>
            <div>
              <dt>Descrição</dt>
              <dd>{item.description}</dd>
            </div>
            <div>
              <dt>Aberta em</dt>
              <dd>{formatDate(item.createdAt)}</dd>
            </div>
            <div>
              <dt>Atualizada em</dt>
              <dd>{formatDate(item.updatedAt)}</dd>
            </div>
            {item.notes && (
              <div>
                <dt>Observações</dt>
                <dd>{item.notes}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="panel">
          <h3>Andamento</h3>
          <div className="timeline">
            {STATUS_ORDER.map((status, idx) => (
              <div
                key={status}
                className={`timeline-item ${idx <= reachedIdx ? 'done' : ''}`}
              >
                <span className="timeline-dot" />
                <div>
                  <strong>{STATUS_LABEL[status]}</strong>
                  {idx === reachedIdx && (
                    <div className="meta">Status atual</div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {nextStatus(item.status) && (
            <button
              type="button"
              className="btn btn-ghost dark btn-block"
              style={{ marginTop: '1rem' }}
              onClick={() => void advance()}
              disabled={advancing}
            >
              {advancing
                ? 'Atualizando…'
                : `Avançar para ${STATUS_LABEL[nextStatus(item.status)!]}`}
            </button>
          )}
          <p className="hint" style={{ marginTop: '0.75rem' }}>
            Em produção, só a equipe municipal avançaria o status. Aqui o botão
            serve para demonstrar o fluxo no protótipo.
          </p>
        </div>
      </div>

      {item.photoDataUrl && (
        <div className="panel">
          <h3>Foto</h3>
          <img className="photo-preview" src={item.photoDataUrl} alt="Foto da ocorrência" />
        </div>
      )}

      <div className="panel">
        <h3>Local no mapa</h3>
        <MapView occurrences={[item]} />
      </div>
    </main>
  )
}
