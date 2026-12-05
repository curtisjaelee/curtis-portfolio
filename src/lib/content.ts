/**
 * Content loader.
 *
 * Every folder inside content/projects/, content/data/ or content/blog/ becomes a page.
 * content/projects = things I built, content/data = data analyses (notebooks, reports).
 * Each folder needs an index.md with YAML frontmatter at the top.
 * Folders starting with "_" (like _template) are ignored, and so is
 * anything with `draft: true` in its frontmatter.
 *
 * Images and files placed next to index.md can be referenced with relative
 * paths (./cover.png). scripts/sync-content-assets.mjs copies them into
 * public/content/ at build time, and this file rewrites the paths.
 */
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'

const CONTENT_DIR = path.join(process.cwd(), 'content')

export type Section = 'projects' | 'data' | 'blog'
export type ProjectSection = 'projects' | 'data'

export interface Links {
  repo?: string
  demo?: string
  writeup?: string
  [key: string]: string | undefined
}

export interface Project {
  slug: string
  /** which folder it came from: content/projects or content/data */
  section: ProjectSection
  /** page URL, e.g. /projects/plak or /data/random-walk */
  href: string
  /** e.g. "UCLA COMPTNG 16A final project" */
  context?: string
  /** which hiring lane(s) this work speaks to; drives ordering when a visitor picks a lane */
  lanes: ('data' | 'solutions')[]
  /** short name for tight spots like the hero constellation (frontmatter: short_title) */
  shortTitle: string
  /** "Analysis" for content/data, "Built" for content/projects */
  kind: 'Analysis' | 'Built'
  /** files to download, e.g. the PDF report or notebook */
  downloads: { label: string; href: string }[]
  title: string
  year: number
  summary: string
  role?: string
  /** big figure in the project ledger, e.g. "$32 → $0.30" */
  outcome?: string
  outcomeLabel?: string
  problem?: string
  approach?: string
  result?: string
  /** blue tags: analysis / modeling work */
  data: string[]
  /** purple tags: architecture / delivery work */
  systems: string[]
  /** optional before/after bars under the outcome figure */
  chart?: { before: number; after: number; prefix?: string; beforeLabel?: string; afterLabel?: string }
  /** % of the work that was data (rest = systems). Defaults to the tag split. */
  mix?: number
  /** which side leads: drives the Data / Systems filter */
  lead: 'data' | 'systems'
  /** interactive chart(s): an .html file in the project folder, e.g. a Plotly export */
  embeds: { src: string; height: number; caption?: string }[]
  links: Links
  featured: boolean
  order: number
  cover?: string
  html: string
}

export interface Post {
  slug: string
  title: string
  date: string // YYYY-MM-DD
  summary: string
  tags: string[]
  cover?: string
  readingMinutes: number
  html: string
}

export interface Step {
  word: string
  text: string
  proof: string
}

export interface Role {
  role: string
  org: string
  dates: string
  data: string
  solutions: string
}

export interface Site {
  name: string
  title: string
  school: string
  location?: string
  email?: string
  links: { label: string; href: string }[]
  resumes: { label: string; href: string }[]
  intro: { kicker: string; headline: string; sub: string }
  steps: Step[]
  branches: Record<'data' | 'solutions', { label: string; line: string; projects: string[] }>
  meet: { title: string; text: string }
  experience: Role[]
  close: { title: string; line: string; text: string }
  skills: { group: string; items: string[] }[]
  credentials: string[]
}

/* ---------- helpers ---------- */

