import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { OperationCard } from '../components/OperationCard'
import { useOperations } from '../hooks/useOperations'
import { startNewOperation } from '../lib/operations'

export function Dashboard() {
  const navigate = useNavigate()
  const { items, summary, loading, error, refresh } = useOperations()
  const [starting, setStarting] = useState(false)

  async function onStart() {
    setStarting(true)
    try {
      await startNewOperation()
      await refresh()
      navigate('/captura')
    } finally {
      setStarting(false)
    }
  }

  const recent = items.slice(0, 6)

  return (
    <main className="page">
      <header className="dash-hero">
        <div className="brand-row">
          <div className="logo" aria-hidden="true">
            TB
          </div>
          <div>
            <strong>Tapa Buraco</strong>
            <span>Operações · Taquaritinga/SP</span>
          </div>
        </div>
        <h1>Campo organizado, relatório na hora.</h1>
        <p>
          Inicie a operação, capture com GPS e entregue o relatório A4 para a
          Secretaria de Serviços Municipais.
        </p>
        <button
          type="button"
          className="btn btn-primary btn-start"
          onClick={() => void onStart()}
          disabled={starting}
        >
          {starting ? 'Abrindo operação…' : '📸 Iniciar Nova Operação'}
        </button>
      </header>

      <section className="section">
        <h2>Resumo do dia</h2>
        <p>Indicadores das operações registradas neste dispositivo.</p>
        {loading || !summary ? (
          <div className="loading">Carregando resumo…</div>
        ) : (
          <div className="stats">
            <div className="stat">
              <strong>{summary.operationsToday}</strong>
              <span>Operações</span>
            </div>
            <div className="stat">
              <strong>{summary.areaKm2.toFixed(4)}</strong>
              <span>km² estimados</span>
            </div>
            <div className="stat">
              <strong>{summary.massKg.toLocaleString('pt-BR')}</strong>
              <span>kg de massa</span>
            </div>
            <div className="stat">
              <strong>{summary.streetsCovered}</strong>
              <span>ruas cobertas</span>
            </div>
          </div>
        )}
      </section>

      <section className="section">
        <h2>Operações recentes</h2>
        <p>Ex.: Operação 047/2026 — toque para abrir o álbum.</p>
        {error && <div className="alert">{error}</div>}
        {loading ? (
          <div className="loading">Carregando operações…</div>
        ) : recent.length === 0 ? (
          <div className="empty">Nenhuma operação ainda. Inicie a primeira do dia.</div>
        ) : (
          <div className="list">
            {recent.map((op) => (
              <OperationCard key={op.id} operation={op} onSelect={() => void refresh()} />
            ))}
          </div>
        )}
      </section>

      <div className="secretary-note">
        Conceito visual para apresentação ao Secretário Tadeu Barelli — fluxo de
        campo da equipe de tapa-buraco com captura, álbum por rua e relatório
        final.
      </div>
    </main>
  )
}
