// opening-git-v7: "pixel garden" take on opening-git-v3, drawn as the footer's pixel flower bed coming to life. Sprites and
// palette come from /mocks/macbook-desktop-v1/pixelsprites.js (branch -> pink tulip, commit -> lilac spike, merge -> two
// daisies whose stems join, live -> a tall sunflower built in the same palette), and the bed fills in behind them. Every
// mark is a square cell on an 8-unit grid with the moment it appears, so stems grow cell by cell and the sunflower
// assembles last. Everything is a function of time t, so replay and ?t=<seconds> (freeze) are free. Copy: content/opening-git.md.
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
  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }

  // ---- Timeline helpers
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
  const unease = (y) => (y < .5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2)
  const span = (t, a, b) => ease((t - a) / (b - a))
  // the moment an eased span [a, b] reaches fraction y
  const when = (a, b, y) => a + (b - a) * unease(clamp(y))
  const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(7)

  // ---- Grid. One cell = G world units. Cell (c, r): column c, row r; row 0 is the top row of soil, negative rows are air.
  const G = 8
  const cells = [] // { e, ta, tb, blink, on }
  const cell = (parent, c, r, fill, ta = 0, tb = Infinity, blink = null) => {
    const e = el('rect', { x: c * G, y: r * G, width: G, height: G, fill }, parent)
    const o = { e, ta, tb, blink, on: true }; cells.push(o); return o
  }
  const cx_ = (c) => c * G + G / 2 // world x of a column's centre

  // the footer's sprite set and palette (mocks/macbook-desktop-v1/pixelsprites.js)
  const PS = window.PixelSprites, PC = PS.C, SP = PS.S

  // columns of the four plants, root rows
  const A = 0, C = 15, B = 30, L = 45 // the live sunflower's 2-wide stem is columns 45-46
  const RY = 4, DIP = 8
  const MID = (cx_(A) + (L + 1) * G) / 2

  // ---- Ground: the footer's soft strip, with little grass pixels along its top (static)
  const ground = $('ground')
  for (let c = -200; c < 250; c++) if (rnd() < .5) cell(ground, c, -1, rnd() < .5 ? PC.l : PC.g)
  // ---- Roots: the git graph as pixel lines. Each is a list of cells drawn in order over a span.
  const roots = $('roots')
  const line = (pts, fill, a, b, a2, b2) => { // pts: [[c, r], ...]; optional second span for the back half (rail1)
    const out = []
    pts.forEach(([c, r], i) => {
      const n = pts.length, half = a2 != null && i >= n / 2
      const ta = half ? when(a2, b2, (i + 1 - n / 2) / (n / 2)) : when(a, b, (i + 1) / (a2 != null ? n / 2 : n))
      out.push({ ...cell(roots, c, r, fill, ta), c, r })
    })
    return out
  }
  const run = (c0, c1, r) => { const o = []; for (let c = c0; c <= c1; c++) o.push([c, r]); return o }
  const stairs = (c0, r0, r1) => { const o = [], d = Math.sign(r1 - r0); for (let i = 1; i <= Math.abs(r1 - r0); i++) o.push([c0 + i, r0 + i * d], [c0 + i, r0 + (i - 1) * d]); return o }
  const ROOT = '#cbbb9c', LAV = PC.p, GRN = PC.g
  line(run(A - 120, A - 2, RY), ROOT, 0, .7)
  line(run(A + 2, B - 2, RY), ROOT, 2.15, 3.0, 4.55, 5.1)
  const br = line([...run(A + 2, A + 3, RY), ...stairs(A + 3, RY, DIP).map(([c, r]) => [c, r]), ...run(A + 4 + (DIP - RY), C - 2, DIP)].filter((p, i, a) => a.findIndex((o) => o[0] === p[0] && o[1] === p[1]) === i), LAV, 2.15, 3.0)
  const mgPts = [...run(C + 2, B - 4 - (DIP - RY), DIP)]
  for (let i = 1; i <= DIP - RY; i++) { const c = B - 4 - (DIP - RY) + i; mgPts.push([c, DIP - i + 1], [c, DIP - i]) }
  mgPts.push(...run(B - 3, B - 2, RY))
  const mg = line(mgPts.filter((p, i, a) => a.findIndex((o) => o[0] === p[0] && o[1] === p[1]) === i), LAV, 4.55, 5.1)
  const go = line(run(B + 2, L - 2, RY), GRN, 6.55, 7.0)
  // taps: from each node up to the soil
  const tap = (c, r0, fill, a, b) => line(Array.from({ length: r0 - 1 }, (_, i) => [c, r0 - 1 - i]), fill, a, b)
  tap(A, RY, '#d6c8ab', .62, .8); tap(C, DIP, PC.P, 2.92, 3.08); tap(B, RY, '#d6c8ab', 5.0, 5.15); tap(L, RY, PC.l, 6.95, 7.08)

  // nodes: a plus with soft corners, plus a one-beat flash ring when they land
  const node = (c, r, t, core, soft, ring) => {
    for (const [dc, dr] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) cell(roots, c + dc, r + dr, soft, t, t + .18)
    for (const [dc, dr] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cell(roots, c + dc, r + dr, soft, t + .18)
    if (ring) { for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) cell(roots, c + dc, r + dr, core, t); cell(roots, c, r, '#e8dfcc', t) }
    else for (const [dc, dr] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) cell(roots, c + dc, r + dr, core, t)
  }
  node(A, RY, .65, '#b9a888', '#e3d8c2'); node(C, DIP, 2.98, PC.v, PC.P); node(B, RY, 5.08, '#b9a888', '#e3d8c2'); node(L, RY, 6.98, PC.g, PC.L, true)
  // the bright tip that leads whichever root is drawing
  const head = el('g', {}, $('roots'))
  for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) el('rect', { class: 'hs', x: dc * G, y: dr * G, width: G, height: G }, head)
  const headC = el('rect', { x: 0, y: 0, width: G, height: G }, head)

  // timestamps sit in the soil, under each flower
  const label = (x, text, cls = '') => { const e = el('text', { class: 'tm ' + cls, x, y: RY * G - 12 }, $('labels')); e.textContent = text; return e }
  const tA = label(cx_(A), at(S.branch?.ago)), tC = label(cx_(C), at(S.commit?.ago)), tB = label(cx_(B), at(S.merge?.ago)), tL = label((L + 1) * G, at(S.live?.ago), 'g')

  // ---- Plants. Each is a footer sprite (one character per cell, PixelSprites.C colours) standing on the soil, split into
  // row groups so the top can sway a cell at a time. Cells appear bottom-up, so stems grow and heads assemble cell by cell.
  const plantsG = $('plants'), bedG = $('bed')
  // grow(parent, sprite, col, t0, t1, opts): sprite's stem column `stem` sits on column col; order(c, r) overrides a cell's time
  const grow = (parent, sp, col, t0, t1, { stem = sp[sp.length - 1].indexOf('g'), order, jit = .02 } = {}) => {
    const h = sp.length, p = { col, h, rows: new Map() }
    p.row = (w) => { const k = w.toFixed(3); if (!p.rows.has(k)) p.rows.set(k, { g: el('g', {}, parent), w, s: 0 }); return p.rows.get(k).g }
    sp.forEach((s, j) => {
      const r = h - j, g = p.row(Math.pow(r / h, 1.6)) // r: 1 at the soil, h at the top
      ;[...s].forEach((ch, i) => {
        if (!PC[ch]) return
        const ta = order ? order(i - stem, r) : when(t0, t1, r / h) + Math.abs(i - stem) * jit
        cell(g, col + i - stem, -r, PC[ch], ta)
      })
    })
    return p
  }

  // branch: a pink tulip, a sprout's worth of stem below it
  const pA = grow(plantsG, [...SP.tulipK.slice(0, 7), '..g..', '..gl.', '..g..', '..g..'], A, .72, 1.05)

  // commit: the lilac spike, purple like the branch it sits on
  const pC = grow(plantsG, [...SP.lilac.slice(0, 13), '..lg...', '...g...', '...gl..', '...g...', '...g...'], C, 2.98, 3.4)

  // merge: two daisies whose stems join into one
  const MERGE = [
    '.w.w......', 'wwYww.....', '.wYw......', 'w.w.w.w.w.', '..g..wwYww', '..g...wYw.', '.lg..w.w.w', '..gl...g..',
    '..g...lg..', '..g....g..', '...g..g...', '....gg....', '....g.....', '...lg.....', '....gl....', '....g.....',
  ]
  const pB = grow(plantsG, MERGE, B, 5.06, 5.5, { stem: 4 })

  // live: the tallest plant, a 2-wide stem with big leaves and a sunflower head (built in the same palette) that assembles
  // last, seed head first, petals sweeping round
  const SH = 15 // stem rows
  const LEAF = { 3: ['....lG', '..llgl', 'lggl..'], 7: ['...ll', '.llgl', 'lgl..'], 11: ['..ll', 'lgl.'] } // right side; bottom row sits on the attach row
  const pL = { col: L, h: SH, rows: new Map() }
  pL.row = (w) => { const k = w.toFixed(3); if (!pL.rows.has(k)) pL.rows.set(k, { g: el('g', {}, plantsG), w, s: 0 }); return pL.rows.get(k).g }
  const SN = 13, HT = SH + SN - 2 // head overlaps the stem top by two rows
  pL.h = HT
  const lw = (r) => Math.pow(r / HT, 1.6)
  for (let r = 1; r <= SH; r++) {
    const ta = when(7.0, 7.5, r / SH), g = pL.row(lw(r))
    cell(g, L, -r, PC.g, ta); cell(g, L + 1, -r, PC.G, ta)
  }
  for (const [r, side] of [[3, -1], [7, 1], [11, -1]]) {
    const rows = LEAF[r], n = rows.length, ta = when(7.0, 7.5, r / SH), base = side > 0 ? L + 2 : L - 1
    rows.forEach((s, j) => [...s].forEach((ch, i) => { if (PC[ch]) cell(pL.row(lw(r + n - 1 - j)), base + side * i, -r - (n - 1 - j), PC[ch], ta + .03 + i * .035) }))
  }
  const SUN = [
    '.....y.y.....', '..y..yyy..y..', '..yyyyYyyyy..', '...yYYYYYy...', '.yyYYOOOYYyy.', 'yyyYORoROYyyy', '.yYYOoRoOYYy.',
    'yyyYORoROYyyy', '.yyYYOOOYYyy.', '...yYYYYYy...', '..yyyyYyyyy..', '..y..yyy..y..', '.....y.y.....',
  ]
  const sunG = pL.row(1), sunTop = -HT, sc = (SN - 1) / 2
  SUN.forEach((s, r) => [...s].forEach((ch, c) => {
    if (!PC[ch]) return
    const dx = c - sc, dy = r - sc, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx)
    const sweep = ((a + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)
    const ta = d < 2.9 ? 7.45 + d * .04 : 7.55 + sweep * .42 + (d - 2.9) * .03 + rnd() * .05 // seed head first, petals sweep round
    cell(sunG, L - sc + c, sunTop + r, PC[ch], ta) // head centre sits over the stem
  }))
  // sunflower centre in world units (the wipe grows from here)
  const sunX = cx_(L), sunY = (sunTop + sc + .5) * G

  // twinkles around the finished sunflower
  const twinkle = (c, r, f, ph) => {
    const g = pL.row(1)
    cell(g, c, r, PC.w, 8.0, Infinity, ph)
    for (const [dc, dr] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) cell(g, c + dc, r + dr, f, 8.0, Infinity, ph)
  }
  twinkle(L - 9, sunTop + 1, PC.y, 0); twinkle(L + 10, sunTop + 3, PC.P, 1); twinkle(L + 10, sunTop + 12, PC.k, 2); twinkle(L - 8, sunTop + 11, PC.l, 1.5)

  // ---- The bed fills in behind the story, left to right as it plays, until it looks like the footer's packed border.
  // Same recipe as PixelSprites.bed: tall plants at the back, small ones in front, kept clear of the four story stems.
  // [stem column, half-width kept clear around it, tallest bed plant allowed inside that]
  const story = [[A, 3, 0], [C, 4, 0], [C, 9, 13], [B, 5, 0], [L, 6, 9]]
  const fits = (c0, c1, h) => story.every(([c, m, mh]) => c1 < c - m || c0 > c + m || h <= mh)
  const tAt = (c) => { // when the bed reaches column c
    const k = [[-40, .55], [A, 1.1], [C, 3.4], [B, 5.5], [L, 7.6], [L + 40, 8.3]]
    for (let i = 1; i < k.length; i++) if (c <= k[i][0]) return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * (c - k[i - 1][0]) / (k[i][0] - k[i - 1][0])
    return 8.3
  }
  const brand = PS.rng(31)
  for (const row of [0, 1]) {
    let c = -40 + Math.floor(brand() * 4)
    while (c < L + 40) {
      const pool = row === 0 ? ['lilac', 'rosebush', 'peony', 'allium', 'lilac'] : PS.names
      let sp = null
      for (let i = 0; i < 5 && !sp; i++) { // try a few picks before leaving a gap by a stem
        let s = row === 0 && brand() < .15 ? PS.vine(brand, 14) : SP[pool[Math.floor(brand() * pool.length)]]
        if (row === 0) s = [...s, s[s.length - 1], s[s.length - 1]] // back row stands two cells taller, like the footer's raised back row
        if (fits(c, c + s[0].length - 1, s.length)) sp = s
      }
      if (!sp) { c++; continue }
      const w = sp[0].length, t = tAt(c + w / 2) + brand() * .35
      grow(bedG, sp, c, t, t + .3 + sp.length * .015, { stem: 0, jit: .012 })
      c += w + (row === 0 ? 1 + Math.floor(brand() * 3) : Math.floor(brand() * 3))
    }
  }
  const plants = [pA, pC, pB, pL]

  // sway: the top of each finished stem leans a whole cell at a time
  const sway = (p, t, done, amp, ph) => {
    const s = swayOn && t > done ? amp * clamp((t - done) / 1.2) * Math.sin(t * 1.25 + ph) : 0
    for (const row of p.rows.values()) {
      const n = Math.round(s * row.w)
      if (n !== row.s) { row.s = n; row.g.setAttribute('transform', `translate(${n * G} 0)`) }
    }
  }

  // Pill states: [from t, step id, done?, anchor x, anchor y (top of the flower), dot class]
  const top = (p) => -p.h * G - 8
  const states = [
    [0, 'branch', false, cx_(A), -6, ''], [1.05, 'branch', true, cx_(A), top(pA), ''],
    [2.0, 'commit', false, cx_(A), top(pA), 'p'], [3.4, 'commit', true, cx_(C), top(pC), 'p'],
    [4.4, 'merge', false, cx_(C), top(pC), ''], [5.5, 'merge', true, cx_(B), top(pB), ''],
    [6.4, 'live', false, cx_(B), top(pB), 'g'], [7.55, 'live', true, sunX, top(pL), 'g'],
  ]
  const END = 8.6
  let shown = -1, pillX = cx_(A), pillY = -6, camX = MID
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

  // ---- Frame. Cells are whole screen pixels: the scale is snapped so one cell is an integer number of px.
  let k = 1, cx = 0, cy = 0
  const layout = () => { const px = Math.max(4, Math.round(G * Math.min(innerWidth / 600, innerHeight / 370, 2))); k = px / G; cx = innerWidth / 2; cy = Math.round(innerHeight * .74) }
  addEventListener('resize', layout); layout()
  const fadeIn = (e, t, a) => { e.style.opacity = Math.round(clamp((t - a) / .4) * 3) / 3 } // stepped fade
  const frame = (t, dt) => {
    $('ground').style.opacity = $('soil').style.opacity = .4 + .6 * Math.round(clamp(t / .5) * 4) / 4
    for (const o of cells) {
      const on = t >= o.ta && t < o.tb && (o.blink == null || Math.floor(t * 2.4 + o.blink) % 3 !== 0)
      if (on !== o.on) { o.on = on; o.e.style.display = on ? '' : 'none' }
    }
    fadeIn(tA, t, 1.0); fadeIn(tC, t, 3.4); fadeIn(tB, t, 5.5); fadeIn(tL, t, 7.55)
    sway(pA, t, 1.4, 1.4, 0); sway(pC, t, 3.7, 1.3, 1.7); sway(pB, t, 5.8, 1.2, 3.1); sway(pL, t, 8.2, 1.0, 4.4)
    // bright tip leading whichever root is drawing
    let hd = null
    if (t > 2.15 && t < 3.0) hd = [br, PC.v, PC.P]
    else if (t > 4.55 && t < 5.1) hd = [mg, PC.v, PC.P]
    else if (t > 6.55 && t < 7.0) hd = [go, PC.G, PC.L]
    head.style.display = hd ? '' : 'none'
    if (hd) {
      const tip = hd[0].filter((o) => t >= o.ta).pop() || hd[0][0]
      head.setAttribute('transform', `translate(${tip.c * G} ${tip.r * G})`); headC.setAttribute('fill', hd[1])
      for (const e of head.querySelectorAll('.hs')) e.setAttribute('fill', hd[2])
    }
    // camera: the bed fits, so it only leans a little toward the newest flower and drifts
    const i = states.reduce((a, s, j) => (t >= s[0] ? j : a), 0)
    const a = dt == null ? 1 : 1 - Math.pow(.003, dt)
    const target = MID + (states[i][3] - MID) * .12 + Math.sin(t * .4) * 5
    camX += (target - camX) * a
    pillX += (states[i][3] - pillX) * a
    pillY += (states[i][4] - pillY) * a
    $('cam').setAttribute('transform', `translate(${Math.round(cx - camX * k)} ${cy}) scale(${k})`)
    pill.style.fontSize = 15 * Math.min(Math.max(k, .85), 1.25) + 'px'
    if (i !== shown) { shown = i; setPill(i) }
    // keep the pill on screen; its pointer still points at the flower
    const ax = cx + (pillX - camX) * k, w = pill.offsetWidth, m = 14
    const left = Math.round(Math.max(w / 2 + m, Math.min(innerWidth - w / 2 - m, ax)))
    pill.style.left = left + 'px'
    pill.style.top = Math.round(Math.max(cy + pillY * k - 14, pill.offsetHeight + m)) + 'px'
    pill.style.setProperty('--px', Math.round(Math.max(18, Math.min(w - 18, ax - left + w / 2))) + 'px')
    return t >= END
  }

  // ---- Play
  // Played inside Desktop v1 (macbook-desktop-v1 shows it in an overlay): hand back to the page instead of navigating
  function leave() { if (window.parent !== window) window.parent.postMessage('intro-done', location.origin); else location.href = ui.next || '/' }
  const next = () => {
    if (q.get('stay')) return
    const w = $('wipe'), tr = $('cam').getCTM()
    w.style.left = tr.a * sunX + tr.e + 'px'; w.style.top = tr.d * sunY + tr.f + 'px'
    w.style.setProperty('--s', Math.hypot(innerWidth, innerHeight) / 12 + 2)
    w.classList.add('go')
    setTimeout(leave, 1150)
  }
  let raf = 0, t0 = 0, last = 0, done = false
  const play = () => {
    cancelAnimationFrame(raf); done = false; shown = -1; tx.innerHTML = ''; camX = MID; pillX = cx_(A); pillY = -6
    t0 = performance.now(); last = t0
    const loop = (now) => {
      const t = (now - t0) / 1000, end = frame(t, (now - last) / 1000); last = now
      if (end && !done) { done = true; setTimeout(next, 500) }
      if (!end || swayOn) raf = requestAnimationFrame(loop) // keep swaying and twinkling while held (?stay=1)
    }
    raf = requestAnimationFrame(loop)
  }
  $('replay').textContent = ui.replay || ''; $('skip').textContent = ui.skip || ''
  $('replay').onclick = () => { $('wipe').classList.remove('go'); play() }
  $('skip').onclick = leave

  if (freeze != null || reduce) {
    document.body.classList.add('still')
    const T = freeze != null ? +freeze : END
    for (let x = 0; x <= T; x += 1 / 60) frame(x, 1 / 60) // settle the camera as if it had played
    frame(T, 1)
  } else play()
})()
