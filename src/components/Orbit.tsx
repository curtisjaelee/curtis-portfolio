'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Scroll progress as an orbit: a tiny satellite circles a planet in the corner.
 * Top of the page = 12 o'clock; one full lap = the bottom of the page.
 * Inside the home-page story it also names the current chapter.
 */
export function Orbit() {
  const satRef = useRef<SVGGElement>(null)
  const trailRef = useRef<SVGCircleElement>(null)
  const [pct, setPct] = useState(0)
  const [chapter, setChapter] = useState('')

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      satRef.current?.setAttribute('transform', `rotate(${p * 360} 32 32)`)
      if (trailRef.current) trailRef.current.style.strokeDashoffset = String(138.2 * (1 - p))
      setPct(Math.round(p * 100))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    const onChapter = (e: Event) => setChapter((e as CustomEvent<string>).detail)
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('story:chapter', onChapter)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('story:chapter', onChapter)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="orbit" role="progressbar" aria-label="Scroll progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      {chapter && <span className="orbit-label">{chapter}</span>}
      <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
        <circle className="orbit-ring" cx="32" cy="32" r="22" />
        {/* the part of the orbit already travelled */}
        <circle ref={trailRef} className="orbit-trail" cx="32" cy="32" r="22" transform="rotate(-90 32 32)" />
        <circle className="orbit-planet" cx="32" cy="32" r="8" />
        <ellipse className="orbit-planet-ring" cx="32" cy="32" rx="13" ry="3.2" transform="rotate(-18 32 32)" />
        <g ref={satRef}>
          <g transform="translate(32 10)">
            <rect className="orbit-sat-panel" x="-6.5" y="-1.2" width="4" height="2.4" />
            <rect className="orbit-sat-panel" x="2.5" y="-1.2" width="4" height="2.4" />
            <rect className="orbit-sat-body" x="-2" y="-2" width="4" height="4" rx="0.6" />
          </g>
        </g>
      </svg>
    </div>
  )
}
