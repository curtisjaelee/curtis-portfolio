import type { Metadata } from 'next'
import { getDataProjects } from '@/lib/content'
import { WorkList } from '@/components/WorkList'
import { toWorkItems } from '@/lib/work'

export const metadata: Metadata = {
  title: 'Data projects',
  description: 'Analyses: the question, the method, and what the data actually said.',
}

export default function DataPage() {
  const projects = getDataProjects()
  return (
    <section className="section wrap first">
      <header className="page-head">
        <h1 className="page-title">Data projects</h1>
        <p className="page-intro">
          Analyses where the deliverable is the answer, including the parts that didn&rsquo;t go the way I expected.
        </p>
      </header>
      {projects.length ? <WorkList items={toWorkItems(projects)} /> : <p className="muted">First analysis coming soon.</p>}
    </section>
  )
}
