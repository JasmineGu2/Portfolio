// site-planting-v4 "The fourth bed": site-planting-v1, plus a fourth bed in "Seeds I've left" (content/site-planting.md
// # Digital garden) holding a tiny pixel laptop with a sprout out of its hinge. Clicking it grows a full-screen overlay
// with the real laptop (../macbook-desktop-v1/app.js), which opens itself onto the desktop and dives into full screen.
// Back: Esc, Close the laptop, or the pill bottom-left.
// site-planting-v1: the page is a garden being planted as you scroll.
// - Hero: a seed on a soil line under the intro sprouts, cell by cell, as you start scrolling.
// - Grid: every card has its own pixel plant on a shared soil line; a row grows from seed to bloom as it scrolls in.
// - Divider: a soil line with a sprout. Popup: the opened card's plant, fully grown, in the corner.
// - Footer: an open bed. Click to plant; plants are kept in localStorage and are a stage taller each visit (max bloom).
// Art: ../macbook-desktop-v1/pixelsprites.js (+ two sprites of our own in the same style). Copy: content/site-planting.md.
// ?still=1 draws everything fully grown (for screenshots); ?garden=demo fills the footer bed without saving.
(async () => {
  const PS = window.PixelSprites
  const qs = new URLSearchParams(location.search)
  const still = qs.get('still') === '1'
  const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const [copyMd, homeMd] = await Promise.all([get('/content/site-planting.md'), get('/content/home-cynthia.md')])
  const T = {}; let sec = null
  for (const l of strip(copyMd).split(/\r?\n/)) {
    let m
    if ((m = l.match(/^# (.+)$/))) { sec = T[m[1].trim()] = {}; continue }
    if (sec && (m = l.match(/^([A-Za-z][\w ]*?): (.+)$/))) sec[m[1].toLowerCase()] = m[2].trim()
  }
  const H = T.Hero || {}, F = T.Footer || {}, DG = T['Digital garden'] || {}

  // ---- Palette: the shared sprite colours, plus the page accent and soil
  const C = { ...PS.C, a: '#d98068', A: '#b65f4b', c: '#f4bba6', d: '#6b4528', D: '#a3714a', e: '#8a5d3b',
    // the tiny laptop: lid, lid edge, logo glint, hinge, base
    m: '#d3d5d9', M: '#a6aab0', i: '#f1f2f4', h: '#7b8087', j: '#e3e5e8' }
  const SPR = {
    ...PS.S,
    // The hero plant: a cosmos in the page's accent, three blooms on one stem
    sapling: ['....c.c.c....', '...caaAaac...', '...aAyyyAa...', '...caaAaac...', '....c.g.c....', '.c.c..g......', 'cayac.g......',
      '.cAc..g......', '..g...G......', '...g..g..c.c.', '....g.G.cayac', '.....gg..cAc.', '......g...g..', '......G..g...',
      '......g.g....', '......gG.....', '...llLg......', '..lLl.G......', '......gLl....', '......glLl...', '.....lg......', '......G......'],
    sprout: ['l...l', 'Ll.lL', '.lgl.', '..g..', '..g..'],
    // The fourth bed: an open laptop seen from behind (grey lid, sticker pixels, a glint where the logo is),
    // a sprout coming out of its hinge. Only the sprout grows; the laptop is always there.
    laptop: ['............lL.Ll', '.............lgl.', 'MMMMMMMMMMMM..g..', 'MmmmmmmmmmmM..g..', 'MmkKmmmmmbnM..gl.',
      'MmKkmmmmmBbM..gL.', 'MmmmmmiimmmM..g..', 'MmmmmmiimmmM.lg..', 'MyYmmmmmmpmM..g..', 'MYymmmmmmmmM.g...',
      'MMMMMMMMMMMMg....', 'hhhhhhhhhhhhg....', 'jjjjjjjjjjjjjj...', '.hhhhhhhhhhhh....'],
  }
  const FIXED = { laptop: true }
  const GREEN = 'GglL'

  // Growth order for a sprite: the stem climbs from its base, loose leaves follow, then petals open out from where they
  // touch green. Each step reveals one cell, so a plant goes seed -> sprout -> stem -> bloom.
  const orders = {}
  const order = (name) => orders[name] || (orders[name] = (() => {
    const sp = SPR[name], h = sp.length, w = Math.max(...sp.map((r) => r.length))
    const cells = []
    sp.forEach((row, y) => [...row].forEach((ch, x) => { if (C[ch]) cells.push({ x, y, ch, g: GREEN.includes(ch) }) }))
    const at = new Map(cells.map((c) => [c.x + ',' + c.y, c]))
    const seen = new Set(), out = []
    const bfs = (starts, ok) => {
      let q = starts.filter((c) => !seen.has(c)); q.forEach((c) => seen.add(c))
      while (q.length) {
        const next = []
        for (const c of q) {
          out.push(c)
          for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
            const n = at.get((c.x + dx) + ',' + (c.y + dy))
            if (n && ok(n) && !seen.has(n)) { seen.add(n); next.push(n) }
          }
        }
        q = next
      }
    }
    // a fixed sprite (the laptop) is drawn whole; only its green grows
    if (FIXED[name]) {
      const greens = cells.filter((c) => c.g), low = Math.max(...greens.map((c) => c.y))
      bfs(greens.filter((c) => c.y === low), (c) => c.g)
      return { w, h, cells: out, fixed: cells.filter((c) => !c.g), stem: -1 }
    }
    const greens = cells.filter((c) => c.g), petals = cells.filter((c) => !c.g)
    const low = Math.max(...greens.map((c) => c.y))
    const base = greens.filter((c) => c.y === low)
    bfs(base, (c) => c.g)
    for (let c; (c = greens.filter((x) => !seen.has(x)).sort((a, b) => b.y - a.y)[0]);) bfs([c], (x) => x.g)
    const touch = petals.filter((p) => [...seen].some((g) => Math.abs(g.x - p.x) <= 1 && Math.abs(g.y - p.y) <= 1))
    bfs(touch, (c) => !c.g)
    for (let c; (c = petals.filter((x) => !seen.has(x)).sort((a, b) => b.y - a.y)[0]);) bfs([c], (x) => !x.g)
    return { w, h, cells: out, stem: base[Math.floor(base.length / 2)].x }
  })())

  // A plant is a canvas: the sprite plus one row underneath where the seed sits on the soil.
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const makePlant = (name, px) => {
    const o = order(name), W = o.w * px, Ht = (o.h + 1) * px
    const cv = document.createElement('canvas')
    cv.width = W * dpr; cv.height = Ht * dpr; cv.style.width = W + 'px'; cv.style.height = Ht + 'px'
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const dot = (x, y, col) => { g.fillStyle = col; g.fillRect(x * px, y * px, px, px) }
    const pl = { cv, name, p: -1, raf: 0 }
    pl.draw = (p) => {
      p = Math.max(0, Math.min(1, p)); const n = Math.round(p * o.cells.length)
      if (n === Math.round(pl.p * o.cells.length) && pl.p >= 0) { pl.p = p; return }
      pl.p = p; g.clearRect(0, 0, W, Ht)
      // the seed: a two-cell husk that the sprout pushes out of; once the plant is half grown it's a rooted stem
      if (o.fixed) o.fixed.forEach((c) => dot(c.x, c.y, C[c.ch]))
      else if (n < o.cells.length * .5) { dot(o.stem, o.h, C.d); dot(o.stem + (o.stem + 1 < o.w ? 1 : -1), o.h, C.D) }
      else dot(o.stem, o.h, C.G)
      for (let i = 0; i < n; i++) { const c = o.cells[i]; dot(c.x, c.y, C[c.ch]) }
    }
    pl.grow = (to, ms = 1100, delay = 0) => {
      cancelAnimationFrame(pl.raf); clearTimeout(pl.t)
      const from = Math.max(0, pl.p)
      if (calm || to <= from) { pl.draw(to); return }
      pl.t = setTimeout(() => {
        const t0 = performance.now()
        const step = (now) => {
          const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 2)
          pl.draw(from + (to - from) * e)
          if (k < 1) pl.raf = requestAnimationFrame(step)
        }
        pl.raf = requestAnimationFrame(step)
      }, delay)
    }
    pl.draw(0)
    return pl
  }

  // ---- Soil: pixel tiles drawn once and used as CSS backgrounds (thin lines + the footer bed)
  const soil = (px, rows, seed, cols = 40, grass = .22) => {
    const c = document.createElement('canvas'), rand = PS.rng(seed)
    c.width = cols * px * dpr; c.height = rows * px * dpr
    const g = c.getContext('2d'); g.scale(dpr, dpr)
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const r = rand()
      g.fillStyle = y === 0 ? (r < grass * .6 ? C.l : r < grass ? C.g : r < .6 ? C.D : '#b98564')
        : y === 1 ? (r < .5 ? C.e : r < .8 ? C.D : C.d)
        : (r < .15 ? C.d : r < .35 ? C.D : C.e)
      g.fillRect(x * px, y * px, px, px)
    }
    return `url(${c.toDataURL()})`
  }
  const root = document.documentElement.style
  const small = matchMedia('(max-width: 900px)').matches
  const cardPx = small ? 3 : 4
  root.setProperty('--soil-line', soil(cardPx, 2, 7, 40, .12)); root.setProperty('--soil-h', cardPx * 2 + 'px')
  root.setProperty('--soil-hero', soil(5, 2, 11)); root.setProperty('--soil-hero-h', '10px')
  root.setProperty('--soil-bed', soil(6, 5, 23)); root.setProperty('--soil-bed-h', '30px')

  // Grow things when they scroll in. IntersectionObserver, plus a scroll check in case it never fires.
  const pending = new Map()
  const fire = (el) => { const f = pending.get(el); if (f) { pending.delete(el); io?.unobserve(el); f() } }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) fire(e.target) }), { threshold: .35 }) : null
  const whenSeen = (el, f) => { if (still) return f(); pending.set(el, f); io?.observe(el); requestAnimationFrame(check) }
  const check = () => pending.forEach((_, el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * .85 && r.bottom > 0) fire(el) })
  addEventListener('scroll', check, { passive: true })

  // ---- Hero: the seed sprouts as you begin to scroll
  const hint = document.getElementById('sp-hint'), plot = document.getElementById('sp-hero')
  const hero = makePlant('sapling', small ? 5 : 6)
  plot.querySelector('.sp-pot').append(hero.cv)
  hint.textContent = H.seed || ''
  let best = 0
  const heroDone = () => { plot.classList.add('grown'); hint.textContent = H.grown || ''; removeEventListener('scroll', heroScroll) }
  const heroScroll = () => {
    const p = Math.min(1, scrollY / 300)
    if (p > best) { best = p; hero.draw(p); plot.classList.add('growing'); if (p >= 1) heroDone() }
  }
  if (calm || scrollY > 300) { hero.draw(1); heroDone() } else addEventListener('scroll', heroScroll, { passive: true })
  // Keyboard and no-scroll visitors: clicking the seed (or a long pause with nothing scrolled) still lets it grow
  plot.addEventListener('click', () => { if (best < 1) { best = 1; hero.grow(1, 1400); setTimeout(heroDone, 1400) } })

  // ---- Cards: one plant each, a different sprite per card
  const ids = []; let inTabs = false
  for (const l of strip(homeMd).split(/\r?\n/)) {
    if (/^# /.test(l)) { inTabs = /^# Tabs/.test(l); continue }
    const m = inTabs && l.match(/^- ([^·]+)/); if (m && !ids.includes(m[1].trim())) ids.push(m[1].trim())
  }
  const cardSprites = ['tulipK', 'daisy', 'lilac', 'poppy', 'bells', 'roseP', 'cornflower', 'allium', 'dandelion', 'tulipO', 'orchid', 'roseY', 'peony', 'tulipW', 'roseM', 'rosebush', 'tulip']
  const spriteFor = (id) => { const i = ids.indexOf(id); return cardSprites[(i < 0 ? [...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) : i) % cardSprites.length] }

  const grid = document.getElementById('grid')
  const cols = () => getComputedStyle(grid).gridTemplateColumns.split(' ').length || 1
  const plantCards = () => grid.querySelectorAll('.pj:not([data-pl])').forEach((pj, i) => {
    pj.dataset.pl = '1'
    const pl = makePlant(spriteFor(pj.dataset.open), cardPx)
    const pot = document.createElement('span'); pot.className = 'sp-pl'; pot.setAttribute('aria-hidden', 'true'); pot.append(pl.cv)
    pj.append(pot); pj.style.setProperty('--plw', pl.cv.style.width)
    const col = i % cols()
    whenSeen(pj, () => pl.grow(1, 1000, 160 * col))
    const hurry = () => { if (pl.p < 1) pl.grow(1, 500) }
    pj.addEventListener('mouseenter', hurry); pj.addEventListener('focus', hurry)
  })
  plantCards(); new MutationObserver(plantCards).observe(grid, { childList: true })

  // ---- Divider: a soil line with a sprout
  document.querySelectorAll('.sp-div').forEach((d) => {
    const pl = makePlant('sprout', small ? 4 : 5); d.append(pl.cv)
    whenSeen(d, () => pl.grow(1, 700))
  })

  // ---- Popup: the opened card's plant, fully grown, in the corner
  const pvPlant = document.getElementById('sp-pv'), page = document.getElementById('pv-page')
  new MutationObserver(() => {
    const id = decodeURIComponent(location.hash.slice(1)); pvPlant.innerHTML = ''
    if (!page.childElementCount || !id) return
    const pl = makePlant(spriteFor(id), small ? 5 : 6); pl.draw(1); pvPlant.append(pl.cv)
  }).observe(page, { childList: true })

  // ---- Seeds I've left: three little beds (products, communities, people); bigger reach, taller plant
  {
    const seedsMd = (strip(copyMd).split(/^# Seeds\s*$/m)[1] || '').split(/^# /m)[0]
    const head = {}, beds = []; let bed = null
    for (const l of seedsMd.split(/\r?\n/)) {
      let m
      if ((m = l.match(/^## (.+)$/))) { bed = { name: m[1].trim(), items: [] }; beds.push(bed); continue }
      if (bed && (m = l.match(/^- (.+)$/))) { const [id, name, grew, size] = m[1].split('·').map((x) => x.trim()); bed.items.push({ id, name, grew, size }); continue }
      if (!bed && (m = l.match(/^(\w+): (.+)$/))) head[m[1].toLowerCase()] = m[2].trim()
    }
    document.getElementById('sp-seeds-title').textContent = head.title || ''
    document.getElementById('sp-seeds-sub').textContent = head.sub || ''
    const pick = { big: ['rosebush', 'peony', 'lilac'], mid: ['tulipK', 'roseP', 'allium', 'cornflower', 'tulipO', 'daisy'], small: ['sprout', 'dandelion', 'bells'] }
    const host = document.getElementById('sp-beds'); let n = 0
    for (const b of beds) {
      const col = document.createElement('div'); col.className = 'sp-bedcol'
      col.innerHTML = `<h3></h3><div class="sp-row"></div>`; col.querySelector('h3').textContent = b.name
      const row = col.querySelector('.sp-row')
      b.items.forEach((it, i) => {
        const names = pick[it.size] || pick.mid, sp = names[(n++) % names.length]
        const px = it.size === 'big' ? (small ? 6 : 7) : it.size === 'small' ? (small ? 4 : 5) : (small ? 5 : 6)
        const pl = makePlant(sp, px)
        const btn = document.createElement('button'); btn.className = 'sp-seed'; btn.dataset.open = it.id
        btn.innerHTML = `<span class="sp-seed-pl"></span><b></b><small></small>`
        btn.querySelector('.sp-seed-pl').append(pl.cv); btn.querySelector('b').textContent = it.name; btn.querySelector('small').textContent = it.grew
        btn.setAttribute('aria-label', `${it.name}: ${it.grew}`)
        row.append(btn)
        whenSeen(btn, () => pl.grow(1, 1200, 220 * i))
        btn.addEventListener('mouseenter', () => { if (pl.p < 1) pl.grow(1, 400) })
      })
      host.append(col)
    }

    // ---- The fourth bed: the digital garden. One tiny laptop; it opens onto the real one.
    if (DG.title) {
      const col = document.createElement('div'); col.className = 'sp-bedcol sp-bed4'
      col.innerHTML = `<h3></h3><div class="sp-row"></div>`; col.querySelector('h3').textContent = DG.title
      const pl = makePlant('laptop', small ? 5 : 6)
      const btn = document.createElement('button'); btn.className = 'sp-seed sp-lap'; btn.id = 'sp-lap'
      btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-controls', 'gd')
      btn.innerHTML = `<span class="sp-seed-pl"></span><b></b><small></small>`
      btn.querySelector('.sp-seed-pl').append(pl.cv); btn.querySelector('b').textContent = DG.open || ''; btn.querySelector('small').textContent = DG.sub || ''
      btn.setAttribute('aria-label', [DG.open, DG.sub].filter(Boolean).join(': '))
      if (DG.hint) btn.title = DG.hint
      col.querySelector('.sp-row').append(btn); host.append(col)
      whenSeen(btn, () => pl.grow(1, 1200, 220 * 3))
      btn.addEventListener('mouseenter', () => { if (pl.p < 1) pl.grow(1, 400) })
      btn.addEventListener('click', () => openGarden(btn))
    }
  }

  // ---- The overlay: grows out of the tiny laptop (a circle clip from its centre) to the whole window, shows the real
  // laptop (#lt, ../macbook-desktop-v1/app.js) and opens it: "Open the laptop", then full screen once the lid is up.
  const gd = document.getElementById('gd'), lt = document.getElementById('lt'), back = document.getElementById('gd-back')
  const $ = (id) => document.getElementById(id)
  let gdOpen = false, gdTimers = []
  const later = (f, ms) => gdTimers.push(setTimeout(f, calm ? Math.min(ms, 60) : ms))
  const clearLater = () => { gdTimers.forEach(clearTimeout); gdTimers = [] }
  // app.js is async (it waits for the desktop's copy); its buttons have text once it's ready
  const whenLaptop = (f, tries = 80) => ($('b-open')?.textContent ? f() : tries > 0 && setTimeout(() => whenLaptop(f, tries - 1), 100))
  const whenOpen = (f) => {
    if (lt.classList.contains('is-open')) return f()
    const mo = new MutationObserver(() => { if (lt.classList.contains('is-open')) { mo.disconnect(); if (gdOpen) f() } })
    mo.observe(lt, { attributes: true, attributeFilter: ['class'] })
  }
  const isFull = () => $('host')?.classList.contains('full')
  function openGarden(from) {
    if (!gd || gdOpen) return
    gdOpen = true; clearLater()
    const r = from.querySelector('canvas').getBoundingClientRect()
    gd.style.setProperty('--gx', (r.left + r.width / 2) + 'px'); gd.style.setProperty('--gy', (r.top + r.height / 2) + 'px')
    $('gd-title').textContent = DG.title || ''
    back.textContent = DG.back || $('b-close')?.textContent || ''
    gd.hidden = false; lt.hidden = false; document.documentElement.classList.add('gd-on')
    dispatchEvent(new Event('resize'))          // app.js measures the laptop again now that it has a size
    void gd.offsetWidth; gd.classList.add('in')
    back.focus({ preventScroll: true })
    whenLaptop(() => {
      if (DG.hint) $('hint').textContent = DG.hint
      dispatchEvent(new Event('resize'))
      later(() => {
        if (!gdOpen) return
        $('b-open').click()
        whenOpen(() => later(() => { if (gdOpen && !isFull()) $('os').dispatchEvent(new CustomEvent('togglefull')) }, 250))
      }, 650)
    })
  }
  function closeGarden() {
    if (!gdOpen) return
    gdOpen = false; clearLater()
    $('b-close')?.click()                        // leaves full screen and closes the lid
    later(() => gd.classList.remove('in'), 450)
    later(() => {
      if (gdOpen) return
      gd.hidden = true; lt.hidden = true; document.documentElement.classList.remove('gd-on')
      document.getElementById('sp-lap')?.focus({ preventScroll: true })
    }, 1150)
  }
  if (gd) {
    back.addEventListener('click', closeGarden)
    // Esc: app.js leaves full screen first (same keypress); this then closes the laptop and the overlay.
    // Not while a case study (#pv) or the desktop's Spotlight is open.
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !gdOpen || !document.getElementById('pv').hidden) return
      const spot = document.getElementById('os-spot'); if (spot && !spot.hidden) return
      closeGarden()
    })
    // "Close the laptop" (or the power key) inside the overlay also takes you back to the garden once the lid is down
    lt.addEventListener('click', (e) => { if (e.target.closest('#b-close, #power')) later(() => { if (gdOpen && !lt.classList.contains('is-open')) closeGarden() }, 1300) })
    // ?garden4=open lands with the overlay open (for screenshots)
    if (qs.get('garden4') === 'open') whenLaptop(() => { const b = document.getElementById('sp-lap'); if (b) openGarden(b) })
  }

  // ---- Footer: the bed you can plant in (not on the page right now: the footer is Desktop v1's flower bed instead)
  if (!document.getElementById('sp-bed')) return
  const KEY = 'sp-garden-v1', STAGE = [0, .4, .66, .86, 1], MAX_STAGE = 4
  const bedSprites = ['tulipK', 'tulip', 'daisy', 'poppy', 'roseP', 'cornflower', 'allium', 'dandelion', 'tulipO', 'bells', 'roseY', 'roseM', 'tulipW', 'lilac', 'orchid']
  const demo = qs.get('garden') === 'demo'
  let garden = { plants: [] }
  try { if (!demo) garden = JSON.parse(localStorage.getItem(KEY)) || garden } catch (e) {}
  if (demo) garden.plants = [[.06, 'tulipK', 4], [.14, 'daisy', 3], [.23, 'lilac', 4], [.31, 'poppy', 2], [.42, 'roseP', 4], [.5, 'bells', 1],
    [.61, 'cornflower', 3], [.7, 'allium', 4], [.79, 'tulipO', 2], [.88, 'roseY', 4], [.95, 'dandelion', 3]].map(([x, s, st]) => ({ x, s, st }))
  const save = () => { if (!demo) try { localStorage.setItem(KEY, JSON.stringify(garden)) } catch (e) {} }
  // A new visit (new browser session): everything already planted is one stage taller
  const from = new Map(); let grew = false
  if (!demo && !still) {
    let seen = null; try { seen = sessionStorage.getItem('sp-visit') } catch (e) {}
    if (!seen) {
      try { sessionStorage.setItem('sp-visit', '1') } catch (e) {}
      garden.plants.forEach((p) => { if (p.st < MAX_STAGE) { from.set(p, p.st); p.st++; grew = true } })
      save()
    }
  }

  const bed = document.getElementById('sp-bed'), box = document.getElementById('sp-plants'), hit = document.getElementById('sp-hit')
  const ghost = document.getElementById('sp-ghost'), status = document.getElementById('sp-status'), clear = document.getElementById('sp-clear')
  document.getElementById('sp-line').textContent = F.line || ''
  document.getElementById('sp-sub').textContent = F.sub || ''
  hit.setAttribute('aria-label', F.plant || '')
  clear.textContent = F.clear || ''
  const top = document.getElementById('sp-top'); top.textContent = F.top || ''
  top.onclick = (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) }
  const bedPx = small ? 4 : 5
  const slotW = () => (small ? 34 : 44) / Math.max(1, bed.clientWidth)
  const say = (msg) => { status.textContent = msg }
  const tally = () => {
    clear.hidden = !garden.plants.length || demo
    const n = garden.plants.length
    if (!status.dataset.msg) say(n ? `${n} ${F.count || ''}` : '')
  }

  const place = (p) => {
    const pl = makePlant(p.s, bedPx); p.el = pl
    pl.cv.style.left = `calc(${(p.x * 100).toFixed(2)}% - ${pl.cv.width / dpr / 2}px)`
    box.append(pl.cv)
    return pl
  }
  garden.plants.forEach((p) => { const pl = place(p); pl.draw(STAGE[from.get(p) ?? p.st]) })
    whenSeen(bed, () => {
    garden.plants.forEach((p, i) => p.el.grow(STAGE[p.st], 1400, 90 * i))
    if (grew) { status.dataset.msg = '1'; say(F.return || '') }
  })
  tally()

  const freeSpot = (x) => {
    const w = slotW(), taken = (v) => garden.plants.some((p) => Math.abs(p.x - v) < w * .9)
    const lo = w * .6, hi = 1 - w * .6
    x = Math.max(lo, Math.min(hi, x))
    if (!taken(x)) return x
    for (let d = w; d < 1; d += w * .25) for (const v of [x - d, x + d]) if (v >= lo && v <= hi && !taken(v)) return v
    return null
  }
  const plantAt = (x) => {
    const spot = freeSpot(x)
    if (spot == null) { status.dataset.msg = '1'; say(F.full || ''); return }
    const used = new Set(garden.plants.slice(-4).map((p) => p.s))
    const pool = bedSprites.filter((s) => !used.has(s))
    const p = { x: +spot.toFixed(4), s: pool[Math.floor(Math.random() * pool.length)], st: 1, t: Date.now() }
    garden.plants.push(p); save()
    const pl = place(p); pl.grow(STAGE[1], 900)
    status.dataset.msg = '1'; say(F.planted || ''); tally()
    setTimeout(() => { delete status.dataset.msg }, 4000)
  }
  hit.addEventListener('click', (e) => {
    const r = bed.getBoundingClientRect()
    // a pointer click plants where you clicked; Enter/Space (detail 0) picks a free spot
    plantAt(e.detail ? (e.clientX - r.left) / r.width : Math.random())
  })
  hit.addEventListener('pointermove', (e) => {
    const r = bed.getBoundingClientRect(), x = freeSpot((e.clientX - r.left) / r.width)
    ghost.hidden = x == null; if (x != null) ghost.style.left = (x * 100).toFixed(2) + '%'
  })
  hit.addEventListener('pointerleave', () => { ghost.hidden = true })
  ghost.hidden = true
  clear.onclick = () => { garden.plants = []; save(); box.innerHTML = ''; delete status.dataset.msg; tally(); hit.focus() }
})()
