/*
 * Tiny SVG chart helpers for this project's embedded charts.
 * Colors follow the site's DESIGN.md (validated day and night palettes).
 * The page sets #theme=night or #theme=day on each chart's URL; we redraw on change.
 */
;(function () {
  const THEMES = {
    day: {
      paper: '#ffffff', ink: '#121318', graphite: '#545866', rule: '#e3e5ea', grid: '#eef0f3',
      data: '#2a78c8', model: '#545866', muted: '#c3c6cf', tipBg: '#121318', tipInk: '#ffffff',
    },
    night: {
      paper: '#0b0e1a', ink: '#e8e9f1', graphite: '#a3a7bc', rule: '#23283d', grid: '#161a2d',
      data: '#4f98e4', model: '#a3a7bc', muted: '#4a4f66', tipBg: '#e8e9f1', tipInk: '#0b0e1a',
    },
  }
  const NS = 'http://www.w3.org/2000/svg'
  const FONT = "'Archivo', system-ui, -apple-system, 'Segoe UI', sans-serif"
  // the site's typeface, served from /fonts so charts match the page
  const face = document.createElement('style')
  face.textContent = "@font-face{font-family:'Archivo';src:url('/fonts/archivo.woff2') format('woff2');font-weight:100 900;font-stretch:62% 125%;font-display:swap}"
  document.head.appendChild(face)

  function themeName() {
    // the site is dark, so charts default to night; #theme=day opts out
    return /theme=day/.test(location.hash) ? 'day' : 'night'
  }

  function linear(d0, d1, r0, r1) {
    const f = (v) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1 - r0)
    f.invert = (p) => d0 + ((p - r0) / (r1 - r0 || 1)) * (d1 - d0)
    f.domain = [d0, d1]
    f.range = [r0, r1]
    return f
  }

  function niceTicks(a, b, count) {
    const span = b - a
    if (!(span > 0)) return [a]
    const raw = span / Math.max(1, count)
    const mag = Math.pow(10, Math.floor(Math.log10(raw)))
    const norm = raw / mag
    const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag
    const out = []
    for (let v = Math.ceil(a / step) * step; v <= b + step * 1e-9; v += step) out.push(+v.toPrecision(12))
    return out
  }

  function make(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag)
    for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k])
    if (parent) parent.appendChild(e)
    return e
  }

  function text(parent, x, y, str, attrs) {
    const t = make('text', Object.assign({ x, y, 'font-family': FONT, 'font-size': 11 }, attrs || {}), parent)
    t.textContent = str
    return t
  }

  /**
   * chart({ title, legend: [{label, kind:'bar'|'line'|'dash'|'dot', color:'data'|'model'|'ink'|'muted'}],
   *         height, margin, draw(ctx) })
   */
  function chart(opts) {
    const root = document.getElementById('chart')
    document.body.style.margin = '0'
    document.body.style.fontFamily = FONT

    function render() {
      const T = THEMES[themeName()]
      document.body.style.background = T.paper
      document.body.style.color = T.ink
      root.innerHTML = ''
      root.style.position = 'relative'
      root.style.padding = '14px 16px 8px'

      if (opts.legend && opts.legend.length) {
        const lg = document.createElement('div')
        lg.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12px;margin-bottom:6px;color:' + T.ink
        opts.legend.forEach((it) => {
          const item = document.createElement('span')
          item.style.cssText = 'display:inline-flex;align-items:center;gap:6px'
          const sw = document.createElementNS(NS, 'svg')
          sw.setAttribute('width', 18)
          sw.setAttribute('height', 10)
          const c = T[it.color] || it.color
          if (it.kind === 'bar') make('rect', { x: 4, y: 1, width: 10, height: 8, rx: 2, fill: c }, sw)
          else if (it.kind === 'dot') make('circle', { cx: 9, cy: 5, r: 4, fill: c, stroke: T.paper, 'stroke-width': 1.5 }, sw)
          else make('line', { x1: 1, y1: 5, x2: 17, y2: 5, stroke: c, 'stroke-width': 2, 'stroke-dasharray': it.kind === 'dash' ? '4 3' : it.kind === 'dots' ? '1.5 3' : null, 'stroke-linecap': 'round' }, sw)
          item.appendChild(sw)
          item.appendChild(document.createTextNode(it.label))
          lg.appendChild(item)
        })
        root.appendChild(lg)
      }

      const width = Math.max(280, root.clientWidth - 32)
      const height = opts.height || 340
      const m = Object.assign({ top: 12, right: 16, bottom: 42, left: 54 }, opts.margin || {})
      if (width < 480 && opts.marginNarrow) Object.assign(m, opts.marginNarrow)
      const svg = make('svg', { width, height, viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': opts.title || '' })
      svg.style.display = 'block'
      svg.style.overflow = 'visible'
      root.appendChild(svg)

      const tip = document.createElement('div')
      tip.setAttribute('role', 'tooltip')
      tip.style.cssText = `position:absolute;pointer-events:none;opacity:0;transition:opacity .08s;background:${T.tipBg};color:${T.tipInk};font-size:12px;line-height:1.4;padding:6px 9px;border-radius:4px;white-space:nowrap;z-index:5;font-variant-numeric:tabular-nums`
      root.appendChild(tip)

      const ctx = {
        svg, T, width, height, m, narrow: width < 480,
        iw: width - m.left - m.right,
        ih: height - m.top - m.bottom,
        g: make('g', { transform: `translate(${m.left},${m.top})` }, svg),
        make, text, linear, niceTicks,
        showTip(html, px, py) {
          tip.innerHTML = html
          tip.style.opacity = '1'
          const box = root.getBoundingClientRect()
          const svgBox = svg.getBoundingClientRect()
          let left = svgBox.left - box.left + px + 12
          const top = svgBox.top - box.top + py - 12
          const w = tip.offsetWidth
          if (left + w > box.width - 8) left = svgBox.left - box.left + px - w - 12
          tip.style.left = Math.max(4, left) + 'px'
          tip.style.top = Math.max(0, top - tip.offsetHeight) + 'px'
        },
        hideTip() {
          tip.style.opacity = '0'
        },
      }
      opts.draw(ctx)
      // let the host page size this frame to fit (legends wrap on narrow screens)
      try { parent.postMessage({ type: 'chart-height', height: Math.ceil(document.documentElement.scrollHeight) }, '*') } catch (e) {}
    }

    let raf
    window.addEventListener('resize', () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(render)
    })
    window.addEventListener('hashchange', render)
    render()
  }

  /* ---- shared pieces ---- */

  function gridY(ctx, y, ticks, fmt, label) {
    const { g, T, iw } = ctx
    ticks.forEach((v) => {
      make('line', { x1: 0, x2: iw, y1: y(v), y2: y(v), stroke: T.grid, 'stroke-width': 1 }, g)
      text(g, -8, y(v) + 4, fmt(v), { 'text-anchor': 'end', fill: T.graphite })
    })
    if (label) {
      const t = text(g, 0, 0, label, { fill: T.graphite, 'text-anchor': 'middle', transform: `translate(${-ctx.m.left + 12},${ctx.ih / 2}) rotate(-90)` })
      t.setAttribute('font-size', 11)
    }
  }

  function axisX(ctx, x, ticks, fmt, label) {
    const { g, T, iw, ih } = ctx
    make('line', { x1: 0, x2: iw, y1: ih, y2: ih, stroke: T.rule, 'stroke-width': 1 }, g)
    ticks.forEach((v) => {
      make('line', { x1: x(v), x2: x(v), y1: ih, y2: ih + 4, stroke: T.rule }, g)
      text(g, x(v), ih + 17, fmt(v), { 'text-anchor': 'middle', fill: T.graphite })
    })
    if (label) text(g, iw / 2, ih + 35, label, { 'text-anchor': 'middle', fill: T.graphite })
  }

  function path(points) {
    return points.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('')
  }

  /** Bar with a 4px rounded data end, anchored to the baseline. */
  function bar(ctx, x0, x1, yTop, yBase, fill, attrs) {
    const w = Math.max(1, x1 - x0)
    const h = Math.max(0, yBase - yTop)
    const r = Math.min(4, w / 2, h)
    const d = `M${x0},${yBase}V${yTop + r}Q${x0},${yTop} ${x0 + r},${yTop}H${x0 + w - r}Q${x0 + w},${yTop} ${x0 + w},${yTop + r}V${yBase}Z`
    return make('path', Object.assign({ d, fill }, attrs || {}), ctx.g)
  }

  const pct = (d) => (v) => (v * 100).toFixed(d) + '%'
  const money = (v) => (v < 0 ? '−' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US')
  const minus = (s) => String(s).replace('-', '−')

  window.Charts = { chart, gridY, axisX, path, bar, pct, money, minus, linear, niceTicks, make, text }
})()
