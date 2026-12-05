import type { Project } from '@/lib/content'
import type { WorkItem } from '@/components/WorkList'

/** Combined order for "both": by `order`, then built work before analyses, then newest. */
export function toWorkItems(projects: Project[]): WorkItem[] {
  return [...projects]
    .sort((a, b) => a.order - b.order || (a.kind === b.kind ? 0 : a.kind === 'Built' ? -1 : 1) || b.year - a.year)
    .map((p) => ({
      href: p.href,
      title: p.title,
      kind: p.kind,
      year: p.year,
      outcome: p.outcome,
      outcomeLabel: p.outcomeLabel,
      summary: p.summary,
      result: p.result,
      tags: [...p.data, ...p.systems],
      lanes: p.lanes,
    }))
}
