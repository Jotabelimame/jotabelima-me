import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Operation } from '../types'
import { QrBlock } from '../components/QrBlock'
import { StatusPill } from '../components/StatusPill'
import {
  ensureActiveOperation,
  getActiveOperation,
  updateTruckMass,
} from '../lib/operations'

export function Album() {
  const [operation, setOperation] = useState<Operation | null>(null)
  const [mass, setMass] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const active = (await getActiveOperation()) ?? (await ensureActiveOperation())
      setOperation(active)
      setMass(active.truckMassKg != null ? String(active.truckMassKg) : '')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function onSaveMass(e: FormEvent) {
    e.preventDefault()
    if (!operation) return
    const raw = mass.trim().replace(/\s/g, '')
    let value = NaN
    if (raw.includes(',') && raw.includes('.')) {
      value = Number(raw.replace(/\./g, '').replace(',', '.'))
    } else if (raw.includes(',')) {
      value = Number(raw.replace(',', '.'))
    } else if (/^\d{1,3}(\.\d{3})+$/.test(raw)) {
      // formato BR de milhar: 8.960
      value = Number(raw.replace(/\./g, ''))
    } else {
      value = Number(raw)
    }
    if (!raw || !Number.isFinite(value) || value <= 0) {
      setMessage('Informe a massa do caminhão em kg (ex.: 8960).')
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      const updated = await updateTruckMass(operation.id, value)
      setOperation(updated)
      setMessage('Massa do caminhão confirmada.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Falha ao salvar massa.')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !operation) {
    return (
      <main className="page">
        <div className="loading">Carregando álbum da operação…</div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="row-actions" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="meta">Álbum da operação</div>
          <h1 className="page-title">Operação {operation.number}</h1>
        </div>
        <StatusPill status={operation.status} />
      </div>
      <p className="page-lead">
        Miniaturas organizadas por rua. Novas capturas no mesmo local entram no
        grupo existente (verificar_local_existente).
      </p>

      <div className="row-actions" style={{ marginBottom: '1rem' }}>
        <Link className="btn btn-primary" to="/captura">
          Adicionar mais fotos
        </Link>
        <Link className="btn btn-ghost dark" to="/relatorio">
          Gerar relatório
        </Link>
      </div>

      <form className="panel" onSubmit={(e) => void onSaveMass(e)}>
        <h3>Massa do caminhão</h3>
        <div className="field">
          <label htmlFor="mass">Confirmar massa (kg)</label>
          <input
            id="mass"
            inputMode="decimal"
            value={mass}
            onChange={(e) => setMass(e.target.value)}
            placeholder="8960"
          />
        </div>
        <button className="btn btn-ghost dark" type="submit" disabled={saving}>
          {saving ? 'Salvando…' : 'Confirmar massa do caminhão'}
        </button>
      </form>

      {message && (
        <div
          className={message.includes('confirmada') ? 'success' : 'alert'}
          style={{ marginTop: '0.85rem' }}
        >
          {message}
        </div>
      )}

      <section className="section">
        <h2>Por rua</h2>
        <p>
          {operation.streets.length} grupo(s) · {operation.media.length} mídia(s)
        </p>
        {operation.streets.length === 0 ? (
          <div className="empty">Ainda sem capturas. Vá para a tela de Captura.</div>
        ) : (
          <div className="list">
            {operation.streets.map((street) => {
              const media = operation.media.filter((m) => m.streetKey === street.key)
              return (
                <article key={street.key} className="street-card">
                  <div>
                    <strong>{street.label}</strong>
                    <div className="meta">
                      {street.neighborhood} · {media.length} item(ns) · ~
                      {street.estimatedAreaM2} m²
                    </div>
                  </div>
                  <div className="thumbs">
                    {media.map((item) => (
                      <figure key={item.id}>
                        {item.kind === 'video' ? (
                          <video src={item.dataUrl} muted playsInline />
                        ) : (
                          <img src={item.thumbnailUrl || item.dataUrl} alt={street.label} />
                        )}
                        <span className="thumb-tag">
                          {item.kind === 'video' ? 'VÍDEO' : 'FOTO'}
                        </span>
                      </figure>
                    ))}
                  </div>
                  <QrBlock
                    payload={street.qrPayload}
                    caption={`QR automático · ${street.label}`}
                  />
                </article>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
