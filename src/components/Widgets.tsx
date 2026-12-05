'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { PlakGame } from '@/components/PlakGame'

/**
 * Interactive pieces inside markdown. A project writes <div data-widget="plak-game"></div>
 * and this mounts the matching component there.
 */
const REGISTRY: Record<string, () => JSX.Element> = {
  'plak-game': PlakGame,
}

export function Widgets() {
  const [slots, setSlots] = useState<{ el: Element; name: string }[]>([])
  useEffect(() => {
    setSlots(
      Array.from(document.querySelectorAll('[data-widget]'))
        .map((el) => ({ el, name: el.getAttribute('data-widget') ?? '' }))
        .filter((s) => REGISTRY[s.name]),
    )
  }, [])
  return (
    <>
      {slots.map(({ el, name }, i) => {
        const C = REGISTRY[name]
        return createPortal(<C />, el, String(i))
      })}
    </>
  )
}
