import { useOccurrences } from '../hooks/useOccurrences'
import { MapView } from '../components/MapView'
import { OccurrenceCard } from '../components/OccurrenceCard'

export function MapPage() {
  const { items, loading, error } = useOccurrences()
  const active = items.filter((i) => i.status !== 'concluida')

  return (
    <main className="page">
      <h1 className="page-title">Mapa público</h1>
      <p className="page-lead">
        Visualize as ocorrências abertas, em análise e em execução nas vias de
        Taquaritinga.
      </p>

      {error && <div className="alert">{error}</div>}
      {loading ? (
        <div className="loading">Carregando mapa…</div>
      ) : (
        <>
          <MapView occurrences={active} />
          <section className="section">
            <h2>Lista no mapa</h2>
            <p>{active.length} ocorrência(s) ativas.</p>
            <div className="list">
              {active.map((item) => (
                <OccurrenceCard key={item.id} occurrence={item} />
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  )
}
