'use client'

import { useEffect } from 'react'

/**
 * Tells embedded charts (iframes under /content/) which theme is on by setting
 * #theme=night or #theme=day on their URL. Charts listen for `hashchange`.
 * Changing only the hash does not reload the iframe.
 */
export function ThemeSync() {
  useEffect(() => {
    const root = document.documentElement
    const apply = () => {
      const theme = root.dataset.theme === 'night' ? 'night' : 'day'
      document.querySelectorAll<HTMLIFrameElement>('iframe[src^="/content/"]').forEach((f) => {
        const base = f.getAttribute('src')!.split('#')[0]
        const next = `${base}#theme=${theme}`
        if (f.getAttribute('src') !== next) f.setAttribute('src', next)
      })
    }
    apply()
    const themeObserver = new MutationObserver(apply)
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
    // pages change on client-side navigation; re-apply when new iframes appear
    const domObserver = new MutationObserver((records) => {
      if (records.some((r) => [...r.addedNodes].some((n) => n instanceof Element && (n.matches('iframe') || n.querySelector('iframe'))))) apply()
    })
    domObserver.observe(document.body, { childList: true, subtree: true })
    // charts report their content height so the frame never clips them
    const onMessage = (e: MessageEvent) => {
      if (!e.data || e.data.type !== 'chart-height' || typeof e.data.height !== 'number') return
      document.querySelectorAll<HTMLIFrameElement>('iframe').forEach((f) => {
        if (f.contentWindow === e.source) f.style.height = Math.min(1200, Math.max(120, e.data.height)) + 'px'
      })
    }
    window.addEventListener('message', onMessage)
    return () => {
      themeObserver.disconnect()
      domObserver.disconnect()
      window.removeEventListener('message', onMessage)
    }
  }, [])
  return null
}
