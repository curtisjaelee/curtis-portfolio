import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate, getPost, getPosts } from '@/lib/content'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug)
  return post ? { title: post.title, description: post.summary } : {}
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug)
  if (!post) notFound()

  return (
    <article className="post wrap">
      <p className="case-crumbs"><Link href="/blog">Writing</Link></p>
      <h1>{post.title}</h1>
      <p className="meta">
        {formatDate(post.date)} · {post.readingMinutes} min read
        {post.tags.length > 0 && <> · {post.tags.join(', ')}</>}
      </p>
      {post.cover && <img src={post.cover} alt="" className="article-cover" />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
    </article>
  )
}
