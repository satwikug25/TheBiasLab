
import { useEffect, useState } from 'react'
import { getNarratives, type Narrative } from '../api'
import NarrativeCluster from '../components/NarrativeCluster'

export default function Home() {
  const [items, setItems] = useState<Narrative[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getNarratives(5).then(res => {
      setItems(res.items); setLoading(false)
    }).catch(e => { setError(e.message); setLoading(false) })
  }, [])

  return (
    <section className="container-narrow py-10">
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">The Bias Lab</h1>
        <p className="mt-3 text-neutral-600 dark:text-neutral-300 max-w-2xl mx-auto">
          Discover how narratives diverge across outlets. Track ideology, facts, framing, tone, and transparency—instantly.
        </p>
      </div>
      {loading && <div className="card p-6">Loading narratives…</div>}
      {error && <div className="card p-6 text-rose-600">Error: {error}</div>}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(n => <NarrativeCluster key={n.narrativeId} item={n} />)}
        </div>
      )}
    </section>
  )
}
