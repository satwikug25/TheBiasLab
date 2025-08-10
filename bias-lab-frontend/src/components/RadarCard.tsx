import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, Tooltip, Legend
} from 'recharts'
import type { BiasScores } from '../api'

const DIMENSIONS: (keyof BiasScores)[] = ['ideology','factual','framing','tone','transparency']
const LABELS: Record<keyof BiasScores, string> = {
  ideology: 'Ideology',
  factual: 'Factual',
  framing: 'Framing',
  tone: 'Tone',
  transparency: 'Transparency'
}
const COLORS: Record<keyof BiasScores, string> = {
  ideology: '#ef4444',     // red-500
  factual: '#10b981',      // emerald-500
  framing: '#f59e0b',      // amber-500
  tone: '#6366f1',         // indigo-500
  transparency: '#0ea5e9'  // sky-500
}

export default function RadarCard({ scores, title }: { scores: BiasScores, title?: string }) {
  // Build one data array with a key per dimension.
  // Each row corresponds to an axis; only that axis's dimension has a value.
  const data = DIMENSIONS.map((dim) => {
    const row: any = { dim: LABELS[dim] }
    for (const d of DIMENSIONS) row[d] = d === dim ? scores[dim] : 0
    return row
  })

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">{title ?? 'Bias Radar'}</h3>
        <span className="text-xs opacity-70">0–100</span>
      </div>
      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="dim" />
            <PolarRadiusAxis domain={[0,100]} />
            <Tooltip />
            <Legend />
            {DIMENSIONS.map((dim) => (
              <Radar
                key={dim}
                name={LABELS[dim]}
                dataKey={dim}
                stroke={COLORS[dim]}
                fill={COLORS[dim]}
                fillOpacity={0.18}
                isAnimationActive={false}
              />
            ))}
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
