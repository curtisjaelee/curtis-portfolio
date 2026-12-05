/** Before/after bars for one metric. Values are direct-labeled; bars share a baseline. */
export function BeforeAfter({
  before,
  after,
  prefix = '',
  beforeLabel = 'Before',
  afterLabel = 'After',
}: {
  before: number
  after: number
  prefix?: string
  beforeLabel?: string
  afterLabel?: string
}) {
  const max = Math.max(before, after)
  const fmt = (v: number) => `${prefix}${v < 1 ? v.toFixed(2) : v.toLocaleString('en-US')}`
  const change = before ? Math.round(((after - before) / before) * 100) : 0
  const rows = [
    { label: beforeLabel, value: before, cls: 'ba-before', from: before },
    { label: afterLabel, value: after, cls: 'ba-after', from: before },
  ]
  return (
    <figure className="ba" aria-label={`${beforeLabel} ${fmt(before)}, ${afterLabel} ${fmt(after)}, a ${Math.abs(change)}% change`}>
      {rows.map((r) => (
        <div key={r.label} className="ba-row">
          <span className="ba-label">{r.label}</span>
          <span className="ba-track">
            <span
              className={`ba-bar ${r.cls}`}
              style={{
                width: `max(4px, calc((100% - 64px) * ${r.value / max}))`,
                '--from': `max(4px, calc((100% - 64px) * ${before / max}))`,
              } as React.CSSProperties}
            />
            {/* the after value counts from the before value (see Motion) */}
            <span className="ba-value" data-from={r.from}>{fmt(r.value)}</span>
          </span>
        </div>
      ))}
      {change !== 0 && <figcaption className="ba-change">{change > 0 ? '+' : '−'}{Math.abs(change)}%</figcaption>}
    </figure>
  )
}
