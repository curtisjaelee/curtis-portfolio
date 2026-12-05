import type { MetadataRoute } from 'next'
import { getDataProjects, getPosts, getProjects } from '@/lib/content'

const BASE = 'https://curtisjlee.vercel.app'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE },
    { url: `${BASE}/work` },
    { url: `${BASE}/projects` },
    { url: `${BASE}/data` },
    { url: `${BASE}/blog` },
    ...getProjects().map((p) => ({ url: `${BASE}${p.href}` })),
    ...getDataProjects().map((p) => ({ url: `${BASE}${p.href}` })),
    ...getPosts().map((p) => ({ url: `${BASE}/blog/${p.slug}`, lastModified: p.date })),
  ]
}
