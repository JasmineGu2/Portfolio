// Footer garden: a bed of flowers across the footer, drawn like the garden opening (opening-git-v3): stems out of a soil
// line, faint roots under it, sprouts, buds, tulips, daisies and a few sunflowers, pastel on warm paper. Inline SVG so the
// stems sway; they grow up once, left to right, when the footer first scrolls into view. ?still=1 (or reduced motion)
// shows the grown bed without motion. The centre is kept low so the name plate sits clear.
(() => {
  const foot = document.getElementById('pf-foot'); if (!foot) return
  const NS = 'http://www.w3.org/2000/svg'
  const q = new URLSearchParams(location.search)
  const rm = matchMedia('(prefers-reduced-motion: reduce)')
  const still = () => q.get('still') === '1' || rm.matches
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
  const pop = (x) => { x = clamp(x); return x === 0 ? 0 : 1 + Math.sin(x * Math.PI) * .25 * (1 - x) }
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

  const svg = el('svg', { class: 'gf', 'aria-hidden': 'true' }, foot)
  foot.insertBefore(svg, foot.firstChild)

  const LEAF = 'M 0 0 C 8 -9 22 -10 32 0 C 22 8 8 8 0 0 Z', RIB = 'M 2 0 Q 16 -1 28 0'
  const TULIPS = [['#c9bcf0', '#ad9be6', '#d9cff7'], ['#f6d3d8', '#eeb4bf', '#fbe6e9']]
  const DAISIES = [['#fbe6e8', '#f8dde1', '#eccbd0'], ['#fffdf8', '#f7f1e4', '#e7dcc8']]

  // ---- Heads (origin at the top of the stem)
  const sprout = (g) => { for (const side of [1, -1]) { const o = el('g', { transform: `scale(${side * .8} .8) rotate(-38)` }, g); el('path', { class: 'gf-leaf', d: LEAF }, o); el('path', { class: 'gf-rib', d: RIB }, o) } }
  const bud = (g, r) => {
    const c = r() < .5 ? ['#c9bcf0', '#ad9be6'] : ['#f6d3d8', '#eeb4bf']
    for (const side of [1, -1]) el('path', { d: 'M 0 0 C 4 -2 7 -6 6 -11', fill: 'none', stroke: '#a6c496', 'stroke-width': 2.2, 'stroke-linecap': 'round', transform: `scale(${side} 1)` }, g)
    el('path', { d: 'M 0 1 C -7 -3 -6 -14 0 -20 C 6 -14 7 -3 0 1 Z', fill: c[0] }, g)
    el('path', { d: 'M 0 1 C -3 -4 -3 -12 0 -17 C 3 -12 3 -4 0 1 Z', fill: c[1] }, g)
  }
  const tulip = (g, r) => {
    const c = TULIPS[tulipN++ % 3 === 1 ? 1 : 0]
    el('path', { d: 'M -15 -2 C -19 -18 -14 -32 -8 -38 C -4 -30 4 -30 8 -38 C 14 -32 19 -18 15 -2 C 10 5 -10 5 -15 -2 Z', fill: c[0] }, g)
    el('path', { d: 'M -10 0 C -13 -15 -7 -29 0 -36 C 7 -29 13 -15 10 0 C 6 4 -6 4 -10 0 Z', fill: c[1] }, g)
    el('path', { d: 'M -4 -8 C -5 -16 -3 -24 0 -28', fill: 'none', stroke: c[2], 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g)
  }
  const daisy = (g, r) => {
    const c = DAISIES[r() < .6 ? 0 : 1], n = 14
    for (let i = 0; i < n; i++) el('ellipse', { cx: 0, cy: -15, rx: 5, ry: 11.5, transform: `rotate(${i * 360 / n})`, fill: i % 2 ? c[0] : c[1], stroke: c[2], 'stroke-width': .8 }, g)
    el('circle', { r: 8.5, fill: '#f4cd5f' }, g); el('circle', { r: 5, fill: '#e9b947', opacity: .6 }, g)
  }
  const sunflower = (g) => {
    const P = 18
    for (let i = 0; i < P; i++) el('ellipse', { cx: 0, cy: -29, rx: 7, ry: 16, fill: '#f8dc8a', transform: `rotate(${(i + .5) * 360 / P})` }, g)
    for (let i = 0; i < P; i++) el('ellipse', { cx: 0, cy: -27, rx: 6.5, ry: 15, fill: i % 2 ? '#f2c444' : '#f5cd57', transform: `rotate(${i * 360 / P})` }, g)
    el('circle', { r: 18, fill: '#b18a5a' }, g); el('circle', { r: 13, fill: '#9c7649' }, g)
    for (let i = 1; i < 34; i++) { const rr = Math.sqrt(i / 34) * 15.5, a = i * 2.39996; el('circle', { cx: rr * Math.cos(a), cy: rr * Math.sin(a), r: 1.1, fill: '#c8a271', opacity: .8 }, g) }
  }
  const HEAD = { sprout, bud, tulip, daisy, sunflower }

  // ---- Layout: everything is rebuilt on resize from a seeded random, so the bed is stable
  let tulipN = 0, plants = [], soilY = 0, born = 0, grown = false, visible = false, raf = 0
  const build = () => {
    svg.textContent = ''; tulipN = 0
    const w = foot.clientWidth, h = foot.clientHeight, r = rng(23)
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    const k = Math.max(.72, Math.min(1.12, h / 420)) // plant scale
    soilY = Math.round(h - Math.max(54, h * .17))
    // clear zone behind the plate
    const fr = foot.getBoundingClientRect(), pl = document.querySelector('.pf-plate')?.getBoundingClientRect()
    const cx = w / 2, half = pl && pl.width ? pl.width / 2 + 26 : 220, plateBot = pl && pl.height ? pl.bottom - fr.top : h * .6
    const lowMax = Math.max(26, soilY - plateBot - 14) // tallest stem allowed under the plate (head included)

    // soil, line, pebbles
    el('rect', { class: 'gf-soil', x: 0, y: soilY, width: w, height: h - soilY }, svg)
    let sd = `M -20 ${soilY}`; for (let x = -20; x <= w + 40; x += 40) sd += ` Q ${x + 20} ${soilY + Math.sin(x * .07) * 1.6} ${x + 40} ${soilY}`
    el('path', { class: 'gf-line', d: sd }, svg)
    const pebs = el('g', {}, svg)
    for (let i = 0, n = Math.round(w / 70); i < n; i++) { const pr = 1.6 + r() * 1.8; el('ellipse', { class: 'gf-peb', cx: r() * w, cy: soilY + 10 + r() * (h - soilY - 16), rx: pr * 1.5, ry: pr }, pebs) }
    const roots = el('g', { class: 'gf-roots' }, svg)
    const plantG = el('g', {}, svg)

    // slots across the width
    const step = 40 * k, n = Math.max(6, Math.floor(w / step))
    const slots = []
    for (let i = 0; i < n; i++) slots.push((i + .5) * w / n + (r() - .5) * step * .45)
    let lastSun = -9
    plants = slots.map((x, i) => {
      const d = Math.abs(x - cx), inner = d < half, edge = d < half + step * 1.6
      let kind, hgt
      if (inner) { kind = r() < .55 ? 'sprout' : 'bud'; hgt = Math.min(lowMax, (kind === 'sprout' ? 34 : 50) * k * (.7 + r() * .5)) }
      else {
        const p = r()
        if (!edge && i - lastSun > 4 && p < .2) { kind = 'sunflower'; lastSun = i }
        else kind = p < .4 ? 'tulip' : p < .7 ? 'daisy' : p < .85 ? 'bud' : 'sprout'
        const base = { sunflower: 200, tulip: 118, daisy: 140, bud: 80, sprout: 46 }[kind]
        hgt = base * k * (.78 + r() * .4) * (edge ? .72 : 1)
        hgt = Math.min(hgt, soilY - 48 * k)
      }
      if (inner && hgt < 22) kind = 'sprout'
      return { x, kind, h: Math.max(18, hgt), s: k * (kind === 'sunflower' ? .95 + r() * .15 : kind === 'bud' ? 1.15 + r() * .2 : .82 + r() * .26), bend: (r() - .5) * 12, r }
    })

    // roots: a faint main root along the bed, lavender side roots dipping and rejoining, a tap root up to each plant
    const RY = soilY + Math.min(34, (h - soilY) * .45), DIP = soilY + Math.min(56, (h - soilY) * .78)
    el('path', { class: 'gf-rail', d: `M -10 ${RY} L ${w + 10} ${RY}` }, roots)
    for (let i = 2; i < plants.length - 3; i += 5 + Math.floor(r() * 3)) {
      const a = plants[i].x, b = plants[Math.min(plants.length - 1, i + 2 + Math.floor(r() * 2))].x, c = Math.min(30, (b - a) * .25)
      el('path', { class: 'gf-br', d: `M ${a} ${RY} C ${a + c} ${RY} ${a + c} ${DIP} ${a + 2 * c} ${DIP} L ${b - 2 * c} ${DIP} C ${b - c} ${DIP} ${b - c} ${RY} ${b} ${RY}` }, roots)
      el('circle', { class: 'gf-node', cx: (a + b) / 2, cy: DIP, r: 3 }, roots)
    }
    for (const p of plants) {
      el('path', { class: 'gf-tap', d: `M ${p.x} ${RY} L ${p.x} ${soilY + 1}` }, roots)
      if (p.kind === 'sunflower' || p.kind === 'daisy') el('circle', { class: p.kind === 'sunflower' ? 'gf-ring' : 'gf-dot', cx: p.x, cy: RY, r: p.kind === 'sunflower' ? 4.5 : 3 }, roots)
    }

    // plants: sway group (rotates about the base) > stem + leaves + head
    for (const p of plants) {
      const { x, h: ph, r: pr } = p, thick = p.kind === 'sunflower'
      p.g = el('g', {}, plantG)
      p.stem = el('path', { class: 'gf-stem' + (thick ? ' thick' : ''), d: `M ${x} ${soilY} C ${x + p.bend} ${soilY - ph * .35} ${x - p.bend} ${soilY - ph * .7} ${x} ${soilY - ph}` }, p.g)
      p.n = p.stem.getTotalLength(); p.stem.style.strokeDasharray = p.n
      p.leaves = []
      const nl = { sunflower: 3, tulip: 2, daisy: 2, bud: 1, sprout: 1 }[p.kind]
      let side = pr() < .5 ? 1 : -1
      for (let j = 0; j < nl; j++) {
        const f = (p.kind === 'sprout' ? .45 : .18) + j * .2, pt = p.stem.getPointAtLength(p.n * f)
        const a = p.kind === 'tulip' ? -58 : p.kind === 'sunflower' ? -40 : -48
        const o = el('g', { transform: `translate(${pt.x} ${pt.y}) scale(${side} 1) rotate(${a + (pr() - .5) * 10})` }, p.g)
        const i = el('g', {}, o); el('path', { class: 'gf-leaf' + (j % 2 ? '' : ' dk'), d: LEAF }, i); el('path', { class: 'gf-rib', d: RIB }, i)
        p.leaves.push({ f, i, s: p.s * (thick ? 1.35 - j * .15 : p.kind === 'sprout' || p.kind === 'bud' ? .7 : 1) })
        side = -side
      }
      const o = el('g', { transform: `translate(${x} ${soilY - ph})` }, p.g)
      p.head = el('g', {}, o); HEAD[p.kind](p.head, pr)
      p.amp = (thick ? 1 : 1.4) + pr() * 1.1; p.ph = pr() * 6.28
    }
    plants.forEach((p, i) => { p.t0 = .1 + (p.x / w) * 1.8 + (r() - .5) * .12; p.t1 = p.t0 + (p.kind === 'sunflower' ? .75 : .55) })
    frame(grown ? 99 : born ? (performance.now() - born) / 1000 : 0)
  }

  // ---- Frame: t seconds since the bed started growing (99 = grown)
  const sc = (e, s) => { e.setAttribute('transform', `scale(${s})`); e.style.opacity = s > 0 ? 1 : 0 }
  const frame = (t) => {
    let done = true
    const swayOn = !still() && grown
    for (const p of plants) {
      const f = ease((t - p.t0) / (p.t1 - p.t0))
      p.stem.style.strokeDashoffset = p.n * (1 - f)
      for (const l of p.leaves) sc(l.i, f >= l.f ? pop((t - (p.t0 + (p.t1 - p.t0) * l.f)) / .35) * l.s : 0)
      sc(p.head, pop((t - p.t1 + .08) / .45) * p.s)
      if (t < p.t1 + .5) done = false
      const now = performance.now() / 1000
      const a = swayOn ? p.amp * Math.sin(now * 1.25 + p.ph) : 0
      p.g.setAttribute('transform', `rotate(${a.toFixed(3)} ${p.x} ${soilY})`)
    }
    return done
  }

  const loop = () => {
    raf = 0
    if (!grown && frame((performance.now() - born) / 1000)) grown = true
    else if (grown) frame(99)
    if (visible && (!grown || !still())) raf = requestAnimationFrame(loop)
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop) }

  build()
  if (still() || !('IntersectionObserver' in window)) { grown = true; frame(99) }
  else {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !born && !grown) born = performance.now()
      kick()
    }, { threshold: .25 }).observe(foot)
  }
  rm.addEventListener?.('change', () => { if (rm.matches) { grown = true; frame(99) } kick() })
  let tm = 0
  addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(build, 150) })
  // the clear zone follows the plate, whose size changes once its copy and script font arrive
  const plate = foot.querySelector('.pf-plate'); let pw = 0
  if (plate && 'ResizeObserver' in window) new ResizeObserver(() => { const w = Math.round(plate.offsetWidth); if (w !== pw) { pw = w; clearTimeout(tm); tm = setTimeout(build, 60) } }).observe(plate)
  else document.fonts?.ready.then(build)
})()
