'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Small motion layer that runs on every page.
 * - Numbers in key figures count up the first time they come into view. In "A → B" figures
 *   the second number counts from the first, so $32 → $0.30 reads as the bill dropping.
 * - Before/after bars: the "after" bar starts as long as "before" and shrinks into place.
 * With reduced motion everything stays at its final value.
 */

const COUNT_SELECTOR = '.hs-proof, .hs-project-outcome, .case-outcome, .work-outcome, .ba-value'
const NUM = /\d[\d,]*(?:\.\d+)?/g

const ease = (t: number) => 1 - Math.pow(1 - t, 3)

function format(v: number, decimals: number, commas: boolean) {
  const s = v.toFixed(decimals)
  if (!commas) return s
  const [i, d] = s.split('.')
  return Number(i).toLocaleString('en-US') + (d ? '.' + d : '')
}

interface Run { node: Text; parts: (string | { from: number; to: number; dec: number; commas: boolean })[] }

/** Split an element's text nodes into fixed text and animatable numbers. */
function prepare(el: HTMLElement, fromOverride?: number): Run[] {
  const runs: Run[] = []
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  let prev: number | null = null
  let arrowSeen = false
  const hasArrow = (el.textContent ?? '').includes('→')
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    const text = n.data
    if (!NUM.test(text)) { if (text.includes('→')) arrowSeen = true; continue }
    NUM.lastIndex = 0
    const parts: Run['parts'] = []
    let last = 0
    for (let m = NUM.exec(text); m; m = NUM.exec(text)) {
      const between = text.slice(last, m.index)
      if (between.includes('→')) arrowSeen = true
      parts.push(between)
      const raw = m[0]
      const to = Number(raw.replace(/,/g, ''))
      const dec = (raw.split('.')[1] ?? '').length
      // years and similar labels stay still
      const isYear = dec === 0 && to >= 1900 && to <= 2100
      // in an "A → B" figure, A holds still and B moves from A
      const from = isYear || (hasArrow && prev === null) ? to : fromOverride ?? (arrowSeen && prev !== null ? prev : 0)
      parts.push({ from, to, dec, commas: raw.includes(',') })
      prev = to
      last = m.index + raw.length
    }
    parts.push(text.slice(last))
    runs.push({ node: n, parts })
  }
  return runs
}

function paint(runs: Run[], t: number) {
  const k = ease(t)
  runs.forEach((r) => {
    r.node.data = r.parts
      .map((p) => (typeof p === 'string' ? p : format(p.from + (p.to - p.from) * k, p.dec, p.commas)))
      .join('')
  })
}

export function Motion() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timers: number[] = []

    const countEls = Array.from(document.querySelectorAll<HTMLElement>(COUNT_SELECTOR)).filter((el) => !el.dataset.counted)
    const runsByEl = new Map<HTMLElement, Run[]>()
    countEls.forEach((el) => {
      const from = el.dataset.from !== undefined ? Number(el.dataset.from) : undefined
      const runs = prepare(el, from)
      if (!runs.length) return
      el.dataset.counted = '1'
      runsByEl.set(el, runs)
      paint(runs, 0)
    })

    const bars = Array.from(document.querySelectorAll<HTMLElement>('.ba'))
    bars.forEach((b) => b.classList.add('ba-armed'))

    const play = (el: HTMLElement) => {
      const runs = runsByEl.get(el)
      if (runs) {
        const delay = el.classList.contains('ba-value') ? 350 : 0
        const dur = el.classList.contains('ba-value') ? 1300 : 1100
        timers.push(window.setTimeout(() => {
          const t0 = performance.now()
          const tick = (now: number) => {
            const t = Math.min(1, (now - t0) / dur)
            paint(runs, t)
            if (t < 1) requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        }, delay))
      }
      if (el.classList.contains('ba')) el.classList.remove('ba-armed')
    }

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) playOnce(e.target as HTMLElement)
      }),
      { threshold: 0.6 },
    )
    const pending = new Set<HTMLElement>([...runsByEl.keys(), ...bars])
    pending.forEach((el) => io.observe(el))
    const playOnce = (el: HTMLElement) => { if (pending.delete(el)) { io.unobserve(el); play(el) } }

    // fast scrolling can jump clean past an element; anything already passed just finishes
    let sr = 0
    const sweep = () => {
      sr = 0
      pending.forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.right < 0 || r.bottom < 0) {
          pending.delete(el)
          io.unobserve(el)
          const runs = runsByEl.get(el)
          if (runs) paint(runs, 1)
          el.classList.remove('ba-armed')
        }
      })
      if (!pending.size) window.removeEventListener('scroll', onScroll)
    }
    // wait a frame so the story track has moved before measuring
    const onScroll = () => { if (!sr) sr = requestAnimationFrame(() => { sr = requestAnimationFrame(sweep) }) }
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (sr) cancelAnimationFrame(sr)
      timers.forEach(clearTimeout)
      runsByEl.forEach((runs) => paint(runs, 1))
      bars.forEach((b) => b.classList.remove('ba-armed'))
    }
  }, [pathname])

  return null
}
