import { getAllWork, getPosts, getSite } from '@/lib/content'
import { Story, type StoryProject } from '@/components/Story'
import { WorkList } from '@/components/WorkList'
import { PostRow } from '@/components/ProjectCard'
import { toWorkItems } from '@/lib/work'

export default function Home() {
  const site = getSite()
  const all = getAllWork()
  const bySlug = new Map(all.map((p) => [p.slug, p]))
  const pick = (slugs: string[]): StoryProject[] =>
    slugs
      .map((s) => bySlug.get(s))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({ href: p.href, title: p.title, outcome: p.outcome, outcomeLabel: p.outcomeLabel, summary: p.summary }))
  const posts = getPosts().slice(0, 3)

  return (
    <>
      <Story
        intro={site.intro}
        steps={site.steps}
        branches={{
          data: { ...site.branches.data, items: pick(site.branches.data.projects) },
          solutions: { ...site.branches.solutions, items: pick(site.branches.solutions.projects) },
        }}
        meet={site.meet}
        roles={site.experience}
        close={site.close}
        email={site.email}
        resumes={site.resumes}
        links={site.links}
      />

      <div className="details">
        <section className="section wrap" id="work" aria-labelledby="work-title">
          <header className="section-head">
            <h2 id="work-title" className="section-title">All work</h2>
            <p className="section-note">Things I built and questions I answered with data.</p>
          </header>
          <WorkList items={toWorkItems(all)} />
        </section>

        <section className="section wrap" id="experience" aria-labelledby="exp-title">
          <header className="section-head">
            <h2 id="exp-title" className="section-title">Experience</h2>
            <p className="section-note">{site.school}</p>
          </header>
          <ol className="roles">
            {site.experience.map((r) => (
              <li key={r.role} className="role">
                <p className="role-dates">{r.dates}</p>
                <div>
                  <h3 className="role-title">{r.role}<span className="role-org"> · {r.org}</span></h3>
                  <p className="role-line"><span className="chip">Data</span>{r.data}</p>
                  <p className="role-line"><span className="chip">Solutions</span>{r.solutions}</p>
                </div>
              </li>
            ))}
          </ol>
          {site.credentials.length > 0 && (
            <ul className="credentials">
              {site.credentials.map((c) => <li key={c}>{c}</li>)}
            </ul>
          )}
        </section>

        <section className="section wrap" id="toolkit" aria-labelledby="skills-title">
          <header className="section-head">
            <h2 id="skills-title" className="section-title">Toolkit</h2>
          </header>
          <div className="skills">
            {site.skills.map((g) => (
              <div key={g.group} className="skills-col">
                <h3 className="skills-title">{g.group}</h3>
                <ul>{g.items.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        {posts.length > 0 && (
          <section className="section wrap" aria-labelledby="writing-title">
            <header className="section-head">
              <h2 id="writing-title" className="section-title">Writing</h2>
            </header>
            <div className="post-list">{posts.map((p) => <PostRow key={p.slug} post={p} />)}</div>
          </section>
        )}

        <section className="section wrap contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="contact-title">{site.close.line}</h2>
          <div className="contact-actions">
            {site.email && <a className="btn btn-light" href={`mailto:${site.email}`}>Email me</a>}
            {site.resumes.map((r) => (
              <a key={r.href} className="text-link" href={r.href} target="_blank" rel="noopener noreferrer">{r.label}</a>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
