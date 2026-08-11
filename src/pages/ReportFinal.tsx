import { useEffect, useState } from 'react'
import type { Operation } from '../types'
import { QrBlock } from '../components/QrBlock'
import {
  ensureActiveOperation,
  getActiveOperation,
  markOperationSent,
} from '../lib/operations'
import { downloadOperationPdf, whatsappShareUrl } from '../lib/reportPdf'

export function ReportFinal() {
  const [operation, setOperation] = useState<Operation | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    async function load() {
      try {
        const active = (await getActiveOperation()) ?? (await ensureActiveOperation())
        if (alive) setOperation(active)
      } finally {
        if (alive) setLoading(false)
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [])

  async function onDownload() {
    if (!operation) return
    setBusy(true)
    setMessage(null)
    try {
      await downloadOperationPdf(operation)
      setMessage('PDF A4 gerado e baixado.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Falha ao gerar PDF.')
    } finally {
      setBusy(false)
    }
  }

  async function onSend() {
    if (!operation) return
    setBusy(true)
    setMessage(null)
    try {
      await downloadOperationPdf(operation)
      const updated = await markOperationSent(operation.id)
      setOperation(updated)
      setMessage(
        'Relatório marcado como enviado à Secretaria (upload simulado no protótipo + PDF baixado).',
      )
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Falha no envio.')
    } finally {
      setBusy(false)
    }
  }

  function onWhatsApp() {
    if (!operation) return
    window.open(whatsappShareUrl(operation), '_blank', 'noopener,noreferrer')
  }

  if (loading || !operation) {
    return (
      <main className="page">
        <div className="loading">Preparando relatório…</div>
      </main>
    )
  }

  const areaM2 = operation.streets.reduce((s, st) => s + st.estimatedAreaM2, 0)

  return (
    <main className="page">
      <h1 className="page-title">Relatório final</h1>
      <p className="page-lead">
        Prévia do PDF em formato A4, envio à Secretaria e compartilhamento via
        WhatsApp com QR das ruas.
      </p>

      <article className="report-sheet">
        <header>
          <div className="eyebrow">Prefeitura de Taquaritinga · Serviços Municipais</div>
          <h2>Operação {operation.number}</h2>
          <div className="meta">{operation.title}</div>
        </header>

        <div className="report-grid">
          <div>
            <span>Status</span>
            <strong>{operation.status.replace('_', ' ')}</strong>
          </div>
          <div>
            <span>Ruas</span>
            <strong>{operation.streets.length}</strong>
          </div>
          <div>
            <span>Mídias</span>
            <strong>{operation.media.length}</strong>
          </div>
          <div>
            <span>Área estimada</span>
            <strong>{areaM2} m²</strong>
          </div>
          <div>
            <span>Massa do caminhão</span>
            <strong>
              {operation.truckMassKg != null
                ? `${operation.truckMassKg.toLocaleString('pt-BR')} kg`
                : '—'}
            </strong>
          </div>
        </div>

        <h3 style={{ margin: '0 0 0.4rem', fontFamily: 'var(--font-display)' }}>
          Ruas atendidas
        </h3>
        {operation.streets.length === 0 ? (
          <div className="empty">Sem ruas nesta operação.</div>
        ) : (
          operation.streets.map((street) => (
            <div key={street.key} className="report-street">
              <div>
                <strong>
                  {street.label} — {street.neighborhood}
                </strong>
                <div className="meta">
                  {street.mediaIds.length} mídia(s) · ~{street.estimatedAreaM2} m²
                </div>
              </div>
              <QrBlock payload={street.qrPayload} />
            </div>
          ))
        )}
      </article>

      <div className="row-actions" style={{ marginTop: '1rem' }}>
        <button
          type="button"
          className="btn btn-ghost dark"
          onClick={() => void onDownload()}
          disabled={busy}
        >
          Baixar prévia PDF A4
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => void onSend()}
          disabled={busy}
        >
          📤 Enviar para Secretaria
        </button>
        <button
          type="button"
          className="btn btn-ghost dark"
          onClick={onWhatsApp}
          disabled={busy}
        >
          📱 Compartilhar via WhatsApp
        </button>
      </div>

      {message && (
        <div className="success" style={{ marginTop: '0.85rem' }}>
          {message}
        </div>
      )}

      <div className="secretary-note">
        Pronto para apresentar ao Secretário Tadeu Barelli: captura em campo,
        álbum por rua com QR e fechamento do relatório operacional.
      </div>
    </main>
  )
}
