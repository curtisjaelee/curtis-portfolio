import Link from 'next/link'

export interface WorkItem {
  href: string
  title: string
  kind: 'Analysis' | 'Built'
  year: number
  outcome?: string
  outcomeLabel?: string
  summary: string
  result?: string
  tags: string[]
  lanes: ('data' | 'solutions')[]
}

/** The full list of work, one row each: the outcome first, then the one-line story. */
export function WorkList({ items }: { items: WorkItem[] }) {
  return (
    <ol className="work">
      {items.map((w) => (
        <li key={w.href} className="work-item">
          <Link href={w.href} className="work-link">
            <div className="work-figure">
              {w.outcome && <p className="work-outcome">{w.outcome}</p>}
              {w.outcomeLabel && <p className="work-outcome-label">{w.outcomeLabel}</p>}
            </div>
            <div className="work-body">
              <p className="work-meta">
                <span className="chip">{w.lanes.includes('data') ? 'Data' : 'Solutions'}</span>
                <span>{w.kind}</span>
                <span>{w.year}</span>
              </p>
              <h3 className="work-title">{w.title}</h3>
              <p className="work-story">{w.result ?? w.summary}</p>
              <p className="work-tags">{w.tags.slice(0, 5).join(' · ')}</p>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  )
}
