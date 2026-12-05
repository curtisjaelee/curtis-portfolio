import Link from 'next/link'
import type { Project } from '@/lib/content'
import { CaseSummary } from '@/components/ProjectCard'
import { BeforeAfter } from '@/components/Figures'
import { Widgets } from '@/components/Widgets'

const LINK_LABELS: Record<string, string> = {
  repo: 'Source code',
  demo: 'Live demo',
  writeup: 'Write-up',
  dataset: 'Dataset',
}

/** One case study. Used by both /projects/[slug] and /data/[slug]. */
export function ProjectArticle({ project }: { project: Project }) {
  const links = Object.entries(project.links).filter(([, href]) => href)
  const lane = project.lanes[0]

  return (
    <article className={`case case-${lane}`}>
      <header className="case-head wrap">
        <p className="case-crumbs">
          <Link href="/work">Work</Link>
          <span aria-hidden="true"> / </span>
          <span className={`lane-chip lane-chip-${lane}`}>{lane === 'data' ? 'Data' : 'Solutions'}</span>
          <span>{project.kind}</span>
          <span>{project.year}</span>
        </p>
        <div className="case-title-row">
          <div>
            <h1 className="case-title">{project.title}</h1>
            <p className="case-lede">{project.summary}</p>
            {(project.context || project.role) && (
              <p className="case-context">{[project.context, project.role].filter(Boolean).join(' · ')}</p>
            )}
          </div>
          {project.outcome && (
            <div className="case-figure">
              <p className="case-outcome">{project.outcome}</p>
              {project.outcomeLabel && <p className="case-outcome-label">{project.outcomeLabel}</p>}
              {project.chart && <BeforeAfter {...project.chart} />}
            </div>
          )}
        </div>
        <CaseSummary project={project} />
        <div className="case-foot">
          <p className="case-tags">{[...project.data, ...project.systems].join(' · ')}</p>
          {(links.length > 0 || project.downloads.length > 0) && (
            <div className="case-actions">
              {project.downloads.map((d) => (
                <a key={d.href} href={d.href} download className="btn btn-dark">{d.label}</a>
              ))}
              {links.map(([key, href]) => (
                <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="text-link">
                  {LINK_LABELS[key] ?? key}
                </a>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="wrap case-content">
        {project.cover && <img src={project.cover} alt="" className="case-cover" />}
        {project.embeds.map((e) => (
          <figure key={e.src} className="chart">
            <iframe
              src={e.src}
              title={e.caption ?? `${project.title} interactive chart`}
              height={e.height}
              loading="lazy"
              sandbox="allow-scripts allow-popups"
            />
            {e.caption && <figcaption>{e.caption}</figcaption>}
          </figure>
        ))}
        <div className="prose" dangerouslySetInnerHTML={{ __html: project.html }} />
        <Widgets />
      </div>
    </article>
  )
}