function isExternal(src: string) {
  return /^(https?:|mailto:|tel:|#|\/)/.test(src)
}

/** Turn ./cover.png inside content/projects/plak into /content/projects/plak/cover.png */
function assetUrl(section: Section, slug: string, src?: string) {
  if (!src) return undefined
  if (isExternal(src)) return src
  return `/content/${section}/${slug}/${src.replace(/^\.\//, '')}`
}

function renderMarkdown(body: string, section: Section | null, slug: string | null) {
  const md = new MarkdownIt({ html: true, linkify: true, typographer: true })

  if (section && slug) {
    const defaultImage = md.renderer.rules.image!
    md.renderer.rules.image = (tokens, idx, options, env, self) => {
      const token = tokens[idx]
      const src = token.attrGet('src')
      if (src) token.attrSet('src', assetUrl(section, slug, src)!)
      token.attrSet('loading', 'lazy')
      return defaultImage(tokens, idx, options, env, self)
    }

    const defaultLinkOpen =
      md.renderer.rules.link_open ||
      ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
    md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
      const token = tokens[idx]
      const href = token.attrGet('href')
      if (href && !isExternal(href)) {
        token.attrSet('href', assetUrl(section, slug, href)!)
      } else if (href && /^https?:/.test(href)) {
        token.attrSet('target', '_blank')
        token.attrSet('rel', 'noopener noreferrer')
      }
      return defaultLinkOpen(tokens, idx, options, env, self)
    }
  }

  let html = md.render(body)
  if (section && slug) {
    html = html.replace(/\b(src|href)="\.\/([^"]+)"/g, (_m, attr, file) => `${attr}="${assetUrl(section, slug, file)}"`)
    html = html.replace(/<iframe(?![^>]*\bloading=)/g, '<iframe loading="lazy"')
    html = html.replace(/<iframe(?![^>]*\bsandbox=)/g, '<iframe sandbox="allow-scripts allow-popups"')
  }
  return html
}

function toDateString(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (typeof value === 'string') return value.slice(0, 10)
  return '1970-01-01'
}

function toList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') return value.split(',').map((s) => s.trim()).filter(Boolean)
  return []
}

