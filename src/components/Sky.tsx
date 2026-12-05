'use client'

import { useEffect, useRef } from 'react'

/**
 * The page sky: a sparse field of stars behind everything. Stars twinkle slowly and drift a little
 * with the pointer (nearer stars move more), so the dark background has depth. With reduced motion
 * it draws once and holds still. Pauses when the tab is hidden.
 */
export function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let seed = 7
    const r = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    let w = 0, h = 0, dpr = 1
    let stars: { x: number; y: number; z: number; size: number; phase: number; speed: number }[] = []

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1)
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      seed = 7
      const count = Math.round((w * h) / 14000)
      stars = Array.from({ length: count }, () => {
        const z = r() // 0 far, 1 near
        return { x: r() * w, y: r() * h, z, size: 0.4 + z * 1.1, phase: r() * Math.PI * 2, speed: 0.4 + r() * 0.9 }
      })
    }

    // pointer offset eased toward target
    let tx = 0, ty = 0, px = 0, py = 0
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / w - 0.5) * 2
      ty = (e.clientY / h - 0.5) * 2
    }

    let raf = 0
    const draw = (now: number) => {
      px += (tx - px) * 0.04
      py += (ty - py) * 0.04
      const scroll = still ? 0 : window.scrollY
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#f2f3f7'
      for (const s of stars) {
        const depth = 4 + s.z * 14
        let x = s.x - px * depth
        let y = s.y - py * depth - scroll * (0.02 + s.z * 0.05)
        y = ((y % h) + h) % h
        x = ((x % w) + w) % w
        const tw = still ? 0.7 : 0.55 + 0.45 * Math.sin(now / 1000 * s.speed + s.phase)
        ctx.globalAlpha = (0.12 + s.z * 0.38) * tw
        ctx.beginPath()
        ctx.arc(x, y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!still) raf = requestAnimationFrame(draw)
    }

    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !still) raf = requestAnimationFrame(draw)
    }

    const onResize = () => { resize(); if (still) draw(performance.now()) }
    resize()
    draw(performance.now())
    window.addEventListener('resize', onResize)
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true })
      document.addEventListener('visibilitychange', onVis)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} className="sky" aria-hidden="true" />
}
