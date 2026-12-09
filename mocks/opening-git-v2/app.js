// opening-git-v2 "Vine": opening-git-v1's story as a growing plant. Everything is a function of time t,
// so replay and ?t=<seconds> (freeze, for screenshots) are free. Copy: content/opening-git.md. All art is drawn here.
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
  const el = (tag, attrs, parent = $('nodes')) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }

  // ---- Timeline helpers
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
  const span = (t, a, b) => ease((t - a) / (b - a))
  const back = (x, c = 1.5) => { x = clamp(x); return x === 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2) } // ease out with overshoot
  const grow = (t, a, d = .35) => back((t - a) / d, 1.2)

  // ---- Geometry (world units; stem at y = 0, tendril climbs to y = -60)
  const A = 0, C = 230, B = 370, L = 590
  // A stem that sways gently but always passes through the nodes at y = 0
  const sway = (x0, x1, amp, waves) => {
    let d = ''; const n = Math.max(2, Math.round((x1 - x0) / 5))
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; d += (i ? ' L ' : 'M ') + x.toFixed(1) + ' ' + (amp * Math.sin(Math.PI * waves * i / n)).toFixed(2) }
    return d
  }
  $('rail0').setAttribute('d', sway(A - 520, A - 10, 5, 3))
  $('rail1').setAttribute('d', sway(A + 10, B - 10, 3.5, 2))
  $('br').setAttribute('d', `M ${A + 8} -2 C ${A + 50} -6 ${A + 38} -58 ${A + 92} -64 C ${A + 140} -69 ${C - 50} -52 ${C - 12} -60`)
  $('mg').setAttribute('d', `M ${C + 12} -60 C ${C + 52} -68 ${C + 74} -48 ${C + 84} -30 C ${C + 96} -8 ${C + 112} -2 ${B - 12} -1`)
  $('go').setAttribute('d', sway(B + 10, L - 4, 4, 2))
  const paths = Object.fromEntries(['rail0', 'rail1', 'br', 'mg', 'go'].map((id) => { const p = $(id), n = p.getTotalLength(); p.style.strokeDasharray = n + ' ' + n; return [id, { p, n, f: 0 }] }))
  const draw = (id, f) => { const o = paths[id]; o.f = clamp(f); o.p.style.strokeDashoffset = o.n * (1 - o.f) }

  // ---- Leaves: they unfurl once the growing tip has passed them
  const leaves = []
  const leafD = (l, w) => `M0 0 C ${l * .3} ${-w} ${l * .75} ${-w * .9} ${l} 0 C ${l * .7} ${w * .55} ${l * .3} ${w * .5} 0 0 Z`
  const addLeaf = (id, s, side, size = 1) => {
    const { p } = paths[id], pt = p.getPointAtLength(s), p2 = p.getPointAtLength(Math.min(paths[id].n, s + 1))
    const dir = Math.atan2(p2.y - pt.y, p2.x - pt.x) * 180 / Math.PI
    const o = el('g', { transform: `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})` }, $('leaves')), g = el('g', {}, o)
    const l = 15 * size, w = 6 * size
    el('path', { class: 'leaf', d: leafD(l, w) }, g); el('path', { class: 'rib', d: `M1 0 Q ${l * .5} ${-w * .15} ${l * .9} 0` }, g)
    leaves.push({ id, s, g, dir, side, size })
  }
  const along = (id, from, to, gap, size = 1, startSide = -1) => { let side = startSide; for (let s = from; s <= paths[id].n - to; s += gap) { addLeaf(id, s, side, size); side = -side } }
  along('rail0', 40, 26, 58); along('rail1', 30, 30, 62, .9, 1); along('go', 34, 50, 56, 1, -1)
  addLeaf('br', 70, 1, .8); addLeaf('br', 150, -1, .75); addLeaf('mg', 70, 1, .75)
  const leafFrame = () => {
    for (const f of leaves) {
      const o = paths[f.id], x = clamp((o.f * o.n - f.s) / 34)
      const u = back(x, 1.3), ang = f.dir + f.side * (8 + 42 * u) // closed along the stem, then out to ~50 degrees
      f.g.setAttribute('transform', `rotate(${ang.toFixed(1)}) scale(${(.15 + .85 * u).toFixed(3)} ${(.25 + .75 * u).toFixed(3)})`)
      f.g.style.opacity = x > 0 ? 1 : 0
    }
  }

  // ---- Little curls off the tendril
  const curls = []
  const addCurl = (id, s, turns, R, flip) => {
    const pt = paths[id].p.getPointAtLength(s); let d = ''
    const th = turns * Math.PI * 2, cx = pt.x, cy = pt.y - R * flip
    for (let i = 0; i <= 60; i++) { const a = th * i / 60, r = R * (1 - .78 * i / 60), ang = Math.PI / 2 * flip + a * flip; d += (i ? ' L ' : 'M ') + (cx + r * Math.cos(ang) * -1).toFixed(2) + ' ' + (cy + r * Math.sin(ang)).toFixed(2) }
    const c = el('path', { class: 'curl', d }, $('curls')), n = c.getTotalLength(); c.style.strokeDasharray = n + ' ' + n
    curls.push({ id, s, c, n })
  }
  addCurl('br', 108, 1.4, 9, 1); addCurl('mg', 46, 1.3, 8, 1);
  const curlFrame = () => { for (const k of curls) { const o = paths[k.id], x = ease((o.f * o.n - k.s) / 60); k.c.style.strokeDashoffset = k.n * (1 - x) } }

  // ---- Flowers: petals are paths pointing up from the centre; open() fans them out from a closed bud
  const petalD = (l, w) => `M0 0 C ${-w} ${-l * .28} ${-w * .9} ${-l * .86} ${-w * .18} ${-l} Q 0 ${-l * .94} ${w * .18} ${-l} C ${w * .9} ${-l * .86} ${w} ${-l * .28} 0 0 Z`
  const layer = (parent, n, l, w, fill, stroke, off = 0) => {
    const g = el('g', {}, parent), ps = []
    for (let i = 0; i < n; i++) ps.push({ e: el('path', { d: petalD(l, w), fill, stroke, 'stroke-width': .8, 'stroke-linejoin': 'round' }, g), a: off + 360 * i / n })
    return ps
  }
  const open = (ps, o, spin = 0) => {
    for (const p of ps) {
      const a = p.a * Math.min(o, 1) + spin * (1 - Math.min(o, 1)), s = .3 + .7 * o
      p.e.setAttribute('transform', `rotate(${a.toFixed(1)}) scale(${(s * (.55 + .45 * Math.min(o, 1))).toFixed(3)} ${s.toFixed(3)})`)
      p.e.style.opacity = o > .02 ? 1 : 0
    }
  }
  const scl = (e, s) => { e.setAttribute('transform', `scale(${Math.max(0, s).toFixed(3)})`); e.style.opacity = s > .01 ? 1 : 0 }
  const bud = (parent, h, tint) => { // closed bud: blush tip held by two sepals
    const g = el('g', {}, parent)
    el('path', { d: `M0 2 C ${-h * .5} ${-h * .3} ${-h * .3} ${-h * .85} 0 ${-h} C ${h * .3} ${-h * .85} ${h * .5} ${-h * .3} 0 2 Z`, fill: tint, stroke: '#dba3a3', 'stroke-width': .7 }, g)
    el('path', { class: 'sepal', d: `M0 2 C ${-h * .55} 0 ${-h * .5} ${-h * .5} ${-h * .12} ${-h * .62} C ${-h * .2} ${-h * .3} ${-h * .1} -1 0 2 Z` }, g)
    el('path', { class: 'sepal', d: `M0 2 C ${h * .55} 0 ${h * .5} ${-h * .5} ${h * .12} ${-h * .62} C ${h * .2} ${-h * .3} ${h * .1} -1 0 2 Z` }, g)
    return g
  }
  const blossom = (x, y, opts) => { // a bud that opens into a 5-petal blossom
    const o = el('g', { transform: `translate(${x} ${y})` }), g = el('g', {}, o)
    const glow = opts.glow ? el('circle', { class: 'pglow', r: opts.l * 1.2 }, g) : null
    const b = bud(g, opts.l * .95, opts.bud)
    const fl = el('g', {}, g)
    const ps = layer(fl, 5, opts.l, opts.w, opts.fill, opts.stroke, opts.off || -8)
    const c = el('circle', { r: opts.l * .24, fill: '#f3d684', stroke: '#e2bd5e', 'stroke-width': .6 }, fl)
    return { g, b, ps, c, glow }
  }
  const flowerFrame = (f, t, a) => { // bud grows at a, opens from a + .25
    const sb = grow(t, a), ob = back((t - a - .25) / .55, 1.6)
    scl(f.b, sb * (1 - clamp((t - a - .3) / .25)))
    open(f.ps, ob, 0); scl(f.c, back((t - a - .4) / .4, 1.8))
    if (f.glow) f.glow.style.opacity = t > a + .3 ? .35 * (1 - clamp((t - a - .7) / .8)) : 0
  }
  const nA = blossom(A, 0, { l: 12, w: 8, fill: '#f6d9d4', stroke: '#e6b4ad', bud: '#f1cbc6' })
  const nB = blossom(B, 0, { l: 12, w: 8, fill: '#f6d9d4', stroke: '#e6b4ad', bud: '#f1cbc6', off: 10 })
  const cF = blossom(C, -60, { l: 15, w: 10, fill: '#f2b3c0', stroke: '#de8fa0', bud: '#eeb0bd', glow: true, off: 0 })

  // The big flower that replaces v1's "Live" ring: three layers and a soft yellow centre
  const big = el('g', { transform: `translate(${L} 0)` }), bigIn = el('g', {}, big)
  const bigBud = bud(bigIn, 20, '#f4c7b6')
  const L1 = layer(bigIn, 8, 40, 17, '#f8d8c2', '#eab79c', 0)
  const L2 = layer(bigIn, 6, 31, 14, '#f3bfc1', '#e09ea2', 30)
  const L3 = layer(bigIn, 5, 18, 10, '#f9e1df', '#e8b9b5', 12)
  const core = el('g', {}, bigIn)
  el('circle', { r: 11.5, fill: '#fbe39a', opacity: .5 }, core)
  el('circle', { r: 8.5, fill: '#f4d67f', stroke: '#e3bb57', 'stroke-width': .7 }, core)
  for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14, r = 5.6; el('circle', { cx: (r * Math.cos(a)).toFixed(2), cy: (r * Math.sin(a)).toFixed(2), r: .75, fill: '#d6a645', opacity: .8 }, core) } // stamens in a ring
  const bigFrame = (t, a) => {
    scl(bigBud, grow(t, a, .3) * (1 - clamp((t - a - .25) / .3)))
    open(L1, back((t - a - .15) / .75, 1.5), -30)
    open(L2, back((t - a - .28) / .75, 1.6), 20)
    open(L3, back((t - a - .42) / .7, 1.7), -10)
    scl(core, back((t - a - .5) / .5, 1.8))
    const s = t > a ? 1 + .04 * Math.sin(Math.max(0, t - a - 1.2) * 2.2) * clamp((t - a - 1.2) / .6) : 1 // a slow breath once open
    bigIn.setAttribute('transform', `rotate(${(-14 * (1 - ease((t - a) / 1.1))).toFixed(1)}) scale(${s.toFixed(3)})`)
  }

  // Growing tip that leads whichever line is drawing
  const tipG = el('circle', { class: 'tipglow', r: 6 }), tipD = el('circle', { class: 'tip', r: 3, stroke: '#9dbb95', 'stroke-width': .8 })

  // Times under the nodes; the big flower's sits above it
  const label = (x, y, text, cls = '') => el('text', { class: 'tm ' + cls, x, y }).appendChild(document.createTextNode(text)).parentNode
  const tA = label(A, 32, at(S.branch?.ago)), tC = label(C, -86, at(S.commit?.ago)), tB = label(B, 32, at(S.merge?.ago)), tL = label(L, -56, at(S.live?.ago), 'g')
  const fadeIn = (e, t, a) => { e.style.opacity = clamp((t - a) / .4) }

  // Pill states: [from t, step id, done?, anchor x, dot class]
  const states = [
    [0, 'branch', false, A, ''], [1.0, 'branch', true, A, ''],
    [2.0, 'commit', false, A, 'p'], [3.4, 'commit', true, C, 'p'],
    [4.4, 'merge', false, C, ''], [5.5, 'merge', true, B, ''],
    [6.4, 'live', false, B, 'g'], [7.5, 'live', true, L, 'g'],
  ]
  const END = 8.6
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

  // ---- Frame
  let k = 1, cx = 0, cy = 0
  const layout = () => { k = Math.min(innerWidth / 760, innerHeight / 420, 1.7); cx = innerWidth / 2; cy = innerHeight * .44 }
  addEventListener('resize', layout); layout()
  const frame = (t, dt) => {
    draw('rail0', span(t, 0, .9))
    flowerFrame(nA, t, .95); fadeIn(tA, t, 1.1)
    draw('br', span(t, 2.15, 3.3)); draw('rail1', t < 4.5 ? span(t, 2.15, 3.3) * .62 : .62 + span(t, 4.55, 5.4) * .38)
    flowerFrame(cF, t, 3.25); fadeIn(tC, t, 3.5)
    draw('mg', span(t, 4.55, 5.4)); flowerFrame(nB, t, 5.35); fadeIn(tB, t, 5.6)
    draw('go', span(t, 6.55, 7.4)); bigFrame(t, 7.35); fadeIn(tL, t, 7.9)
    leafFrame(); curlFrame()
    let head = null
    if (t > 2.15 && t < 3.3) head = ['br', span(t, 2.15, 3.3)]
    else if (t > 4.55 && t < 5.4) head = ['mg', span(t, 4.55, 5.4)]
    else if (t > 6.55 && t < 7.4) head = ['go', span(t, 6.55, 7.4)]
    tipD.style.opacity = tipG.style.opacity = head ? 1 : 0
    let hx = A
    if (head) {
      const o = paths[head[0]], pt = o.p.getPointAtLength(o.n * head[1])
      for (const c of [tipD, tipG]) { c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y) }
      hx = pt.x
    }
    // camera follows the newest thing on screen, smoothly
    const i = states.reduce((a, s, j) => (t >= s[0] ? j : a), 0)
    const target = Math.max(hx, states[i][3])
    const a = dt == null ? 1 : 1 - Math.pow(.003, dt)
    camX += (target - 60 - camX) * a
    pillX += (states[i][3] - pillX) * a
    $('cam').setAttribute('transform', `translate(${cx - camX * k} ${cy}) scale(${k})`)
    pill.style.left = cx + (pillX - camX) * k + 'px'
    pill.style.top = cy + 52 * k + 'px'
    pill.style.fontSize = 15 * Math.min(k, 1.25) + 'px'
    if (i !== shown) { shown = i; setPill(i) }
    return t >= END
  }

  // ---- Petal burst: the big flower's petals, in paper colour, scale up until they fill the screen
  const burst = $('burst'), bg = $('bg'), bps = []
  for (let i = 0; i < 10; i++) bps.push({ e: el('path', { class: 'bp', d: petalD(40, 17) }, bg), a: 360 * i / 10 + 18 * (i % 2) })
  const bcore = el('circle', { r: 10, fill: '#f7f3ea' }, bg)
  const burstFrame = (u, ox, oy) => { // u: 0..1
    const R = Math.hypot(Math.max(ox, innerWidth - ox), Math.max(oy, innerHeight - oy)), e = ease(u)
    bg.setAttribute('transform', `translate(${ox} ${oy}) scale(${k})`)
    for (const [j, p] of bps.entries()) {
      const d = clamp(u * 1.25 - (j % 2) * .12), s = .6 + Math.pow(ease(d), 1.6) * (R * 1.5 / 40 / k)
      p.e.setAttribute('transform', `rotate(${(p.a + 40 * ease(d)).toFixed(1)}) scale(${s.toFixed(2)})`)
    }
    bcore.setAttribute('r', (8 + e * e * R * 1.1 / k).toFixed(1))
  }
  const next = () => {
    if (q.get('stay')) return
    const r = big.getBoundingClientRect(), ox = r.left + r.width / 2, oy = r.top + r.height / 2
    burst.classList.add('on'); const b0 = performance.now()
    const step = (now) => { const u = (now - b0) / 1000; burstFrame(Math.min(u, 1), ox, oy); if (u < 1.05) requestAnimationFrame(step); else location.href = ui.next || '/' }
    requestAnimationFrame(step)
  }
  let raf = 0, t0 = 0, last = 0, done = false
  const run = () => {
    cancelAnimationFrame(raf); done = false; shown = -1; tx.innerHTML = ''; camX = A - 60; pillX = A; burst.classList.remove('on')
    t0 = performance.now(); last = t0
    const loop = (now) => {
      const t = (now - t0) / 1000, end = frame(t, (now - last) / 1000); last = now
      if (end && !done) { done = true; setTimeout(next, 500) }
      if (!end) raf = requestAnimationFrame(loop)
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
    // ?burst=<0..1> previews the end wipe (screenshots only)
    if (q.get('burst') != null) { const r = big.getBoundingClientRect(); burst.classList.add('on'); burstFrame(+q.get('burst'), r.left + r.width / 2, r.top + r.height / 2) }
  } else run()
})()
