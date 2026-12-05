'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Role, Step } from '@/lib/content'

/**
 * The home-page story. On wide screens vertical scrolling moves a pinned track sideways and a
 * constellation line draws itself across it: Listen → Reflect → React, then the line splits into a
 * data path and a solutions path, braids through every role (each star = a job that needed both),
 * and joins again at the end. On phones, short screens, or with reduced motion it stacks vertically.
 *
 * Positions are in viewport units: x in vw along the track, y as a fraction of the viewport height.
 */

export interface StoryProject {
  href: string
  title: string
  outcome?: string
  outcomeLabel?: string
  summary: string
}

interface Props {
  intro: { kicker: string; headline: string; sub: string }
  steps: Step[]
  branches: Record<'data' | 'solutions', { label: string; line: string; items: StoryProject[] }>
  meet: { title: string; text: string }
  roles: Role[]
  close: { title: string; line: string; text: string }
  email?: string
  resumes: { label: string; href: string }[]
  links: { label: string; href: string }[]
}

type Pt = [number, number] // [x in vw, y as fraction of vh]

const MAIN_Y = 0.72
const DATA_Y = 0.3
const SOL_Y = 0.8
const MEET_Y = 0.56

/** Smooth path through points with horizontal tangents (reads like a drawn constellation line). */
function pathFrom(points: Pt[], vw: number, vh: number) {
  const px = points.map(([x, y]) => [(x * vw) / 100, y * vh])
  let d = `M${px[0][0].toFixed(1)},${px[0][1].toFixed(1)}`
  for (let i = 1; i < px.length; i++) {
    const [x0, y0] = px[i - 1]
    const [x1, y1] = px[i]
    const dx = (x1 - x0) / 2
    d += ` C${(x0 + dx).toFixed(1)},${y0.toFixed(1)} ${(x1 - dx).toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`
  }
  return d
}

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

