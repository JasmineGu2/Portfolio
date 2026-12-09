// opening-git-v6: "night garden" take on opening-git-v3. Same git story and timing, grown at dusk: branch -> fern curl,
// commit -> bluebell, merge -> lavender spike, live -> a glowing white moonflower that opens last. The roots under the
// soil are the git graph, drawn as faint glowing threads. Stars twinkle and fireflies drift; everything is a function of
// time t, so replay and ?t=<seconds> (freeze, for screenshots) are free. Copy: content/opening-git.md.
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
  const H = { A: 70, C: 132, B: 150, L: 232 } // stem heights
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }

  // ---- Sky: a few stars, a thin moon, distant grass tufts on the horizon (all world units, behind the bed)
  const stars = []
  for (const [x, y, r, ph] of [[-260, -330, 1.4, 0], [-140, -250, 1, 1.3], [-20, -360, 1.7, 2.1], [70, -230, .9, .4], [140, -320, 1.2, 3.3], [250, -370, 1, 2.6],
    [300, -260, 1.5, 1.1], [400, -340, .9, 4.2], [460, -380, 1.3, .8], [640, -320, 1.6, 2.9], [720, -240, 1, 1.7], [-330, -200, 1.1, 3.8], [800, -360, 1.2, .2],
    [-420, -290, 1.4, 2.4], [880, -280, .9, 3.1], [210, -190, .8, 4.8], [560, -230, .8, 1.9], [-90, -180, .8, 5.2]]) {
    const g = el('g', { transform: `translate(${x} ${y})` }, $('sky'))
    if (r > 1.35) el('path', { d: `M 0 ${-r * 3.4} L ${r * .5} 0 L 0 ${r * 3.4} L ${-r * .5} 0 Z M ${-r * 3.4} 0 L 0 ${r * .5} L ${r * 3.4} 0 L 0 ${-r * .5} Z`, class: 'star', opacity: .55 }, g)
    el('circle', { r, class: 'star' }, g)
    stars.push({ g, ph, sp: .9 + (ph % 1.3) })
  }
  const moon = el('g', { transform: 'translate(40 -318) rotate(-18)' }, $('sky'))
  el('circle', { r: 40, fill: 'url(#halo)', opacity: .22 }, moon)
  el('path', { d: 'M 0 -15 A 15 15 0 1 0 0 15 A 10 15 0 1 1 0 -15 Z', fill: 'url(#moonG)', opacity: .92 }, moon)
  for (let x = -1100; x < 1700; x += 34 + Math.abs(Math.sin(x)) * 40) {
    const h = 6 + Math.abs(Math.sin(x * 1.7)) * 10
    el('path', { class: 'tuft', d: `M ${x} 1 Q ${x - 2} ${-h * .6} ${x - 5} ${-h} M ${x + 3} 1 Q ${x + 4} ${-h * .5} ${x + 8} ${-h * .8}` }, $('tufts'))
  }

  // soil: a gently wavy glowing line and a few dim pebbles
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
  const taps = { A: tap(A, RY - 8, '#7774c0'), C: tap(C, DIP - 8, '#b9a8ff'), B: tap(B, RY - 8, '#7774c0'), L: tap(L, RY - 11, '#8ce8c6') }

  // root nodes
  const nodeG = (x, y) => { const g = el('g', { transform: `translate(${x} ${y})` }, $('nodes')); return el('g', {}, g) }
  const nA = nodeG(A, RY); el('circle', { class: 'halo', r: 8 }, nA); el('circle', { class: 'dot', r: 3.5 }, nA)
  const nC = nodeG(C, DIP); el('circle', { class: 'glow', r: 8 }, nC); el('circle', { class: 'cdot', r: 4 }, nC)
  const nB = nodeG(B, RY); el('circle', { class: 'halo', r: 8 }, nB); el('circle', { class: 'dot', r: 3.5 }, nB)
  const nL = nodeG(L, RY); el('circle', { class: 'ring', r: 7 }, nL)
  const headG = el('circle', { class: 'glow', r: 7 }, $('nodes')), headD = el('circle', { class: 'cdot', r: 3 }, $('nodes'))

  // timestamps sit just under the soil line, under each flower
  const label = (x, text, cls = '') => { const e = el('text', { class: 'tm ' + cls, x, y: 24 }, $('nodes')); e.textContent = text; return e }
  const tA = label(A, at(S.branch?.ago)), tC = label(C, at(S.commit?.ago)), tB = label(B, at(S.merge?.ago)), tL = label(L, at(S.live?.ago), 'g')

  // ---- Plants. Each: sway group (rotates about its base) > stem path + leaves + head
  const LEAF = 'M 0 0 C 8 -9 22 -10 32 0 C 22 8 8 8 0 0 Z', RIB = 'M 2 0 Q 16 -1 28 0'
  const STRAP = 'M 0 0 C 12 -7 32 -9 50 -4 C 32 1 12 4 0 0 Z', PINNA = 'M 0 0 C 5 -5 14 -5 20 0 C 14 4 5 4 0 0 Z'
  const plant = (x, h, thick, bend, lean = 0) => {
    const g = el('g', {}, $('plants'))
    const stem = el('path', { class: 'stem' + (thick ? ' thick' : ''), d: `M ${x} 0 C ${x + bend} ${-h * .35} ${x - bend + lean * .3} ${-h * .75} ${x + lean} ${-h}` }, g)
    const n = stem.getTotalLength(); stem.style.strokeDasharray = n
    return { x, h, top: x + lean, g, stem, n, leaves: [], parts: [] }
  }
  // a leaf hung on the stem at fraction f of its length, angle a (deg), size s, flipped if side < 0
  const leaf = (p, f, a, s, side, dk, shape = LEAF, rib = true) => {
    const pt = p.stem.getPointAtLength(p.n * f)
    const o = el('g', { transform: `translate(${pt.x} ${pt.y}) scale(${side} 1) rotate(${a})` }, p.g)
    const i = el('g', {}, o); el('path', { class: 'leaf' + (dk ? ' dk' : ''), d: shape }, i); if (rib) el('path', { class: 'rib', d: RIB }, i)
    p.leaves.push({ f, i, s }); return i
  }
  const head = (p) => { const o = el('g', { transform: `translate(${p.top} ${-p.h})` }, p.g); return el('g', {}, o) }

  // branch: a fern whose tip is still a curled fiddlehead
  const pA = plant(A, H.A, false, 3)
  for (const [f, side] of [[.3, -1], [.42, 1], [.56, -1], [.68, 1], [.8, -1]]) leaf(pA, f, -28, 1.05 - f * .7, side, side < 0, PINNA, false)
  const fernTop = head(pA)
  const sp = []; { const cxs = 9, cys = -15, r0 = Math.hypot(cxs, cys), a0 = Math.atan2(-cys, -cxs)
    for (let i = 0; i <= 60; i++) { const u = i / 60, a = a0 + u * Math.PI * 2.5, r = r0 * (1 - u * .82); sp.push(`${(cxs + r * Math.cos(a)).toFixed(2)} ${(cys + r * Math.sin(a)).toFixed(2)}`) } }
  const curl = el('path', { d: 'M ' + sp.join(' L '), fill: 'none', stroke: '#93dcc0', 'stroke-width': 2.6, 'stroke-linecap': 'round', class: 'lum' }, fernTop)
  for (const [x, y, a] of [[-4, -12, -60], [-6, -24, -100], [2, -32, -150]]) el('path', { d: PINNA, transform: `translate(${x} ${y}) rotate(${a}) scale(.38)`, class: 'leaf' }, fernTop)

  // commit: a bluebell, stem arching over with three hanging bells
  const pC = plant(C, H.C, false, 4, 10)
  leaf(pC, .04, -70, 1.15, 1, true, STRAP); leaf(pC, .06, -66, 1.0, -1, false, STRAP)
  const bell = el('g', {}, head(pC))
  el('path', { d: 'M 0 0 C 10 -12 26 -12 36 4', fill: 'none', stroke: '#5f9c95', 'stroke-width': 2, 'stroke-linecap': 'round' }, bell)
  const bellAt = (x, y, s, a) => {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${a}) scale(${s})` }, bell)
    el('path', { d: 'M 0 -3 L 0 4', stroke: '#5f9c95', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, g)
    el('path', { d: 'M -7 4 C -9 12 -9 20 -12 24 C -8 23 -6 26 -3 23 C 0 27 3 27 3 23 C 6 26 9 23 12 24 C 9 20 9 12 7 4 C 4 1 -4 1 -7 4 Z', fill: '#9fd6f2', stroke: '#d4f1ff', 'stroke-width': 1, class: 'lum' }, g)
    el('path', { d: 'M -3 7 C -4 12 -4 16 -5 19', fill: 'none', stroke: '#e6f8ff', 'stroke-width': 1.2, 'stroke-linecap': 'round', opacity: .8 }, g)
  }
  bellAt(4, -4, .85, 8); bellAt(18, -9, 1, 2); bellAt(34, 4, 1.1, -6)

  // merge: a lavender spike, buds stacked up the tip
  const pB = plant(B, H.B, false, -5)
  leaf(pB, .12, -55, .95, -1, true); leaf(pB, .18, -50, .85, 1); leaf(pB, .38, -42, .7, -1)
  const spike = head(pB)
  for (let i = 0; i < 7; i++) {
    const y = -4 - i * 7.5, w = 5.2 - i * .45
    for (const s of [-1, 1]) el('ellipse', { cx: s * w * .55, cy: y, rx: w * .62, ry: w, transform: `rotate(${s * 22} ${s * w * .55} ${y})`, fill: i % 2 ? '#c8b8ff' : '#b7a3fb', stroke: '#e5dcff', 'stroke-width': .7, class: 'lum' }, spike)
  }
  el('ellipse', { cx: 0, cy: -58, rx: 2.6, ry: 4, fill: '#d9ceff', class: 'lum' }, spike)

  // live: the tallest stem, a white moonflower that opens lobe by lobe, its halo glowing brighter
  const pL = plant(L, H.L, true, 7)
  leaf(pL, .18, -40, 1.5, -1, true); leaf(pL, .36, -42, 1.4, 1); leaf(pL, .56, -38, 1.05, -1)
  const moonHead = head(pL)
  const halo = el('circle', { r: 92, fill: 'url(#halo)', opacity: 0 }, moonHead)
  const flower = el('g', { filter: 'url(#bloom)' }, moonHead), petals = []
  const P = 5
  for (let i = 0; i < P; i++) { // back lobes, faint lavender
    const o = el('g', { transform: `rotate(${(i + .5) * 360 / P})` }, flower), k = el('g', {}, o)
    el('path', { d: 'M 0 0 C -16 -10 -26 -30 -18 -40 Q 0 -48 18 -40 C 26 -30 16 -10 0 0 Z', fill: '#d9d2f6', opacity: .75 }, k); petals.push(k)
  }
  for (let i = 0; i < P; i++) { // front lobes, moonlit white with a pale star rib
    const o = el('g', { transform: `rotate(${i * 360 / P})` }, flower), k = el('g', {}, o)
    el('path', { d: 'M 0 0 C -17 -9 -27 -31 -19 -42 Q 0 -50 19 -42 C 27 -31 17 -9 0 0 Z', fill: '#f8f6ff', stroke: '#ffffff', 'stroke-width': 1 }, k)
    el('path', { d: 'M 0 -4 L 0 -41', stroke: '#d6eadb', 'stroke-width': 1.4, 'stroke-linecap': 'round', opacity: .9 }, k)
    petals.push(k)
  }
  const moonC = el('g', {}, flower)
  const core = el('circle', { r: 10, fill: '#eef4cf' }, moonC); el('circle', { r: 5, fill: '#dbe8a8' }, moonC)
  for (let i = 0; i < 5; i++) el('circle', { cx: 2.6 * Math.cos(i * 1.2566), cy: 2.6 * Math.sin(i * 1.2566), r: .9, fill: '#fffbe0' }, moonC)
  const plants = [pA, pC, pB, pL]

  // ---- Fireflies drift over the bed
  const flies = [[-90, -60, 0], [60, -120, 1.4], [120, -40, 2.7], [250, -95, .7], [300, -190, 3.6], [420, -55, 2.1], [610, -140, 4.4], [680, -60, 1.1], [-200, -110, 5.3]]
    .map(([x, y, ph]) => { const g = el('g', {}, $('flies')); el('circle', { class: 'flyg', r: 7 }, g); el('circle', { class: 'fly', r: 1.8 }, g); return { g, x, y, ph } })

  // dash-drawn paths
  const dash = (p) => { const n = p.getTotalLength(); p.style.strokeDasharray = n; return n }
  const lens = new Map([...['rail0', 'rail1', 'br', 'mg', 'go'].map((id) => [$(id), dash($(id))]), ...Object.values(taps).map((p) => [p, dash(p)]), ...plants.map((p) => [p.stem, p.n]), [curl, dash(curl)]])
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
    [0, 'branch', false, A, -6, ''], [1.05, 'branch', true, A, -H.A - 44, ''],
    [2.0, 'commit', false, A, -H.A - 44, 'p'], [3.4, 'commit', true, C + 22, -H.C - 22, 'p'],
    [4.4, 'merge', false, C + 22, -H.C - 22, ''], [5.5, 'merge', true, B, -H.B - 70, ''],
    [6.4, 'live', false, B, -H.B - 70, 'g'], [7.55, 'live', true, L, -H.L - 60, 'g'],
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
    $('soilLine').style.opacity = .3 + .5 * clamp(t / .5)
    // night life: stars twinkle, fireflies wander in and pulse
    for (const s of stars) s.g.style.opacity = reduce ? .8 : .45 + .55 * (.5 + .5 * Math.sin(t * s.sp * 1.6 + s.ph * 2))
    for (const f of flies) {
      const m = reduce ? 0 : 1, x = f.x + Math.sin(t * .55 + f.ph) * 20 * m, y = f.y + Math.cos(t * .8 + f.ph * 1.3) * 11 * m
      f.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`)
      f.g.style.opacity = clamp((t - .3 - f.ph * .25) / .8) * (reduce ? .8 : .35 + .65 * Math.pow(.5 + .5 * Math.sin(t * 2.1 + f.ph * 3), 2))
    }
    // branch: root to A, the fern grows and its fiddlehead curls in
    draw($('rail0'), span(t, 0, .7)); scale(nA, pop(t, .65, .35)); draw(taps.A, span(t, .62, .8))
    grow(pA, t, .72, 1.0); fernTop.style.opacity = t > .95 ? 1 : 0; draw(curl, span(t, .95, 1.45)); fadeIn(tA, t, 1.0)
    // commit: branch root dips to C, the bluebell arches over
    draw($('br'), span(t, 2.15, 3.0)); draw($('rail1'), t < 4.5 ? span(t, 2.15, 3.0) * .5 : .5 + span(t, 4.55, 5.1) * .5)
    scale(nC, pop(t, 2.98, .35)); draw(taps.C, span(t, 2.92, 3.08))
    grow(pC, t, 2.98, 3.35); scale(bell, pop(t, 3.3)); fadeIn(tC, t, 3.4)
    // merge: branch root rejoins at B, lavender spike
    draw($('mg'), span(t, 4.55, 5.1)); scale(nB, pop(t, 5.08, .35)); draw(taps.B, span(t, 5.0, 5.15))
    grow(pB, t, 5.06, 5.45); scale(spike, pop(t, 5.4, .5)); fadeIn(tB, t, 5.5)
    // live: glowing root to L, the moonflower grows tallest and opens last
    draw($('go'), span(t, 6.55, 7.0)); scale(nL, pop(t, 6.98, .35)); draw(taps.L, span(t, 6.95, 7.08))
    grow(pL, t, 7.0, 7.55); scale(moonC, pop(t, 7.45, .4)); fadeIn(tL, t, 7.55)
    petals.forEach((pe, j) => { const i = j % P, back = j < P, s = ease((t - 7.5 - i * .07 - (back ? .12 : 0)) / .45); pe.setAttribute('transform', `rotate(${(1 - s) * -30}) scale(${s})`); pe.style.opacity = s > 0 ? 1 : 0 })
    halo.style.opacity = span(t, 7.6, 8.5) * (.85 + (swayOn ? .15 * Math.sin(t * 1.8) : .15))
    sway(pA, t, 1.6, 2.2, 0); sway(pC, t, 3.7, 1.6, 1.7); sway(pB, t, 5.8, 1.4, 3.1); sway(pL, t, 8.2, 1.0, 4.4)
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
      if (!end || swayOn) raf = requestAnimationFrame(loop) // keep swaying and twinkling while held (?stay=1)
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