function readFolders(section: Section) {
  const dir = path.join(CONTENT_DIR, section)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && !d.name.startsWith('.'))
    .map((d) => {
      const file = ['index.md', 'README.md', 'index.mdx']
        .map((f) => path.join(dir, d.name, f))
        .find((f) => fs.existsSync(f))
      if (!file) {
        console.warn(`[content] Skipping ${section}/${d.name}: no index.md found`)
        return null
      }
      const { data, content } = matter(fs.readFileSync(file, 'utf8'))
      if (data.draft === true) return null
      return { slug: d.name, data, content }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
}

function leadOf(data: Record<string, unknown>): 'data' | 'systems' {
  if (data.lead === 'data' || data.lead === 'systems') return data.lead
  if (data.mix !== undefined) return Number(data.mix) >= 50 ? 'data' : 'systems'
  const d = toList(data.data).length
  const s = toList(data.systems).length + toList(data.tags).length
  return d >= s ? 'data' : 'systems'
}

function lanesOf(data: Record<string, unknown>, section: ProjectSection): ('data' | 'solutions')[] {
  const explicit = toList(data.lanes).filter((l): l is 'data' | 'solutions' => l === 'data' || l === 'solutions')
  if (explicit.length) return explicit
  if (section === 'data') return ['data']
  return leadOf(data) === 'data' ? ['data'] : ['solutions']
}

function toDownloads(value: unknown, section: ProjectSection, slug: string) {
  const list = Array.isArray(value) ? value : []
  return list
    .map((d) => d as Record<string, unknown>)
    .filter((d) => typeof d.href === 'string')
    .map((d) => ({ label: String(d.label ?? d.href), href: assetUrl(section, slug, d.href as string)! }))
}

function toEmbeds(value: unknown, section: ProjectSection, slug: string) {
  const list = Array.isArray(value) ? value : value ? [value] : []
  return list
    .map((e) => (typeof e === 'string' ? { src: e } : (e as Record<string, unknown>)))
    .filter((e) => typeof e.src === 'string')
    .map((e) => ({
      src: assetUrl(section, slug, e.src as string)!,
      height: Number(e.height) || 480,
      caption: e.caption as string | undefined,
    }))
}

/* ---------- public API ---------- */

function loadProjects(section: ProjectSection): Project[] {
  return readFolders(section)
    .map(({ slug, data, content }) => ({
      slug,
      section,
      href: `/${section}/${slug}`,
      context: data.context,
      lanes: lanesOf(data, section),
      kind: section === 'data' ? ('Analysis' as const) : ('Built' as const),
      shortTitle: String(data.short_title ?? ((data.title ?? slug).length > 18 ? String(data.title ?? slug).split(' ').slice(0, 3).join(' ') : data.title ?? slug)),
      downloads: toDownloads(data.downloads, section, slug),
      title: data.title ?? slug,
      year: Number(data.year) || new Date().getFullYear(),
      summary: data.summary ?? '',
      role: data.role,
      outcome: data.outcome ? String(data.outcome) : undefined,
      outcomeLabel: data.outcome_label,
      problem: data.problem,
      approach: data.approach,
      result: data.result,
      data: toList(data.data),
      // old-style `tags:` still works and shows as systems tags
      systems: [...toList(data.systems), ...toList(data.tags)],
      chart: data.chart
        ? {
            before: Number(data.chart.before),
            after: Number(data.chart.after),
            prefix: data.chart.prefix,
            beforeLabel: data.chart.before_label,
            afterLabel: data.chart.after_label,
          }
        : undefined,
      mix: data.mix !== undefined ? Number(data.mix) : undefined,
      lead: leadOf(data),
      embeds: toEmbeds(data.embed, section, slug),
      links: (data.links ?? {}) as Links,
      featured: data.featured === true,
      order: Number(data.order) || 999,
      cover: assetUrl(section, slug, data.cover),
      html: renderMarkdown(content, section, slug),
    }))
    .sort((a, b) => a.order - b.order || b.year - a.year || a.title.localeCompare(b.title))
}

/** Things I built: content/projects/ */
export function getProjects(): Project[] {
  return loadProjects('projects')
}

export function getProject(slug: string) {
  return getProjects().find((p) => p.slug === slug)
}

/** Data analyses: content/data/ */
export function getDataProjects(): Project[] {
  return loadProjects('data')
}

export function getDataProject(slug: string) {
  return getDataProjects().find((p) => p.slug === slug)
}

export function getPosts(): Post[] {
  return readFolders('blog')
    .map(({ slug, data, content }) => ({
      slug,
      title: data.title ?? slug,
      date: toDateString(data.date),
      summary: data.summary ?? '',
      tags: toList(data.tags),
      cover: assetUrl('blog', slug, data.cover),
      readingMinutes: Math.max(1, Math.round(content.split(/\s+/).length / 220)),
      html: renderMarkdown(content, 'blog', slug),
    }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function getPost(slug: string) {
  return getPosts().find((p) => p.slug === slug)
}

export function getSite(): Site {
  const { data: d } = matter(fs.readFileSync(path.join(CONTENT_DIR, 'site.md'), 'utf8'))
  const str = (v: unknown) => (v === undefined || v === null ? '' : String(v))
  const branch = (b: Record<string, unknown> | undefined) => ({
    label: str(b?.label),
    line: str(b?.line),
    projects: toList(b?.projects),
  })
  return {
    name: str(d.name),
    title: str(d.title),
    school: str(d.school),
    location: d.location,
    email: d.email,
    links: d.links ?? [],
    resumes: (d.resumes ?? []).filter((r: { href?: string }) => r.href && fs.existsSync(path.join(process.cwd(), 'public', r.href))),
    intro: { kicker: str(d.intro?.kicker), headline: str(d.intro?.headline), sub: str(d.intro?.sub) },
    steps: (d.steps ?? []).map((x: Record<string, unknown>) => ({ word: str(x.word), text: str(x.text), proof: str(x.proof) })),
    branches: { data: branch(d.branches?.data), solutions: branch(d.branches?.solutions) },
    meet: { title: str(d.meet?.title), text: str(d.meet?.text) },
    experience: (d.experience ?? []).map((r: Record<string, unknown>) => ({
      role: str(r.role), org: str(r.org), dates: str(r.dates), data: str(r.data), solutions: str(r.solutions),
    })),
    close: { title: str(d.close?.title), line: str(d.close?.line), text: str(d.close?.text) },
    skills: (d.skills ?? []).map((g: Record<string, unknown>) => ({ group: str(g.group), items: toList(g.items) })),
    credentials: toList(d.credentials),
  }
}

/** Projects and data analyses together, for the home page and /work. */
export function getAllWork(): Project[] {
  return [...getProjects(), ...getDataProjects()]
}

export function formatDate(date: string) {
  return new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
