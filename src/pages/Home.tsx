import { Link } from 'react-router-dom'
import { OccurrenceCard } from '../components/OccurrenceCard'
import { useOccurrences } from '../hooks/useOccurrences'
import { useInstallPrompt } from '../hooks/useInstallPrompt'

export function Home() {
  const { items, counts, loading, error } = useOccurrences()
  const { canInstall, install } = useInstallPrompt()
  const recent = items.slice(0, 5)

  return (
    <>
      <header className="hero">
        <div className="hero-inner">
          <div className="brand-mark">
            <div className="logo" aria-hidden="true">
              TB
            </div>
            <div className="brand-text">
              <strong>Tapa Buraco</strong>
              <span>Taquaritinga · SP</span>
            </div>
          </div>
          <h1>Ruazinha em ordem começa com o seu aviso.</h1>
          <p>
            Tire uma foto, marque o local e acompanhe o protocolo até o buraco
            ser tapado.
          </p>
          <div className="cta-row">
            <Link className="btn btn-primary" to="/registrar">
              Registrar ocorrência
            </Link>
            <Link className="btn btn-ghost" to="/mapa">
              Ver mapa público
            </Link>
          </div>
        </div>
      </header>

      <main className="page">
        {canInstall && (
          <div className="install-banner">
            <p>
              Instale o app na tela inicial e registre buracos mesmo com sinal
              fraco.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => void install()}>
              Instalar
            </button>
          </div>
        )}

        <section className="section">
          <h2>Como funciona</h2>
          <p>
            Fluxo simples para o cidadão e transparência para a cidade acompanhar
            cada pedido.
          </p>
          <div className="list">
            <div className="occ-item">
              <strong>1. Registre</strong>
              <div className="meta">Foto, GPS e descrição do buraco na via.</div>
            </div>
            <div className="occ-item">
              <strong>2. Acompanhe</strong>
              <div className="meta">
                Use o protocolo TAQ-AAAA-###### para ver o andamento.
              </div>
            </div>
            <div className="occ-item">
              <strong>3. Acompanhe no mapa</strong>
              <div className="meta">
                Todas as ocorrências abertas ficam visíveis para a comunidade.
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <h2>Situação atual</h2>
          <p>Resumo das ocorrências registradas neste dispositivo.</p>
          {loading || !counts ? (
            <div className="loading">Carregando indicadores…</div>
          ) : (
            <div className="stats">
              <div className="stat">
                <strong>{counts.aberta}</strong>
                <span>Abertas</span>
              </div>
              <div className="stat">
                <strong>{counts.em_analise}</strong>
                <span>Em análise</span>
              </div>
              <div className="stat">
                <strong>{counts.em_execucao}</strong>
                <span>Em execução</span>
              </div>
              <div className="stat">
                <strong>{counts.concluida}</strong>
                <span>Concluídas</span>
              </div>
            </div>
          )}
        </section>

        <section className="section">
          <h2>Últimas ocorrências</h2>
          <p>Toque em um protocolo para ver detalhes e localização.</p>
          {error && <div className="alert">{error}</div>}
          {loading ? (
            <div className="loading">Carregando ocorrências…</div>
          ) : recent.length === 0 ? (
            <div className="empty">Nenhuma ocorrência ainda. Seja o primeiro a registrar.</div>
          ) : (
            <div className="list">
              {recent.map((item) => (
                <OccurrenceCard key={item.id} occurrence={item} />
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  )
}
