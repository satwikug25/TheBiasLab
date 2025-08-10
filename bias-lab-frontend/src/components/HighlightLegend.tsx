
import type { Highlight } from '../api'

const COLORS: Record<string, string> = {
  ideology: 'bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/30',
  factual: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  framing: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30',
  tone: 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  transparency: 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-500/30',
}

export function Pill({ label }: { label: string }) {
  const cls = COLORS[label] || 'bg-gray-500/20 text-gray-700 dark:text-gray-300 border-gray-500/30'
  return <span className={`badge ${cls}`}>{label}</span>
}

export default function HighlightLegend({ highlights }: { highlights: Highlight[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {highlights.map(h => (
        <span key={h.id} className={`badge ${COLORS[h.dimension] || ''}`}>{h.phrase} <em className="not-italic opacity-70">({h.dimension})</em></span>
      ))}
    </div>
  )
}
