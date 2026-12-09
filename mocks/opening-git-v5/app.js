// opening-git-v5: "watercolour wildflowers" take on opening-git-v3. Same git story and timing; each step paints a wildflower
// up out of a soil wash (branch -> clover sprout, commit -> red poppy, merge -> cornflower, live -> cosmos) and the roots under
// the soil are the git graph. The painterly look is SVG filters (index.html <defs>): #wash for petals and leaves, #line for
// stems, #bleed for the colour bloom behind each head, #paper for the grain. Everything is a function of time t, so replay
// and ?t=<seconds> (freeze, for screenshots) are free. Copy: content/opening-git.md.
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

  // soil: an ochre wash whose top edge wanders, plus a darker drying line and a few pebbles
  const edge = (x) => Math.sin(x * .07) * 1.4 + Math.sin(x * .021 + 1) * 1.2
  let sd = 'M -1400 ' + edge(-1400), ln = sd
  for (let x = -1380; x <= 1800; x += 20) { sd += ` L ${x} ${edge(x).toFixed(2)}`; ln += ` L ${x} ${edge(x).toFixed(2)}` }
  $('soil').setAttribute('d', sd + ' L 1800 360 L -1400 360 Z')
  $('soilLine').setAttribute('d', ln)
  for (const [x, y, r] of [[-180, 18, 3], [-60, 92, 2.5], [90, 30, 2], [250, 104, 3.2], [300, 20, 2], [430, 96, 2.4], [470, 22, 1.8], [640, 70, 3], [700, 24, 2.2], [-250, 64, 2.2]])
    el('ellipse', { class: 'pebble', cx: x, cy: y, rx: r * 1.5, ry: r, filter: 'url(#wash)' }, $('pebbles'))

  // roots (the git graph)
  $('rail0').setAttribute('d', `M ${A - 900} ${RY} L ${A - 9} ${RY}`)
  $('rail1').setAttribute('d', `M ${A + 9} ${RY} L ${B - 9} ${RY}`)
  $('br').setAttribute('d', `M ${A + 9} ${RY} C ${A + 42} ${RY} ${A + 42} ${DIP} ${A + 76} ${DIP} L ${C - 8} ${DIP}`)
  $('mg').setAttribute('d', `M ${C + 8} ${DIP} L ${B - 76} ${DIP} C ${B - 42} ${DIP} ${B - 42} ${RY} ${B - 9} ${RY}`)
  $('go').setAttribute('d', `M ${B + 9} ${RY} L ${L - 11} ${RY}`)
  const tap = (x, y0, color) => el('path', { class: 'tap', d: `M ${x} ${y0} L ${x} 1`, stroke: color }, $('taps'))
  const taps = { A: tap(A, RY - 8, '#d2ad8c'), C: tap(C, DIP - 8, '#e0705a'), B: tap(B, RY - 8, '#d2ad8c'), L: tap(L, RY - 11, '#5c9a68') }

  // root nodes: little watercolour dabs
  const nodeG = (x, y) => { const g = el('g', { transform: `translate(${x} ${y})`, filter: 'url(#wash)' }, $('nodes')); return el('g', {}, g) }
  const nA = nodeG(A, RY); el('circle', { class: 'halo', r: 9 }, nA); el('circle', { class: 'dot', r: 4.5 }, nA)
  const nC = nodeG(C, DIP); el('circle', { class: 'halo', r: 9, style: 'fill:#f3b8a4' }, nC); el('circle', { class: 'cdot', r: 5 }, nC)
  const nB = nodeG(B, RY); el('circle', { class: 'halo', r: 9 }, nB); el('circle', { class: 'dot', r: 4.5 }, nB)
  const nL = nodeG(L, RY); el('circle', { class: 'ring', r: 8 }, nL)
  const headG = el('circle', { class: 'glow', r: 7 }, $('nodes')), headD = el('circle', { class: 'cdot', r: 3.5 }, $('nodes'))

  // timestamps sit just under the soil line, under each flower (hand-lettered)
  const label = (x, text, cls = '') => { const e = el('text', { class: 'tm ' + cls, x, y: 26 }, $('labels')); e.textContent = text; return e }
  const tA = label(A, at(S.branch?.ago)), tC = label(C, at(S.commit?.ago)), tB = label(B, at(S.merge?.ago)), tL = label(L, at(S.live?.ago), 'g')

  // ---- Plants. Each: sway group (rotates about its base) > brushed stem + washed leaves + head
  const LEAF = 'M 0 0 C 7 -10 22 -12 34 -1 C 22 9 8 8 0 0 Z', RIB = 'M 3 0 Q 17 -2 29 -1'
  const plant = (x, h, thick, bend) => {
    const g = el('g', {}, $('plants'))
    const sg = el('g', { filter: 'url(#line)' }, g)
    el('rect', { x: x - 40, y: -h - 10, width: 80, height: h + 16, fill: 'none' }, sg) // gives the filter a sane box
    const stem = el('path', { class: 'stem' + (thick ? ' thick' : ''), d: `M ${x} 0 C ${x + bend} ${-h * .35} ${x - bend} ${-h * .7} ${x} ${-h}` }, sg)
    const n = stem.getTotalLength(); stem.style.strokeDasharray = n
    return { x, h, g, stem, n, leaves: [], parts: [] }
  }
  // a leaf hung on the stem at fraction f of its length, angle a (deg), size s, flipped if side < 0
  const leaf = (p, f, a, s, side, dk) => {
    const pt = p.stem.getPointAtLength(p.n * f)
    const o = el('g', { transform: `translate(${pt.x} ${pt.y}) scale(${side} 1) rotate(${a})`, filter: 'url(#wash)' }, p.g)
    const i = el('g', {}, o); el('path', { class: 'leaf' + (dk ? ' dk' : ''), d: LEAF }, i); el('path', { class: 'rib', d: RIB }, i)
    p.leaves.push({ f, i, s }); return i
  }
  // head: outer (placed) > inner (popped). A blurred bloom of the flower's colour sits behind the washed paint.
  const head = (p, bloom, br) => {
    const o = el('g', { transform: `translate(${p.x} ${-p.h})` }, p.g), i = el('g', {}, o)
    if (bloom) el('circle', { r: br, fill: bloom, opacity: .24, filter: 'url(#bleed)' }, i)
    return el('g', { filter: 'url(#wash)' }, i).parentNode
  }
  const paint = (h) => h.lastChild // the washed layer inside a head

  // branch: a clover sprout, three heart-shaped leaflets
  const pA = plant(A, H.A, false, 3)
  leaf(pA, .5, -24, .62, -1, true)
  const clover = head(pA, '#a9cf8a', 24), cl = el('g', { transform: 'scale(1.1)' }, paint(clover))
  const HEART = 'M 0 0 C -5 -4 -14 -8 -13 -17 C -12 -23 -3 -23 0 -16 C 3 -23 12 -23 13 -17 C 14 -8 5 -4 0 0 Z'
  for (const [r, c] of [[-64, '#8dba71'], [64, '#86b36b'], [0, '#9cc47f']]) {
    const g = el('g', { transform: `rotate(${r}) scale(1 .92)` }, cl)
    el('path', { d: HEART, fill: c, opacity: .88 }, g)
    el('path', { d: 'M -6 -12 L 0 -8 L 6 -12', fill: 'none', stroke: '#e6f0d2', 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .7 }, g)
  }

  // commit: a red poppy, seen a little from below, with an inky heart
  const pC = plant(C, H.C, false, 6)
  leaf(pC, .24, -60, 1.05, 1, true); leaf(pC, .44, -52, .85, -1)
  const poppy = head(pC, '#f0644a', 30), pp = el('g', { transform: 'scale(1 .86)' }, paint(poppy))
  const PETAL = 'M 0 2 C -17 0 -26 -14 -20 -25 C -13 -35 13 -35 20 -25 C 26 -14 17 0 0 2 Z'
  for (const r of [45, 135, 225, 315]) el('path', { d: PETAL, fill: '#e4503d', opacity: .82, transform: `rotate(${r})` }, pp)
  for (const r of [0, 90, 180, 270]) el('path', { d: PETAL, fill: 'url(#popG)', opacity: .9, transform: `rotate(${r}) scale(.9)` }, pp)
  for (let i = 0; i < 8; i++) el('path', { d: 'M 0 -9 Q 2 -16 0 -24', fill: 'none', stroke: '#b42c25', 'stroke-width': 1, opacity: .45, transform: `rotate(${i * 45 + 20})` }, pp)
  el('circle', { r: 9.5, fill: '#2f2430', opacity: .85 }, pp)
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; el('circle', { cx: Math.cos(a) * 10.5, cy: Math.sin(a) * 10.5, r: 1.6, fill: '#2a2029' }, pp) }
  el('circle', { r: 5, fill: '#9aa86c' }, pp)
  for (let i = 0; i < 6; i++) el('path', { d: 'M 0 0 L 0 -4.5', stroke: '#4f5a3a', 'stroke-width': .9, transform: `rotate(${i * 60})` }, pp)

  // merge: a cornflower, frilly blue florets around a violet heart
  const pB = plant(B, H.B, false, -5)
  leaf(pB, .22, -58, .95, -1, true); leaf(pB, .44, -50, .8, 1)
  const corn = head(pB, '#7b98e6', 32), cf = el('g', { transform: 'scale(1.25)' }, paint(corn))
  const FLORET = 'M -2.5 -5 L -7.5 -19 L -5 -17.5 L -3.5 -22 L -1 -18.5 L 1 -22.5 L 3 -18.5 L 5.5 -21.5 L 6 -17 L 8 -18.5 L 2.5 -5 Z'
  for (let i = 0; i < 11; i++) el('path', { d: FLORET, fill: i % 2 ? '#5f82d8' : '#5174cf', opacity: .88, transform: `rotate(${i * 360 / 11})` }, cf)
  for (let i = 0; i < 8; i++) el('path', { d: FLORET, fill: '#3f58b5', opacity: .8, transform: `rotate(${i * 45 + 16}) scale(.62)` }, cf)
  el('circle', { r: 5.5, fill: '#4b3a7e' }, cf)
  for (let i = 0; i < 7; i++) { const a = i * 2.39996, r = 1.4 + i * .5; el('circle', { cx: Math.cos(a) * r, cy: Math.sin(a) * r, r: .9, fill: '#c9b8ef' }, cf) }

  // live: the tallest stem, a big cosmos that opens petal by petal
  const pL = plant(L, H.L, true, 8)
  // cosmos foliage is feathery: thin leaflets in fans
  const fern = (f, a, side) => {
    const pt = pL.stem.getPointAtLength(pL.n * f)
    const o = el('g', { transform: `translate(${pt.x} ${pt.y}) scale(${side} 1) rotate(${a})`, filter: 'url(#line)' }, pL.g), i = el('g', {}, o)
    el('rect', { x: -4, y: -30, width: 50, height: 46, fill: 'none' }, i)
    el('path', { d: 'M 0 0 Q 18 -4 38 -2', fill: 'none', stroke: '#86a56b', 'stroke-width': 2, 'stroke-linecap': 'round' }, i)
    for (const [x, l, r] of [[10, 12, -40], [10, 11, 38], [20, 12, -36], [20, 10, 34], [30, 9, -30], [30, 8, 30]])
      el('path', { d: `M ${x} -2 l ${Math.cos(r * Math.PI / 180) * l} ${Math.sin(r * Math.PI / 180) * l}`, fill: 'none', stroke: '#93b276', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, i)
    pL.leaves.push({ f, i, s: 1.1 })
  }
  fern(.16, -34, -1); fern(.32, -38, 1); fern(.52, -32, -1); fern(.7, -40, 1)
  const cos = head(pL, '#f08cb7', 40), cs = paint(cos), petals = []
  const CPET = 'M 0 -6 C -6 -13 -12 -28 -11 -44 L -7 -41 L -3.5 -46 L 0 -42.5 L 3.5 -46 L 7 -41 L 11 -44 C 12 -28 6 -13 0 -6 Z'
  const P = 8
  for (let i = 0; i < P; i++) {
    const o = el('g', { transform: `rotate(${(i + .5) * 360 / P})` }, cs), k = el('g', {}, o)
    el('path', { d: CPET, fill: 'url(#cosB)', opacity: .55, transform: 'scale(.8)' }, k); petals.push(k)
  }
  for (let i = 0; i < P; i++) {
    const o = el('g', { transform: `rotate(${i * 360 / P})` }, cs), k = el('g', {}, o)
    el('path', { d: CPET, fill: 'url(#cosA)', opacity: .82 }, k)
    el('path', { d: 'M 0 -9 L 0 -34', fill: 'none', stroke: '#c24f86', 'stroke-width': .9, opacity: .35 }, k)
    petals.push(k)
  }
  const cosC = el('g', {}, cs)
  const core = el('circle', { r: 11.5, fill: '#f0b23a' }, cosC); el('circle', { r: 7.5, fill: '#df8f27', opacity: .75 }, cosC)
  for (let i = 1; i < 22; i++) { const r = Math.sqrt(i / 22) * 10, a = i * 2.39996; el('circle', { cx: r * Math.cos(a), cy: r * Math.sin(a), r: 1, fill: '#fbd877', opacity: .9 }, cosC) }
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
    [0, 'branch', false, A, -6, ''], [1.05, 'branch', true, A, -H.A - 34, ''],
    [2.0, 'commit', false, A, -H.A - 34, 'p'], [3.4, 'commit', true, C, -H.C - 40, 'p'],
    [4.4, 'merge', false, C, -H.C - 40, ''], [5.5, 'merge', true, B, -H.B - 36, ''],
    [6.4, 'live', false, B, -H.B - 36, 'g'], [7.55, 'live', true, L, -H.L - 54, 'g'],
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
    $('soilLine').style.opacity = .55 * clamp(t / .5); $('soil').style.opacity = .4 + .6 * clamp(t / .5)
    // branch: root to A, clover sprout
    draw($('rail0'), span(t, 0, .7)); scale(nA, pop(t, .65, .35)); draw(taps.A, span(t, .62, .8))
    grow(pA, t, .72, 1.0); scale(clover, pop(t, .95)); fadeIn(tA, t, 1.0)
    // commit: branch root dips to C, poppy
    draw($('br'), span(t, 2.15, 3.0)); draw($('rail1'), t < 4.5 ? span(t, 2.15, 3.0) * .5 : .5 + span(t, 4.55, 5.1) * .5)
    scale(nC, pop(t, 2.98, .35)); draw(taps.C, span(t, 2.92, 3.08))
    grow(pC, t, 2.98, 3.35); scale(poppy, pop(t, 3.3)); fadeIn(tC, t, 3.4)
    // merge: branch root rejoins at B, cornflower
    draw($('mg'), span(t, 4.55, 5.1)); scale(nB, pop(t, 5.08, .35)); draw(taps.B, span(t, 5.0, 5.15))
    grow(pB, t, 5.06, 5.45); scale(corn, pop(t, 5.4, .5)); fadeIn(tB, t, 5.5)
    // live: green root to L, the cosmos grows tallest and opens last
    draw($('go'), span(t, 6.55, 7.0)); scale(nL, pop(t, 6.98, .35)); draw(taps.L, span(t, 6.95, 7.08))
    grow(pL, t, 7.0, 7.55); scale(cos, t < 7.45 ? 0 : 1); scale(cosC, pop(t, 7.45, .4)); fadeIn(tL, t, 7.55)
    petals.forEach((pe, j) => { const i = j % P, back = j < P; const s = ease((t - 7.5 - i * .06 - (back ? .12 : 0)) / .4); pe.setAttribute('transform', `scale(${s})`); pe.style.opacity = s > 0 ? 1 : 0 })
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
