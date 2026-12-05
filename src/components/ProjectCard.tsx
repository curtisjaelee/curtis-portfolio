import Link from 'next/link'
import type { Project, Post } from '@/lib/content'
import { formatDate } from '@/lib/content'

/** Problem / Approach / Result, the three lines every case study answers. */
export function CaseSummary({ project }: { project: Project }) {
  const rows = [
    ['Problem', project.problem],
    ['Approach', project.approach],
    ['Result', project.result],
  ].filter(([, v]) => v)
  if (!rows.length) return null
  return (
    <dl className="par">
      {rows.map(([k, v]) => (
        <div key={k} className="par-row">
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}

export function PostRow({ post }: { post: Post }) {
  return (
    <Link href={`/blog/${post.slug}`} className="post-row">
      <span className="post-title">{post.title}</span>
      <span className="post-date">{formatDate(post.date)}</span>
    </Link>
  )
}
