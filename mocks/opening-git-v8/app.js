// opening-git-v8: "paper cut" take on opening-git-v3. Each git step grows a cut-paper flower up out of the soil (branch -> leaf sprig,
// commit -> anemone, merge -> ranunculus, live -> pop-up dahlia); the roots under the soil are the git graph. Everything is a function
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

  // seeded noise so the torn edges are the same on every load
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647

  // background: low cut-paper hills behind the bed (pale mint, blush, butter)
  const hill = (x, w, h, fill) => el('path', { class: 'hill', d: `M ${x - w} 2 C ${x - w * .55} ${-h} ${x + w * .55} ${-h} ${x + w} 2 Z`, fill, filter: 'url(#shs)' }, $('hills'))
  hill(-330, 230, 58, '#d3f0e2'); hill(-40, 170, 34, '#ffdbe7'); hill(780, 260, 64, '#fbe7b4'); hill(560, 150, 30, '#d3f0e2'); hill(1050, 200, 44, '#ffdbe7')

  // soil: a torn kraft strip (deckled top edge with a pale fibre rim) and a darker strip lower down
  let sd = 'M -1400 900 L -1400 0'
  for (let x = -1400; x <= 1800; x += 7) sd += ` L ${x} ${(Math.sin(x * .021) * 1.4 + (rnd() - .5) * 2.2).toFixed(2)}`
  $('soil').setAttribute('d', sd + ' L 1800 900 Z')
  let sd2 = 'M -1400 900 L -1400 120'
  for (let x = -1400; x <= 1800; x += 9) sd2 += ` L ${x} ${(122 + Math.sin(x * .013) * 5 + (rnd() - .5) * 2.4).toFixed(2)}`
  $('soil2').setAttribute('d', sd2 + ' L 1800 900 Z')
  // paper flecks in the soil
  for (const [x, y, r] of [[-180, 16, 3], [-60, 96, 2.5], [90, 30, 2], [250, 102, 3.2], [300, 18, 2], [430, 100, 2.4], [470, 22, 1.8], [640, 70, 3], [700, 24, 2.2], [-250, 64, 2.2], [-420, 30, 2.6], [820, 40, 2.4]])
    el('path', { class: 'fleck', d: `M ${x - r * 1.6} ${y} L ${x - r * .2} ${y - r} L ${x + r * 1.5} ${y - r * .2} L ${x + r * .4} ${y + r} Z` }, $('pebbles'))

  // roots (the git graph)
  $('rail0').setAttribute('d', `M ${A - 900} ${RY} L ${A - 9} ${RY}`)
  $('rail1').setAttribute('d', `M ${A + 9} ${RY} L ${B - 9} ${RY}`)
  $('br').setAttribute('d', `M ${A + 9} ${RY} C ${A + 42} ${RY} ${A + 42} ${DIP} ${A + 76} ${DIP} L ${C - 8} ${DIP}`)
  $('mg').setAttribute('d', `M ${C + 8} ${DIP} L ${B - 76} ${DIP} C ${B - 42} ${DIP} ${B - 42} ${RY} ${B - 9} ${RY}`)
  $('go').setAttribute('d', `M ${B + 9} ${RY} L ${L - 11} ${RY}`)
  const tap = (x, y0, color) => el('path', { class: 'tap', d: `M ${x} ${y0} L ${x} 1`, stroke: color }, $('taps'))
  const taps = { A: tap(A, RY - 8, '#c9a674'), C: tap(C, DIP - 8, '#2d55d2'), B: tap(B, RY - 8, '#c9a674'), L: tap(L, RY - 11, '#1f9a6e') }

  // root nodes: little paper discs
  const nodeG = (x, y) => { const g = el('g', { transform: `translate(${x} ${y})`, filter: 'url(#shs)' }, $('nodes')); return el('g', {}, g) }
  const nA = nodeG(A, RY); el('circle', { class: 'halo', r: 9 }, nA); el('circle', { class: 'dot', r: 4.5 }, nA)
  const nC = nodeG(C, DIP); el('circle', { class: 'halo', r: 9.5 }, nC); el('circle', { class: 'cdot', r: 5.5 }, nC)
  const nB = nodeG(B, RY); el('circle', { class: 'halo', r: 9 }, nB); el('circle', { class: 'dot', r: 4.5 }, nB)
  const nL = nodeG(L, RY); el('circle', { class: 'ring', r: 8 }, nL)
  const headG = el('circle', { class: 'glow', r: 8 }, $('nodes')), headD = el('circle', { class: 'cdot', r: 4 }, $('nodes'))

  // timestamps sit just under the soil line, under each flower
  const label = (x, text, cls = '') => { const e = el('text', { class: 'tm ' + cls, x, y: 24 }, $('nodes')); e.textContent = text; return e }
  const tA = label(A, at(S.branch?.ago)), tC = label(C, at(S.commit?.ago)), tB = label(B, at(S.merge?.ago)), tL = label(L, at(S.live?.ago), 'g')

  // ---- Plants. Each: sway group (rotates about its base) > paper-strip stem + folded leaves + head
  const SH = 'url(#sh)'
  const LEAF_UP = 'M 0 0 C 8 -10 22 -11 32 0 Z', LEAF_DN = 'M 0 0 C 8 8 22 8 32 0 Z'
  const leafShape = (parent, dk) => { el('path', { class: 'leaf' + (dk ? ' dk' : ''), d: LEAF_UP }, parent); el('path', { class: 'leaf2' + (dk ? ' dk' : ''), d: LEAF_DN }, parent) }
  const plant = (x, h, thick, bend) => {
    const g = el('g', {}, $('plants'))
    const stem = el('path', { class: 'stem' + (thick ? ' thick' : ''), d: `M ${x} 0 C ${x + bend} ${-h * .35} ${x - bend} ${-h * .7} ${x} ${-h}`, filter: SH }, g)
    const n = stem.getTotalLength(); stem.style.strokeDasharray = n
    return { x, h, g, stem, n, leaves: [], parts: [] }
  }
  // a leaf hung on the stem at fraction f of its length, angle a (deg), size s, flipped if side < 0
  const leaf = (p, f, a, s, side, dk) => {
    const pt = p.stem.getPointAtLength(p.n * f)
    const o = el('g', { transform: `translate(${pt.x} ${pt.y}) scale(${side} 1) rotate(${a})`, filter: SH }, p.g)
    const i = el('g', {}, o); leafShape(i, dk)
    p.leaves.push({ f, i, s }); return i
  }
  const head = (p) => { const o = el('g', { transform: `translate(${p.x} ${-p.h})` }, p.g); return el('g', {}, o) }
  // a folded paper petal: left half in one shade, right half in a lighter one (the crease runs down the middle)
  const petal = (parent, len, w, c1, c2, round) => {
    for (const [sx, c] of [[-1, c1], [1, c2]]) {
      const d = round
        ? `M 0 0 C ${sx * w * .9} ${-len * .12} ${sx * w * 1.2} ${-len * .7} ${sx * w * .6} ${-len * .93} Q ${sx * w * .25} ${-len * 1.04} 0 ${-len} Z`
        : `M 0 0 C ${sx * w} ${-len * .22} ${sx * w * .8} ${-len * .82} 0 ${-len} Z`
      el('path', { d, fill: c }, parent)
    }
  }
  // a ring of petals as one paper layer (one shadow per layer)
  const ring = (parent, n, len, w, c1, c2, off, round) => {
    const o = el('g', { filter: SH }, parent), g = el('g', {}, o)
    for (let i = 0; i < n; i++) petal(el('g', { transform: `rotate(${(i + off) * 360 / n})` }, g), len, w, c1, c2, round)
    return g
  }

  // branch: a leaf sprig, three folded leaves at the top
  const pA = plant(A, H.A, false, 3)
  leaf(pA, .45, -20, .7, -1, true); leaf(pA, .7, -30, .55, 1)
  const sproutTop = head(pA)
  for (const [side, a, s] of [[1, -40, 1], [-1, -40, 1], [1, -90, .8]]) { const o = el('g', { transform: `scale(${side} 1) rotate(${a}) scale(${s})`, filter: SH }, sproutTop); leafShape(o, side < 0) }

  // commit: a white anemone with a navy centre
  const pC = plant(C, H.C, false, 5)
  leaf(pC, .22, -62, 1.15, 1, true); leaf(pC, .4, -55, .95, -1)
  const anem = head(pC)
  ring(anem, 6, 34, 15, '#eee7d8', '#fffdf6', .5, true)
  ring(anem, 6, 26, 12.5, '#f1eadc', '#fffefa', 0, true)
  const anC = el('g', { filter: SH }, anem)
  for (let i = 0; i < 16; i++) { const a = i * Math.PI * 2 / 16; el('circle', { cx: Math.cos(a) * 11, cy: Math.sin(a) * 11, r: 1.7, fill: '#1e2656' }, anC) }
  el('circle', { r: 7.5, cx: 1.1, cy: -.9, fill: '#2d55d2' }, anC) // riso misregistration
  el('circle', { r: 7, fill: '#1e2656', style: 'mix-blend-mode:multiply' }, anC)

  // merge: a layered pink ranunculus (scalloped paper discs, stacked into a dome)
  const pB = plant(B, H.B, false, -5)
  leaf(pB, .2, -50, 1.05, -1, true); leaf(pB, .42, -48, 1, 1)
  const ranun = head(pB), rLayers = []
  const scallop = (r, n) => { let d = `M ${r} 0`; for (let i = 0; i < n; i++) { const a0 = i * 2 * Math.PI / n, a1 = (i + 1) * 2 * Math.PI / n, am = (a0 + a1) / 2; d += ` Q ${(r * 1.2 * Math.cos(am)).toFixed(2)} ${(r * 1.2 * Math.sin(am)).toFixed(2)} ${(r * Math.cos(a1)).toFixed(2)} ${(r * Math.sin(a1)).toFixed(2)}` } return d + ' Z' }
  for (const [r, n, fill, dy, rot] of [[25, 11, '#e8306f', 0, 0], [20.5, 10, '#ff4f8b', -1.5, 14], [16, 9, '#ff74a2', -2.8, 5], [11.5, 8, '#ff9bbd', -3.8, 20], [7, 6, '#ffc2d6', -4.4, 8], [3, 5, '#ff74a2', -4.6, 0]]) {
    const o = el('g', { transform: `translate(0 ${dy}) rotate(${rot})`, filter: SH }, ranun), g = el('g', {}, o)
    el('path', { d: scallop(r, n), fill }, g); rLayers.push(g)
  }

  // live: the tallest stem, a big layered dahlia that pops up like a pop-up book
  const pL = plant(L, H.L, true, 7)
  leaf(pL, .18, -40, 1.5, -1, true); leaf(pL, .36, -42, 1.4, 1); leaf(pL, .56, -38, 1.05, -1)
  const sun = head(pL), HINGE = 24
  const popG = el('g', {}, sun)
  const dRings = [
    ring(popG, 18, 52, 8.5, '#eea21f', '#f7c24f', 0),
    ring(popG, 16, 41, 8, '#ff3f80', '#ff74a2', .5),
    ring(popG, 14, 30, 7, '#f7b733', '#ffd767', 0),
    ring(popG, 11, 19, 6, '#ff5c92', '#ff94b8', .5),
  ]
  const sunC = el('g', { filter: SH }, popG)
  el('circle', { r: 9.5, cx: -1, cy: 1, fill: '#ff4f8b', opacity: .55 }, sunC) // riso misregistration
  const core = el('circle', { r: 9, fill: '#2d55d2' }, sunC)
  for (let i = 1; i < 12; i++) { const r = Math.sqrt(i / 12) * 6.5, a = i * 2.39996; el('circle', { cx: r * Math.cos(a), cy: r * Math.sin(a), r: 1, fill: '#ffd767' }, sunC) }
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
    [2.0, 'commit', false, A, -H.A - 30, 'p'], [3.4, 'commit', true, C, -H.C - 46, 'p'],
    [4.4, 'merge', false, C, -H.C - 46, ''], [5.5, 'merge', true, B, -H.B - 38, ''],
    [6.4, 'live', false, B, -H.B - 38, 'g'], [7.55, 'live', true, L, -H.L - 64, 'g'],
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
    $('soil').style.opacity = $('soil2').style.opacity = .4 + .6 * clamp(t / .5)
    // branch: root to A, sprout
    draw($('rail0'), span(t, 0, .7)); scale(nA, pop(t, .65, .35)); draw(taps.A, span(t, .62, .8))
    grow(pA, t, .72, 1.0); scale(sproutTop, pop(t, .95)); fadeIn(tA, t, 1.0)
    // commit: branch root dips to C, anemone
    draw($('br'), span(t, 2.15, 3.0)); draw($('rail1'), t < 4.5 ? span(t, 2.15, 3.0) * .5 : .5 + span(t, 4.55, 5.1) * .5)
    scale(nC, pop(t, 2.98, .35)); draw(taps.C, span(t, 2.92, 3.08))
    grow(pC, t, 2.98, 3.35); scale(anem, pop(t, 3.3)); fadeIn(tC, t, 3.4)
    // merge: branch root rejoins at B, ranunculus
    draw($('mg'), span(t, 4.55, 5.1)); scale(nB, pop(t, 5.08, .35)); draw(taps.B, span(t, 5.0, 5.15))
    grow(pB, t, 5.06, 5.45); scale(ranun, t >= 5.38 ? 1 : 0); rLayers.forEach((g, j) => scale(g, pop(t, 5.38 + j * .05, .4))); fadeIn(tB, t, 5.5)
    // live: green root to L, the dahlia grows tallest and pops up last
    draw($('go'), span(t, 6.55, 7.0)); scale(nL, pop(t, 6.98, .35)); draw(taps.L, span(t, 6.95, 7.08))
    grow(pL, t, 7.0, 7.55); fadeIn(tL, t, 7.55)
    // pop-up book: the head unfolds up off its hinge, then each paper layer springs out, back to front, with a small twist
    const u = clamp((t - 7.4) / .45)
    const fy = u === 0 ? 0 : Math.min(1.12, 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * .12 * (1 - u))
    popG.setAttribute('transform', `translate(0 ${HINGE}) scale(${(.8 + .2 * fy).toFixed(4)} ${fy.toFixed(4)}) translate(0 ${-HINGE})`); popG.style.opacity = u > 0 ? 1 : 0
    dRings.forEach((g, j) => { const v = clamp((t - 7.5 - j * .1) / .4), s = v === 0 ? .25 : .25 + .75 * (1 + 2.2 * Math.pow(v - 1, 3) + 1.2 * Math.pow(v - 1, 2)); g.setAttribute('transform', `rotate(${((1 - v) * (j % 2 ? 22 : -22)).toFixed(2)}) scale(${s.toFixed(4)})`) })
    scale(sunC, pop(t, 7.85, .4))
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
