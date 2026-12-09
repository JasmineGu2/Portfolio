// opening-git-v9: "ink garden" take on opening-git-v3. Each git step is drawn as one continuous fine ink line (branch ->
// fern frond, commit -> calla lily, merge -> wild rose, live -> peony), then one flat colour floods in under it; the thin
// ink roots under the soil are the git graph. Everything is a function
// of time t, so replay and ?t=<seconds> (freeze, for screenshots) are free. Copy: content/opening-git.md.
(async () => {
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const md = (await get('/content/opening-git.md')).replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const ui = {}, steps = []; let sec = null, st = null
  for (const l of md.split(/\r?\n/)) {
    let m
    if ((m = l.match(/^# (.+)$/))) { sec = m[1].trim(); continue }
    if ((m = l.match(/^## (.+)$/))) { st = { id: m[1].trim() }; steps.push(st); continue }
    if ((m = l.match(/^([A-Za-z]+): (.+)$/))) { if (sec === 'UI') ui[m[1].toLowerCase()] = m[2].trim(); else if (st) st[m[1].toLowerCase()] = m[2].trim() }
  }
  const S = Object.fromEntries(steps.map((s) => [s.id, s]))
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')
  const at = (ago) => new Date(Date.now() - (+ago || 0) * 60000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

  const $ = (id) => document.getElementById(id)
  const NS = 'http://www.w3.org/2000/svg'
  const q = new URLSearchParams(location.search)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const freeze = q.get('t')
  const swayOn = freeze == null && !reduce

  // ---- Geometry (world units; soil line at y = 0, up is negative; roots run under the soil)
  const A = 0, C = 170, B = 340, L = 520, MID = 260
  const RY = 44, DIP = 78 // main root depth, branch root depth
  const H = { A: 22, C: 128, B: 150, L: 186 } // stem heights (the fern's is just its stipe; the frond is its head)
  const TOP = { A: -140, C: -228, B: -226, L: -282 } // pill anchors, a little above each finished flower
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }
  const set = (e, attrs) => { for (const k in attrs) e.setAttribute(k, attrs[k]) }

  // soil: one fine, slightly uneven ink line and a few grain ticks
  let sd = 'M -1400 0'; for (let x = -1400; x <= 1800; x += 40) sd += ` Q ${x + 20} ${Math.sin(x * .07) * 1.4} ${x + 40} 0`
  $('soilLine').setAttribute('d', sd)
  for (const [x, y, w] of [[-180, 18, 7], [-60, 96, 5], [90, 28, 4], [250, 108, 7], [300, 20, 4], [430, 100, 5], [470, 24, 3], [640, 70, 7], [700, 26, 4], [-250, 64, 5]])
    el('path', { class: 'grain', d: `M ${x} ${y} q ${w / 2} -2 ${w} 0` }, $('pebbles'))

  // roots (the git graph), thin ink
  $('rail0').setAttribute('d', `M ${A - 900} ${RY} L ${A - 6} ${RY}`)
  $('rail1').setAttribute('d', `M ${A + 6} ${RY} L ${B - 6} ${RY}`)
  $('br').setAttribute('d', `M ${A + 6} ${RY} C ${A + 42} ${RY} ${A + 42} ${DIP} ${A + 76} ${DIP} L ${C - 6} ${DIP}`)
  $('mg').setAttribute('d', `M ${C + 6} ${DIP} L ${B - 76} ${DIP} C ${B - 42} ${DIP} ${B - 42} ${RY} ${B - 6} ${RY}`)
  $('go').setAttribute('d', `M ${B + 6} ${RY} L ${L - 7} ${RY}`)
  const tap = (x, y0) => el('path', { class: 'tap', d: `M ${x} ${y0} L ${x} 1` }, $('taps'))
  const taps = { A: tap(A, RY - 6), C: tap(C, DIP - 6), B: tap(B, RY - 6), L: tap(L, RY - 7) }

  // root nodes: open ink circles, the commit and merge get their flower's colour, live a lilac ring
  const nodeG = (x, y) => { const g = el('g', { transform: `translate(${x} ${y})` }, $('nodes')); return el('g', {}, g) }
  const nA = nodeG(A, RY); el('circle', { class: 'halo', r: 5 }, nA); el('circle', { class: 'dot', r: 4.5 }, nA)
  const nC = nodeG(C, DIP); el('circle', { class: 'halo', r: 5.5, style: 'fill: var(--coral)' }, nC)
  const nB = nodeG(B, RY); el('circle', { class: 'halo', r: 5.5, style: 'fill: var(--butter)' }, nB)
  const nL = nodeG(L, RY); el('circle', { class: 'ring', r: 7 }, nL)
  const headG = el('circle', { class: 'glow', r: 6 }, $('nodes')), headD = el('circle', { class: 'cdot', r: 2.2 }, $('nodes'))

  // timestamps sit just under the soil line, under each flower
  const label = (x, text, cls = '') => { const e = el('text', { class: 'tm ' + cls, x, y: 25 }, $('nodes')); e.textContent = text; return e }
  const tA = label(A, at(S.branch?.ago)), tC = label(C, at(S.commit?.ago)), tB = label(B, at(S.merge?.ago)), tL = label(L, at(S.live?.ago), 'g')

  // ---- Plants. Each is ONE continuous ink path (stem, leaf loops, then the flower's contour) drawn like a pen,
  // with a flat colour shape under it that floods in (a growing clip circle) once the line lands. The colour is set
  // a few units off the line, like a cut-paper shape slightly out of register.
  const f2 = (n) => Math.round(n * 100) / 100
  const Pen = () => {
    const d = [], p = { tf: (x, y) => [x, y] }
    const P = (x, y) => p.tf(x, y).map(f2).join(' ')
    p.M = (x, y) => d.push('M ' + P(x, y)); p.L = (x, y) => d.push('L ' + P(x, y))
    p.C = (a, b, c, e, g, h) => d.push(`C ${P(a, b)} ${P(c, e)} ${P(g, h)}`)
    p.s = () => d.join(' ')
    return p
  }
  // both pens at once (the ink line and the colour shape share a contour)
  const both = (a, b) => ({ L: (...v) => { a.L(...v); b.L(...v) }, C: (...v) => { a.C(...v); b.C(...v) } })
  const LEAF = [[12, -9, 29, -10, 42, -1], [29, 6, 12, 6, 0, 0]] // a loop out and back to where it left the stem

  let clipN = 0
  const plant = ({ x, h, bend, leaves, head, color, fc, fr, off = [3, -2] }) => {
    const g = el('g', {}, $('plants'))
    const lg = el('g', { transform: `translate(${x} 0)` }, g)
    const id = 'flood' + clipN++
    const cp = el('clipPath', { id }, $('defs')), cc = el('circle', { cx: fc[0], cy: fc[1] - h, r: 0 }, cp)
    const fg = el('g', { 'clip-path': `url(#${id})` }, lg)
    const fill = el('path', { fill: color, transform: `translate(${off[0]} ${off[1]})` }, fg)
    const line = el('path', { class: 'ink' }, lg)
    const nib = el('circle', { class: 'nib', r: 1.9 }, lg)
    const pen = Pen(), fp = Pen()
    const bz = (u) => { const v = 1 - u; return [3 * v * v * u * bend - 3 * v * u * u * bend, -(3 * v * v * u * .35 + 3 * v * u * u * .7 + u * u * u) * h] }
    pen.M(0, 0)
    const ls = [...leaves].sort((a, b) => a.u - b.u); let li = 0
    for (let i = 1; i <= 40; i++) {
      const u = i / 40
      while (li < ls.length && ls[li].u <= u) {
        const { u: lu, a, s, side } = ls[li++], [ox, oy] = bz(lu), r = a * Math.PI / 180
        pen.L(ox, oy)
        pen.tf = (px, py) => { const X = (Math.cos(r) * px - Math.sin(r) * py) * s, Y = (Math.sin(r) * px + Math.cos(r) * py) * s; return [ox + side * X, oy + Y] }
        for (const c of LEAF) pen.C(...c)
        pen.tf = (px, py) => [px, py]
      }
      pen.L(...bz(u))
    }
    pen.tf = fp.tf = (px, py) => [px, py - h]
    head(pen, fp)
    line.setAttribute('d', pen.s()); fill.setAttribute('d', fp.s())
    const n = line.getTotalLength(); line.style.strokeDasharray = n
    return { x, h, g, lg, line, n, nib, cc, fr }
  }

  // branch: a fern frond. Left edge climbs leaflet by leaflet, curls over the tip, comes down the right edge
  // (leaflets offset half a step), then the midrib runs back up the middle.
  const fern = (pen, fp) => {
    const xr = (y) => -6 * Math.pow(-y / 92, 2), B2 = both(pen, fp), n = 7
    fp.M(0, 0)
    for (let j = 0; j < n; j++) {
      const yb = -j * 10.5, yt = yb - 10.5, w = 25 - j * 2.9, tx = xr(yb) - w, ty = yb - w * .55
      B2.C(xr(yb) - w * .3, yb + 5, tx + w * .05, ty + 6, tx, ty)
      B2.C(tx + w * .1, ty - 4, xr(yt) - w * .45, yt - 1, xr(yt), yt)
    }
    const y0 = -n * 10.5, yT = -94, y1 = y0 - 4
    B2.C(xr(y0) - 4, y0 - 6, xr(yT) - 3, yT + 6, xr(yT), yT)
    B2.C(xr(yT) + 3, yT + 6, xr(y1) + 4, y1 - 4, xr(y1), y1)
    for (let j = n - 1; j >= 0; j--) {
      const yb = -j * 10.5 - 4, yt = yb - 10.5, w = 23 - j * 2.7, tx = xr(yb) + w, ty = yb - w * .55
      B2.C(xr(yt) + w * .45, yt - 1, tx - w * .1, ty - 4, tx, ty)
      B2.C(tx - w * .05, ty + 6, xr(yb) + w * .3, yb + 5, xr(yb), yb)
    }
    B2.L(0, 0)
    for (let y = -6; y >= -88; y -= 6) pen.L(xr(y), y)
  }

  // commit: a calla lily. Left side of the spathe, over the back lip to the pointed tip, down the right side,
  // then up into the throat for the spadix.
  const calla = (pen, fp) => {
    const k = .98, t = pen.tf, sc = (px, py) => t(px * k, py * k)
    pen.tf = fp.tf = sc
    const B2 = both(pen, fp); fp.M(0, 0)
    B2.C(-13, -8, -21, -27, -17, -48)
    B2.C(-14, -60, 4, -62, 16, -66)
    B2.C(25, -69, 29, -76, 34, -86)
    B2.C(27, -70, 21, -60, 15, -51)
    B2.C(13, -30, 8, -10, 0, 0)
    pen.C(-12, -44, 2, -49, 15, -51) // the front rim of the opening
    pen.C(10, -46, 6, -42, 4, -36)
    pen.C(2, -26, 1, -14, 2, -6)
  }

  // merge: a wild rose seen face on. Five notched petals around, then a spiral of stamens in the middle.
  const rose = (pen, fp) => {
    const cy = -27, R = 27, P = (r, a) => [r * Math.cos(a), cy + r * Math.sin(a)], D = Math.PI * 2 / 5, a0 = Math.PI / 2
    const B2 = both(pen, fp)
    pen.L(...P(R * .62, a0)); fp.M(...P(R * .62, a0))
    for (let i = 0; i < 5; i++) {
      const a = a0 + i * D, m = a + D / 2, b = a + D
      B2.C(...P(R * 1.02, a + D * .02), ...P(R * 1.18, a + D * .28), ...P(R * .9, m))
      B2.C(...P(R * 1.18, m + D * .22), ...P(R * 1.02, b - D * .02), ...P(R * .62, b))
    }
    // into the heart: a small spiral
    for (let i = 0; i <= 56; i++) { const th = a0 + i * .22, r = R * .55 * (1 - i / 62); pen.L(...P(r, th)) }
  }

  // live: a big peony. A ruffled outer contour, then the line spirals inward through scalloped petals to the heart.
  const peony = (pen, fp) => {
    const cy = -44, rx = 56, ry = 42, P = (r, a) => [rx * r * Math.cos(a), cy + ry * r * Math.sin(a)]
    const B2 = both(pen, fp), N = 13, a0 = Math.PI / 2, D = Math.PI * 2 / N
    const bulge = [1.16, 1.22, 1.12, 1.2, 1.14, 1.24, 1.13, 1.21, 1.15, 1.22, 1.12, 1.19, 1.15]
    pen.L(...P(1, a0)); fp.M(...P(1, a0))
    for (let i = 0; i < N; i++) {
      const a = a0 + i * D, b = a + D, q = bulge[i]
      B2.C(...P(q, a + D * .18), ...P(q, b - D * .18), ...P(1, b))
    }
    // the inner petals: one spiral, scalloped (each turn has fewer, smaller ruffles)
    const turns = 1.9, steps = 260
    for (let i = 0; i <= steps; i++) {
      const u = i / steps, th = a0 - u * turns * Math.PI * 2, r0 = .8 * (1 - u * .74)
      const sc = 1 - (.09 + .05 * (1 - u)) * Math.abs(Math.sin(th * (6 - u * 3)))
      pen.L(...P(r0 * sc, th))
    }
  }

  const pA = plant({ x: A, h: H.A, bend: 2, leaves: [], head: fern, color: 'var(--sage)', fc: [0, -46], fr: 80 })
  const pC = plant({ x: C, h: H.C, bend: 5, leaves: [{ u: .2, a: -58, s: 1.25, side: 1 }, { u: .38, a: -50, s: 1, side: -1 }], head: calla, color: 'var(--coral)', fc: [6, -36], fr: 70 })
  const pB = plant({ x: B, h: H.B, bend: -5, leaves: [{ u: .24, a: -42, s: .95, side: -1 }, { u: .46, a: -40, s: .85, side: 1 }], head: rose, color: 'var(--butter)', fc: [0, -27], fr: 46 })
  const pL = plant({ x: L, h: H.L, bend: 7, leaves: [{ u: .16, a: -38, s: 1.35, side: -1 }, { u: .34, a: -42, s: 1.3, side: 1 }, { u: .54, a: -36, s: 1, side: -1 }], head: peony, color: 'var(--lilac)', fc: [0, -44], fr: 82, off: [4, -3] })
  const core = el('circle', { cx: 0, cy: -44 - H.L, r: 6, fill: 'none' }, pL.lg)
  const plants = [pA, pC, pB, pL]

  // dash-drawn paths
  const dash = (p) => { const n = p.getTotalLength(); p.style.strokeDasharray = n; return n }
  const lens = new Map([...['rail0', 'rail1', 'br', 'mg', 'go'].map((id) => [$(id), dash($(id))]), ...plants.map((p) => [p.line, p.n])])
  const draw = (p, f) => { const n = lens.get(p); p.style.strokeDashoffset = n * (1 - clamp(f)) }

  // ---- Timeline helpers
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
  const span = (t, a, b) => ease((t - a) / (b - a))
  const pop = (t, a, d = .4) => { const x = clamp((t - a) / d); return x === 0 ? 0 : 1 + Math.sin(x * Math.PI) * .25 * (1 - x) }
  const scale = (e, s) => { e.setAttribute('transform', `scale(${s})`); e.style.opacity = s > 0 ? 1 : 0 }
  const fadeIn = (e, t, a) => { e.style.opacity = clamp((t - a) / .4) }

  // per plant: the ink line draws over [t0, t1] (a nib rides its tip), the colour floods in over [f0, f1]
  const grow = (p, t, t0, t1, f0, f1) => {
    const f = clamp((t - t0) / (t1 - t0)), e = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2
    draw(p.line, e)
    p.nib.style.opacity = f > 0 && f < 1 ? 1 : 0
    if (f > 0 && f < 1) { const pt = p.line.getPointAtLength(p.n * e); set(p.nib, { cx: pt.x, cy: pt.y }) }
    p.cc.setAttribute('r', f2(p.fr * span(t, f0, f1)))
  }
  const sway = (p, t, done, amp, ph) => {
    const a = swayOn && t > done ? amp * clamp((t - done) / 1.2) * Math.sin(t * 1.25 + ph) : 0
    p.g.setAttribute('transform', `rotate(${a.toFixed(3)} ${p.x} 0)`)
  }

  // Pill states: [from t, step id, done?, anchor x, anchor y (top of the flower), dot class]
  const states = [
    [0, 'branch', false, A, -6, ''], [1.05, 'branch', true, A, TOP.A, ''],
    [2.0, 'commit', false, A, TOP.A, 'p'], [3.4, 'commit', true, C, TOP.C, 'p'],
    [4.4, 'merge', false, C, TOP.C, 'g'], [5.5, 'merge', true, B, TOP.B, 'g'],
    [6.4, 'live', false, B, TOP.B, ''], [7.55, 'live', true, L, TOP.L, ''],
  ]
  const END = 8.6
  let shown = -1, pillX = A, pillY = -6, camX = MID
  const pill = $('pill'), tx = $('tx')
  const setPill = (i) => {
    const [, id, done, , , dot] = states[i], s = S[id] || {}
    const old = tx.querySelector('span:not(.out)')
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 380) }
    const n = document.createElement('span'); n.className = 'in ' + (done ? '' : 'pend'); n.innerHTML = rich(done ? s.done : s.doing)
    tx.appendChild(n)
    $('pd').className = 'd ' + dot
    pill.classList.toggle('live', id === 'live' && done)
    $('diff').classList.toggle('on', i >= 3)
  }
  $('add').textContent = ui.added || ''; $('rem').textContent = (ui.removed || '').replace('-', '−')

  // ---- Frame
  let k = 1, cx = 0, cy = 0
  const layout = () => { k = Math.min(innerWidth / 820, innerHeight / 470, 1.6); cx = innerWidth / 2; cy = innerHeight * .73 }
  addEventListener('resize', layout); layout()
  const frame = (t, dt) => {
    $('soilLine').style.opacity = $('soil').style.opacity = .4 + .6 * clamp(t / .5)
    // branch: root to A, fern frond
    draw($('rail0'), span(t, 0, .7)); scale(nA, pop(t, .65, .35)); fadeIn(taps.A, t, .62)
    grow(pA, t, .72, 1.35, 1.3, 1.75); fadeIn(tA, t, 1.0)
    // commit: branch root dips to C, calla lily
    draw($('br'), span(t, 2.15, 3.0)); draw($('rail1'), t < 4.5 ? span(t, 2.15, 3.0) * .5 : .5 + span(t, 4.55, 5.1) * .5)
    scale(nC, pop(t, 2.98, .35)); fadeIn(taps.C, t, 2.92)
    grow(pC, t, 2.98, 3.5, 3.45, 3.9); fadeIn(tC, t, 3.4)
    // merge: branch root rejoins at B, wild rose
    draw($('mg'), span(t, 4.55, 5.1)); scale(nB, pop(t, 5.08, .35)); fadeIn(taps.B, t, 5.0)
    grow(pB, t, 5.06, 5.6, 5.55, 6.0); fadeIn(tB, t, 5.5)
    // live: root to L, the peony is drawn last, biggest, and floods lilac
    draw($('go'), span(t, 6.55, 7.0)); scale(nL, pop(t, 6.98, .35)); fadeIn(taps.L, t, 6.95)
    grow(pL, t, 7.0, 7.95, 7.9, 8.45); fadeIn(tL, t, 7.55)
    sway(pA, t, 1.8, 2.2, 0); sway(pC, t, 4.0, 1.6, 1.7); sway(pB, t, 6.1, 1.4, 3.1); sway(pL, t, 8.5, 1.0, 4.4)
    // glowing head that leads whichever root is drawing
    let hd = null
    if (t > 2.15 && t < 3.0) hd = [$('br'), span(t, 2.15, 3.0), 'p']
    else if (t > 4.55 && t < 5.1) hd = [$('mg'), span(t, 4.55, 5.1), 'p']
    else if (t > 6.55 && t < 7.0) hd = [$('go'), span(t, 6.55, 7.0), 'g']
    headD.style.opacity = headG.style.opacity = hd ? 1 : 0
    if (hd) {
      const pt = hd[0].getPointAtLength(lens.get(hd[0]) * hd[1])
      for (const c of [headD, headG]) { c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y) }
      headD.setAttribute('class', hd[2] === 'g' ? 'gdot' : 'cdot'); headG.setAttribute('class', hd[2] === 'g' ? 'gglow' : 'glow')
    }
    // camera: the bed fits, so it only leans a little toward the newest flower and drifts
    const i = states.reduce((a, s, j) => (t >= s[0] ? j : a), 0)
    const a = dt == null ? 1 : 1 - Math.pow(.003, dt)
    const target = MID + (states[i][3] - MID) * .12 + Math.sin(t * .4) * 5
    camX += (target - camX) * a
    pillX += (states[i][3] - pillX) * a
    pillY += (states[i][4] - pillY) * a
    $('cam').setAttribute('transform', `translate(${cx - camX * k} ${cy}) scale(${k})`)
    pill.style.fontSize = 15 * Math.min(Math.max(k, .85), 1.25) + 'px'
    if (i !== shown) { shown = i; setPill(i) }
    // keep the pill on screen; its pointer still points at the flower
    const ax = cx + (pillX - camX) * k, w = pill.offsetWidth, m = 12
    const left = Math.max(w / 2 + m, Math.min(innerWidth - w / 2 - m, ax))
    pill.style.left = left + 'px'
    pill.style.top = Math.max(cy + pillY * k - 10, pill.offsetHeight + m) + 'px'
    pill.style.setProperty('--px', Math.max(18, Math.min(w - 18, ax - left + w / 2)) + 'px')
    return t >= END
  }

  // ---- Play
  // Played inside Desktop v1 (macbook-desktop-v1 shows it in an overlay): hand back to the page instead of navigating
  function leave() { if (window.parent !== window) window.parent.postMessage('intro-done', location.origin); else location.href = ui.next || '/' }
  const next = () => {
    if (q.get('stay')) return
    const r = core.getBoundingClientRect(), w = $('wipe')
    w.style.left = r.left + r.width / 2 + 'px'; w.style.top = r.top + r.height / 2 + 'px'
    w.style.setProperty('--s', Math.hypot(innerWidth, innerHeight) / 12 + 2)
    w.classList.add('go')
    setTimeout(leave, 1150)
  }
  let raf = 0, t0 = 0, last = 0, done = false
  const run = () => {
    cancelAnimationFrame(raf); done = false; shown = -1; tx.innerHTML = ''; camX = MID; pillX = A; pillY = -6
    t0 = performance.now(); last = t0
    const loop = (now) => {
      const t = (now - t0) / 1000, end = frame(t, (now - last) / 1000); last = now
      if (end && !done) { done = true; setTimeout(next, 500) }
      if (!end || swayOn) raf = requestAnimationFrame(loop) // keep swaying while held (?stay=1)
    }
    raf = requestAnimationFrame(loop)
  }
  $('replay').textContent = ui.replay || ''; $('skip').textContent = ui.skip || ''
  $('replay').onclick = () => { $('wipe').classList.remove('go'); run() }
  $('skip').onclick = leave

  if (freeze != null || reduce) {
    document.body.classList.add('still')
    const T = freeze != null ? +freeze : END
    for (let x = 0; x <= T; x += 1 / 60) frame(x, 1 / 60) // settle the camera as if it had played
    frame(T, 1)
  } else run()
})()
