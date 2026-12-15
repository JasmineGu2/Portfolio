// site-sunflower-v1: the motif. One pixel sunflower ("grow toward the people using it"), drawn here one canvas pixel per
// art pixel and scaled up crisp. Its head turns toward the cursor, the last tap, or whichever card you hover or focus;
// idle, it drifts back to face you. A small one follows in the corner once the hero scrolls away (and takes you back
// up), and a field of little ones closes the page. Copy: content/site-sunflower.md.
// ?still=1 renders a fixed pose with no animation (screenshots); ?face=<deg> sets that pose (-22..22, + turns right).
(async () => {
  const Q = new URLSearchParams(location.search)
  const STILL = Q.has('still') || Q.has('face')
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches
  const MAXROLL = 22, IDLE = 2600
  const FACE = Q.has('face') ? Math.max(-1, Math.min(1, (+Q.get('face') || 0) / MAXROLL)) : null
  const TAU = Math.PI * 2
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

  // ---------- copy
  const md = await fetch('/content/site-sunflower.md').then((r) => (r.ok ? r.text() : '')).catch(() => '')
  const T = {}; let sec = null
  for (const l of md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const h = l.match(/^# (.+)$/); if (h) { sec = T[h[1].trim()] = {}; continue }
    const m = sec && l.match(/^([\w ]+?): (.+)$/); if (m) sec[m[1].toLowerCase()] = m[2].trim()
  }
  const t = (s, k) => (T[s] && T[s][k]) || ''
  const $ = (id) => document.getElementById(id)
  $('motto').textContent = t('Motif', 'line')
  $('sf-hero').setAttribute('aria-label', t('Motif', 'label'))
  $('field-line').textContent = t('Footer', 'line')
  $('field-sub').textContent = t('Footer', 'sub')
  $('field-top').textContent = t('Footer', 'top')
  $('tabs-nav').setAttribute('aria-label', t('Labels', 'sections'))
  document.querySelector('.pv-x').setAttribute('aria-label', t('Labels', 'close'))
  $('pv-prev').setAttribute('aria-label', t('Labels', 'previous'))
  $('pv-next').setAttribute('aria-label', t('Labels', 'next'))
  $('mini').setAttribute('aria-label', t('Labels', 'mini'))

  // ---------- palette: three golds for petals, four browns for seeds, three greens for stem and leaves
  const P = {
    petalDeep: '#c27a12', petalBack: '#d99420', petal: '#e9a92b', petalLight: '#f5c84d', glint: '#fadf86',
    rim: '#6e4219', seedDark: '#2e1b0d', seed: '#4d2f15', seedMid: '#6d4421', seedLight: '#8f5d2a',
    stemDark: '#3f6a2a', stem: '#5d8c38', stemLight: '#87b24e', leafLight: '#a3c765',
    soilDark: '#6b4a2c', soil: '#8a6240', soilLight: '#a67c52',
  }

  // ---------- tiny pixel images used by the CSS (seed separator, seed-head band, the close-button bud)
  const svg = (rows, pal) => {
    let r = ''
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) r += `<rect x='${x}' y='${y}' width='1' height='1' fill='${pal[ch]}'/>` }))
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${rows[0].length} ${rows.length}' shape-rendering='crispEdges'>${r}</svg>`)}")`
  }
  const root = document.documentElement.style
  root.setProperty('--seed-sep', svg(['.b.', 'bab', 'bbb', '.b.'], { a: P.seedLight, b: P.seed }))
  root.setProperty('--seeds', svg(['X...', '....', '..x.', '....'], { X: P.seed, x: P.seedLight }))
  const budPal = { y: P.petal, Y: P.petalLight, d: P.seed, g: P.stem, l: P.stemLight }
  root.setProperty('--bud', svg(['.........', '....y....', '...yYy...', '...YyY...', '..lyYyl..', '..lgYgl..', '.l.ggg.l.', '....g....', '....g....'], budPal))
  root.setProperty('--bud-open', svg(['.y..y..y.', '..yyYyy..', '.yYdddYy.', 'yyYdddYyy', '.yYdddYy.', '..yyYyy..', '.l..g..l.', '..l.g.l..', '....g....'], budPal))

  // ---------- the head: two rings of pointed petals (back ring darker), a seed disc with seeds on a golden-angle spiral.
  // ox/oy shift the disc (and the front petals half as far) so the face looks turned, not just tilted.
  const wrapA = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI }
  const petal = (x, y, n, off, R, r0, W, front) => {
    const r = Math.hypot(x, y); if (r < r0) return null
    const a = Math.atan2(y, x), step = TAU / n, k = Math.round((a - off) / step)
    const Rk = R * (1 - .07 * (((k % n) + n) * 5 % 3) / 2) // petals of slightly different lengths, so it looks hand-made
    if (r > Rk) return null
    const d = wrapA(a - off - k * step) * r, tt = (r - r0) / (Rk - r0)
    const w = W * Math.pow(Math.sin(Math.PI * (.16 + .84 * tt)), .6)
    if (Math.abs(d) > w) return null
    const edge = Math.abs(d) > w - .9
    if (!front) return edge ? P.petalDeep : P.petalBack
    if (tt < .16) return P.petalBack
    if (Math.abs(d) < .6 && tt > .3 && tt < .8) return (a < -1.2 && a > -2.8) ? P.glint : P.petalLight
    if (edge && d > 0) return P.petalBack
    return P.petal
  }
  const headCache = new Map()
  const headSprite = (N, ox, oy) => {
    const key = N + ':' + ox + ':' + oy
    if (headCache.has(key)) return headCache.get(key)
    const cv = document.createElement('canvas'); cv.width = cv.height = N
    const g = cv.getContext('2d'), c = N / 2, s = N / 45, big = N > 30
    const rd = big ? 9.6 : N * .23, n = big ? 15 : 11
    const seeds = [], nS = Math.round(rd * rd * .9)
    for (let i = 1; i < nS; i++) { const r = Math.sqrt(i / nS) * (rd - 1.1), a = i * 2.39996; seeds.push([r * Math.cos(a), r * Math.sin(a)]) }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const X = x + .5 - c, Y = y + .5 - c
      let col = petal(X, Y, n, Math.PI / n, c - .2, rd - 1, (big ? 3.5 : 2.2) * (big ? 1 : 1), false)
      const f = petal(X - ox * .5, Y - oy * .5, n, 0, c - (big ? 1.8 : 1.4), rd - 1, big ? 3.1 * s * 1 : 1.7, true); if (f) col = f
      const dx = X - ox, dy = Y - oy, r = Math.hypot(dx, dy)
      if (col && r > rd && r <= rd + .9) col = P.petalDeep // a shadow where petals meet the disc
      if (r <= rd) {
        if (r > rd - 1.05) col = P.rim
        else if (!big) col = ((x + y) & 1) ? P.seed : (dx + dy < -1 ? P.seedLight : P.seedDark)
        else {
          let m = 9; for (const [sx, sy] of seeds) { const q = (dx - sx) ** 2 + (dy - sy) ** 2; if (q < m) m = q }
          const lit = dx + dy < -rd * .55
          col = m < .3 ? (lit ? P.seedMid : P.seedDark) : (lit ? P.seedLight : r < rd * .3 ? P.seedMid : P.seed)
        }
      }
      if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1) }
    }
    headCache.set(key, cv)
    return cv
  }

  // ---------- the stem: a gentle S-curve, light on its left edge and dark on its right, with leaves; `bend` leans the top
  const drawStem = (cv, o, bend) => {
    const { W, H, sw, amp, phase, leaves } = o
    cv.width = W; cv.height = H
    const g = cv.getContext('2d'); g.clearRect(0, 0, W, H)
    const X = (u) => W / 2 + amp * Math.sin(Math.PI * (u * 1.15 + phase)) - amp * Math.sin(Math.PI * phase) + bend * u * u
    const put = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) { g.fillStyle = c; g.fillRect(x, y, 1, 1) } }
    for (const L of leaves) {
      const y0 = (1 - L.t) * (H - 1) + .5, x0 = X(L.t) + L.side * (sw / 2 - .5)
      const ang = L.side < 0 ? Math.PI + L.up : -L.up, ux = Math.cos(ang), uy = Math.sin(ang)
      for (let y = Math.floor(y0 - L.len - 2); y <= y0 + L.len + 2; y++) for (let x = Math.floor(x0 - L.len - 2); x <= x0 + L.len + 2; x++) {
        const px = x + .5 - x0, py = y + .5 - y0, u = px * ux + py * uy, v = -px * uy + py * ux
        if (u < 0 || u > L.len) continue
        const vv = v - L.side * L.droop * Math.pow(u / L.len, 2) * L.len * .3
        const w = L.wid * Math.pow(Math.sin(Math.PI * u / L.len), .8)
        if (Math.abs(vv) > w) continue
        const lower = vv * L.side > 0
        put(x, y, Math.abs(vv) < .55 && u > 1 && u < L.len - 1.5 ? P.stemDark : lower ? (Math.abs(vv) > w - .9 ? P.stemDark : P.stem) : P.leafLight)
      }
    }
    for (let y = 0; y < H; y++) {
      const x0 = Math.round(X(1 - y / (H - 1)) - sw / 2)
      for (let i = 0; i < sw; i++) put(x0 + i, y, i === 0 ? P.stemLight : i === sw - 1 ? P.stemDark : P.stem)
    }
    return X(1)
  }

  // ---------- soil: a sparse row of grass, then a few rows of crumbly browns; `fade` thins the ends out
  const drawSoil = (cv, cols, rows, px, seed, fade) => {
    cv.width = cols; cv.height = rows; cv.style.width = cols * px + 'px'; cv.style.height = rows * px + 'px'
    const g = cv.getContext('2d'), r = rng(seed)
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const keep = fade ? Math.min(1, Math.min(x + 1, cols - x) / (cols * .2)) : 1
      if (r() > keep - (y === 0 ? .55 : 0)) continue
      const q = r()
      g.fillStyle = y === 0 ? (q < .5 ? P.stemLight : P.stem) : y === 1 ? (q < .35 ? P.stem : q < .55 ? P.soilLight : P.soil) : (q < .15 ? P.soilDark : q < .35 ? P.soilLight : P.soil)
      g.fillRect(x, y, 1, 1)
    }
  }

  // ---------- one sunflower (head + stem) in a host element
  const flowers = []
  class Flower {
    constructor(host, o) {
      this.host = host; this.o = o; this.yaw = 0; this.pitch = 0; this.vis = true; this.k = {}
      host.innerHTML = ''
      this.stem = document.createElement('canvas'); this.stem.className = 'sf-stem'
      this.head = document.createElement('canvas'); this.head.className = 'sf-head'
      host.append(this.stem, this.head)
      this.resize(o)
      flowers.push(this)
    }
    resize(o) {
      this.o = o; this.k = {}
      const { N, px, W, H } = o, lift = Math.ceil(N / 2) + 2
      this.host.style.width = W * px + 'px'; this.host.style.height = (H + lift) * px + 'px'
      Object.assign(this.stem.style, { width: W * px + 'px', height: H * px + 'px', left: 0, bottom: 0 })
      Object.assign(this.head.style, { width: N * px + 'px', height: N * px + 'px' })
      this.head.width = this.head.height = N
      this.apply()
    }
    apply() {
      const o = this.o, ox = Math.round(this.yaw * o.maxO), oy = Math.round(this.pitch * o.maxO * .7), bend = Math.round(this.yaw * o.maxBend)
      if (bend !== this.k.bend) { this.k.bend = bend; this.head.style.left = Math.round(drawStem(this.stem, o, bend) - o.N / 2) * o.px + 'px' }
      if (ox !== this.k.ox || oy !== this.k.oy) {
        this.k.ox = ox; this.k.oy = oy
        const g = this.head.getContext('2d'); g.clearRect(0, 0, o.N, o.N); g.drawImage(headSprite(o.N, ox, oy), 0, 0)
      }
      this.head.style.transform = `rotate(${(this.yaw * MAXROLL).toFixed(2)}deg) scaleX(${(1 - .1 * Math.abs(this.yaw)).toFixed(3)})`
    }
  }

  // ---------- build: hero, mini, field
  const narrow = () => innerWidth < 900
  const heroOpts = () => {
    const px = innerWidth >= 1100 ? 6 : innerWidth >= 900 ? 5 : 3
    return { N: 45, px, W: 40, H: narrow() ? 44 : 56, sw: 3, amp: 2.2, phase: .08, maxO: 3, maxBend: 3,
      leaves: [{ t: .3, side: -1, len: 16, wid: 5, up: .45, droop: 1.2 }, { t: .6, side: 1, len: 13, wid: 4.2, up: .4, droop: 1.2 }] }
  }
  const miniOpts = () => ({ N: 21, px: narrow() ? 2 : 4, W: 20, H: 18, sw: 2, amp: .8, phase: .3, maxO: 1, maxBend: 1,
    leaves: [{ t: .42, side: -1, len: 6, wid: 2.2, up: .5, droop: 1 }] })
  const hero = new Flower($('sf-hero'), heroOpts())
  const mini = new Flower($('sf-mini'), miniOpts())
  const placeSoil = () => {
    const h = hero.o, m = mini.o
    drawSoil($('soil-hero'), 64, 4, h.px, 11, true); $('soil-hero').style.marginTop = -2 * h.px + 'px'
    drawSoil($('soil-mini'), 13, 3, m.px, 5, true); $('soil-mini').style.marginTop = -2 * m.px + 'px'
  }
  placeSoil()

  const bed = $('field-bed')
  let field = []
  const buildField = () => {
    for (const f of field) flowers.splice(flowers.indexOf(f), 1)
    bed.innerHTML = ''; field = []
    const w = bed.clientWidth, px = narrow() ? 2 : 3, r = rng(7), rows = 5
    const soil = document.createElement('canvas'); soil.className = 'soil'; bed.append(soil)
    drawSoil(soil, Math.ceil(w / px), rows, px, 3, false)
    const n = Math.max(5, Math.min(13, Math.round(w / 110)))
    for (let i = 0; i < n; i++) {
      const H = narrow() ? 14 + Math.floor(r() * 12) : 16 + Math.floor(r() * 18), side = r() < .5 ? -1 : 1
      const o = { N: 21, px, W: 20, H, sw: 2, amp: .6 + r() * 1.2, phase: r(), maxO: 1, maxBend: 2,
        leaves: H > 22 ? [{ t: .3, side, len: 6, wid: 2.2, up: .5, droop: 1 }, { t: .55, side: -side, len: 5, wid: 2, up: .45, droop: 1 }] : [{ t: .4, side, len: 5, wid: 2, up: .5, droop: 1 }] }
      const host = document.createElement('div'); host.className = 'sf-host'; bed.append(host)
      const f = new Flower(host, o)
      const x = (i + .5) / n * w + (r() - .5) * (w / n) * .45
      host.style.left = Math.round(x - o.W * px / 2) + 'px'; host.style.bottom = (rows - 2) * px + 'px'
      field.push(f)
      if (io) io.observe(host)
    }
    bed.append(soil) // soil in front of the stems
  }

  // ---------- where to look
  let tx = innerWidth / 2, ty = innerHeight / 2, last = -1e9, held = false, hoverCard = null, focusCard = null
  const cardSel = '.pj, .recent li[data-open], #intro a[data-open]'
  const aim = (f) => {
    if (FACE !== null) return [FACE, 0, false]
    if (REDUCE) return [0, 0, false]
    const c = (hoverCard && hoverCard.isConnected && hoverCard) || (focusCard && focusCard.isConnected && focusCard)
    let x, y
    if (c) { const r = c.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2 }
    else if (held || performance.now() - last < IDLE) { x = tx; y = ty }
    else return [0, 0, true] // idle: drift back to face the visitor
    const h = f.head.getBoundingClientRect()
    return [Math.tanh((x - h.left - h.width / 2) / 340), Math.tanh((y - h.top - h.height / 2) / 420), false]
  }

  // ---------- the corner flower shows once the hero is gone and hides again at the field
  const miniBtn = $('mini'), stage = $('stage'), foot = $('field')
  const updateMini = () => {
    const on = stage.getBoundingClientRect().bottom < 40 && foot.getBoundingClientRect().top > innerHeight - 60
    miniBtn.classList.toggle('on', on)
  }
  miniBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: REDUCE ? 'auto' : 'smooth' }))

  // ---------- motion
  let raf = 0
  const frame = () => {
    raf = 0; let moving = false
    for (const f of flowers) {
      if (!f.vis) continue
      const [a, b, idle] = aim(f), k = idle ? .022 : .085
      f.yaw += (a - f.yaw) * k; f.pitch += (b - f.pitch) * k
      if (Math.abs(a - f.yaw) > .002 || Math.abs(b - f.pitch) > .002) moving = true
      f.apply()
    }
    if (moving || held || performance.now() - last < IDLE + 120) raf = requestAnimationFrame(frame)
  }
  const wake = () => { if (!raf && !STILL && !REDUCE) raf = requestAnimationFrame(frame) }
  const settle = () => { for (const f of flowers) { const [a, b] = aim(f); f.yaw = a; f.pitch = b; f.apply() } }

  var io = !STILL && 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach((e) => { const f = flowers.find((x) => x.host === e.target); if (f) f.vis = e.isIntersecting }), { rootMargin: '80px' })
    : null
  if (io) { io.observe(hero.host); io.observe(mini.host) }
  buildField()

  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; tx = e.clientX; ty = e.clientY; last = performance.now(); held = false; wake() }, { passive: true })
  addEventListener('pointerdown', (e) => { tx = e.clientX; ty = e.clientY; last = performance.now(); held = e.pointerType !== 'mouse'; wake() }, { passive: true })
  document.documentElement.addEventListener('mouseleave', () => { last = -1e9; hoverCard = null; wake() })
  document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') { hoverCard = e.target.closest?.(cardSel) || null; wake() } })
  document.addEventListener('focusin', (e) => { focusCard = e.target.matches?.(cardSel) && e.target.matches(':focus-visible') ? e.target : null; wake() })
  document.addEventListener('focusout', () => { focusCard = null; wake() })
  addEventListener('scroll', () => { updateMini(); wake() }, { passive: true })

  let lastW = innerWidth, rt = 0
  addEventListener('resize', () => {
    clearTimeout(rt)
    rt = setTimeout(() => {
      hero.resize(heroOpts()); mini.resize(miniOpts()); placeSoil()
      if (innerWidth !== lastW) { lastW = innerWidth; buildField() }
      STILL || REDUCE ? settle() : wake(); updateMini()
    }, 120)
  })

  settle(); updateMini()
  if (STILL) setInterval(() => { settle(); updateMini() }, 200) // screenshots scroll the page from outside
})()
