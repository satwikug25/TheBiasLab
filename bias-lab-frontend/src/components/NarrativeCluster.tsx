
import { Link } from 'react-router-dom'
import type { Narrative } from '../api'

export default function NarrativeCluster({ item }: { item: Narrative }) {
  return (
    <Link to={`/narratives/${item.narrativeId}`} className="card p-5 block hover:scale-[1.01] transition-transform">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{item.headline}</h3>
        <span className="badge">Updated {new Date(item.updatedAt).toLocaleString()}</span>
      </div>
      <p className="mt-2 text-sm opacity-80">{item.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {item.outlets.slice(0,6).map(o => (
          <span key={o} className="badge">{o}</span>
        ))}
        {item.outlets.length > 6 && <span className="badge">+{item.outlets.length-6} more</span>}
      </div>
    </Link>
  )
}
