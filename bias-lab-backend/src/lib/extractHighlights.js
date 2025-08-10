// Simple, best-effort extractor that fetches an article and finds sentences
// matching bias “cues”, returning the exact sentence for each dimension.

import { load } from 'cheerio'
import { fetch } from 'undici'

// naive sentence splitter
function splitSentences(text) {
  return text
    .replace(/\s+/g, ' ')
    .match(/[^.!?]+[.!?]+/g) || []
}

// regex cues per dimension
const CUES = {
  ideology: [
    /left[-\s]?wing|right[-\s]?wing|progressive|conservative|partisan|ideolog(y|ical)/i,
    /hardline|centrist/i
  ],
  factual: [
    /without (clear )?evidence|unverified|disputed|debunked/i,
    /official (data|report)|peer[-\s]?reviewed|according to data/i
  ],
  framing: [
    /critics (say|argue)|supporters (say|argue)|experts (warn|say)|skeptics (argue|say)/i,
    /downplay|emphasize/i
  ],
  tone: [
    /outrage|furious|alarmist|heated|firestorm|backlash|slam(med)?/i,
    /cautious (tone|optimism)/i
  ],
  transparency: [
    /according to (officials|court records|documents)|as per (the )?filing|court (records|documents)/i,
    /anonymous sources|sources say|on condition of anonymity/i
  ],
}

function extractReadableText($) {
  const candidates = [
    'article', 'main', '[role=main]',
    '.article-body', '.story-content', '.post-content', '.entry-content'
  ]
  for (const sel of candidates) {
    const t = $(sel).text()
    if (t && t.trim().length > 300) return t
  }
  return $('body').text()
}

export async function extractHighlightsFromUrl(url, maxPerDimension = 1) {
  try {
    const res = await fetch(url, { headers: { 'user-agent': 'BiasLabBot/0.1' } })
    if (!res.ok) return []
    const html = await res.text()
    const $ = load(html)
    const text = extractReadableText($)
    const sentences = splitSentences(text).slice(0, 1200)

    const perDim = { ideology: [], factual: [], framing: [], tone: [], transparency: [] }
    for (const s of sentences) {
      for (const [dim, patterns] of Object.entries(CUES)) {
        if (perDim[dim].length >= maxPerDimension) continue
        for (const p of patterns) {
          const m = s.match(p)
          if (m) {
            perDim[dim].push({ dimension: dim, phrase: m[0], sentence: s.trim() })
            break
          }
        }
      }
    }

    const out = []
    let id = 1
    for (const dim of Object.keys(perDim)) {
      for (const hit of perDim[dim]) {
        out.push({
          id: id++,
          articleId: -1,       // caller fills
          phrase: hit.phrase,  // exact matched phrase
          dimension: dim,
          offset: null,
          rationale: null,
          exact: hit.sentence  // full sentence
        })
      }
    }
    return out
  } catch {
    return []
  }
}
