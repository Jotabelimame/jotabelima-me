import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { findByProtocol } from '../lib/storage'

export function Track() {
  const navigate = useNavigate()
  const [protocol, setProtocol] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const value = protocol.trim().toUpperCase()
    if (!value) {
      setError('Informe o protocolo.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const found = await findByProtocol(value)
      if (!found) {
        setError('Protocolo não encontrado. Confira o código TAQ-AAAA-######.')
        return
      }
      navigate(`/ocorrencia/${found.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na busca.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <h1 className="page-title">Acompanhar protocolo</h1>
      <p className="page-lead">
        Digite o número gerado no registro para ver status, foto e localização.
      </p>

      <form className="form" onSubmit={(e) => void onSubmit(e)}>
        <div className="field">
          <label htmlFor="protocol">Protocolo</label>
          <input
            id="protocol"
            value={protocol}
            onChange={(e) => setProtocol(e.target.value.toUpperCase())}
            placeholder="TAQ-2026-100001"
            autoCapitalize="characters"
            autoComplete="off"
          />
          <span className="hint">Exemplo de demo: TAQ-2026-100001</span>
        </div>
        {error && <div className="alert">{error}</div>}
        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
          {loading ? 'Buscando…' : 'Consultar'}
        </button>
      </form>
    </main>
  )
}
