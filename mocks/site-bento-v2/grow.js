// site-bento-v2, "stuff as it grows": every card shows how grown it is (just planted / growing / evergreen) with a
// small tag and a pixel plant in its corner that grows when the card scrolls into view; cards unfold into place one
// after another. Stages and words: content/site-bento.md # Growth. Sprites: ../macbook-desktop-v1/pixelsprites.js.
(async () => {
  const md = (await (await fetch('/content/site-bento.md')).text()).replace(/<!--[\s\S]*?-->/g, '')
  const sec = (md.split(/^# Growth\s*$/m)[1] || '').split(/^# /m)[0]
  const kv = Object.fromEntries(sec.split(/\r?\n/).map((l) => l.match(/^([\w-]+): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
  const PS = window.PixelSprites
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const still = new URLSearchParams(location.search).get('still') === '1'
  const plant = { planted: 'sprout', growing: 'tulipK', evergreen: 'rosebush' }
  PS.S.sprout = PS.S.sprout || ['l...l', 'll.ll', '.lgl.', '..g..', '..g..']

  // wait for bento.js to build the cards
  const ready = () => new Promise((res) => { const t = setInterval(() => { if (document.querySelector('.card')) { clearInterval(t); res() } }, 50) })
  await ready()

  // the legend above the grid
  const top = document.getElementById('grid-top')
  if (kv.legend && top) {
    const lg = document.createElement('p'); lg.className = 'grow-legend'
    lg.innerHTML = `<span>${kv.legend}</span>` + ['planted', 'growing', 'evergreen'].map((k) => `<span class="st">${kv[k] || ''}</span>`).join('')
    top.prepend(lg) // first item of the card grid, across both columns
  }

  const cards = [...document.querySelectorAll('.card')]
  cards.forEach((card, i) => {
    card.classList.add('grow')
    card.style.setProperty('--d', (i % 3) * 90 + 'ms')
    const stage = kv[card.id]
    if (!stage) return
    // the stage tag
    const tag = document.createElement('span'); tag.className = 'stage ' + stage; tag.textContent = kv[stage] || stage
    card.append(tag)
    // a pixel plant in the corner, revealed row by row from the soil up
    const sp = PS.S[plant[stage]], px = stage === 'evergreen' ? 4 : 4
    const cv = document.createElement('canvas'); cv.className = 'card-plant'; cv.setAttribute('aria-hidden', 'true')
    cv.width = sp[0].length * px; cv.height = sp.length * px
    card.append(cv)
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false
    card._grow = (k) => { g.clearRect(0, 0, cv.width, cv.height); const rows = Math.ceil(sp.length * k); PS.paint(g, sp.slice(sp.length - rows), 0, (sp.length - rows) * px, px) }
    card._grow(0)
  })

  const growCard = (card, delay = 0) => {
    card.classList.add('in')
    if (!card._grow) return
    if (reduce || still) { card._grow(1); return }
    const t0 = performance.now() + delay, dur = 1100
    const step = (now) => { const k = Math.max(0, Math.min(1, (now - t0) / dur)); card._grow(k); if (k < 1) requestAnimationFrame(step) }
    requestAnimationFrame(step)
  }
  if (still || reduce || !('IntersectionObserver' in window)) cards.forEach((c) => growCard(c))
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); growCard(e.target, 250) } }), { threshold: .25 })
    cards.forEach((c) => io.observe(c))
    // fallback: anything already on screen
    setTimeout(() => cards.forEach((c) => { const r = c.getBoundingClientRect(); if (r.top < innerHeight && !c.classList.contains('in')) { io.unobserve(c); growCard(c) } }), 400)
  }
})()
