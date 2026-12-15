// Cursor playground. Every cursor and trail is original pixel art drawn here, one character per pixel.
(async () => {
  const md = (await (await fetch('/content/cursors.md')).text()).replace(/<!--[\s\S]*?-->/g, '')
  const sec = (n) => Object.fromEntries(((md.split(new RegExp(`^# ${n}\\s*$`, 'm'))[1] || '').split(/^# /m)[0]).split(/\r?\n/).map((l) => l.match(/^([\w-]+): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
  const ui = sec('UI'), names = sec('Cursors')
  const $ = (id) => document.getElementById(id)
  $('title').textContent = ui.title || ''; $('sub').textContent = ui.sub || ''; $('sample').textContent = ui.sample || ''
  $('link').textContent = ui.link || ''; $('btn').textContent = ui.button || ''
  $('link').onclick = (e) => e.preventDefault()
  try { const home = await (await fetch('/content/home-cynthia.md')).text(); const m = home.match(/^# Name\s*\n+([^\n]+)/m); if (m) document.querySelector('.sig').textContent = m[1].trim() } catch (e) {}

  let mode = 'default'
  const P = { K: '#2a1f1d', w: '#ffffff', k: '#f29bb2', R: '#d9667f', g: '#4e9a3a', l: '#86c45a', d: '#8a5d3b', D: '#c08a5b', B: '#4a7fb0', b: '#9fc6e8', y: '#f7d23a', Y: '#e3a21a', P: '#c9a6ef', o: '#f2a072' }
  const S = {
    arrow: ['K...........', 'KK..........', 'KwK.........', 'KwwK........', 'KwwwK.......', 'KwwwwK......', 'KwwwwwK.....', 'KwwwwwwK....', 'KwwwwwwwK...', 'KwwwwwwwwK..', 'KwwwwwKKKKK.', 'KwwKwwK.....', 'KwK.KwwK....', 'KK..KwwK....', 'K....KwwK...', '.....KwwK...', '......KK....'],
    hand: ['....KK......', '...KwwK.....', '...KwwK.....', '...KwwK.....', '...KwwKKK...', '...KwwKwwKK.', '.KKKwwKwwKwK', 'KwwKwwwwwKwK', 'KwwwwwwwwwwK', '.KwwwwwwwwwK', '..KwwwwwwwK.', '...KwwwwwK..', '....KKKKK...'],
    tulip: ['R.R.R', 'RkRkR', 'RkkkR', '.RkR.', '..g..', 'l.g.l', '.lgl.', '..g..'],
    bloom: ['.k...k.', 'kRk.kRk', '.kkykk.', 'kRkykRk', '.k...k.', '...g...', '.l.g.l.', '..lgl..', '...g...'],
    seed: ['..d..', '.dDd.', 'dDDDd', '.dDd.', '..d..'],
    sprout: ['l...l', 'll.ll', '.lgl.', '..g..'],
    can: ['..........B.', '.BBBBBB..B..', 'BbbbbbbB.B..', 'BbbbbbbBB...', 'BbbbbbbB....', 'BbbbbbbB....', '.BBBBBB.....'],
    canTip: ['...........B', '..BBBBBB..B.', '.BbbbbbbBB..', 'BbbbbbbBB...', 'BbbbbbbB....', '.BbbbbbB....', '..BBBBB.....'],
    bee: ['.ww.ww.', '..www..', '.yKyKy.', 'yKyKyKy', '.yKyKy.'],
    flyA: ['P.....P', 'PP...PP', 'PPPKPPP', '.PPKPP.', 'PP.K.PP', 'P..K..P'],
    flyB: ['.......', '..P.P..', '.PPKPP.', '.PPKPP.', '..PKP..', '...K...'],
    star: ['.y.', 'yYy', '.y.'],
  }
  const toURL = (rows, px) => {
    const c = document.createElement('canvas'); c.width = rows[0].length * px; c.height = rows.length * px
    const g = c.getContext('2d'); rows.forEach((r, j) => [...r].forEach((ch, i) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(i * px, j * px, px, px) } }))
    return c.toDataURL()
  }
  const cur = (name, px, hx = 0, hy = 0) => `url(${toURL(S[name], px)}) ${hx} ${hy}, auto`

  // ---------- effects canvas
  const fx = $('fx'), g = fx.getContext('2d')
  const size = () => { fx.width = innerWidth; fx.height = innerHeight; g.imageSmoothingEnabled = false }
  size(); addEventListener('resize', size)
  const sprite = (rows, x, y, px, a = 1) => { g.globalAlpha = a; rows.forEach((r, j) => [...r].forEach((ch, i) => { if (P[ch]) { g.fillStyle = P[ch]; g.fillRect(Math.round(x + i * px), Math.round(y + j * px), px, px) } })); g.globalAlpha = 1 }
  let mx = innerWidth / 2, my = innerHeight / 2, lastX = mx, lastY = my, down = false, onLink = false
  const parts = []
  const follower = { x: mx, y: my }
  addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY
    onLink = !!e.target.closest('a, button')
    const d = Math.hypot(mx - lastX, my - lastY)
    if (d > 16) {
      lastX = mx; lastY = my
      if (mode === 'seed') parts.push({ k: 'sprout', x: mx - 8, y: my + 6, t: 0 })
      if (mode === 'petals') for (let i = 0; i < 2; i++) parts.push({ k: 'petal', x: mx, y: my, vx: (Math.random() - .5) * 1.2, vy: .4 + Math.random() * .6, t: 0, c: ['#f29bb2', '#ffd1dc', '#f2a072'][i % 3] })
      if (mode === 'sparkle') parts.push({ k: 'star', x: mx + (Math.random() - .5) * 20, y: my + (Math.random() - .5) * 20, t: 0 })
    }
    if (mode === 'dot') { dot.style.left = mx + 'px'; dot.style.top = my + 'px'; ring.classList.toggle('big', onLink) }
  })
  addEventListener('mousedown', () => { down = true; if (mode === 'watering') for (let i = 0; i < 10; i++) parts.push({ k: 'drop', x: mx + 26, y: my + 4, vx: 1 + Math.random(), vy: Math.random(), t: 0 }) })
  addEventListener('mouseup', () => { down = false })

  const loop = () => {
    g.clearRect(0, 0, fx.width, fx.height)
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t++
      if (p.k === 'sprout') { const a = p.t < 50 ? 1 : 1 - (p.t - 50) / 40; const rows = S.sprout.slice(Math.max(0, S.sprout.length - Math.ceil(p.t / 5))); sprite(rows, p.x, p.y + (S.sprout.length - rows.length) * 4, 4, Math.max(0, a)); if (p.t > 90) parts.splice(i, 1) }
      else if (p.k === 'petal') { p.x += p.vx + Math.sin(p.t / 9) * .6; p.y += p.vy; g.globalAlpha = Math.max(0, 1 - p.t / 90); g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 4, 4); g.globalAlpha = 1; if (p.t > 90) parts.splice(i, 1) }
      else if (p.k === 'star') { const a = Math.sin(Math.min(1, p.t / 40) * Math.PI); sprite(S.star, p.x, p.y, 3, a); if (p.t > 40) parts.splice(i, 1) }
      else if (p.k === 'drop') { p.x += p.vx; p.y += p.vy; p.vy += .25; g.fillStyle = '#7fb6e6'; g.globalAlpha = Math.max(0, 1 - p.t / 45); g.fillRect(Math.round(p.x), Math.round(p.y), 3, 4); g.globalAlpha = 1; if (p.t > 45) parts.splice(i, 1) }
    }
    if (mode === 'bee' || mode === 'butterfly') {
      const lag = mode === 'bee' ? .12 : .06, t = performance.now()
      follower.x += (mx - follower.x) * lag; follower.y += (my - follower.y) * lag
      const ox = mode === 'bee' ? Math.cos(t / 160) * 10 : Math.sin(t / 400) * 14, oy = mode === 'bee' ? Math.sin(t / 160) * 8 : Math.cos(t / 300) * 10
      if (mode === 'bee') sprite(S.bee, follower.x + 14 + ox, follower.y - 20 + oy, 3)
      else sprite(Math.sin(t / 90) > 0 ? S.flyA : S.flyB, follower.x - 30 + ox, follower.y - 30 + oy, 3)
    }
    requestAnimationFrame(loop)
  }
  loop()

  // ---------- cursor modes
  const style = document.createElement('style'); document.head.append(style)
  const dot = document.createElement('div'), ring = document.createElement('div'); dot.className = 'dot'; ring.className = 'ring'
  const set = (m) => {
    mode = m; parts.length = 0
    let base = 'auto', link = 'pointer'
    if (m === 'pixel') { base = cur('arrow', 2, 0, 0); link = cur('hand', 2, 8, 0) }
    if (m === 'tulip') { base = cur('tulip', 4, 10, 2); link = cur('bloom', 4, 14, 4) }
    if (m === 'seed') { base = cur('seed', 4, 10, 10); link = base }
    if (m === 'watering') { base = cur('can', 3, 4, 4); link = cur('canTip', 3, 4, 4) }
    if (m === 'dot') { base = 'none'; link = 'none'; document.body.append(ring, dot) } else { dot.remove(); ring.remove() }
    style.textContent = `html, body, body * { cursor: ${base} !important; } a, a *, button, button * { cursor: ${link} !important; }`
    $('picks').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === m)))
    $('desc').textContent = (names[m] || '').split('·').slice(1).join('·').trim()
    history.replaceState(null, '', '?c=' + m)
  }
  // the dot's ring lags behind
  const ringLoop = () => { if (mode === 'dot') { const r = ring.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; ring.style.left = cx + (mx - cx) * .18 + 'px'; ring.style.top = cy + (my - cy) * .18 + 'px' } requestAnimationFrame(ringLoop) }
  ringLoop()

  $('picks').innerHTML = Object.entries(names).map(([id, v]) => `<button data-c="${id}">${v.split('·')[0].trim()}</button>`).join('')
  $('picks').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) set(b.dataset.c) }
  set(new URLSearchParams(location.search).get('c') || 'pixel')
})()
