import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getArticle, type ArticleDetail } from '../api'
import RadarCard from '../components/RadarCard'

export default function Article() {
  const { id } = useParams()
  const [data, setData] = useState<ArticleDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getArticle(Number(id)).then(res => {
      setData(res); setLoading(false)
    }).catch(e => { setError(e.message); setLoading(false) })
  }, [id])

  if (loading) return <section className="container-narrow py-8"><div className="card p-6">Loading…</div></section>
  if (error) return <section className="container-narrow py-8"><div className="card p-6 text-rose-600">Error: {error}</div></section>
  if (!data) return null

  const colorMap: Record<string,string> = {
    ideology: 'bg-red-500/20',
    factual: 'bg-emerald-500/20',
    framing: 'bg-amber-500/20',
    tone: 'bg-indigo-500/20',
    transparency: 'bg-sky-500/20'
  }

  return (
    <section className="container-narrow py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{data.title}</h2>
          <p className="text-sm opacity-80">{data.source} • {new Date(data.publishedAt).toLocaleString()}</p>
        </div>
        <Link className="badge" to={`/narratives/${data.narrativeId}`}>Back to Narrative</Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card p-5 text-neutral-900 dark:text-neutral-100">
          <h3 className="font-semibold mb-3">Highlighted Phrases (by dimension)</h3>

          <div className="space-y-3">
            {data.highlights.map(h => {
              const sentence = h.exact || h.phrase
              const safe = h.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
              const parts = sentence.split(new RegExp(`(${safe})`, 'i'))
              return (
                <div key={h.id} className="p-3 rounded-xl border border-white/40 dark:border-white/10">
                  <div className="text-xs mb-1 opacity-70">{String(h.dimension)}</div>
                  <p className="text-sm leading-relaxed">
                    {parts.map((p, i) =>
                      i % 2 === 1
                        ? (
                          <mark
                            key={i}
                            className={`px-1 rounded font-medium text-inherit ${colorMap[String(h.dimension)] || 'bg-gray-300/30'}`}
                            style={{ color: 'inherit' }}  // ensure dark mode inherits proper contrast
                          >
                            {p}
                          </mark>
                        )
                        : <span key={i}>{p}</span>
                    )}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-4">
            <a href={data.sourceUrl} target="_blank" className="link">Open primary article →</a>
          </div>
        </div>

        <RadarCard scores={data.biasScores} title="Bias Radar" />
      </div>

      {data.primarySources && data.primarySources.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold mb-3">Primary Sources</h3>
          <ul className="list-disc pl-6 space-y-2">
            {data.primarySources.map((p,i) => (
              <li key={i}><a className="link" href={p.url} target="_blank">{p.title}</a> <span className="opacity-70">({p.type})</span></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
