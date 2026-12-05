import type { Metadata } from 'next'
import { getPosts } from '@/lib/content'
import { PostRow } from '@/components/ProjectCard'

export const metadata: Metadata = { title: 'Writing' }

export default function BlogPage() {
  const posts = getPosts()
  return (
    <section className="section wrap first">
      <h1 className="page-title">Writing</h1>
      {posts.length === 0 ? (
        <p className="muted">First post coming soon.</p>
      ) : (
        <div className="post-list">
          {posts.map((p) => <PostRow key={p.slug} post={p} />)}
        </div>
      )}
    </section>
  )
}
