// opening-git-v3: "garden bed" take on opening-git-v1. Each git step grows a flower up out of the soil (branch -> sprout,
// commit -> tulip, merge -> daisy, live -> sunflower); the roots under the soil are the git graph. Everything is a function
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
  const H = { A: 62, C: 128, B: 158, L: 232 } // stem heights
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }
  const set = (e, attrs) => { for (const k in attrs) e.setAttribute(k, attrs[k]) }

  // soil: a gently wavy line and a few pebbles
  let sd = 'M -1400 0'; for (let x = -1400; x <= 1800; x += 40) sd += ` Q ${x + 20} ${Math.sin(x * .07) * 1.6} ${x + 40} 0`
  $('soilLine').setAttribute('d', sd)
  for (const [x, y, r] of [[-180, 18, 3], [-60, 92, 2.5], [90, 30, 2], [250, 104, 3.2], [300, 20, 2], [430, 96, 2.4], [470, 22, 1.8], [640, 70, 3], [700, 24, 2.2], [-250, 64, 2.2]])
    el('ellipse', { class: 'pebble', cx: x, cy: y, rx: r * 1.5, ry: r }, $('pebbles'))

  // roots (the git graph)
  $('rail0').setAttribute('d', `M ${A - 900} ${RY} L ${A - 9} ${RY}`)
  $('rail1').setAttribute('d', `M ${A + 9} ${RY} L ${B - 9} ${RY}`)
  $('br').setAttribute('d', `M ${A + 9} ${RY} C ${A + 42} ${RY} ${A + 42} ${DIP} ${A + 76} ${DIP} L ${C - 8} ${DIP}`)
  $('mg').setAttribute('d', `M ${C + 8} ${DIP} L ${B - 76} ${DIP} C ${B - 42} ${DIP} ${B - 42} ${RY} ${B - 9} ${RY}`)
  $('go').setAttribute('d', `M ${B + 9} ${RY} L ${L - 11} ${RY}`)
  const tap = (x, y0, color) => el('path', { class: 'tap', d: `M ${x} ${y0} L ${x} 1`, stroke: color }, $('taps'))
  const taps = { A: tap(A, RY - 8, '#cdbd9f'), C: tap(C, DIP - 8, '#a491e0'), B: tap(B, RY - 8, '#cdbd9f'), L: tap(L, RY - 11, '#5fae6c') }

  // root nodes
  const nodeG = (x, y) => { const g = el('g', { transform: `translate(${x} ${y})` }, $('nodes')); return el('g', {}, g) }
  const nA = nodeG(A, RY); el('circle', { class: 'halo', r: 9 }, nA); el('circle', { class: 'dot', r: 4.5 }, nA)
  const nC = nodeG(C, DIP); el('circle', { class: 'glow', r: 8 }, nC); el('circle', { class: 'cdot', r: 5 }, nC)
  const nB = nodeG(B, RY); el('circle', { class: 'halo', r: 9 }, nB); el('circle', { class: 'dot', r: 4.5 }, nB)
  const nL = nodeG(L, RY); el('circle', { class: 'ring', r: 8 }, nL)
  const headG = el('circle', { class: 'glow', r: 7 }, $('nodes')), headD = el('circle', { class: 'cdot', r: 3.5 }, $('nodes'))

  // timestamps sit just under the soil line, under each flower
  const label = (x, text, cls = '') => { const e = el('text', { class: 'tm ' + cls, x, y: 24 }, $('nodes')); e.textContent = text; return e }
  const tA = label(A, at(S.branch?.ago)), tC = label(C, at(S.commit?.ago)), tB = label(B, at(S.merge?.ago)), tL = label(L, at(S.live?.ago), 'g')

  // ---- Plants. Each: sway group (rotates about its base) > stem path + leaves + head
  const LEAF = 'M 0 0 C 8 -9 22 -10 32 0 C 22 8 8 8 0 0 Z', RIB = 'M 2 0 Q 16 -1 28 0'
  const plant = (x, h, thick, bend) => {
    const g = el('g', {}, $('plants'))
    const stem = el('path', { class: 'stem' + (thick ? ' thick' : ''), d: `M ${x} 0 C ${x + bend} ${-h * .35} ${x - bend} ${-h * .7} ${x} ${-h}` }, g)
    const n = stem.getTotalLength(); stem.style.strokeDasharray = n
    return { x, h, g, stem, n, leaves: [], parts: [] }
  }
  // a leaf hung on the stem at fraction f of its length, angle a (deg), size s, flipped if side < 0
  const leaf = (p, f, a, s, side, dk) => {
    const pt = p.stem.getPointAtLength(p.n * f)
    const o = el('g', { transform: `translate(${pt.x} ${pt.y}) scale(${side} 1) rotate(${a})` }, p.g)
    const i = el('g', {}, o); el('path', { class: 'leaf' + (dk ? ' dk' : ''), d: LEAF }, i); el('path', { class: 'rib', d: RIB }, i)
    p.leaves.push({ f, i, s }); return i
  }
  const head = (p) => { const o = el('g', { transform: `translate(${p.x} ${-p.h})` }, p.g); return el('g', {}, o) }

  // branch: a sprout with two leaves
  const pA = plant(A, H.A, false, 3)
  leaf(pA, .45, -20, .7, -1, true)
  const sproutTop = head(pA)
  for (const side of [1, -1]) { const o = el('g', { transform: `scale(${side} 1) rotate(-38)` }, sproutTop); el('path', { class: 'leaf', d: LEAF }, o); el('path', { class: 'rib', d: RIB }, o) }

  // commit: a lavender tulip
  const pC = plant(C, H.C, false, 5)
  leaf(pC, .22, -62, 1.15, 1, true); leaf(pC, .4, -55, .95, -1)
  const tulip = head(pC)
  el('path', { d: 'M -15 -2 C -19 -18 -14 -32 -8 -38 C -4 -30 4 -30 8 -38 C 14 -32 19 -18 15 -2 C 10 5 -10 5 -15 -2 Z', fill: '#c9bcf0' }, tulip)
  el('path', { d: 'M -10 0 C -13 -15 -7 -29 0 -36 C 7 -29 13 -15 10 0 C 6 4 -6 4 -10 0 Z', fill: '#ad9be6' }, tulip)
  el('path', { d: 'M -4 -8 C -5 -16 -3 -24 0 -28', fill: 'none', stroke: '#d9cff7', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, tulip)

  // merge: a blush daisy
  const pB = plant(B, H.B, false, -5)
  leaf(pB, .2, -50, 1.05, -1, true); leaf(pB, .42, -48, 1, 1)
  const daisy = head(pB)
  for (let i = 0; i < 14; i++) el('ellipse', { cx: 0, cy: -15, rx: 5, ry: 11.5, transform: `rotate(${i * 360 / 14})`, fill: i % 2 ? '#fbe6e8' : '#f8dde1', stroke: '#eccbd0', 'stroke-width': .8 }, daisy)
  el('circle', { r: 8.5, fill: '#f4cd5f' }, daisy); el('circle', { r: 5, fill: '#e9b947', opacity: .6 }, daisy)

  // live: the tallest stem, a sunflower that opens petal by petal
  const pL = plant(L, H.L, true, 7)
  leaf(pL, .18, -40, 1.5, -1, true); leaf(pL, .36, -42, 1.4, 1); leaf(pL, .56, -38, 1.05, -1)
  const sun = head(pL), petals = []
  const P = 18
  for (let i = 0; i < P; i++) {
    const o = el('g', { transform: `rotate(${(i + .5) * 360 / P})` }, sun), k = el('g', {}, o)
    el('ellipse', { cx: 0, cy: -29, rx: 7, ry: 16, fill: '#f8dc8a' }, k); petals.push(k)
  }
  for (let i = 0; i < P; i++) {
    const o = el('g', { transform: `rotate(${i * 360 / P})` }, sun), k = el('g', {}, o)
    el('ellipse', { cx: 0, cy: -27, rx: 6.5, ry: 15, fill: i % 2 ? '#f2c444' : '#f5cd57' }, k); petals.push(k)
  }
  const sunC = el('g', {}, sun)
  const core = el('circle', { r: 18, fill: '#b18a5a' }, sunC); el('circle', { r: 13, fill: '#9c7649' }, sunC)
  for (let i = 1; i < 34; i++) { const r = Math.sqrt(i / 34) * 15.5, a = i * 2.39996; el('circle', { cx: r * Math.cos(a), cy: r * Math.sin(a), r: 1.1, fill: '#c8a271', opacity: .8 }, sunC) }
  const plants = [pA, pC, pB, pL]

  // dash-drawn paths
  const dash = (p) => { const n = p.getTotalLength(); p.style.strokeDasharray = n; return n }
  const lens = new Map([...['rail0', 'rail1', 'br', 'mg', 'go'].map((id) => [$(id), dash($(id))]), ...Object.values(taps).map((p) => [p, dash(p)]), ...plants.map((p) => [p.stem, p.n])])
  const draw = (p, f) => { const n = lens.get(p); p.style.strokeDashoffset = n * (1 - clamp(f)) }

  // ---- Timeline helpers
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
  const span = (t, a, b) => ease((t - a) / (b - a))
  const pop = (t, a, d = .4) => { const x = clamp((t - a) / d); return x === 0 ? 0 : 1 + Math.sin(x * Math.PI) * .25 * (1 - x) }
  const scale = (e, s) => { e.setAttribute('transform', `scale(${s})`); e.style.opacity = s > 0 ? 1 : 0 }
  const fadeIn = (e, t, a) => { e.style.opacity = clamp((t - a) / .4) }

  // per plant: [tap from, stem from, stem to, done (sway starts)]
  const grow = (p, t, t0, t1) => {
    draw(p.stem, span(t, t0, t1))
    const f = span(t, t0, t1)
    for (const l of p.leaves) scale(l.i, f >= l.f ? pop(t, t0 + (t1 - t0) * l.f, .35) * l.s : 0)
  }
  const sway = (p, t, done, amp, ph) => {
    const a = swayOn && t > done ? amp * clamp((t - done) / 1.2) * Math.sin(t * 1.25 + ph) : 0
    p.g.setAttribute('transform', `rotate(${a.toFixed(3)} ${p.x} 0)`)
  }

  // Pill states: [from t, step id, done?, anchor x, anchor y (top of the flower), dot class]
  const states = [
    [0, 'branch', false, A, -6, ''], [1.05, 'branch', true, A, -H.A - 30, ''],
    [2.0, 'commit', false, A, -H.A - 30, 'p'], [3.4, 'commit', true, C, -H.C - 42, 'p'],
    [4.4, 'merge', false, C, -H.C - 42, ''], [5.5, 'merge', true, B, -H.B - 34, ''],
    [6.4, 'live', false, B, -H.B - 34, 'g'], [7.55, 'live', true, L, -H.L - 52, 'g'],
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
    // branch: root to A, sprout
    draw($('rail0'), span(t, 0, .7)); scale(nA, pop(t, .65, .35)); draw(taps.A, span(t, .62, .8))
    grow(pA, t, .72, 1.0); scale(sproutTop, pop(t, .95)); fadeIn(tA, t, 1.0)
    // commit: branch root dips to C, tulip
    draw($('br'), span(t, 2.15, 3.0)); draw($('rail1'), t < 4.5 ? span(t, 2.15, 3.0) * .5 : .5 + span(t, 4.55, 5.1) * .5)
    scale(nC, pop(t, 2.98, .35)); draw(taps.C, span(t, 2.92, 3.08))
    grow(pC, t, 2.98, 3.35); scale(tulip, pop(t, 3.3)); fadeIn(tC, t, 3.4)
    // merge: branch root rejoins at B, daisy
    draw($('mg'), span(t, 4.55, 5.1)); scale(nB, pop(t, 5.08, .35)); draw(taps.B, span(t, 5.0, 5.15))
    grow(pB, t, 5.06, 5.45); scale(daisy, pop(t, 5.4, .5)); fadeIn(tB, t, 5.5)
    // live: green root to L, the sunflower grows tallest and opens last
    draw($('go'), span(t, 6.55, 7.0)); scale(nL, pop(t, 6.98, .35)); draw(taps.L, span(t, 6.95, 7.08))
    grow(pL, t, 7.0, 7.55); scale(sunC, pop(t, 7.45, .4)); fadeIn(tL, t, 7.55)
    petals.forEach((pe, j) => { const i = j % P, back = j < P; { const s = ease((t - 7.5 - i * .028 - (back ? .1 : 0)) / .35); pe.setAttribute("transform", `translate(0 -14) scale(${s}) translate(0 14)`); pe.style.opacity = s > 0 ? 1 : 0 } })
    sway(pA, t, 1.4, 2.2, 0); sway(pC, t, 3.7, 1.6, 1.7); sway(pB, t, 5.8, 1.4, 3.1); sway(pL, t, 8.2, 1.0, 4.4)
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
