// site-planting-v5: "Two gardens". Under the intro, a quiet slash switch: Work / Explore my digital garden.
// Work is the Planting page as in site-planting-v1. The digital garden is Desktop v1's stickered laptop (../macbook-desktop-v1/app.js,
// loaded after this file), closed in the column and opening in place onto her desktop.
// The active choice is underlined by a thin pixel soil line with a sprout on it.
// Copy: content/site-planting.md # Digital garden (Title, Sub, Open, Hint); the word "Work" is home-cynthia.md's first tab.
// ?view=garden lands on the laptop; ?view=garden&open=1 (or ?open=<app>) lands it open. Wallpaper: pixelflower.js default (crayon tulips).
(async () => {
  const qs = new URLSearchParams(location.search)
  const root = document.documentElement
  const calm = root.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (id) => document.getElementById(id)

  // The desktop wallpaper is whatever pixelflower.js picks (its default is the crayon tulips); this page never saves a choice.

  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const section = (md, name) => (strip(md).split(new RegExp(`^# ${name}\\s*$`, 'm'))[1] || '').split(/^# /m)[0]
  const kv = (txt) => Object.fromEntries(txt.split(/\r?\n/).map((l) => l.match(/^(\w[\w ]*?): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
  const [plantMd, homeMd] = await Promise.all([get('/content/site-planting.md'), get('/content/home-cynthia.md')])
  const G = kv(section(plantMd, 'Digital garden'))
  const workWord = (section(homeMd, 'Tabs').match(/^## (.+)$/m) || [])[1]?.trim() || ''

  // ---- The switch
  const nav = $('tg'), btns = [...nav.querySelectorAll('[data-view]')]
  const label = { work: workWord, garden: G.title || '' }
  btns.forEach((b) => { b.textContent = label[b.dataset.view] })
  $('tg-sub').textContent = G.sub || ''

  // The sprout: five pixels by five, in the shared sprite colours (pixelsprites.js), standing on the soil line
  const PS = window.PixelSprites, px = 3, SPROUT = ['l...l', 'Ll.lL', '.lgl.', '..g..', '..g..']
  const sprout = document.createElement('canvas'); sprout.className = 'tg-sprout'; sprout.setAttribute('aria-hidden', 'true')
  {
    const dpr = Math.min(2, devicePixelRatio || 1), w = 5 * px, h = 5 * px
    sprout.width = w * dpr; sprout.height = h * dpr; sprout.style.width = w + 'px'; sprout.style.height = h + 'px'
    const g = sprout.getContext('2d'); g.scale(dpr, dpr)
    SPROUT.forEach((row, y) => [...row].forEach((ch, x) => { const c = PS?.C?.[ch]; if (c) { g.fillStyle = c; g.fillRect(x * px, y * px, px, px) } }))
  }
  nav.append(sprout)
  const placeSprout = () => {
    const b = nav.querySelector('[aria-pressed="true"]'); if (!b) return
    sprout.style.left = (b.offsetLeft + b.offsetWidth - 5 * px - 2) + 'px'
  }

  // ---- The laptop's words come from site-planting.md here (app.js fills them from macbook-desktop.md; put ours back)
  const words = [[$('b-open'), G.open], [$('hint'), G.hint]]
  const keep = () => {
    for (const [el, t] of words) if (t && el.textContent !== t) el.textContent = t
    if (G.open && $('lip').getAttribute('aria-label') !== G.open) $('lip').setAttribute('aria-label', G.open)
  }
  for (const [el] of [...words, [$('lip')]]) new MutationObserver(keep).observe(el, { childList: true, characterData: true, subtree: true, attributes: true })
  keep()

  // ---- Switching
  const lt = $('lt')
  const show = (view, { push = true, scroll = false } = {}) => {
    root.dataset.view = view
    btns.forEach((b) => { const on = b.dataset.view === view; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on) })
    placeSprout()
    if (push) {
      const u = new URL(location.href)
      if (view === 'garden') u.searchParams.set('view', 'garden'); else { u.searchParams.delete('view'); u.searchParams.delete('open') }
      history.replaceState(null, '', u)
    }
    // app.js measures the laptop on resize; planting.js and footer.js re-check what's in view on scroll
    dispatchEvent(new Event('resize')); dispatchEvent(new Event('scroll'))
    if (scroll) nav.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' })
  }
  nav.addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b && b.getAttribute('aria-pressed') !== 'true') show(b.dataset.view) })
  show(root.dataset.view, { push: false })
  addEventListener('resize', placeSprout)
  document.fonts?.ready.then(placeSprout)

  // ---- Opening in place: as the lid starts to lift, bring the laptop up to the top of the window so the desktop fits
  let wasClosed = true
  const toLaptop = (smooth) => scrollTo({ top: lt.getBoundingClientRect().top + scrollY, behavior: smooth && !calm ? 'smooth' : 'auto' })
  new MutationObserver(() => {
    const opening = lt.classList.contains('moving') || lt.classList.contains('is-open')
    if (opening && wasClosed && Math.abs(lt.getBoundingClientRect().top) > 4) toLaptop(true)
    wasClosed = !opening
  }).observe(lt, { attributes: true, attributeFilter: ['class'] })

  // Deep links land on the garden itself
  if (root.dataset.view === 'garden') {
    const land = () => (qs.get('open') ? toLaptop(false) : nav.scrollIntoView({ block: 'start' }))
    requestAnimationFrame(land); setTimeout(land, 600)
  }
})()
