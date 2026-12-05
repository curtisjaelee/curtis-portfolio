import type { Metadata } from 'next'
import { getProjects } from '@/lib/content'
import { WorkList } from '@/components/WorkList'
import { toWorkItems } from '@/lib/work'

export const metadata: Metadata = { title: 'Built' }

export default function ProjectsPage() {
  return (
    <section className="section wrap first">
      <header className="page-head">
        <h1 className="page-title">Things I built</h1>
        <p className="page-intro">Apps and systems, each with the problem it solved and what it cost to run.</p>
      </header>
      <WorkList items={toWorkItems(getProjects())} />
    </section>
  )
}
