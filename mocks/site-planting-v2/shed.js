// site-planting-v2: "The garden shed". The closed laptop (../macbook-desktop-v1/app.js, unchanged) sits on a pixel soil bed
// with flowers round its base and a sprout peeking out from under the lid. This file only decorates around it:
// - copy from content/site-planting.md # Digital garden (heading, sub, the open pill, the hint);
// - the heading goes above the laptop if there's room, beside it if there's a wide gutter, else in the page flow above;
// - the bed, flowers and sprout are placed from wherever app.js put the lid (re-measured whenever app.js re-renders);
// - opening scrolls the laptop to the top of the window, so the zoomed-in screen fills it.
(() => {
  const $ = (id) => document.getElementById(id)
  const lt = $('lt'), head = $('sh-head'), soil = $('sh-soil'), flowers = $('sh-flowers'), sprout = $('sh-sprout'), world = $('world')
  const qs = new URLSearchParams(location.search)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  // ---- Copy
  let G = {}
  fetch('/content/site-planting.md').then((r) => r.text()).then((md) => {
    md = md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
    const sec = (md.split(/^# Digital garden\s*$/m)[1] || '').split(/^# /m)[0]
    G = Object.fromEntries(sec.split(/\r?\n/).map((l) => l.match(/^(\w+): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
    $('sh-title').textContent = G.title || ''
    $('sh-sub').textContent = G.sub || ''
    words(); fit()
  }).catch(() => {})
  // app.js fills the bar with Desktop v1's words once the desktop has loaded; keep ours there
  const words = () => {
    const b = $('b-open'), h = $('hint'), lip = $('lip')
    if (G.open && b.textContent !== G.open) b.textContent = G.open
    if (G.hint && h.textContent !== G.hint) h.textContent = G.hint
    if (G.open && lip.getAttribute('aria-label') !== G.open) lip.setAttribute('aria-label', G.open)
  }
  new MutationObserver(words).observe($('bar'), { childList: true, subtree: true, characterData: true })
  new MutationObserver(words).observe($('lip'), { attributes: true, attributeFilter: ['aria-label'] })

  // ---- Art
  const PS = window.PixelSprites
  const C = { ...PS.C, a: '#d98068', A: '#b65f4b', c: '#f4bba6' }
  const SPROUT = ['.LL...ll.', 'LllL.lLll', '.lLlglLl.', '...lgl...', '....g....', '....g....', '....g....']
  // pink-leaning sprites only (no blues), tall ones at the corners, small ones along the front
  const TALL = ['lilac', 'peony', 'rosebush', 'allium', 'peony']
  const SMALL = ['tulipK', 'daisy', 'roseP', 'roseM', 'tulipW', 'bells', 'tulip', 'roseY']
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const paint = (g, sp, x, y, px, mirror) => sp.forEach((row, j) => [...row].forEach((ch, i) => {
    if (!C[ch]) return; g.fillStyle = C[ch]; g.fillRect(x + (mirror ? row.length - 1 - i : i) * px, y + j * px, px, px)
  }))
  const canvasTo = (cv, w, h) => {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h); return g
  }

  // ---- Fit everything round the lid
  let last = ''
  const fit = () => {
    if (lt.classList.contains('moving') || lt.classList.contains('is-open')) return
    const o = $('outer').getBoundingClientRect(), hr = lt.getBoundingClientRect()
    if (!o.width) return
    const r = { left: o.left - hr.left, top: o.top - hr.top, right: o.right - hr.left, bottom: o.bottom - hr.top, width: o.width, height: o.height }
    const px = Math.max(3, Math.min(6, Math.round(r.width / 150)))

    // heading: above (room over the lid), beside (wide gutter), or back in the page flow
    const spx = Math.round(px * 1.4), sproutH = SPROUT.length * spx
    head.className = 'sh-head'; head.style.cssText = ''; lt.style.marginTop = ''
    if (head.parentNode !== lt) lt.prepend(head)
    head.classList.add('top')
    const hh = head.offsetHeight
    let mode = 'top'
    if (hh + 40 + sproutH > r.top) mode = r.left >= 260 ? 'side' : 'flow'
    if (mode === 'side') {
      head.className = 'sh-head side'
      const w = Math.min(300, r.left - 56)
      head.style.cssText = `width:${w}px;left:${r.left - 36 - w}px;top:${r.top + 24}px`
    } else if (mode === 'flow') {
      head.className = 'sh-head flow wrap'; lt.before(head)
      // the laptop's own top space would leave a gap under the heading: pull the section up behind it
      lt.style.marginTop = -Math.max(0, r.top - sproutH - 28) + 'px'
    } else head.style.top = Math.max(16, (r.top - sproutH - hh) / 2) + 'px'

    // the bed: the lid's front edge sinks into it, and it runs out past both sides
    const side = Math.max(0, Math.min(170, r.left - 12))
    const bedH = 30
    soil.style.cssText = `left:${r.left - side}px;width:${r.width + side * 2}px;top:${r.bottom - 14}px;height:${bedH}px`

    // flowers: a clump at each front corner (half in the gutter, half over the lid), small ones along the front
    const fw = r.width + side * 2, fh = 16 * px * 1.15 + 6 * px
    const g = canvasTo(flowers, fw, fh)
    flowers.style.left = (r.left - side) + 'px'; flowers.style.top = (r.bottom - 14 + 6 - fh) + 'px'
    const ground = fh, rand = PS.rng(19)
    const plant = (name, x, scale = 1, mirror = false) => {
      const p = Math.round(px * scale), sp = PS.S[name]
      paint(g, sp, Math.round(x), ground - sp.length * p, p, mirror)
      return sp[0].length * p
    }
    const clump = (x0, x1, dir) => {
      let x = dir > 0 ? x0 : x1, i = 0
      while (dir > 0 ? x < x1 : x > x0) {
        const tall = i % 2 === 0, name = tall ? TALL[(i / 2 + (dir > 0 ? 0 : 2)) % TALL.length] : SMALL[Math.floor(rand() * SMALL.length)]
        const sc = tall ? 1.15 : 1, w = PS.S[name][0].length * Math.round(px * sc)
        plant(name, dir > 0 ? x : x - w, sc, dir < 0)
        x += dir * (w + px * (1 + rand() * 2)); i++
      }
    }
    const inner = Math.min(110, r.width * .16)
    clump(0, side + inner, 1)
    clump(fw - side - inner, fw, -1)
    // the front row, kept clear in the middle for the lip
    for (let x = side + inner + px * 4; x < side + r.width / 2 - 90; x += px * (8 + rand() * 10)) plant(SMALL[Math.floor(rand() * SMALL.length)], x, .85)
    for (let x = side + r.width - inner - px * 9; x > side + r.width / 2 + 80; x -= px * (8 + rand() * 10)) plant(SMALL[Math.floor(rand() * SMALL.length)], x, .85, true)

    // the sprout: behind the lid at its back edge, only its leaves peeking out over the top
    const sw = SPROUT[0].length * spx
    paint(canvasTo(sprout, sw, sproutH), SPROUT, 0, 0, spx)
    sprout.style.left = (r.left + r.width * .78) + 'px'; sprout.style.top = (r.top - sproutH + 2 * spx) + 'px'

    const key = [mode, r.left, r.top, r.width].map((n) => typeof n === 'number' ? Math.round(n) : n).join()
    if (key !== last) last = key
    if (!lt.classList.contains('sh-ready')) lt.classList.add('sh-ready')
  }
  let t = 0
  const soon = () => { clearTimeout(t); t = setTimeout(fit, 30) }
  // app.js writes the world's transform on every render; that's when the lid may have moved (fit before the next paint)
  new MutationObserver(fit).observe(world, { attributes: true, attributeFilter: ['style'] })
  new MutationObserver(soon).observe(lt, { attributes: true, attributeFilter: ['class'] })
  addEventListener('resize', soon)
  if (document.fonts) document.fonts.ready.then(soon)
  // planting.js / cynthia-v1 fill the sections above after their fetches: the laptop moves down the page, so re-measure
  let mh = 0, rt = 0
  new ResizeObserver(([e]) => {
    const h = Math.round(e.contentRect.height); if (h === mh) return; mh = h
    clearTimeout(rt); rt = setTimeout(() => dispatchEvent(new Event('resize')), 60)
  }).observe(document.querySelector('main'))

  // ---- Opening: bring the laptop to the top of the window so the zoomed-in screen fills it
  const toLaptop = () => {
    const y = lt.getBoundingClientRect().top
    if (Math.abs(y) > 4) scrollTo({ top: scrollY + y, behavior: reduce ? 'auto' : 'smooth' })
  }
  let was = false
  new MutationObserver(() => {
    const opening = lt.classList.contains('moving') || lt.classList.contains('is-open')
    head.classList.toggle('away', opening)
    if (opening && !was) toLaptop()
    was = opening
  }).observe(lt, { attributes: true, attributeFilter: ['class'] })
  if (qs.get('open')) setTimeout(toLaptop, 600)
})()