export function Story(props: Props) {
  const { intro, steps, branches, meet, roles, close } = props

  // ── layout along the track ────────────────────────────────────────────
  const layout = useMemo(() => {
    const stepX = steps.map((_, i) => 104 + i * 100)
    const splitX = 104 + steps.length * 100 - 52
    const dataX = branches.data.items.map((_, i) => splitX + 73 + i * 70)
    const solX = branches.solutions.items.map((_, i) => splitX + 108 + i * 70)
    const branchEnd = Math.max(splitX + 150, ...dataX.map((x) => x + 40), ...solX.map((x) => x + 40))
    const meetHeadX = branchEnd + 10
    const roleX = roles.map((_, i) => meetHeadX + 55 + i * 50)
    const endX = (roleX.length ? roleX[roleX.length - 1] : meetHeadX + 40) + 45
    const closeX = endX + 15
    const trackW = closeX + 62

    const braid = (y: number, up: boolean): Pt[] => {
      const pts: Pt[] = []
      roleX.forEach((x, i) => {
        pts.push([x, MEET_Y])
        const next = roleX[i + 1] ?? endX
        pts.push([(x + next) / 2, up ? MEET_Y - 0.06 : MEET_Y + 0.06])
      })
      return pts.slice(0, -1).concat([[endX, MEET_Y]])
    }
    const main: Pt[] = [[4, MAIN_Y], ...stepX.map((x): Pt => [x + 4, MAIN_Y]), [splitX, MAIN_Y]]
    const data: Pt[] = [[splitX, MAIN_Y], [splitX + 45, DATA_Y], ...dataX.map((x): Pt => [x, DATA_Y]), [branchEnd, DATA_Y], ...braid(DATA_Y, true)]
    const sol: Pt[] = [[splitX, MAIN_Y], [splitX + 45, SOL_Y], ...solX.map((x): Pt => [x, SOL_Y]), [branchEnd, SOL_Y], ...braid(SOL_Y, false)]

    const chapters = [
      { label: 'Intro', x: 0 },
      ...steps.map((s, i) => ({ label: s.word.replace(/\.$/, ''), x: stepX[i] - 4 })),
      { label: `${branches.data.label} / ${branches.solutions.label}`, x: splitX + 30 },
      { label: 'Where they meet', x: meetHeadX - 4 },
      { label: 'Hire', x: closeX - 10 },
    ]
    return { stepX, splitX, dataX, solX, branchEnd, meetHeadX, roleX, endX, closeX, trackW, main, data, sol, chapters }
  }, [steps, branches, roles])

  // ── runtime: size, mode, scroll ───────────────────────────────────────
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ vw: number; vh: number } | null>(null)
  const [stacked, setStacked] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 820px), (max-height: 560px), (prefers-reduced-motion: reduce)')
    const measure = () => {
      setStacked(mq.matches)
      setSize({ vw: document.documentElement.clientWidth, vh: window.innerHeight })
    }
    measure()
    window.addEventListener('resize', measure)
    mq.addEventListener('change', measure)
    return () => {
      window.removeEventListener('resize', measure)
      mq.removeEventListener('change', measure)
    }
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track || !size) return
    if (stacked) {
      track.style.transform = ''
      section.querySelectorAll('.hs-reveal').forEach((el) => el.classList.add('in'))
      return
    }
    const { vw, vh } = size
    const trackPx = (layout.trackW * vw) / 100
    const travel = trackPx - vw
    const paths = Array.from(section.querySelectorAll<SVGPathElement>('.hs-path'))
    const lengths = paths.map((p) => p.getTotalLength())
    const stars = Array.from(section.querySelectorAll<SVGElement>('[data-sx]'))
    const blocks = Array.from(section.querySelectorAll<HTMLElement>('[data-bx]'))
    const heads = Array.from(section.querySelectorAll<SVGGElement>('.hs-head'))
    const litBefore = new WeakMap<SVGElement, boolean>()
    let first = true

    let raf = 0
    const update = () => {
      raf = 0
      const rect = section.getBoundingClientRect()
      const p = Math.min(1, Math.max(0, -rect.top / (rect.height - vh)))
      const left = p * travel
      track.style.transform = `translate3d(${-left}px,0,0)`
      const drawX = left + vw * 0.62
      paths.forEach((path, i) => {
        const [x0, x1] = (path.dataset.range ?? '0,1').split(',').map((v) => (Number(v) * vw) / 100)
        const f = Math.min(1, Math.max(0, (drawX - x0) / (x1 - x0)))
        path.style.strokeDashoffset = String(lengths[i] * (1 - f))
        // a light rides the front of each line while it is drawing
        const head = heads[i]
        if (head) {
          const on = f > 0.002 && f < 0.998
          head.classList.toggle('on', on)
          if (on) {
            const pt = path.getPointAtLength(lengths[i] * f)
            head.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`)
          }
        }
      })
      stars.forEach((s) => {
        const lit = (Number(s.dataset.sx) * vw) / 100 <= drawX
        s.classList.toggle('lit', lit)
        // the split, each role and the meeting point flash once when the line reaches them
        if (s.dataset.flash !== undefined && lit && litBefore.get(s) === false && !first) {
          s.classList.remove('flash')
          void (s as unknown as HTMLElement).getBoundingClientRect()
          s.classList.add('flash')
        }
        litBefore.set(s, lit)
      })
      first = false
      blocks.forEach((b) => b.classList.toggle('in', (Number(b.dataset.bx) * vw) / 100 <= left + vw * 0.88))
      const xVw = ((left + vw * 0.3) / vw) * 100
      let c = 0
      layout.chapters.forEach((ch, i) => { if (xVw >= ch.x) c = i })
      const inStory = rect.top <= 1 && rect.bottom >= vh - 1
      window.dispatchEvent(new CustomEvent('story:chapter', { detail: inStory ? layout.chapters[c].label : '' }))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    paths.forEach((path, i) => { path.style.strokeDasharray = String(lengths[i]) })
    update()
    window.addEventListener('scroll', onScroll, { passive: true })

    // keyboard users: bring a focused card into view by scrolling to its spot on the track
    const onFocus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-bx]')
      if (!el) return
      const x = (Number(el.dataset.bx) * vw) / 100
      const target = Math.min(travel, Math.max(0, x - vw * 0.25))
      window.scrollTo({ top: section.offsetTop + (target / travel) * (section.offsetHeight - vh) })
    }
    section.addEventListener('focusin', onFocus)

    // nearer dust drifts with the pointer
    let pr = 0, tx = 0, ty = 0, cx = 0, cy = 0
    const drift = () => {
      cx += (tx - cx) * 0.06
      cy += (ty - cy) * 0.06
      section.style.setProperty('--px', cx.toFixed(3))
      section.style.setProperty('--py', cy.toFixed(3))
      pr = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(drift) : 0
    }
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / vw - 0.5
      ty = e.clientY / vh - 0.5
      if (!pr) pr = requestAnimationFrame(drift)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (pr) cancelAnimationFrame(pr)
      window.removeEventListener('scroll', onScroll)
      section.removeEventListener('focusin', onFocus)
      window.dispatchEvent(new CustomEvent('story:chapter', { detail: '' }))
      if (raf) cancelAnimationFrame(raf)
    }
  }, [size, stacked, layout])

  // ── zoom into a project's star, then open its page ───────────────────
  const router = useRouter()
  const zoomTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string, x: number, y: number) => {
    if (stacked || !size || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    const track = trackRef.current
    const sticky = track?.parentElement
    if (!track || !sticky) return
    e.preventDefault()
    const m = /translate3d\((-?[\d.]+)px/.exec(track.style.transform)
    const left = m ? -Number(m[1]) : 0
    const sx = (x * size.vw) / 100 - left
    const sy = y * size.vh
    sticky.style.transformOrigin = `${sx}px ${sy}px`
    sticky.classList.add('hs-zoom')
    const glow = document.createElement('div')
    glow.className = 'warp'
    glow.style.left = `${sx}px`
    glow.style.top = `${sy}px`
    document.body.appendChild(glow)
    router.prefetch(href)
    window.setTimeout(() => {
      router.push(href)
      window.setTimeout(() => {
        glow.classList.add('warp-out')
        window.setTimeout(() => glow.remove(), 600)
      }, 120)
    }, 520)
  }

  // ── decoration: a quiet field of background stars ─────────────────────
  const dust = useMemo(() => {
    const r = rng(11)
    return Array.from({ length: Math.round(layout.trackW * 0.22) }, () => ({ x: r() * layout.trackW, y: r(), s: r() }))
  }, [layout.trackW])

  // --o = reading order when the story stacks vertically (phones): each branch stays together
  const pos = (x: number, y: number, o = 0) => ({ '--x': x, '--y': y, '--o': o } as React.CSSProperties)
  const L = layout

  return (
    <section
      ref={sectionRef}
      id="story"
      className={`hs ${stacked ? 'hs-stacked' : 'hs-pinned'}`}
      style={{ '--track': L.trackW } as React.CSSProperties}
      aria-label="How I work: listen, reflect, react"
    >
      <div className="hs-sticky">
        <div ref={trackRef} className="hs-track">
          {size && !stacked && (
            <svg className="hs-sky" width={(L.trackW * size.vw) / 100} height={size.vh} aria-hidden="true">
              {[0, 1].map((layer) => (
                <g key={layer} className={layer ? 'hs-dust-near' : 'hs-dust-far'}>
                  {dust.filter((d) => (d.s > 0.6 ? 1 : 0) === layer).map((d, i) => (
                    <circle key={i} className="hs-dust" cx={(d.x * size.vw) / 100} cy={d.y * size.vh} r={0.5 + d.s * 0.9} style={{ opacity: 0.15 + d.s * 0.35 }} />
                  ))}
                </g>
              ))}
              <path className="hs-path" data-range={`4,${L.splitX}`} d={pathFrom(L.main, size.vw, size.vh)} />
              <path className="hs-path" data-range={`${L.splitX},${L.endX}`} d={pathFrom(L.data, size.vw, size.vh)} />
              <path className="hs-path" data-range={`${L.splitX},${L.endX}`} d={pathFrom(L.sol, size.vw, size.vh)} />
              {[0, 1, 2].map((i) => (
                <g key={'h' + i} className="hs-head">
                  <circle r={11} className="hs-head-glow" />
                  <circle r={2.6} className="hs-head-core" />
                </g>
              ))}
              {/* stars */}
              {[[4, MAIN_Y, 'small'] as const, ...L.stepX.map((x) => [x + 4, MAIN_Y, 'step'] as const), [L.splitX, MAIN_Y, 'step'] as const].map(([x, y, k], i, all) => (
                <g key={'m' + i} className={`hs-star hs-star-${k}`} data-sx={x} data-flash={i === all.length - 1 ? '' : undefined}>
                  {i === all.length - 1 && <circle cx={(x * size.vw) / 100} cy={y * size.vh} r={40} className="hs-ring" />}
                  <circle cx={(x * size.vw) / 100} cy={y * size.vh} r={k === 'step' ? 12 : 8} className="hs-halo" />
                  <circle cx={(x * size.vw) / 100} cy={y * size.vh} r={k === 'step' ? 4.5 : 3} className="hs-core" />
                </g>
              ))}
              {L.dataX.map((x, i) => (
                <g key={'d' + i} className="hs-star hs-star-project" data-sx={x}>
                  <circle cx={(x * size.vw) / 100} cy={DATA_Y * size.vh} r={14} className="hs-halo" />
                  <circle cx={(x * size.vw) / 100} cy={DATA_Y * size.vh} r={5} className="hs-core" />
                </g>
              ))}
              {L.solX.map((x, i) => (
                <g key={'s' + i} className="hs-star hs-star-project" data-sx={x}>
                  <circle cx={(x * size.vw) / 100} cy={SOL_Y * size.vh} r={14} className="hs-halo" />
                  <circle cx={(x * size.vw) / 100} cy={SOL_Y * size.vh} r={5} className="hs-core" />
                </g>
              ))}
              {L.roleX.map((x, i) => (
                <g key={'r' + i} className="hs-star hs-star-role" data-sx={x} data-flash="">
                  <circle cx={(x * size.vw) / 100} cy={MEET_Y * size.vh} r={34} className="hs-ring" />
                  <circle cx={(x * size.vw) / 100} cy={MEET_Y * size.vh} r={18} className="hs-halo" />
                  <circle cx={(x * size.vw) / 100} cy={MEET_Y * size.vh} r={6} className="hs-core" />
                </g>
              ))}
              <g className="hs-star hs-star-end" data-sx={L.endX} data-flash="">
                <circle cx={(L.endX * size.vw) / 100} cy={MEET_Y * size.vh} r={90} className="hs-ring" />
                <circle cx={(L.endX * size.vw) / 100} cy={MEET_Y * size.vh} r={30} className="hs-halo" />
                <circle cx={(L.endX * size.vw) / 100} cy={MEET_Y * size.vh} r={8} className="hs-core" />
              </g>
            </svg>
          )}

          {/* intro */}
          <div className="hs-block hs-intro" style={pos(6, 0.14, 0)} data-chapter-x={0}>
            <p className="hs-kicker">{intro.kicker}</p>
            <h1 className="hs-headline">{intro.headline}</h1>
            <p className="hs-sub">{intro.sub}</p>
            <p className="hs-hint" aria-hidden="true"><span className="hs-hint-line" /> Scroll</p>
          </div>

          {/* listen / reflect / react */}
          {steps.map((s, i) => (
            <div key={s.word} className="hs-block hs-step hs-reveal" style={pos(L.stepX[i], 0.16, 1 + i)} data-bx={L.stepX[i]} data-chapter-x={L.stepX[i] - 4}>
              <h2 className="hs-word">{s.word}</h2>
              <p className="hs-text">{s.text}</p>
              {s.proof && <p className="hs-proof">{s.proof}</p>}
            </div>
          ))}

          {/* the split */}
          <div className="hs-block hs-lane-label hs-reveal" style={pos(L.splitX + 30, DATA_Y - 0.15, 10)} data-bx={L.splitX + 30} data-chapter-x={L.splitX + 30}>
            <p className="hs-lane-name">{branches.data.label}</p>
            <p className="hs-lane-line">{branches.data.line}</p>
          </div>
          <div className="hs-block hs-lane-label hs-lane-label-low hs-reveal" style={pos(L.splitX + 30, SOL_Y + 0.05, 20)} data-bx={L.splitX + 30}>
            <p className="hs-lane-name">{branches.solutions.label}</p>
            <p className="hs-lane-line">{branches.solutions.line}</p>
          </div>
          {[
            ...branches.data.items.map((p, i) => ({ p, x: L.dataX[i], lane: 'data' as const, o: 11 + i })),
            ...branches.solutions.items.map((p, i) => ({ p, x: L.solX[i], lane: 'solutions' as const, o: 21 + i })),
          ]
            .sort((a, b) => a.x - b.x)
            .map(({ p, x, lane, o }) => (
              <a
                key={p.href}
                href={p.href}
                onClick={(e) => zoomTo(e, p.href, x, lane === 'data' ? DATA_Y : SOL_Y)}
                className={`hs-block hs-project hs-reveal ${lane === 'data' ? 'hs-below' : 'hs-above'}`}
                style={pos(x - 1.2, lane === 'data' ? DATA_Y + 0.06 : SOL_Y - 0.06, o)}
                data-bx={x}
              >
                <span className="hs-chip">{lane === 'data' ? branches.data.label : branches.solutions.label}</span>
                <span className="hs-project-title">{p.title}</span>
                {p.outcome && <span className="hs-project-outcome">{p.outcome}</span>}
                <span className="hs-project-summary">{p.outcomeLabel ?? p.summary}</span>
                <span className="hs-cta">Read the case study</span>
              </a>
            ))}

          {/* where they meet */}
          <div className="hs-block hs-meet hs-reveal" style={pos(L.meetHeadX, 0.41, 30)} data-bx={L.meetHeadX} data-chapter-x={L.meetHeadX - 4}>
            <h2 className="hs-word hs-word-sm">{meet.title}</h2>
            <p className="hs-text">{meet.text}</p>
          </div>
          {roles.map((r, i) => (
            <div key={r.role} className="hs-block hs-role hs-reveal" style={pos(L.roleX[i], MEET_Y, 31 + i)} data-bx={L.roleX[i] - 10}>
              <div className="hs-role-up">
                <p className="hs-role-title">{r.role}</p>
                <p className="hs-role-org">{r.org}{r.dates && ` · ${r.dates}`}</p>
                <p className="hs-role-line"><span className="hs-chip">{branches.data.label}</span>{r.data}</p>
              </div>
              <div className="hs-role-down">
                <p className="hs-role-line"><span className="hs-chip">{branches.solutions.label}</span>{r.solutions}</p>
              </div>
            </div>
          ))}

          {/* close */}
          <div className="hs-block hs-close hs-reveal" style={pos(L.closeX, 0.16, 40)} data-bx={L.closeX} data-chapter-x={L.closeX - 10}>
            <h2 className="hs-word">{close.title}</h2>
            <p className="hs-close-line">{close.line}</p>
            <p className="hs-text">{close.text}</p>
            <div className="hs-actions">
              {props.email && <a className="btn btn-light" href={`mailto:${props.email}`}>Email me</a>}
              {props.resumes.map((r) => (
                <a key={r.href} className="hs-link" href={r.href} target="_blank" rel="noopener noreferrer">{r.label}</a>
              ))}
              {props.links.map((l) => (
                <a key={l.href} className="hs-link" href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
              ))}
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
