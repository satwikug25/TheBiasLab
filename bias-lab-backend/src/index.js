import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import fs from 'fs'
import path from 'path'
import url from 'url'
import { extractHighlightsFromUrl } from './lib/extractHighlights.js'

const __filename = url.fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())
app.use(express.json())
app.use(morgan('dev'))

// Load mock data once (kept in memory)
const dataPath = path.join(__dirname, 'data', 'mockData.json')
const raw = fs.readFileSync(dataPath, 'utf-8')
const db = JSON.parse(raw)

// Utils
const DIMENSIONS = ['ideology', 'factual', 'framing', 'tone', 'transparency']
const toInt = (v, def) => Number.isFinite(parseInt(v)) ? parseInt(v) : def
const sorters = (key, dir = 'desc') => (a, b) => {
  const get = (obj, k) => k.includes('.') ? k.split('.').reduce((o, kk) => o?.[kk], obj) : obj[k]
  const av = get(a, key); const bv = get(b, key)
  if (av === bv) return 0
  return (dir === 'asc' ? (av > bv ? 1 : -1) : (av > bv ? -1 : 1))
}

// Health
app.get('/health', (req, res) => res.json({ ok: true }))

// GET /articles
app.get('/articles', (req, res) => {
  const { narrativeId, source, q, sort = 'publishedAt', dir = 'desc' } = req.query
  let { limit = 20, offset = 0 } = req.query
  limit = toInt(limit, 20)
  offset = toInt(offset, 0)

  let items = db.articles.slice()
  if (narrativeId) items = items.filter(a => String(a.narrativeId) === String(narrativeId))
  if (source) items = items.filter(a => a.source.toLowerCase() === String(source).toLowerCase())
  if (q) {
    const needle = String(q).toLowerCase()
    items = items.filter(a =>
      a.title.toLowerCase().includes(needle) ||
      (a.dek || '').toLowerCase().includes(needle)
    )
  }

  let sortKey = sort
  let dirKey = ['asc', 'desc'].includes(String(dir).toLowerCase()) ? String(dir).toLowerCase() : 'desc'
  if (DIMENSIONS.includes(sort)) sortKey = `biasScores.${sort}`
  items.sort(sorters(sortKey, dirKey))

  const total = items.length
  const page = items.slice(offset, offset + limit)
  const slim = page.map(({ primarySources, ...rest }) => rest)
  return res.json({ items: slim, total, limit, offset })
})

// cache live-enriched highlights so we don't refetch repeatedly
const highlightCache = new Map()

// GET /articles/:id (enrich highlights with exact matched sentences)
app.get('/articles/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  const article = db.articles.find(a => a.id === id)
  if (!article) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: `Article ${id} not found` } })
  }

  if (highlightCache.has(id)) {
    return res.json({ ...article, highlights: highlightCache.get(id) })
  }

  // Start from mock highlights (always have something)
  const base = db.highlights.filter(h => h.articleId === id)

  // Try to get one live sentence per dimension from the sourceUrl
  const live = await extractHighlightsFromUrl(article.sourceUrl, 1)

  // Merge: prefer live matches where available
  const merged = base.map(h => {
    const liveHit = live.find(L => L.dimension === h.dimension)
    return {
      ...h,
      ...(liveHit ? { phrase: liveHit.phrase, exact: liveHit.exact } : {})
    }
  })

  highlightCache.set(id, merged)
  return res.json({ ...article, highlights: merged })
})

// POST /admin/refresh-highlights (optional)
app.post('/admin/refresh-highlights', (req, res) => {
  highlightCache.clear()
  res.json({ ok: true })
})

// GET /narratives
app.get('/narratives', (req, res) => {
  let { limit = 5, q } = req.query
  limit = toInt(limit, 5)
  let items = db.narratives.slice()
  if (q) {
    const needle = String(q).toLowerCase()
    items = items.filter(n =>
      n.headline.toLowerCase().includes(needle) ||
      (n.summary || '').toLowerCase().includes(needle) ||
      (n.keywords || []).some(k => k.toLowerCase().includes(needle))
    )
  }
  items = items
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, limit)
  return res.json({ items })
})

// GET /narratives/:id/timeseries
app.get('/narratives/:id/timeseries', (req, res) => {
  const id = parseInt(req.params.id)
  const series = db.timeseries.find(s => s.narrativeId === id)
  if (!series) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: `Timeseries for narrative ${id} not found` } })
  }
  return res.json(series)
})

// 404
app.use((req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Endpoint not found' } })
})

const PORT = process.env.PORT || 8080
app.listen(PORT, () => {
  console.log(`Bias Lab backend running on http://localhost:${PORT}`)
})
