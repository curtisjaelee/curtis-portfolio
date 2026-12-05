import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDataProject, getDataProjects } from '@/lib/content'
import { ProjectArticle } from '@/components/ProjectArticle'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getDataProjects().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getDataProject((await params).slug)
  return project ? { title: project.title, description: project.summary } : {}
}

export default async function DataProjectPage({ params }: Props) {
  const project = getDataProject((await params).slug)
  if (!project) notFound()
  return <ProjectArticle project={project} />
}
