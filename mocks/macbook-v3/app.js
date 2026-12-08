// macbook-v3 "Decorate it". Serve the repo root and open /mocks/macbook-v3/.
// Sticker sheet (left) -> drag stickers onto the closed lid (right) -> the lid opens in 3D onto the site.
(async () => {
  const $ = (id) => document.getElementById(id)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const inline = (s) => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2" data-open="$2" tabindex="0">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  const h1s = (md) => { const o = {}; let c = null; for (const l of strip(md).split(/\r?\n/)) { const m = l.match(/^# (.+)$/); if (m) { c = m[1].trim(); o[c] = []; continue } if (c) o[c].push(l) } return o }
  const kvBlocks = (lines) => { const o = {}; let id = null; for (const l of lines || []) { const h = l.match(/^## (.+)$/); if (h) { id = h[1].trim(); o[id] = { id }; continue } const kv = id && l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (kv) o[id][kv[1].toLowerCase()] = kv[2].trim() } return o }
  const kv = (lines) => { const o = {}; for (const l of lines || []) { const m = l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (m) o[m[1].toLowerCase()] = m[2].trim() } return o }

  // ---------------- Copy ----------------
  const [uiMd, stickerMd, home, mine, overviewsMd] = await Promise.all([
    get('/content/macbook-v3.md'), get('/content/macbook-stickers.md'),
    window.loadHomeProse('home-mix-d'), get('/content/home-cynthia.md'), get('/content/case-overviews.md')])
  const ui = kv(h1s(uiMd).UI)
  const defs = Object.values(kvBlocks(strip(stickerMd).split(/\r?\n/)))
  const S = h1s(mine)
  const para = (k) => (S[k] || []).join('\n').trim()
  const name = para('Name') || home.name
  const initials = (s) => s.split(/\s+/).map((w) => w[0]).join('').toLowerCase()

  $('hint').textContent = ui.hint
  $('hintKeys').textContent = ui['hint keys']
  $('sheet').setAttribute('aria-label', ui['sheet label'])
  $('lidsvg').setAttribute('aria-label', ui['lid label'])
  $('screen').setAttribute('aria-label', ui['screen label'])
  $('mark').textContent = name.charAt(0).toLowerCase()
  $('mbName').textContent = name
  $('winTitle').textContent = name

  // ---------------- Sticker art (original, 100 x 100 box, die-cut = white outline silhouette) ----------------
  const f = (n) => +n.toFixed(2)
  const polar = (cx, cy, r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy + r * Math.sin(deg * Math.PI / 180)]
  const rp = (pts, r) => { // polygon with rounded corners
    const n = pts.length; let d = ''
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n]
      const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]]
      const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2)
      const k1 = Math.min(r, l1 / 2) / l1, k2 = Math.min(r, l2 / 2) / l2
      const a = [p1[0] + v1[0] * k1, p1[1] + v1[1] * k1], b = [p1[0] + v2[0] * k2, p1[1] + v2[1] * k2]
      d += (i ? 'L' : 'M') + a.map(f).join(' ') + 'Q' + p1.map(f).join(' ') + ' ' + b.map(f).join(' ')
    }
    return d + 'Z'
  }
  const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => polar(cx, cy, i % 2 ? r : R, -90 + 36 * i))
  const hex = (cx, cy, R) => Array.from({ length: 6 }, (_, i) => polar(cx, cy, R, -90 + 60 * i))
  const rrect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  const rotPts = (pts, deg, c = [50, 50]) => pts.map(([x, y]) => { const a = deg * Math.PI / 180, dx = x - c[0], dy = y - c[1]; return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)] })
  const scalePts = (pts, k, c = [50, 50]) => pts.map(([x, y]) => [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k])

  const tag = [[36, 7], [64, 7], [85, 27], [85, 93], [15, 93], [15, 27]]
  const art = {
    'ship-it': (d) => ({
      sil: rp(star(50, 54, 46, 25), 8),
      art: `<path d="${rp(star(50, 54, 39, 21), 5)}" fill="#f7c948" stroke="#e5a91f" stroke-width="1.4"/>
        <path d="${rp(star(50, 54, 33, 17.5), 4)}" fill="none" stroke="#fde9a0" stroke-width="1.2" stroke-dasharray="2 3.5" stroke-linecap="round"/>
        <text x="50" y="61" text-anchor="middle" font-family="'Mrs Saint Delafield', cursive" font-size="21" fill="#7b5207" transform="rotate(-8 50 58)">${esc(d.label.toLowerCase())}</text>` }),
    nfc: () => ({
      sil: rrect(5, 5, 90, 90, 20),
      art: `<rect x="11" y="11" width="78" height="78" rx="15" fill="url(#gold)"/>
        <rect x="19" y="35" width="24" height="30" rx="5" fill="#f5cf6b" stroke="#8a5f12" stroke-width="1.6"/>
        <path d="M19 45h24M19 55h24M31 35v30" stroke="#8a5f12" stroke-width="1.2" fill="none"/>
        <path d="M54 41q8 9 0 18M61 34q15 16 0 32M68 27q22 23 0 46" fill="none" stroke="#7a520e" stroke-width="3.4" stroke-linecap="round"/>` }),
    catan: () => ({
      sil: rp(hex(50, 50, 47), 9),
      art: `<path d="${rp(hex(50, 50, 40), 7)}" fill="#f2d36b" stroke="#d9ae35" stroke-width="1.6"/>
        <path d="M30 70q4-14 0-26M40 74q4-16 0-32M60 74q-4-16 0-32M70 70q-4-14 0-26" fill="none" stroke="#e3bd45" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="50" cy="50" r="15" fill="#fbf2d4" stroke="#c9a53a" stroke-width="1.5"/>
        <text x="50" y="57" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="20" fill="#b3361f">6</text>` }),
    poker: () => ({
      sil: circ(50, 50, 47),
      art: `<circle cx="50" cy="50" r="41" fill="#d8402f"/>
        <circle cx="50" cy="50" r="37" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="14.5 14.5"/>
        <circle cx="50" cy="50" r="27" fill="#e0513f" stroke="#fff" stroke-width="2"/>
        <path d="M50 38l10 12-10 12-10-12z" fill="#fff"/>` }),
    plane: () => ({
      sil: rrect(5, 5, 90, 90, 26),
      art: `<rect x="11" y="11" width="78" height="78" rx="21" fill="#dce8fa"/>
        <path d="M16 80C30 54 38 78 52 56" fill="none" stroke="#0e3b8f" stroke-width="2.2" stroke-dasharray="1 6" stroke-linecap="round"/>
        <path d="M82 20 25 45l20 9z" fill="#0e3b8f"/><path d="M82 20 45 54l6 21z" fill="#0a2d6e"/><path d="M51 75 45 54l16 8z" fill="#2563c9"/>` }),
    thrift: () => {
      const T = rotPts(tag, -8)
      return {
        sil: rp(T, 6),
        art: `<path d="${rp(rotPts(scalePts(tag, .9), -8), 5)}" fill="#cfa479" stroke="#a97f55" stroke-width="1.3" stroke-dasharray="3 3"/>
          <g transform="rotate(-8 50 50)"><circle cx="50" cy="25" r="5" fill="#f6efe2" stroke="#a97f55" stroke-width="1.4"/>
          <path d="M50 25C38 9 64 7 57 21" fill="none" stroke="#7a5a3a" stroke-width="1.6" stroke-linecap="round"/>
          <text x="50" y="66" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="24" fill="#6b4a2a">$4</text></g>` }
    },
    headphones: () => ({
      sil: rrect(5, 5, 90, 90, 34),
      art: `<rect x="11" y="11" width="78" height="78" rx="29" fill="#fff0cf"/>
        <path d="M25 58C25 22 75 22 75 58" fill="none" stroke="#f19bbb" stroke-width="7" stroke-linecap="round"/>
        <path d="M29 54C29 30 71 30 71 54" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="16" y="50" width="19" height="31" rx="9" fill="#f4a8c3"/><rect x="65" y="50" width="19" height="31" rx="9" fill="#f4a8c3"/>
        <rect x="30" y="55" width="6" height="21" rx="3" fill="#e0709b"/><rect x="64" y="55" width="6" height="21" rx="3" fill="#e0709b"/>` }),
    badge: (d) => ({
      sil: rrect(5, 5, 90, 90, 24),
      art: `<rect x="11" y="11" width="78" height="78" rx="18" fill="#0e3b8f"/>
        <rect x="11" y="11" width="78" height="78" rx="18" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>
        <text x="50" y="62" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="34" fill="#fff">${esc(initials(d.label))}</text>` }),
  }

  // Shared clipPaths (one per sticker silhouette) + the gold gradient
  const defsEl = $('defs')
  const NS = 'http://www.w3.org/2000/svg'
  defsEl.innerHTML = `<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dc8d"/><stop offset="1" stop-color="#d8a63a"/></linearGradient>`
  const stickers = []
  for (const d of defs) {
    const made = (art[d.id] || art.badge)(d)
    const cp = document.createElementNS(NS, 'clipPath')
    cp.setAttribute('id', 'sil-' + d.id); cp.setAttribute('clipPathUnits', 'objectBoundingBox')
    const path = document.createElementNS(NS, 'path'); path.setAttribute('d', made.sil); path.setAttribute('transform', 'scale(.01)')
    cp.append(path); defsEl.append(cp)
    // the fold line reaches into the silhouette: ext = furthest x + y of the die-cut shape
    const probe = document.createElementNS(NS, 'path'); probe.setAttribute('d', made.sil)
    const total = probe.getTotalLength(); let ext = 0
    for (let i = 0; i <= 160; i++) { const p = probe.getPointAtLength(total * i / 160); ext = Math.max(ext, p.x + p.y) }
    stickers.push({ ...d, ...made, ext, where: 'sheet', anim: null, rot: 0, lx: 0, ly: 0 })
  }

  // ---------------- Build the sheet ----------------
  const sheet = $('sheet'), fly = $('fly'), layer = $('stickers')
  for (const st of stickers) {
    const slot = document.createElement('div'); slot.className = 'slot'
    slot.innerHTML = `<svg class="hole" viewBox="0 0 100 100" aria-hidden="true"><path d="${st.sil}"/></svg>`
    const el = document.createElement('div')
    el.className = 'st'; el.dataset.where = 'sheet'; el.dataset.id = st.id
    el.setAttribute('role', 'button'); el.tabIndex = 0
    el.setAttribute('aria-label', `${st.label}: ${ui.place}`)
    el.style.setProperty('--kh', f(st.ext - 26))
    el.innerHTML = `<svg class="sh" viewBox="0 0 100 100" aria-hidden="true"><path d="${st.sil}"/></svg>
      <div class="cut"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${st.sil}" fill="#fff"/>${st.art}</svg></div>
      <div class="flapw" aria-hidden="true"><div class="flap"><div class="flap-in" style="clip-path:url(#sil-${st.id})"></div></div></div>`
    slot.append(el); sheet.append(slot)
    st.el = el; st.slot = slot
  }
  const resetBtn = document.createElement('button')
  resetBtn.className = 'reset'; resetBtn.type = 'button'; resetBtn.textContent = ui.reset
  sheet.append(resetBtn)

  // ---------------- Laptop deck (generic keys, no labels) ----------------
  {
    const rows = [[...Array(14).fill(1)], [...Array(14).fill(1)], [1.5, ...Array(11).fill(1), 1.5], [1.8, ...Array(10).fill(1), 2.2], [1.1, 1, 1, 1.1, 5.2, 1.1, 1, 1, 1.1, 1.2, 0.2]]
    rows[4] = [1.1, 1, 1, 1.2, 5.4, 1.2, 1, 1, 1.1, 1.0]
    const x0 = 46, W = 548, gap = 5; let y = 34, out = ''
    const heights = [15, 28, 28, 28, 28]
    rows.forEach((r, i) => {
      const sum = r.reduce((a, b) => a + b, 0), unit = (W - (r.length - 1) * gap) / sum; let x = x0
      for (const u of r) { out += `<rect x="${f(x)}" y="${y}" width="${f(u * unit)}" height="${heights[i]}" rx="4" fill="#2a2d33"/>`; x += u * unit + gap }
      y += heights[i] + gap
    })
    $('deck').innerHTML = `<rect x="14" y="22" width="612" height="200" rx="10" fill="none" stroke="#b4b7bc" stroke-opacity=".55"/>${out}
      <rect x="226" y="262" width="188" height="124" rx="9" fill="none" stroke="#a9acb2" stroke-width="1.5"/>
`
  }

  // ---------------- Audio: a short synthesized thwack ----------------
  let ac = null
  const ensureAudio = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume() }
  const thwack = () => {
    if (!ac) return
    const t = ac.currentTime, len = Math.floor(ac.sampleRate * .09)
    const buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0)
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
    const n = ac.createBufferSource(); n.buffer = buf
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2200, t); lp.frequency.exponentialRampToValueAtTime(380, t + .08)
    const g = ac.createGain(); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .1)
    n.connect(lp); lp.connect(g); g.connect(ac.destination); n.start(t)
    const o = ac.createOscillator(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(55, t + .09)
    const og = ac.createGain(); og.gain.setValueAtTime(.4, t); og.gain.exponentialRampToValueAtTime(.001, t + .12)
    o.connect(og); og.connect(ac.destination); o.start(t); o.stop(t + .13)
  }

  // ---------------- Layout (fit the closed lid, and the open laptop) ----------------
  const board = $('board'), stage = $('stage'), main = $('main'), outside = $('outside')
  const L = { f0: 1, f1: 1.2 }
  const layout = () => {
    const vw = innerWidth, vh = innerHeight
    const phone = vw <= 900
    L.f0 = Math.max(.35, Math.min(1, (main.clientWidth - 6) / 640, phone ? 1 : (vh - 330) / 448))
    L.f1 = Math.min(vw * .9 / 640, vh * .86 / 700, 2)
    stage.style.height = Math.round(448 * L.f0 + (phone ? 30 : 70)) + 'px'
    board.style.setProperty('--f0', L.f0); board.style.setProperty('--f1', L.f1)
  }
  const placeOpenShift = () => {
    // measured with the rig closed, so the shift is the same wherever the page is scrolled
    const sr = stage.getBoundingClientRect()
    board.style.setProperty('--sx', f(innerWidth / 2 - (sr.left + sr.width / 2)))
    board.style.setProperty('--sy', f(innerHeight / 2 - (sr.top + sr.height / 2) + 140 * L.f1))
  }
  layout(); addEventListener('resize', () => { if (p === 0) layout() })

  // ---------------- Lid open / close (progress p, linear in time, eased on screen; interruptible) ----------------
  let p = 0, target = 0, raf = 0, last = 0, pendingReset = false, autoTimer = 0, autoDone = false
  const ease = (x) => x * x * (3 - 2 * x)
  const clamp01 = (x) => Math.max(0, Math.min(1, x))
  const apply = () => {
    const a = ease(p), c = ease(clamp01((p - .12) / .88)), w = ease(clamp01((p - .55) / .45))
    board.style.setProperty('--a', f(a)); board.style.setProperty('--c', f(c)); board.style.setProperty('--w', f(w))
    $('screen').inert = a < .98
    board.classList.toggle('opening', p > 0.001)
    sheet.style.pointerEvents = p > .02 ? 'none' : ''
  }
  const tick = (now) => {
    const dt = Math.min(.05, (now - last) / 1000); last = now
    const stepP = dt / 1.5
    if (Math.abs(target - p) <= stepP) p = target; else p += Math.sign(target - p) * stepP
    apply()
    if (p !== target) raf = requestAnimationFrame(tick)
    else { raf = 0; settled() }
  }
  const settled = () => {
    if (p === 0 && pendingReset) { pendingReset = false; sendAllHome() }
    if (p === 0) layout()
  }
  const isOpen = () => target === 1
  const setOpen = (v) => {
    clearTimeout(autoTimer)
    if (v) { layout(); if (p === 0) placeOpenShift() }
    target = v ? 1 : 0
    document.body.classList.toggle('is-open', v); board.classList.toggle('open', v)
    $('openBtn').textContent = v ? ui.close : ui.open
    if (reduced) { p = target; apply(); settled(); return }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) }
  }
  $('openBtn').textContent = ui.open
  $('openBtn').addEventListener('click', () => setOpen(!isOpen()))

  // ---------------- Notes under the laptop ----------------
  const placed = [] // sticker objects in the order they were placed
  const renderNotes = () => {
    const have = new Set([...$('notes').children].map((li) => li.dataset.id))
    const want = placed.map((s) => s.id)
    for (const li of [...$('notes').children]) if (!want.includes(li.dataset.id)) li.remove()
    for (const s of placed) if (!have.has(s.id)) { const li = document.createElement('li'); li.dataset.id = s.id; li.textContent = s.note; $('notes').append(li) }
    $('hint').textContent = placed.length ? ui['hint more'] : ui.hint
  }

  // ---------------- Flight helpers ----------------
  const HALF = 42 // half of --S; the sticker box is 84px
  const T = (cx, cy, rot, s) => `translate(${f(cx - HALF)}px,${f(cy - HALF)}px) rotate(${f(rot)}deg) scale(${f(s)})`
  const lidRect = () => outside.getBoundingClientRect()
  const cancelAnim = (st) => { if (st.anim) { const a = st.anim; st.anim = null; try { a.cancel() } catch (e) {} } st.afterFly = null }
  const snapshot = (st) => {
    const r = st.el.getBoundingClientRect()
    if (st.where === 'lid') return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, rot: st.rot, s: L.f0 }
    if (st.where === 'fly') {
      const m = new DOMMatrix(getComputedStyle(st.el).transform)
      return { cx: m.e + HALF, cy: m.f + HALF, rot: Math.atan2(m.b, m.a) * 180 / Math.PI, s: Math.hypot(m.a, m.b) }
    }
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, rot: 0, s: 1 }
  }
  const toFly = (st) => { // reparent into the fixed layer, keep the look
    const from = snapshot(st)
    cancelAnim(st)
    fly.append(st.el); st.where = 'fly'; st.el.dataset.where = 'fly'
    st.el.style.transform = T(from.cx, from.cy, from.rot, from.s)
    return from
  }
  const flyTo = (st, from, to, { delay = 0, duration = 520 } = {}, done) => {
    const a0 = T(from.cx, from.cy, from.rot, from.s), a1 = T(to.cx, to.cy, to.rot, to.s)
    st.el.style.removeProperty('--k')
    if (reduced) { st.el.style.transform = a1; done(); return }
    const a = st.el.animate([{ transform: a0 }, { transform: a1 }], { duration, delay, easing: 'cubic-bezier(.3,.75,.25,1)', fill: 'both' })
    st.anim = a
    a.onfinish = () => { if (st.anim !== a) return; st.anim = null; st.el.style.transform = a1; a.cancel(); done() }
  }
  const slotCenter = (st) => { const r = st.slot.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, rot: 0, s: 1 } }
  const landHome = (st) => {
    st.slot.append(st.el); st.el.style.transform = ''; st.where = 'sheet'; st.el.dataset.where = 'sheet'
    st.slot.classList.remove('empty')
    st.el.setAttribute('aria-label', `${st.label}: ${ui.place}`)
  }
  const sendHome = (st, delay = 0, from) => {
    const i = placed.indexOf(st); if (i >= 0) { placed.splice(i, 1); renderNotes() }
    st.slot.classList.add('empty')
    from = from || toFly(st)
    flyTo(st, from, slotCenter(st), { delay, duration: 520 }, () => landHome(st))
  }
  const sendAllHome = () => {
    const away = stickers.filter((s) => s.where !== 'sheet')
    away.forEach((st, i) => sendHome(st, i * 70))
  }

  // The slap: squash, shadow tightens, thwack
  const slap = (st) => {
    const base = `translate(${f(st.lx - HALF)}px,${f(st.ly - HALF)}px) rotate(${f(st.rot)}deg)`
    st.el.style.transform = base
    thwack()
    if (reduced) return
    const a = st.el.animate([
      { transform: `${base} scale(1.24)` }, { transform: `${base} scale(.9,.82)`, offset: .45 }, { transform: `${base} scale(1.04,.98)`, offset: .75 }, { transform: `${base} scale(1)` }],
      { duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)' })
    st.anim = a; a.onfinish = () => { if (st.anim === a) st.anim = null }
    st.el.querySelector('.sh').animate([
      { transform: 'translate(10px,18px) scale(1.06)', opacity: .18 }, { transform: 'translate(0,1px) scale(.98)', opacity: .5, offset: .45 }, { transform: 'translate(0,2px) scale(1)', opacity: .3 }],
      { duration: 380, easing: 'ease-out' })
  }
  const place = (st, lx, ly, rot) => {
    cancelAnim(st)
    lx = Math.max(34, Math.min(606, lx)); ly = Math.max(34, Math.min(414, ly))
    layer.append(st.el); st.where = 'lid'; st.el.dataset.where = 'lid'
    st.lx = lx; st.ly = ly; st.rot = rot
    st.el.style.removeProperty('--k'); st.el.classList.remove('dragging')
    if (!placed.includes(st)) placed.push(st)
    renderNotes()
    st.el.setAttribute('aria-label', `${st.label}: ${ui.remove}`)
    slap(st)
    if (placed.length >= 3 && !autoDone && !isOpen()) {
      clearTimeout(autoTimer)
      autoTimer = setTimeout(() => { autoDone = true; setOpen(true) }, 1100)
    }
  }
  const spots = [[110, 96, -9], [528, 108, 8], [200, 342, 6], [470, 336, -7], [330, 92, 3], [92, 232, 10], [550, 244, -5], [334, 356, -3]]
  const nextSpot = () => spots.find(([x, y]) => !placed.some((s) => Math.hypot(s.lx - x, s.ly - y) < 62)) || spots[placed.length % spots.length]
  const placeByKey = (st) => {
    const [lx, ly, rot] = nextSpot(); clearTimeout(autoTimer)
    const lr = lidRect(), from = toFly(st)
    st.slot.classList.add('empty')
    flyTo(st, from, { cx: lr.left + lx / 640 * lr.width, cy: lr.top + ly / 448 * lr.height, rot, s: L.f0 }, { duration: 460 }, () => { place(st, lx, ly, rot); st.el.focus({ preventScroll: true }) })
  }
  const takeOffByKey = (st) => {
    const i = placed.indexOf(st); if (i >= 0) { placed.splice(i, 1); renderNotes() }
    st.slot.classList.add('empty')
    const from = toFly(st)
    flyTo(st, from, slotCenter(st), { duration: 460 }, () => { landHome(st); st.el.setAttribute('aria-label', `${st.label}: ${ui.place}`); st.el.focus({ preventScroll: true }) })
  }

  // ---------------- Pointer: hover curl is CSS; drag peels, follows, slaps ----------------
  let down = null, drag = null, dragRaf = 0
  const onDown = (e, st) => {
    if (e.button > 0 || isOpen() || p > 0.001) return
    clearTimeout(autoTimer)
    ensureAudio()
    down = { st, pid: e.pointerId, x: e.clientX, y: e.clientY }
    e.preventDefault()
  }
  const startDrag = (st, e) => {
    const wasLid = st.where === 'lid'
    const from = toFly(st)
    if (wasLid) { const i = placed.indexOf(st); if (i >= 0) { placed.splice(i, 1); renderNotes() } }
    st.slot.classList.add('empty')
    st.el.classList.add('dragging')
    st.el.style.setProperty('--k', f(st.ext - 14))
    try { st.el.setPointerCapture(e.pointerId) } catch (err) {}
    drag = { st, px: e.clientX, py: e.clientY, cx: from.cx, cy: from.cy, rot: from.rot, s: from.s, vx: 0, last: performance.now(), rect: lidRect() }
    if (!dragRaf) dragRaf = requestAnimationFrame(dragTick)
  }
  const overLid = (x, y, r) => x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8
  const dragTick = (now) => {
    if (!drag) { dragRaf = 0; return }
    const d = drag, dt = Math.max(.001, Math.min(.05, (now - d.last) / 1000)); d.last = now
    const k = 1 - Math.exp(-dt * 30)
    const nx = d.cx + (d.px - d.cx) * k, ny = d.cy + (d.py - d.cy) * k
    const vx = (nx - d.cx) / dt; d.cx = nx; d.cy = ny
    d.vx += (vx - d.vx) * (1 - Math.exp(-dt * 14))
    const tr = Math.max(-24, Math.min(24, d.vx * 0.022))
    d.rot += (tr - d.rot) * (1 - Math.exp(-dt * 12))
    const ts = (overLid(d.px, d.py, d.rect) ? L.f0 : 1) * 1.1
    d.s += (ts - d.s) * (1 - Math.exp(-dt * 14))
    d.st.el.style.transform = T(d.cx, d.cy, reduced ? 0 : d.rot, d.s)
    dragRaf = requestAnimationFrame(dragTick)
  }
  const endDrag = () => {
    const d = drag; drag = null
    const st = d.st
    st.el.classList.remove('dragging')
    if (overLid(d.px, d.py, d.rect)) {
      const r = d.rect
      place(st, (d.px - r.left) / r.width * 640, (d.py - r.top) / r.height * 448, Math.max(-20, Math.min(20, d.rot + (Math.random() * 8 - 4))))
    } else {
      st.el.style.removeProperty('--k')
      sendHome(st, 0, { cx: d.cx, cy: d.cy, rot: d.rot, s: d.s })
    }
  }
  addEventListener('pointermove', (e) => {
    if (!down || e.pointerId !== down.pid) return
    if (!drag) { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 5) return; startDrag(down.st, e) }
    drag.px = e.clientX; drag.py = e.clientY
  })
  const up = (e) => { if (!down || e.pointerId !== down.pid) return; down = null; if (drag) endDrag() }
  addEventListener('pointerup', up); addEventListener('pointercancel', up)
  for (const st of stickers) {
    st.el.addEventListener('pointerdown', (e) => onDown(e, st))
    st.el.addEventListener('keydown', (e) => {
      if ((e.key !== 'Enter' && e.key !== ' ') || isOpen() || drag) return
      e.preventDefault(); ensureAudio()
      if (st.where === 'sheet') placeByKey(st)
      else if (st.where === 'lid') takeOffByKey(st)
    })
  }
  resetBtn.addEventListener('click', () => {
    clearTimeout(autoTimer); autoDone = false
    if (drag) { const d = drag; drag = null; d.st.el.classList.remove('dragging'); sendHome(d.st, 0, { cx: d.cx, cy: d.cy, rot: d.rot, s: d.s }) }
    if (isOpen() || p > 0) { pendingReset = true; setOpen(false); return }
    sendAllHome()
  })
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (!$('pop').hidden) closePop(); else if (isOpen()) setOpen(false)
  })

  // ---------------- The site on the screen ----------------
  const pub = (x) => (x && x.startsWith('/') ? '/public' + x : x)
  const cards = { ...home.cards }
  for (const [id, c] of Object.entries(kvBlocks(S['Side projects']))) cards[id] = { ...c, image: pub(c.image) }
  for (const [id, path] of Object.entries(kv(S.Thumbs))) if (cards[id]) cards[id].thumb = path
  const overviews = kvBlocks(strip(overviewsMd).split(/\r?\n/))
  const popupText = kv(S.Popup)

  $('sSig').textContent = name
  $('sIntro').innerHTML = para('Intro').split(/\n\s*\n/).map((t) => `<p class="s-intro">${inline(t.trim())}</p>`).join('')
  const icons = {
    GitHub: '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    Resume: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    Email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  }
  $('sSocial').innerHTML = home.links.filter((l) => l.href && l.href !== '#').map((l) =>
    `<li><a href="${esc(l.href)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[l.label] || icons.Resume}</svg>${esc(l.label)}</a></li>`).join('')
  const recent = kv(S.Recent)
  $('sRecentTitle').textContent = recent.title || ''
  $('sRecent').innerHTML = (S.Recent || []).map((l) => l.match(/^- (.+)$/)).filter(Boolean).map((m) => {
    const [id, kind, year] = m[1].split('·').map((x) => x.trim()); const c = cards[id] || {}
    return `<li data-open="${esc(id)}" tabindex="0" role="button"><b>${esc(c.title || id)}</b><span class="k">${esc(kind)}</span><span class="y">${esc(year)}</span><small>${esc(c.blurb)}</small></li>`
  }).join('')

  const tabs = []; let tcur = null
  for (const l of S.Tabs || []) {
    const h = l.match(/^## (.+)$/); if (h) { tcur = { name: h[1].trim(), dot: '#888', items: [] }; tabs.push(tcur); continue }
    const dm = tcur && l.match(/^Dot: (.+)$/); if (dm) { tcur.dot = dm[1].trim(); continue }
    const li = tcur && l.match(/^- (.+)$/); if (li) { const [id, year] = li[1].split('·').map((x) => x.trim()); if (cards[id]) tcur.items.push({ id, year }) }
  }
  let current = tabs[0]
  const renderTabs = () => { $('sTabs').innerHTML = tabs.map((x, i) => `<button type="button" style="--c:${esc(x.dot)}" class="${x === current ? 'on' : ''}" data-tab="${i}" aria-pressed="${x === current}">${esc(x.name)}</button>`).join('') }
  const renderGrid = () => {
    $('sGrid').innerHTML = current.items.map(({ id, year }) => {
      const c = cards[id]; const src = c.thumb || c.image
      const logo = /\.(png|svg)$/.test(c.image || '') && !/poster|cover|still/.test(c.image)
      return `<button type="button" class="pj" data-open="${esc(id)}"><div class="th">${src ? `<img src="${esc(src)}" alt="" class="${logo && !c.thumb ? 'contain' : ''}">` : ''}</div><p><b>${esc(c.title)}</b> | ${esc(year)}</p></button>`
    }).join('')
  }
  $('sTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; current = tabs[+b.dataset.tab]; renderTabs(); renderGrid() })
  renderTabs(); renderGrid()

  // Case-study lede: the first paragraphs of the write-up, when content/<id>-case-study.md exists
  const ledeCache = {}
  const lede = async (id) => {
    if (id in ledeCache) return ledeCache[id]
    const md = await get(`/content/${id}-case-study.md`)
    let out = null
    if (md && /^# /m.test(md)) {
      const lines = strip(md).split(/\r?\n/); let sec = -1; const paras = []; let cur = []
      const flush = () => { if (cur.length && sec === 0) paras.push(cur.join(' ')); cur = [] }
      for (const l of lines) {
        if (/^## /.test(l)) { flush(); sec++; continue }
        if (sec !== 0) continue
        if (!l.trim() || /^(Eyebrow|Dek|Meta|TOC): /.test(l) || /^[-|>#]/.test(l)) { flush(); continue }
        cur.push(l.trim())
      }
      flush(); out = paras.slice(0, 2)
    }
    return (ledeCache[id] = out)
  }
  let openId = null
  const pop = $('pop')
  const openPop = async (id) => {
    const c = cards[id]; if (!c) return
    openId = id
    const paras = await lede(id)
    const ov = overviews[id] || {}
    const facts = [['Role', ov.role || c.role], ['Timeline', ov.timeline || c.when], ['Goal', ov.goal]].filter(([, v]) => v)
    const visit = c.link && /^https?:/.test(c.link) ? `<p><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(popupText.visit)} ↗</a></p>` : ''
    $('popBody').innerHTML = `<h3>${esc(c.title)}${c.role ? ` <span>| ${esc(c.role)}</span>` : ''}</h3>
      ${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
      ${(paras || [c.blurb]).map((t) => `<p>${inline(t)}</p>`).join('')}${paras ? '' : `<p>${esc(popupText['write-up soon'])}</p>`}${visit}`
    pop.hidden = false; $('popX').focus({ preventScroll: true })
  }
  const closePop = () => { pop.hidden = true; openId = null }
  $('popX').addEventListener('click', closePop)
  pop.addEventListener('click', (e) => { if (e.target === pop) closePop() })
  $('win').addEventListener('click', (e) => { const t = e.target.closest('[data-open]'); if (!t) return; e.preventDefault(); openPop(t.dataset.open) })
  $('win').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('li[data-open]')) { e.preventDefault(); openPop(e.target.dataset.open) } })

  const clock = $('clock')
  const tickClock = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
  tickClock(); setInterval(tickClock, 20000)

  renderNotes()
  // ?open=1 and ?stickers=3 help screenshots: place the first N stickers straight away, open the lid
  const qs = new URLSearchParams(location.search)
  const pre = +qs.get('stickers') || 0
  if (pre) {
    const demo = [[0, 120, 100, -8], [1, 520, 104, 7], [3, 210, 340, 5], [5, 468, 330, -6], [4, 120, 236, 9]]
    demo.slice(0, pre).forEach(([i, x, y, r]) => { const st = stickers[i]; st.slot.classList.add('empty'); place(st, x, y, r) })
    autoDone = true; clearTimeout(autoTimer)
  }
  if (qs.get('open') === '1') { autoDone = true; setOpen(true); p = 1; apply() }
})()
