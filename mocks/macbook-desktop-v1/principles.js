// Principle flowers in the footer: five hand-drawn pixel flowers standing in front of the bed. Each sways at its own
// pace with a soft sparkle above it; click one (or Enter) and a seed-packet card unfolds with a principle in Jazz's
// words (content/macbook-desktop.md # Principles). The sunflower leans toward the cursor. Esc or a click away closes.
(async () => {
  const foot = document.getElementById('pf-foot'), PS = window.PixelSprites
  if (!foot || !PS) return
  const md = (await (await fetch('/content/macbook-desktop.md')).text()).replace(/<!--[\s\S]*?-->/g, '')
  const sec = (md.split(/^# Principles\s*$/m)[1] || '').split(/^# /m)[0]
  const top = {}, items = {}; let cur = null
  for (const l of sec.split(/\r?\n/)) {
    const h = l.match(/^## (.+)$/); if (h) { cur = items[h[1].trim()] = {}; continue }
    const m = l.match(/^([\w ]+): (.+)$/); if (m) (cur || top)[m[1].toLowerCase()] = m[2].trim()
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Hand-drawn sprites, one character per pixel. Extra colours: d dark, h white, D root dark, Q root light
  const pal = { ...PS.C, d: '#3a2a1a', h: '#ffffff', D: '#5a3a22', Q: '#8a5d3b' }
  const SP = {
    delight: ['..k...k...k..', '..kk.kKk.kk..', '..kKkkKkkKk..', '..kkKkkkKkk..', '...kkkKkkk...', '....kkkkk....', '......g......', '..l...g...l..', '..ll..g..ll..', '...ll.g.ll...', '....llgll....', '.....lgl.....', '......g......', '......g......'],
    empathy: ['...y.y.y...', '..yYyyyYy..', '.yyYdddYyy.', '..ydddddy..', '.yYdddddYy.', '..yyYdYyy..', '...y.y.y...', '.....g.....', '..ll.g.....', '...llg.ll..', '.....gll...', '.....g.....', '.....g.....', '....lg.....'],
    roots: ['....l.l....', '...lGlGl...', '....lgl....', '.....g.....', '..l..g..l..', '...l.g.l...', '....lgl....', '.....g.....', '....QDQ....', '...Q.D.Q...', '..Q..D..Q..', '.Q..Q.Q..Q.', '...Q...Q...'],
    tending: ['........B..', '.......BwB.', '..w.w..BBB.', '.wwYww.....', '..wYw......', '.w.w.w.....', '...g.......', '...g.l.....', '.l.gl......', '..lg.......', '...g.......', '...g.......'],
    curiosity: ['........y.d', '.......ydyh', '..PpP...dy.', '.PpPpP.....', '.pPvPp.....', '.PpPpP.....', '..PpP......', '....g......', '....g......', '...lg......', '....gl.....', '....g......', '....g......'],
  }
  // how many rows of each sprite sit below the ground line (the roots)
  const below = { roots: 5 }
  const sprite = (id, px) => {
    const sp = SP[id], c = document.createElement('canvas'), w = sp[0].length * px, h = sp.length * px
    c.width = w; c.height = h; c.style.width = w + 'px'; c.style.height = h + 'px'
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false
    sp.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(i * px, j * px, px, px) } }))
    return c
  }

  // ---------- the flowers
  const layer = document.createElement('div'); layer.className = 'pp-layer'; foot.append(layer)
  const order = ['delight', 'empathy', 'roots', 'tending', 'curiosity'], xs = [9, 27, 47, 64, 79]
  const px = () => Math.max(7, Math.round(foot.clientHeight / 26)) // a bit bigger than the bed's plants, so they stand out
  const btns = order.filter((id) => items[id]).map((id, i) => {
    const b = document.createElement('button'); b.className = 'pp pp-' + id; b.dataset.id = id
    b.setAttribute('aria-label', items[id].title || id); b.setAttribute('aria-expanded', 'false')
    b.style.left = xs[i] + '%'; b.style.setProperty('--sway', (3.2 + i * .7) + 's'); b.style.setProperty('--delay', (-i * .9) + 's')
    b.append(sprite(id, px())); layer.append(b)
    return b
  })
  const ground = () => Math.max(6, Math.round(foot.clientHeight / 56)) * 9 // matches footer.js groundH
  const place = () => {
    const p = px()
    btns.forEach((b) => {
      const id = b.dataset.id, c = b.querySelector('canvas'); c.replaceWith(sprite(id, p))
      b.style.bottom = (ground() - (below[id] || 0) * p - p) + 'px'
    })
  }
  place(); addEventListener('resize', place)

  // the hint, until someone opens a card
  let seen = false; try { seen = localStorage.getItem('mdv1-principles') === '1' } catch (e) {}
  if (!seen && top.hint) { const hint = document.createElement('p'); hint.className = 'pp-hint'; hint.textContent = top.hint; foot.append(hint) }

  // the sunflower leans toward the cursor
  const sun = layer.querySelector('.pp-empathy')
  if (sun && !reduce) foot.addEventListener('mousemove', (e) => {
    const r = sun.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2)
    sun.style.setProperty('--lean', Math.max(-14, Math.min(14, dx / 30)) + 'deg')
  })

  // ---------- the seed-packet card
  const card = document.createElement('div'); card.className = 'pp-card'; card.setAttribute('role', 'dialog'); card.hidden = true
  foot.append(card)
  let openFor = null
  const close = () => { if (!openFor) return; openFor.setAttribute('aria-expanded', 'false'); openFor.classList.remove('open'); const was = openFor; openFor = null; card.classList.remove('in'); setTimeout(() => { if (!openFor) card.hidden = true }, 220); was.focus({ preventScroll: true }) }
  const open = (b) => {
    if (openFor === b) { close(); return }
    if (openFor) { openFor.classList.remove('open'); openFor.setAttribute('aria-expanded', 'false') }
    const id = b.dataset.id, it = items[id]
    card.innerHTML = `<span class="pp-tape"></span><div class="pp-art"></div><div><p class="pp-title"></p><p class="pp-line"></p></div><button class="pp-x" aria-label=""></button>`
    card.querySelector('.pp-art').append(sprite(id, 4))
    card.querySelector('.pp-title').textContent = it.title || ''
    card.querySelector('.pp-line').textContent = it.line || ''
    card.querySelector('.pp-x').setAttribute('aria-label', top.close || 'Close'); card.querySelector('.pp-x').onclick = close
    card.setAttribute('aria-label', it.title || '')
    const fr = foot.getBoundingClientRect(), br = b.getBoundingClientRect()
    card.hidden = false
    const w = card.offsetWidth, left = Math.max(12, Math.min(fr.width - w - 12, br.left - fr.left + br.width / 2 - w / 2))
    card.style.left = left + 'px'; card.style.bottom = (fr.bottom - br.top + 10) + 'px'
    card.style.setProperty('--tilt', (Math.random() < .5 ? -1.5 : 1.5) + 'deg')
    void card.offsetWidth; card.classList.add('in')
    b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); openFor = b
    // a little shower of petals from the flower
    if (!reduce) for (let i = 0; i < 8; i++) {
      const s = document.createElement('i'); s.className = 'pp-petal'
      s.style.left = (br.left - fr.left + br.width / 2) + 'px'; s.style.bottom = (fr.bottom - br.top) + 'px'
      s.style.setProperty('--dx', ((Math.random() - .5) * 90) + 'px'); s.style.setProperty('--dy', (-30 - Math.random() * 50) + 'px')
      s.style.background = [pal.k, pal.P, pal.y, pal.w, pal.q][i % 5]
      foot.append(s); setTimeout(() => s.remove(), 1100)
    }
    if (!seen) { seen = true; try { localStorage.setItem('mdv1-principles', '1') } catch (e) {} foot.querySelector('.pp-hint')?.classList.add('gone') }
  }
  layer.addEventListener('click', (e) => { const b = e.target.closest('.pp'); if (b) { e.stopPropagation(); open(b) } })
  document.addEventListener('click', (e) => { if (openFor && !e.target.closest('.pp-card, .pp')) close() })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
})()
