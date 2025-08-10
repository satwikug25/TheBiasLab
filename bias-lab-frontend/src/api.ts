const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';

export type BiasScores = {
  ideology: number;
  factual: number;
  framing: number;
  tone: number;
  transparency: number;
};

export type ArticleListItem = {
  id: number;
  narrativeId: number;
  title: string;
  dek?: string | null;
  source: string;
  sourceUrl: string;
  author?: string | null;
  publishedAt: string;
  biasScores: BiasScores;
  confidence: number;
};

export type Highlight = {
  id: number;
  articleId: number;
  phrase: string;
  dimension: keyof BiasScores | string;
  exact?: string; // ⟵ NEW: full matched sentence if available
};

export type ArticleDetail = ArticleListItem & {
  highlights: Highlight[];
  primarySources?: { title: string; url: string; type: string }[];
};

export type Narrative = {
  narrativeId: number;
  headline: string;
  summary?: string;
  keywords?: string[];
  outlets: string[];
  articleIds: number[];
  updatedAt: string;
};

export async function getNarratives(limit=5, q?: string) {
  const url = new URL(`${BASE}/narratives`);
  url.searchParams.set('limit', String(limit));
  if (q) url.searchParams.set('q', q);
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch narratives');
  return (await res.json()) as { items: Narrative[] };
}

export async function listArticles(params: { narrativeId?: number; q?: string; source?: string; sort?: string; dir?: 'asc'|'desc'; limit?: number; offset?: number } = {}) {
  const url = new URL(`${BASE}/articles`);
  Object.entries(params).forEach(([k,v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to fetch articles');
  return (await res.json()) as { items: ArticleListItem[]; total: number; limit: number; offset: number };
}

export async function getArticle(id: number) {
  const res = await fetch(`${BASE}/articles/${id}`);
  if (!res.ok) throw new Error('Failed to fetch article');
  return (await res.json()) as ArticleDetail;
}

export async function getNarrativeSeries(id: number) {
  const res = await fetch(`${BASE}/narratives/${id}/timeseries`);
  if (!res.ok) throw new Error('Failed to fetch time series');
  return (await res.json()) as { narrativeId: number; series: { date: string; scores: BiasScores }[] };
}
