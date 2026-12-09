// opening-git-v4 "Pressed flowers": opening-git-v1's git graph (same geometry and timing) drawn as a botanical ink
// sketch. Nodes are pressed flowers, the branch is a leafy stem, the commit a lavender sprig, "live" a buttercup daisy
// that blooms open. Everything is a function of time t, so replay and ?t=<seconds> (freeze) are free.
// Copy: content/opening-git.md. All art is drawn here in code.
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
  const stay = !!q.get('stay')
  // seeded random, so every frame (and every reload) draws the same flowers
  let seed = 20261209
  const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  const jit = (a) => (rnd() * 2 - 1) * a

  // ---- Geometry (v1's world units; main line at y = 0, branch at y = -60)
  const A = 0, C = 230, B = 370, L = 590
  $('rail0').setAttribute('d', `M ${A - 520} 0 L ${A - 12} 0`)
  $('rail1').setAttribute('d', `M ${A + 14} 0 L ${B - 16} 0`)
  $('br').setAttribute('d', `M ${A + 14} 0 C ${A + 44} 0 ${A + 44} -60 ${A + 76} -60 L ${C - 10} -60`)
  $('mg').setAttribute('d', `M ${C + 10} -60 L ${C + 72} -60 C ${C + 104} -60 ${C + 104} 0 ${B - 16} 0`)
  $('go').setAttribute('d', `M ${B + 16} 0 L ${L - 16} 0`)
  // hand-drawn wobble: resample each line and nudge it sideways with slow, layered sines (no filter, so no tearing)
  for (const id of ['rail0', 'rail1', 'br', 'mg', 'go']) {
    const p = $(id), n = p.getTotalLength(), ph = rnd() * 9, pts = []
    for (let d = 0; d <= n; d += Math.min(5, n)) {
      const a = p.getPointAtLength(d), b = p.getPointAtLength(Math.min(n, d + .5)), c = p.getPointAtLength(Math.max(0, d - .5))
      const tx = b.x - c.x, ty = b.y - c.y, m = Math.hypot(tx, ty) || 1, fade = Math.min(1, d / 6, (n - d) / 6)
      const o = (Math.sin(d * .045 + ph) * .55 + Math.sin(d * .13 + ph * 2) * .3 + Math.sin(d * .31 + ph * 3) * .12) * fade
      pts.push([a.x - ty / m * o, a.y + tx / m * o])
    }
    p.setAttribute('d', 'M ' + pts.map((q) => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join(' L '))
  }
  const el = (tag, attrs, parent = $('nodes')) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }

  // ---- Botanical pieces
  const petalD = (l, w, tip = .92) => `M0 0 C ${w} ${-l * .3} ${w * 1.05} ${-l * tip} 0 ${-l} C ${-w * 1.05} ${-l * tip} ${-w} ${-l * .3} 0 0 Z`
  // A petal in three layers: the faint pressed stain, the watercolour wash, and a slightly misregistered ink outline
  const petal = (parent, d, fill, edge) => {
    el('path', { d, fill: 'rgba(110,80,45,.16)', transform: 'translate(.9 1.3)', filter: 'url(#press)' }, parent)
    el('path', { d, fill, 'fill-opacity': .6, stroke: edge, 'stroke-opacity': .55, 'stroke-width': .7, filter: 'url(#wash)' }, parent)
    el('path', { d, fill: 'none', stroke: '#4a3829', 'stroke-opacity': .75, 'stroke-width': .55, transform: `translate(${jit(.5)} ${jit(.5)}) rotate(${jit(3)})` }, parent)
  }
  // Outer group places + rotates; inner group is what presses in (CSS transform would override a transform attribute)
  const place = (x, y, rot) => { const g = el('g', { transform: `translate(${x} ${y}) rotate(${rot})` }); return el('g', {}, g) }
  const flower = (x, y, { n, l, w, fill, edge, core, rot }) => {
    const i = place(x, y, rot), petals = []
    for (let p = 0; p < n; p++) {
      const g = el('g', {}, i), a = p * 360 / n + jit(8)
      g.dataset.a = a; g.setAttribute('transform', `rotate(${a})`)
      petal(g, petalD(l * (1 + jit(.1)), w * (1 + jit(.12))), fill, edge); petals.push(g)
    }
    el('circle', { r: l * .26, fill: core, 'fill-opacity': .85, filter: 'url(#wash)' }, i)
    el('circle', { r: l * .26, fill: 'none', stroke: '#4a3829', 'stroke-width': .5, 'stroke-opacity': .7 }, i)
    for (let d = 0; d < 6; d++) { const a = rnd() * 6.28, r = rnd() * l * .17; el('circle', { cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: .55, fill: '#4a3829', 'fill-opacity': .6 }, i) }
    return { g: i, petals }
  }
  const leaf = (x, y, ang, s, parent = $('leaves')) => {
    const o = el('g', { transform: `translate(${x} ${y}) rotate(${ang})` }, parent), g = el('g', {}, o)
    const d = `M0 0 C ${s * .3} ${-s * .32} ${s * .72} ${-s * .34} ${s} 0 C ${s * .72} ${s * .3} ${s * .3} ${s * .26} 0 0 Z`
    el('path', { d, fill: 'rgba(110,80,45,.14)', transform: 'translate(.8 1.1)', filter: 'url(#press)' }, g)
    el('path', { d, fill: '#a7b88a', 'fill-opacity': .62, stroke: '#7d9163', 'stroke-opacity': .5, 'stroke-width': .6, filter: 'url(#wash)' }, g)
    el('path', { d, fill: 'none', stroke: '#5d5a36', 'stroke-width': .55, 'stroke-opacity': .85, transform: 'translate(.3 -.3)' }, g)
    el('path', { d: `M0 0 Q ${s * .5} ${-s * .04} ${s * .86} 0`, fill: 'none', stroke: '#5d5a36', 'stroke-width': .4, 'stroke-opacity': .7 }, g)
    return g
  }
  // Lavender sprig for the commit: a thin stem with paired buds, tilted
  const sprig = (x, y) => {
    const i = place(x, y, -16); i.parentNode.setAttribute('transform', i.parentNode.getAttribute('transform') + ' scale(1.8)')
    el('path', { d: 'M0.6 13 C 0.2 4 -0.4 -8 0.4 -22', fill: 'none', stroke: '#5d5a36', 'stroke-width': .9, 'stroke-linecap': 'round' }, i)
    for (let j = 0; j < 8; j++) {
      const by = 5 - j * 3.3, sc = 1 - j * .07
      for (const side of [-1, 1]) {
        if (j === 7 && side === 1) continue
        const bx = j === 7 ? 0 : side * 1.9 * sc, rot = j === 7 ? 0 : side * 28
        const d = `M0 ${2.9 * sc} C ${1.9 * sc} ${1.6 * sc} ${1.9 * sc} ${-1.8 * sc} 0 ${-3 * sc} C ${-1.9 * sc} ${-1.8 * sc} ${-1.9 * sc} ${1.6 * sc} 0 ${2.9 * sc} Z`
        const g = el('g', { transform: `translate(${bx + jit(.3)} ${by}) rotate(${rot + jit(8)})` }, i)
        petal(g, d, j % 3 === 1 ? '#9b8cc4' : '#a99ccc', '#7c6aa8')
      }
    }
    // two tiny leaves at the base
    leaf(0.4, 9, -150, 6, i); leaf(0.6, 7, -30, 5.5, i)
    return i
  }

  const nA = flower(A, 0, { n: 5, l: 15, w: 8, fill: '#d9a1a3', edge: '#b77479', core: '#e9c96a', rot: -14 })
  const cS = sprig(C, -62)
  const nB = flower(B, 0, { n: 6, l: 14, w: 6.6, fill: '#b7a7d6', edge: '#8a78b8', core: '#f0dfa2', rot: 21 })
  const daisy = flower(L, 0, { n: 14, l: 21, w: 4.4, fill: '#e9c96a', edge: '#c49a2e', core: '#c98f2e', rot: 8 })
  // leaves along the stem: [path, fraction where it sprouts, side, size]
  const leafAt = [['br', .3, -1, 13], ['br', .5, 1, 11], ['br', .74, -1, 12], ['br', .88, 1, 9], ['mg', .18, 1, 11], ['mg', .42, -1, 13], ['mg', .62, 1, 10.5], ['mg', .84, -1, 11]].map(([id, f, side, s]) => {
    const p = $(id), n = p.getTotalLength(), a = p.getPointAtLength(n * f), b = p.getPointAtLength(n * f + 1)
    const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + side * 48
    return { id, f, g: leaf(a.x, a.y, ang, s) }
  })
  const nib = el('circle', { class: 'nib', r: 1.7 }), blot = el('circle', { class: 'nib', r: 3.6, 'fill-opacity': .18 })

  const label = (x, text, cls = '') => el('text', { class: 'tm ' + cls, x, y: 42 }).appendChild(document.createTextNode(text)).parentNode
  const tA = label(A, at(S.branch?.ago)), tC = label(C, at(S.commit?.ago)), tB = label(B, at(S.merge?.ago)), tL = label(L, at(S.live?.ago), 'g')
  const paths = ['rail0', 'rail1', 'br', 'mg', 'go'].map((id) => { const p = $(id), n = p.getTotalLength(); p.style.strokeDasharray = n + 2; return [id, p, n] })
  const prog = {}
  const draw = (id, f) => { const [, p, n] = paths.find((x) => x[0] === id); f = Math.max(0, Math.min(1, f)); prog[id] = f; p.style.strokeDashoffset = (n + 2) - n * f }

  // ---- Timeline helpers
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
  const out = (x) => 1 - Math.pow(1 - clamp(x), 3)
  const span = (t, a, b) => ease((t - a) / (b - a))
  const tf = (e, s, extra = '') => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; e.style.transform = `scale(${s})${extra}` }
  // pressed onto the page: drops from slightly above (bigger, faint) and settles flat
  const press = (e, t, a, d = .6) => { const x = out((t - a) / d); tf(e, 1.18 - .18 * x); e.style.opacity = x }
  const fadeIn = (e, t, a) => { e.style.opacity = clamp((t - a) / .4) }

  // Pill states: [from t, step id, done?, anchor x, dot class]  (same as v1)
  const states = [
    [0, 'branch', false, A, ''], [1.0, 'branch', true, A, ''],
    [2.0, 'commit', false, A, 'p'], [3.4, 'commit', true, C, 'p'],
    [4.4, 'merge', false, C, ''], [5.5, 'merge', true, B, ''],
    [6.4, 'live', false, B, 'g'], [7.5, 'live', true, L, 'g'],
  ]
  const END = 8.6, OUT = END + .5, BYE = OUT + 2.1
  let shown = -1, pillX = A, camX = A
  const pill = $('pill'), tx = $('tx')
  const setPill = (i) => {
    const [, id, done, , dot] = states[i], s = S[id] || {}
    const old = tx.querySelector('span:not(.out)')
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 380) }
    const n = document.createElement('span'); n.className = 'in ' + (done ? '' : 'pend'); n.innerHTML = rich(done ? s.done : s.doing)
    tx.appendChild(n)
    $('pd').className = 'd ' + dot
    pill.classList.toggle('live', id === 'live' && done)
    $('diff').classList.toggle('on', i >= 3)
  }
  $('add').textContent = ui.added || ''; $('rem').textContent = (ui.removed || '').replace('-', '−')

  // ---- Outro: loose petals lift off each flower and drift away on a breeze
  const drift = []
  for (const [x, y, fill, edge, n, l, w] of [[A, 0, '#d9a1a3', '#b77479', 6, 13, 7], [C, -70, '#a99ccc', '#7c6aa8', 6, 6, 3.6], [B, 0, '#b7a7d6', '#8a78b8', 6, 12, 6], [L, 0, '#e9c96a', '#c49a2e', 12, 19, 4.4]]) {
    for (let p = 0; p < n; p++) {
      const o = el('g', {}, $('drift')), g = el('g', {}, o)
      petal(g, petalD(l, w), fill, edge)
      drift.push({ o, x, y, dx: 60 + rnd() * 230, dy: -(50 + rnd() * 170), r0: rnd() * 360, spin: jit(260), ph: rnd() * 6.28, sway: 6 + rnd() * 10, delay: rnd() * .45 })
    }
  }

  // ---- Frame
  let k = 1, cx = 0, cy = 0
  const layout = () => { k = Math.min(innerWidth / 760, innerHeight / 420, 1.7); cx = innerWidth / 2; cy = innerHeight * .42 }
  addEventListener('resize', layout); layout()
  const frame = (t, dt) => {
    draw('rail0', span(t, 0, .9))
    press(nA.g, t, .95); fadeIn(tA, t, 1.0)
    draw('br', span(t, 2.15, 3.3)); draw('rail1', t < 4.5 ? span(t, 2.15, 3.3) * .62 : .62 + span(t, 4.55, 5.4) * .38)
    press(cS, t, 3.3); fadeIn(tC, t, 3.4)
    draw('mg', span(t, 4.55, 5.4)); press(nB.g, t, 5.4); fadeIn(tB, t, 5.5)
    draw('go', span(t, 6.55, 7.4)); fadeIn(tL, t, 7.5)
    // leaves unfurl as the stem's ink passes them
    for (const lf of leafAt) { const x = out((prog[lf.id] - lf.f) / .14); tf(lf.g, .2 + .8 * x); lf.g.style.opacity = x > 0 ? Math.min(1, x * 1.6) : 0 }
    // the daisy is pressed in closed, then its petals fan open from the top
    press(daisy.g, t, 7.4, .4)
    const bloom = clamp((t - 7.45) / 1.0), n = daisy.petals.length
    daisy.petals.forEach((g, p) => {
      const b = out((bloom - p / n * .35) / .65), a = +g.dataset.a, a0 = ((a + 180) % 360) - 180
      g.setAttribute('transform', `rotate(${a0 * (.08 + .92 * b)}) scale(${.75 + .25 * b} ${.4 + .6 * b})`)
    })
    // an ink nib leads whichever line is drawing
    let head = null
    if (t > 2.15 && t < 3.3) head = [$('br'), span(t, 2.15, 3.3)]
    else if (t > 4.55 && t < 5.4) head = [$('mg'), span(t, 4.55, 5.4)]
    else if (t > 6.55 && t < 7.4) head = [$('go'), span(t, 6.55, 7.4)]
    nib.style.opacity = head ? 1 : 0; blot.style.opacity = head ? 1 : 0
    let hx = A
    if (head) {
      const pt = head[0].getPointAtLength(head[0].getTotalLength() * head[1])
      for (const c of [nib, blot]) { c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y) }
      hx = pt.x
    }
    // outro (skipped with ?stay=1): petals scatter, the flowers fade to stains, a fresh sheet slides up
    const u = stay ? 0 : clamp((t - OUT) / 1.9)
    for (const d of drift) {
      const v = clamp((u - d.delay * .5) / (1 - d.delay * .5)), w = Math.pow(v, 1.35)
      d.o.setAttribute('transform', `translate(${d.x + d.dx * w + Math.sin(v * 5 + d.ph) * d.sway * v} ${d.y + d.dy * w + Math.sin(v * 3.3 + d.ph) * 4}) rotate(${d.r0 + d.spin * v})`)
      d.o.style.opacity = v <= 0 ? 0 : Math.min(1, v * 8) * (1 - clamp((v - .65) / .35))
    }
    if (u > 0) for (const g of [nA.g, cS, nB.g, daisy.g]) g.style.opacity = 1 - .75 * clamp(u * 2.2)
    const sh = stay ? 0 : span(t, OUT + .7, OUT + 1.9)
    $('sheet').style.transform = `translateY(${(1 - sh) * 112}%) rotate(${(1 - sh) * -1.6}deg)`
    // camera follows the newest thing on screen, smoothly (as v1)
    const i = states.reduce((a, s, j) => (t >= s[0] ? j : a), 0)
    const target = Math.max(hx, states[i][3])
    const a = dt == null ? 1 : 1 - Math.pow(.003, dt)
    camX += (target - 60 - camX) * a
    pillX += (states[i][3] - pillX) * a
    $('cam').setAttribute('transform', `translate(${cx - camX * k} ${cy}) scale(${k})`)
    pill.style.left = cx + (pillX - camX) * k + 'px'
    pill.style.top = cy + 64 * k + 'px'
    pill.style.fontSize = 15 * Math.min(k, 1.25) + 'px'
    if (i !== shown) { shown = i; setPill(i) }
    return t >= (stay ? END : BYE)
  }

  // ---- Play
  let raf = 0, t0 = 0, last = 0
  const run = () => {
    cancelAnimationFrame(raf); shown = -1; tx.innerHTML = ''; camX = A - 60; pillX = A
    t0 = performance.now(); last = t0
    const loop = (now) => {
      const t = (now - t0) / 1000, end = frame(t, (now - last) / 1000); last = now
      if (end) { if (!stay) location.href = ui.next || '/'; return }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
  }
  $('replay').textContent = ui.replay || ''; $('skip').textContent = ui.skip || ''
  $('replay').onclick = () => run()
  $('skip').onclick = () => { location.href = ui.next || '/' }

  const freeze = q.get('t')
  if (freeze != null || reduce) {
    document.body.classList.add('still')
    const T = freeze != null ? +freeze : END
    for (let x = 0; x <= T; x += 1 / 60) frame(x, 1 / 60) // settle the camera as if it had played
    frame(T, 1)
  } else run()
})()
