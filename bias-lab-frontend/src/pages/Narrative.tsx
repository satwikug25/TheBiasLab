import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getNarrativeSeries, listArticles, getNarratives, type ArticleListItem } from '../api'
import { LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts'

const COLORS = {
  ideology: '#ef4444',     // red-500
  factual: '#10b981',      // emerald-500
  framing: '#f59e0b',      // amber-500
  tone: '#6366f1',         // indigo-500
  transparency: '#0ea5e9'  // sky-500
}

export default function Narrative() {
  const { id } = useParams()
  const narId = Number(id)

  const [headline, setHeadline] = useState<string>('')
  const [articles, setArticles] = useState<ArticleListItem[]>([])
  const [series, setSeries] = useState<{ date: string; scores: any }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    ;(async () => {
      try {
        const [{ items: articleItems }, narRes, ser] = await Promise.all([
          listArticles({ narrativeId: narId, limit: 100 }),
          getNarratives(50),
          getNarrativeSeries(narId),
        ])
        setArticles(articleItems)
        const nar = narRes.items.find((n) => n.narrativeId === narId)
        if (nar) setHeadline(nar.headline)
        setSeries(ser.series)
        setLoading(false)
      } catch (e: any) {
        setError(e?.message || 'Failed to load narrative')
        setLoading(false)
      }
    })()
  }, [narId])

  const chartData = useMemo(
    () => series.map((s) => ({ date: s.date, ...s.scores })),
    [series]
  )

  return (
    <section className="container-narrow py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">{headline || `Narrative #${narId}`}</h2>
        <Link className="badge" to="/">{'← Back'}</Link>
      </div>

      {loading && <div className="card p-6">Loading…</div>}
      {error && <div className="card p-6 text-rose-600">Error: {error}</div>}

      {!loading && !error && (
        <>
          <div className="card p-4">
            <h3 className="font-semibold">Bias over time</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="ideology" stroke={COLORS.ideology} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="factual" stroke={COLORS.factual} />
                  <Line type="monotone" dataKey="framing" stroke={COLORS.framing} />
                  <Line type="monotone" dataKey="tone" stroke={COLORS.tone} />
                  <Line type="monotone" dataKey="transparency" stroke={COLORS.transparency} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {articles.map((a) => (
              <Link
                key={a.id}
                to={`/articles/${a.id}`}
                className="card p-5 hover:scale-[1.01] transition-transform"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">{a.title}</h4>
                  <span className="badge">{a.source}</span>
                </div>
                <p className="mt-1 text-sm opacity-80">
                  {new Date(a.publishedAt).toLocaleString()}
                </p>
                <div className="mt-3 text-sm flex gap-2 flex-wrap">
                  <span className="badge">Ideology: {a.biasScores.ideology}</span>
                  <span className="badge">Factual: {a.biasScores.factual}</span>
                  <span className="badge">Framing: {a.biasScores.framing}</span>
                  <span className="badge">Tone: {a.biasScores.tone}</span>
                  <span className="badge">Transparency: {a.biasScores.transparency}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
