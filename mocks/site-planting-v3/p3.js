// site-planting-v3: the laptop sits in the hero's right column, on the seed's soil line ("Explore my digital garden").
// The laptop is ../macbook-desktop-v1/app.js, loaded unchanged. app.js sizes the laptop from the window (innerWidth /
// innerHeight), so this file runs it with a small "virtual window" the size of the hero column: closed it is a small
// stickered lid, opened it stays in place (about the same size), and full screen still uses the real window.
// Clicking the lid, the lip or the pill opens it in place, then dives into the full-screen desktop. Esc / Exit comes back
// to the open laptop; Esc again (or Close) shuts the lid. Copy: content/site-planting.md # Digital garden.
// ?open=1 lands open in place; add &full=1 to land in full screen. The intro (#opener) never plays here.
(() => {
  try { sessionStorage.setItem('mdv1-intro', '1') } catch (e) {}
  const $ = (id) => document.getElementById(id)
  const qs = new URLSearchParams(location.search)
  const lap = $('p3-lap'), lt = $('lt'), bar = $('bar'), host = $('host')
  const W = 960, H = 670, VH = 620 // app.js never goes below a 620px-tall window
  const full = () => host.classList.contains('full')
  let V = 600

  // Solve app.js's layout() for the size we want. Closed: lid width = .9 * V (V < 600), sitting on the soil (the bottom of
  // #lt). Open: screen width = .985 * V, hinge at 24 + H * s1. The bar's height is the one knob that moves the closed lid
  // down, so it is set to land the lid's front edge on the soil with a little keyboard showing when open.
  const fit = () => {
    const colW = lap.clientWidth || 400
    const Wc = Math.min(colW * .95, 470)
    V = Wc / .9 < 600 ? Wc / .9 : Wc / .56
    const s0 = Wc / W, s1 = Math.min(V * .985 / W, (VH - 64) / H)
    const want = 24 + H * s1 * 1.25 // bottom of #lt: the hinge plus a strip of keyboard
    const ty0 = want - H * s0
    const barPx = Math.max(0, Math.round(VH - 24 - H * s0 - 2 * (ty0 - 24) - 16))
    bar.style.height = barPx + 'px'
    const realTy0 = 24 + (VH - (barPx + 16) - 24 - H * s0) / 2
    lap.style.setProperty('--lt-h', Math.round(realTy0 + H * s0) + 'px')
  }
  fit()
  addEventListener('resize', fit) // registered before app.js's own resize handler, so it measures after this

  // ---- Copy
  fetch('/content/site-planting.md').then((r) => r.ok ? r.text() : '').catch(() => '').then((md) => {
    const sec = (md.replace(/<!--[\s\S]*?-->/g, '').split(/^# Digital garden\s*$/m)[1] || '').split(/^# /m)[0]
    const G = Object.fromEntries(sec.split(/\r?\n/).map((l) => l.match(/^(\w+): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
    $('p3-hint').textContent = G.hint || ''
    $('p3-cap').textContent = G.title || ''
    $('p3-sub').textContent = G.sub || ''
    $('p3-open').textContent = G.open || ''
  })

  // ---- Run app.js with the column-sized window (real window once the desktop is full screen)
  const scope = {
    get innerWidth() { return full() ? window.innerWidth : V },
    get innerHeight() { return full() ? window.innerHeight : VH },
  }
  fetch('../macbook-desktop-v1/app.js').then((r) => r.text()).then((src) => {
    // eslint-disable-next-line no-new-func
    new Function('__p3', 'with (__p3) {\n' + src + '\n}\n//# sourceURL=/mocks/macbook-desktop-v1/app.js')(scope)
    // re-measure once the page around it has settled (fonts, intro text)
    const nudge = () => dispatchEvent(new Event('resize'))
    document.fonts?.ready.then(() => setTimeout(nudge, 50))
    addEventListener('load', () => setTimeout(nudge, 50))
    if (qs.get('full') === '1') {
      const t = setInterval(() => { if (lt.classList.contains('is-open') && host.classList.contains('on')) { clearInterval(t); $('b-full').click() } }, 100)
    }
  })

  // ---- Open in place, then full screen
  let armed = 0
  const arm = () => { armed = Date.now() }
  const isOpen = () => lt.classList.contains('is-open')
  const closed = () => !isOpen() && !lt.classList.contains('moving')
  $('lip').addEventListener('pointerdown', arm, true)
  // the lid itself is a button too (stickers keep their own tap card and drag)
  $('world').addEventListener('click', (e) => { if (closed() && !e.target.closest('.sw')) { arm(); $('b-open').click() } })
  $('p3-open').addEventListener('click', () => { if (closed()) { arm(); $('b-open').click() } else if (isOpen() && !full()) $('b-full').click() })
  new MutationObserver(() => {
    lap.classList.toggle('open', isOpen()); lap.classList.toggle('moving', lt.classList.contains('moving'))
    if (isOpen() && armed && Date.now() - armed < 5000) { armed = 0; setTimeout(() => { if (isOpen() && !full()) $('b-full').click() }, 380) }
  }).observe(lt, { attributes: true, attributeFilter: ['class'] })
  // Esc: app.js leaves full screen; from the open laptop, Esc shuts the lid (this runs first, so `full` is still the old state)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || full() || !isOpen() || !$('pv').hidden || !$('pop').hidden) return
    if (e.target.closest?.('input, textarea, [contenteditable="true"]')) return
    $('b-close').click()
  })
})()
