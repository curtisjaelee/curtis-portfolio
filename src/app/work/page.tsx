import type { Metadata } from 'next'
import { getAllWork } from '@/lib/content'
import { WorkList } from '@/components/WorkList'
import { toWorkItems } from '@/lib/work'

export const metadata: Metadata = {
  title: 'Work',
  description: 'Things I built and questions I answered with data.',
}

export default function WorkPage() {
  return (
    <section className="section wrap first">
      <header className="page-head">
        <h1 className="page-title">Work</h1>
        <p className="page-intro">Things I built and questions I answered with data. Each one starts with the outcome.</p>
      </header>
      <WorkList items={toWorkItems(getAllWork())} />
    </section>
  )
}
