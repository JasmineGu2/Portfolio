// macbook-v2 "Unboxing": peel the film, stickers slap on, pull the lid open onto the site.
// Peel geometry is peel-start-v1 (fold line = perpendicular bisector between corner and pointer).
(async () => {
  const W = 640, H = 452, C = { x: W, y: H }, DIAG = Math.hypot(W, H)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (id) => document.getElementById(id)
  const qs = new URLSearchParams(location.search)

  // ---------- Content ----------
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const pub = (p) => (p && p.startsWith('/') ? '/public' + p : p)
  const inline = (s) => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2" data-open="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  const h1s = (md) => { const o = {}; let c = null; for (const l of strip(md).split(/\r?\n/)) { const m = l.match(/^# (.+)$/); if (m) { c = m[1].trim(); o[c] = []; continue } if (c) o[c].push(l) } return o }
  const kvBlocks = (lines) => { const o = {}; let id = null; for (const l of lines || []) { const h = l.match(/^## (.+)$/); if (h) { id = h[1].trim(); o[id] = { id }; continue } const kv = id && l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (kv) o[id][kv[1].toLowerCase()] = kv[2].trim() } return o }
  const kv = (lines) => { const o = {}; for (const l of lines || []) { const m = l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (m) o[m[1].toLowerCase()] = m[2].trim() } return o }

  const [v2Md, stickersMd, mineMd, overviewsMd, home] = await Promise.all([
    get('/content/macbook-v2.md'), get('/content/macbook-stickers.md'), get('/content/home-cynthia.md'), get('/content/case-overviews.md'),
    window.loadHomeProse('home-mix-d')])
  const T = kv(strip(v2Md).split(/\r?\n/))
  const stickerData = kvBlocks(strip(stickersMd).split(/\r?\n/))
  const S = h1s(mineMd)
  const cards = { ...home.cards }
  for (const [id, c] of Object.entries(kvBlocks(S['Side projects']))) cards[id] = { ...c, image: pub(c.image) }
  for (const [id, path] of Object.entries(kv(S.Thumbs))) if (cards[id]) cards[id].thumb = path
  const overviews = kvBlocks(strip(overviewsMd).split(/\r?\n/))
  const popupText = kv(S.Popup)
  const para = (k) => (S[k] || []).join('\n').trim()

  $('mark').textContent = T.mark || ''
  $('tabLabel').textContent = T.tab || ''
  $('starText').textContent = T['star text'] || ''
  $('badgeText').textContent = T['badge text'] || ''
  $('gripT').textContent = T.grip || ''
  $('grip').setAttribute('aria-label', T['grip label'] || '')
  $('again').textContent = T.again || ''
  $('winTitle').textContent = T['window title'] || ''
  $('menuName').textContent = T['menu name'] || ''

  // ---------- Keyboard deck (drawn once) ----------
  {
    const deck = $('deck'), NS = 'http://www.w3.org/2000/svg'
    const add = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); deck.appendChild(e); return e }
    add('rect', { x: 28, y: 0, width: 904, height: 16, fill: '#7d8187' })
    add('rect', { x: 28, y: 16, width: 904, height: 2, fill: '#fff', 'fill-opacity': .5 })
    const row = (weights, y, h) => {
      const x0 = 78, total = 804, gap = 6, sum = weights.reduce((a, b) => a + b, 0), unit = (total - gap * (weights.length - 1)) / sum
      let x = x0
      for (const w of weights) { add('rect', { x, y, width: w * unit, height: h, rx: 6, fill: '#1c1e22' }); x += w * unit + gap }
    }
    const ones = (n) => Array(n).fill(1)
    row(ones(15), 46, 28)
    row([...ones(13), 1.6], 80, 50)
    row([1.6, ...ones(12), 1.1], 136, 50)
    row([1.9, ...ones(11), 1.9], 192, 50)
    row([2.3, ...ones(10), 2.3], 248, 50)
    row([1, 1, 1, 1.2, 5.6, 1.2, 1, 1, 1], 304, 50)
    add('rect', { x: 330, y: 384, width: 300, height: 232, rx: 14, fill: 'none', stroke: '#2b3036', 'stroke-opacity': .16, 'stroke-width': 1.5 })
    for (const x of [28, 892]) for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) add('circle', { cx: x + i * 8 - (x > 500 ? 16 : 0), cy: 60 + j * 22, r: 1.6, fill: '#2b3036', 'fill-opacity': .2 })
  }

  // ---------- Stickers ----------
  // Positions are lid coordinates (the lid is 640 x 452). Order = slap order.
  const layout = {
    'ship-it': [112, 104, -12], nfc: [508, 92, 8], badge: [318, 62, -3], catan: [84, 304, 7],
    headphones: [190, 380, -8], poker: [348, 388, 10], plane: [462, 330, -6], thrift: [556, 224, 6],
  }
  const stGroup = $('stickers')
  const order = Object.keys(stickerData)
  stGroup.innerHTML = order.map((id, i) => {
    const [x, y, r] = layout[id] || [320, 226, 0], d = stickerData[id]
    return `<g class="st" id="st-${id}" data-id="${id}" transform="translate(${x} ${y}) rotate(${r})" tabindex="-1" role="button" aria-label="${esc(d.label)}" style="--d:${(0.55 + i * 0.26).toFixed(2)}s">
      <circle class="ring" r="58"/>
      <g class="hov"><use class="st-sh" href="#art-${id}" filter="url(#drop)"/><use class="st-in" href="#art-${id}" filter="url(#die)"/></g></g>`
  }).join('')
  const stEls = [...stGroup.querySelectorAll('.st')]

  // ---------- Camera / lid (one number p: 0 closed top-down, 1 open) ----------
  const world = $('world'), lid = $('lid'), frost = $('frost'), screen = $('screen')
  const narrow = innerWidth < 640
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t) }
  let sClosed = 1, sOpen = 1, p = 0
  const fit = () => {
    const availH = innerHeight - 118
    sClosed = Math.min(innerWidth * 0.94 / 960, (availH - 24) / 705, 1.2)
    sOpen = narrow ? Math.min(innerWidth * 1.02 / 960, availH * 0.92 / 760) : Math.min(innerWidth * 0.82 / 1000, (availH - 52) / 1100)
  }
  const TILT = narrow ? 68 : 56, LID = narrow ? 100 : 106, TY = narrow ? 290 : 296
  const apply = (v) => {
    p = v
    const sc = sClosed + (sOpen - sClosed) * ease(v)
    world.style.transform = `scale(${sc.toFixed(4)}) translateY(${(TY * ease(v)).toFixed(1)}px) rotateX(${(TILT * ease(v / 0.75)).toFixed(2)}deg)`
    lid.style.transform = `translateZ(12px) rotateX(${(LID * ease((v - 0.1) / 0.9)).toFixed(2)}deg)`
    frost.style.opacity = (1 - ease((v - 0.35) / 0.65)).toFixed(3)
  }
  fit(); apply(0)
  addEventListener('resize', () => { fit(); apply(p) })
  const instant = (fn) => { world.classList.add('instant'); fn(); void world.offsetWidth; world.classList.remove('instant') }

  // ---------- Phases ----------
  // wrapped -> slap (stickers landing) -> ready -> open
  let phase = 'wrapped', timers = []
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t) }
  const art = $('art'), btn = $('btn'), hint = $('hint'), grip = $('grip'), again = $('again')
  const setPhase = (ph) => {
    phase = ph
    const label = { wrapped: T['aria wrapped'], slap: T['aria peeled'], ready: T['aria peeled'], open: T['aria open'] }[ph]
    art.setAttribute('aria-label', label || '')
    hint.textContent = { wrapped: T['hint wrapped'], slap: T['hint stickers'], ready: T['hint ready'], open: T['hint open'] }[ph] || ''
    btn.textContent = { wrapped: T['button peel'], ready: T['button open'], open: T['button close'] }[ph] || ''
    btn.hidden = ph === 'slap'
    again.hidden = ph === 'wrapped'
    grip.hidden = !(ph === 'ready')
    stEls.forEach((s) => s.setAttribute('tabindex', ph === 'slap' || ph === 'ready' ? '0' : '-1'))
  }
  setPhase('wrapped')

  const setOpen = (open) => {
    hideTip()
    if (open) { if (phase !== 'ready') return; screen.inert = false; setPhase('open'); apply(1) }
    else { if (phase !== 'open') return; closeCard(); screen.inert = true; setPhase('ready'); apply(0) }
  }
  btn.addEventListener('click', () => {
    if (phase === 'wrapped') peelForMe()
    else if (phase === 'ready') setOpen(true)
    else if (phase === 'open') setOpen(false)
  })

  // ---------- Peel (peel-start-v1) ----------
  const film = $('film'), flapOuter = $('flapOuter'), reflect = $('reflect'), sidePoly = $('sidePoly'), glint = $('glint')
  const curl = $('curl'), REST_POLY = '-9999,-9999 9999,-9999 9999,9999 -9999,9999'
  let state = 'rest', P = { ...C }, T0 = { ...C }, grab = { x: 0, y: 0 }, raf = 0, tween = null
  const toLocal = (e) => { const r = art.getBoundingClientRect(); return { x: -220 + (e.clientX - r.left) / r.width * 1080, y: -150 + (e.clientY - r.top) / r.height * 760 } }
  const clampP = (q) => ({ x: Math.min(q.x, W), y: Math.min(q.y, H) })

  function draw() {
    const dx = C.x - P.x, dy = C.y - P.y, d = Math.hypot(dx, dy)
    if (d < 0.5) { sidePoly.setAttribute('points', REST_POLY); flapOuter.style.display = 'none'; return }
    flapOuter.style.display = ''
    const nx = dx / d, ny = dy / d, M = { x: (C.x + P.x) / 2, y: (C.y + P.y) / 2 }, ux = -ny, uy = nx, L = 9999
    const pts = [[M.x + ux * L, M.y + uy * L], [M.x - ux * L, M.y - uy * L], [M.x - ux * L - nx * L, M.y - uy * L - ny * L], [M.x + ux * L - nx * L, M.y + uy * L - ny * L]]
    sidePoly.setAttribute('points', pts.map((q) => q.join(',')).join(' '))
    const k = M.x * nx + M.y * ny
    reflect.setAttribute('transform', `matrix(${1 - 2 * nx * nx} ${-2 * nx * ny} ${-2 * nx * ny} ${1 - 2 * ny * ny} ${2 * k * nx} ${2 * k * ny})`)
    curl.setAttribute('x1', M.x); curl.setAttribute('y1', M.y); curl.setAttribute('x2', C.x); curl.setAttribute('y2', C.y)
  }
  let lastT = 0
  function loop(now) {
    raf = 0
    const dt = Math.min(64, lastT ? now - lastT : 16.7); lastT = now
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      T0 = { x: tween.from.x + (tween.to.x - tween.from.x) * e, y: tween.from.y + (tween.to.y - tween.from.y) * e }
      if (t === 1) tween = null
    }
    const k = 1 - Math.pow(1 - (state === 'drag' ? .45 : .22), dt / 16.7)
    P = { x: P.x + (T0.x - P.x) * k, y: P.y + (T0.y - P.y) * k }
    const left = Math.hypot(T0.x - P.x, T0.y - P.y)
    if (left < .3 && !tween) {
      P = { ...T0 }
      if (state === 'settle' && P.x === C.x && P.y === C.y) state = 'rest'
      if (state === 'complete') return finishPeel()
    }
    draw()
    if (left >= .3 || tween || state === 'drag') kick(); else lastT = 0
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }
  const nearCorner = (q) => Math.hypot(q.x - P.x, q.y - P.y) < 120

  art.addEventListener('pointermove', (e) => {
    if (state === 'drag') { const q = toLocal(e); T0 = clampP({ x: q.x + grab.x, y: q.y + grab.y }); kick(); return }
    if (state !== 'rest' && state !== 'settle') return
    const near = nearCorner(toLocal(e))
    art.classList.toggle('can-grab', near)
    if (!reduce) { T0 = near ? { x: C.x - 22, y: C.y - 16 } : { ...C }; state = 'settle'; kick() }
  })
  art.addEventListener('pointerleave', () => { if (state === 'settle' || state === 'rest') { T0 = { ...C }; state = 'settle'; kick() } })
  art.addEventListener('pointerdown', (e) => {
    if (state !== 'rest' && state !== 'settle') return
    const q = toLocal(e)
    if (!nearCorner(q)) return
    art.setPointerCapture(e.pointerId)
    grab = { x: P.x - q.x, y: P.y - q.y }
    state = 'drag'; art.classList.add('grabbing'); kick()
  })
  const release = () => {
    if (state !== 'drag') return
    art.classList.remove('grabbing')
    if (Math.hypot(C.x - P.x, C.y - P.y) / DIAG > .3) completePeel()
    else { T0 = { ...C }; state = 'settle'; kick() }
  }
  art.addEventListener('pointerup', release)
  art.addEventListener('pointercancel', release)

  function completePeel() {
    state = 'complete'
    if (reduce) { film.classList.add('faded'); flapOuter.classList.add('gone'); return later(finishPeel, 220) }
    let dx = P.x - C.x, dy = P.y - C.y, d = Math.hypot(dx, dy)
    if (d < 1) { dx = -W; dy = -H; d = DIAG }
    const ux = dx / d, uy = dy / d
    const far = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => (x - C.x) * ux + (y - C.y) * uy))
    tween = { from: { ...T0 }, to: { x: C.x + ux * (2 * far + 90), y: C.y + uy * (2 * far + 90) }, t0: performance.now(), dur: 750 }
    flapOuter.dataset.dx = ux; flapOuter.dataset.dy = uy
    kick()
  }
  function finishPeel(skip) {
    state = 'gone'
    art.classList.remove('can-grab'); art.classList.add('sealed')
    if (!reduce && !skip) {
      const ux = +flapOuter.dataset.dx || -.8, uy = +flapOuter.dataset.dy || -.6
      flapOuter.style.transform = `translate(${ux * 260}px, ${uy * 260 - 60}px) rotate(-9deg)`
      flapOuter.classList.add('gone')
      glint.classList.add('run')
    }
    if (skip) { film.classList.add('faded'); flapOuter.classList.add('gone') }
    slapOn(skip)
  }
  function peelForMe() {
    if (state !== 'rest' && state !== 'settle') return
    T0 = { x: C.x - 40, y: C.y - 30 }; P = { ...T0 }; draw(); completePeel()
  }

  // ---------- Beat 2: slap the stickers on, one by one ----------
  function slapOn(skip) {
    setPhase('slap')
    stGroup.classList.add('on')
    stEls.forEach((s) => { s.style.setProperty('--d', skip ? '0s' : s.style.getPropertyValue('--d')); s.classList.add('go') })
    const total = skip ? 50 : reduce ? 700 : 550 + 7 * 260 + 650
    later(() => setPhase('ready'), total)
  }

  // ---------- Beat 3: pull the front edge up ----------
  let gd = null
  grip.addEventListener('pointerdown', (e) => {
    if (phase !== 'ready') return
    grip.setPointerCapture(e.pointerId)
    gd = { y: e.clientY, moved: 0 }
    world.classList.add('dragging'); hideTip()
  })
  grip.addEventListener('pointermove', (e) => {
    if (!gd) return
    gd.moved = Math.max(gd.moved, Math.abs(gd.y - e.clientY))
    if (gd.moved < 5) return
    screen.inert = false
    apply(clamp((gd.y - e.clientY) / 230))
  })
  const gripUp = () => {
    if (!gd) return
    const was = gd; gd = null
    world.classList.remove('dragging'); void world.offsetWidth
    if (was.moved < 5 || p > 0.35) { screen.inert = true; setOpen(true) } else { screen.inert = true; apply(0) }
  }
  grip.addEventListener('pointerup', gripUp)
  grip.addEventListener('pointercancel', gripUp)
  grip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(true) } })

  again.addEventListener('click', () => {
    timers.forEach(clearTimeout); timers = []
    hideTip(); closeCard()
    screen.inert = true
    instant(() => apply(0))
    stGroup.classList.remove('on'); stEls.forEach((s) => s.classList.remove('go'))
    flapOuter.style.transition = 'none'; flapOuter.style.transform = ''; flapOuter.classList.remove('gone')
    void flapOuter.getBoundingClientRect(); flapOuter.style.transition = ''
    glint.classList.remove('run'); film.classList.remove('faded'); art.classList.remove('sealed')
    P = { ...C }; T0 = { ...C }; tween = null; state = 'rest'; draw()
    setPhase('wrapped'); btn.focus()
  })

  // idle nudge until touched
  let touched = false
  art.addEventListener('pointerdown', () => { touched = true }, { once: true })
  if (!reduce) setInterval(() => {
    if (touched || state !== 'rest') return
    T0 = { x: C.x - 26, y: C.y - 18 }; state = 'settle'; kick()
    later(() => { if (state === 'settle') { T0 = { ...C }; kick() } }, 420)
  }, 3800)

  // ---------- Sticker tooltip ----------
  const tip = $('tip')
  let tipFor = null
  function showTip(id) {
    if (phase === 'open' || phase === 'wrapped') return
    const d = stickerData[id], el = $('st-' + id)
    if (!d || !el) return
    tipFor = id
    const act = d.opens && d.opens !== '' ? `<button type="button" id="tipGo">${esc(T['tip action'])}</button>` : ''
    tip.innerHTML = `<b>${esc(d.label)}</b>${esc(d.note)}${phase === 'ready' ? act : ''}`
    tip.hidden = false
    const r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight
    tip.style.left = clamp(r.left + r.width / 2 - tw / 2, 8, innerWidth - tw - 8) + 'px'
    tip.style.top = (r.top - th - 8 < 8 ? r.bottom + 8 : r.top - th - 8) + 'px'
    const go = $('tipGo')
    if (go) go.onclick = () => { const o = d.opens; hideTip(); setOpen(true); later(() => openFromSticker(o), reduce ? 80 : 1500) }
  }
  function hideTip() { tip.hidden = true; tipFor = null }
  stGroup.addEventListener('click', (e) => {
    const s = e.target.closest('.st'); if (!s) return
    e.stopPropagation()
    tipFor === s.dataset.id ? hideTip() : showTip(s.dataset.id)
  })
  stGroup.addEventListener('keydown', (e) => {
    const s = e.target.closest?.('.st')
    if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tipFor === s.dataset.id ? hideTip() : showTip(s.dataset.id) }
  })
  document.addEventListener('click', (e) => { if (!tip.hidden && !e.target.closest('.tip')) hideTip() })

  // ---------- The site on the screen (structure from cynthia-v1) ----------
  const name = para('Name') || home.name
  $('sig').textContent = name
  $('intro').innerHTML = para('Intro').split(/\n\s*\n/).map((x) => `<p>${inline(x.trim())}</p>`).join('')
  const icons = {
    GitHub: '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    Resume: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    Email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  }
  $('social').innerHTML = home.links.filter((l) => l.href && l.href !== '#').map((l) =>
    `<li><a href="${esc(l.href)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[l.label] || icons.Resume}</svg>${esc(l.label)}</a></li>`).join('')
  const recent = kv(S.Recent)
  $('recentTitle').textContent = recent.title || ''
  $('recent').innerHTML = (S.Recent || []).map((l) => l.match(/^- (.+)$/)).filter(Boolean).map((m) => {
    const [id, kind, year] = m[1].split('·').map((x) => x.trim()); const c = cards[id] || {}
    return `<li data-open="${esc(id)}" tabindex="0" role="button"><b>${esc(c.title || id)}</b><span class="k">${esc(kind)}</span><span class="y">${esc(year)}</span><small>${esc(c.blurb)}</small></li>`
  }).join('')

  const tabs = []
  let tt = null
  for (const l of S.Tabs || []) {
    const h = l.match(/^## (.+)$/); if (h) { tt = { name: h[1].trim(), dot: '#888', items: [] }; tabs.push(tt); continue }
    const dd = tt && l.match(/^Dot: (.+)$/); if (dd) { tt.dot = dd[1].trim(); continue }
    const li = tt && l.match(/^- (.+)$/); if (li) { const [id, year] = li[1].split('·').map((x) => x.trim()); if (cards[id]) tt.items.push({ id, year }) }
  }
  let current = tabs[0]
  const tabsEl = $('tabs'), grid = $('grid')
  const renderTabs = () => { tabsEl.innerHTML = tabs.map((x, i) => `<button style="--c:${esc(x.dot)}" class="${x === current ? 'on' : ''}" data-tab="${i}" aria-pressed="${x === current}">${esc(x.name)}</button>`).join('') }
  const renderGrid = () => {
    grid.innerHTML = current.items.map(({ id, year }) => {
      const c = cards[id], src = c.thumb || c.image
      const logo = /\.(png|svg)$/.test(c.image || '') && !/poster|cover|still/.test(c.image)
      return `<button class="pj" data-open="${esc(id)}"><div class="th">${src ? `<img src="${esc(src)}" alt="" loading="lazy" class="${logo && !c.thumb ? 'contain' : ''}">` : ''}</div><p><b>${esc(c.title)}</b> | ${esc(year)}</p></button>`
    }).join('')
  }
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; current = tabs[+b.dataset.tab]; renderTabs(); renderGrid() })
  renderTabs(); renderGrid()

  const tickClock = () => { $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
  tickClock(); setInterval(tickClock, 15000)
  if (narrow) document.body.classList.add('narrow')

  // Case studies (same rules as cynthia-v1)
  const caseCache = {}
  const loadCase = async (id) => {
    if (id in caseCache) return caseCache[id]
    const md = await get(`/content/${id}-case-study.md`)
    if (!md || !/^# /m.test(md)) return (caseCache[id] = null)
    const out = { title: '', sections: [] }
    let sec = null, block = []
    const kind = (x) => (x.startsWith('|') ? 't' : x.startsWith('- ') ? 'l' : x.startsWith('> ') ? 'q' : x.startsWith('### ') ? 'h' : 'p')
    const flush = () => {
      if (!block.length || !sec) { block = []; return }
      const b = block; block = []
      if (b[0].startsWith('|')) {
        const rows = b.map((r) => r.replace(/^\||\|$/g, '').split('|').map((x) => x.trim()))
        sec.html.push(`<table><tr>${rows[0].map((x) => `<th>${inline(x)}</th>`).join('')}</tr>${rows.slice(1).map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join('')}</tr>`).join('')}</table>`)
      } else if (b[0].startsWith('- ')) sec.html.push(`<ul>${b.map((x) => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`)
      else if (b[0].startsWith('> ')) sec.html.push(`<p>${inline(b.map((x) => x.slice(2)).join(' '))}</p>`)
      else if (b[0].startsWith('### ')) sec.html.push(`<h4>${inline(b[0].slice(4))}</h4>`)
      else { sec.html.push(`<p>${inline(b.join(' '))}</p>`); sec.paras.push(b.join(' ')) }
    }
    for (const l of strip(md).split(/\r?\n/)) {
      let m
      if ((m = l.match(/^# (.+)$/))) { out.title = m[1].trim(); continue }
      if ((m = l.match(/^## (.+)$/))) { flush(); sec = { title: m[1].trim(), html: [], paras: [] }; out.sections.push(sec); continue }
      if (/^(Eyebrow|Dek|Meta|TOC): /.test(l)) continue
      if (!l.trim()) { flush(); continue }
      if (block.length && (kind(l) !== kind(block[0]) || kind(l) === 'h')) flush()
      block.push(l)
    }
    flush()
    return (caseCache[id] = out)
  }

  const pv = $('pv'), page = $('pvPage')
  let openId = null, lastFocus = null
  async function openCard(id) {
    const c = cards[id]; if (!c) return
    if (!openId) lastFocus = document.activeElement
    openId = id
    const cs = await loadCase(id), ov = overviews[id] || {}
    if (openId !== id) return
    const lede = cs ? cs.sections[0].paras.map((x) => `<p>${inline(x)}</p>`).join('') : `<p>${inline(c.blurb)}</p><p>${esc(popupText['write-up soon'])}</p>`
    const scope = (ov.scope || '').split(' · ').filter(Boolean)
    const facts = [['Role', ov.role || c.role], ['Timeline', ov.timeline || c.when], ['Goal', ov.goal]].filter(([, v]) => v)
    const visit = c.link && /^https?:/.test(c.link) ? `<p class="pv-links"><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(popupText.visit)} ↗</a></p>` : ''
    const src = c.image
    page.innerHTML = `<h2 class="pv-title" id="pvTitle">${esc(c.title)} <span>| ${esc(cs ? cs.title : c.role)}</span></h2>
      <div class="pv-head"><div class="pv-lede">${lede}${visit}</div>
      <aside class="pv-side">${scope.length ? `<h4>${esc(popupText.features)}</h4><ul>${scope.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}</aside></div>
      ${src ? `<figure class="pv-media" style="margin:0"><img src="${esc(src)}" alt=""></figure>` : ''}
      <div class="pv-write">${cs ? cs.sections.slice(1).map((s) => `<section><h3>${inline(s.title)}</h3>${s.html.join('')}</section>`).join('') : ''}</div>`
    page.scrollTop = 0
    pv.hidden = false
    $('pvX').focus({ preventScroll: true })
  }
  function closeCard() {
    if (!openId) return
    openId = null; pv.hidden = true; page.innerHTML = ''
    lastFocus?.focus?.({ preventScroll: true })
  }
  function openFromSticker(opens) {
    if (cards[opens]) openCard(opens)
    else $('winBody').scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }
  $('pvX').onclick = closeCard
  $('win').addEventListener('click', (e) => { const t = e.target.closest('[data-open]'); if (!t) return; e.preventDefault(); openCard(t.dataset.open) })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!tip.hidden) hideTip(); else if (openId) closeCard(); return }
    if (e.target.matches?.('li[data-open]') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openCard(e.target.dataset.open) }
    if (openId && e.key === 'Tab') {
      const f = [...$('win').querySelectorAll('.pv button, .pv a[href]')]
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    }
  })

  // ---------- Start states for review ----------
  draw()
  if (qs.get('done') === '1' || qs.get('open') === '1') {
    P = { ...C }; draw(); finishPeel(true)
    later(() => {}, 0)
    if (qs.get('open') === '1') {
      setPhase('ready'); timers.forEach(clearTimeout)
      instant(() => { screen.inert = false; setPhase('open'); apply(1) })
      if (qs.get('card')) openCard(qs.get('card'))
    }
  }
})()
