// peel-start-v1: drag the corner of the film to peel it off the lid.
// The peel is a fold: the fold line is the perpendicular bisector between the film's corner C and the
// pointer P. Film on C's side of the line is lifted; it is drawn mirrored across the line as the flap.
(async () => {
  const W = 640, H = 452, C = { x: W, y: H }, DIAG = Math.hypot(W, H)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (id) => document.getElementById(id)

  // ---- Copy from content/peel-start.md
  let md = ''
  try { const r = await fetch('/content/peel-start.md'); if (r.ok) md = await r.text() } catch (e) {}
  const copy = {}
  for (const l of md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const m = l.match(/^([\w ]+): (.+)$/); if (m) copy[m[1].trim().toLowerCase()] = m[2].trim()
  }
  $('mark').textContent = copy.mark || ''
  $('tabLabel').textContent = copy.tab || ''
  $('hint').textContent = copy.hint || ''
  $('peelBtn').textContent = copy.button || ''
  $('hello').textContent = copy.done || ''
  $('enter').textContent = copy.enter || ''
  $('enter').href = copy['enter link'] || '#'
  $('again').textContent = copy.again || ''

  const svg = $('stage'), film = $('film'), flapOuter = $('flapOuter'), reflect = $('reflect')
  const sidePoly = $('sidePoly'), curl = $('curl'), glint = $('glint'), copyBox = document.querySelector('.copy')
  const REST_POLY = '-9999,-9999 9999,-9999 9999,9999 -9999,9999'

  // state: rest | drag | settle (springing back) | complete (auto-peeling) | gone
  let state = 'rest', P = { ...C }, T = { ...C }, grab = { x: 0, y: 0 }, raf = 0
  let tween = null

  const toLocal = (e) => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY
    return pt.matrixTransform(svg.getScreenCTM().inverse())
  }
  // Keep P inside the corner's quadrant, or the fold would flip and lift the wrong side
  const clampP = (p) => ({ x: Math.min(p.x, W), y: Math.min(p.y, H) })

  function draw() {
    const dx = C.x - P.x, dy = C.y - P.y, d = Math.hypot(dx, dy)
    if (d < 0.5) {
      sidePoly.setAttribute('points', REST_POLY)
      flapOuter.style.display = 'none'
      return
    }
    flapOuter.style.display = ''
    const nx = dx / d, ny = dy / d, M = { x: (C.x + P.x) / 2, y: (C.y + P.y) / 2 }
    const ux = -ny, uy = nx, L = 9999
    // Half-plane on the film side of the fold: (X - M) · n <= 0
    const pts = [
      [M.x + ux * L, M.y + uy * L], [M.x - ux * L, M.y - uy * L],
      [M.x - ux * L - nx * L, M.y - uy * L - ny * L], [M.x + ux * L - nx * L, M.y + uy * L - ny * L],
    ]
    sidePoly.setAttribute('points', pts.map((p) => p.join(',')).join(' '))
    // Reflection across the fold line: X' = X - 2((X - M)·n) n
    const k = M.x * nx + M.y * ny
    reflect.setAttribute('transform',
      `matrix(${1 - 2 * nx * nx} ${-2 * nx * ny} ${-2 * nx * ny} ${1 - 2 * ny * ny} ${2 * k * nx} ${2 * k * ny})`)
    // Curl shading runs from the fold toward the corner (in the flap's own, un-mirrored coordinates)
    curl.setAttribute('x1', M.x); curl.setAttribute('y1', M.y)
    curl.setAttribute('x2', C.x); curl.setAttribute('y2', C.y)
  }

  function loop(now) {
    raf = 0
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.dur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      T = { x: tween.from.x + (tween.to.x - tween.from.x) * e, y: tween.from.y + (tween.to.y - tween.from.y) * e }
      if (t === 1) tween = null
    }
    const k = state === 'drag' ? .45 : .22
    P = { x: P.x + (T.x - P.x) * k, y: P.y + (T.y - P.y) * k }
    const left = Math.hypot(T.x - P.x, T.y - P.y)
    if (left < .3 && !tween) {
      P = { ...T }
      if (state === 'settle' && P.x === C.x && P.y === C.y) state = 'rest'
      if (state === 'complete') return finish()
    }
    draw()
    if (left >= .3 || tween || state === 'drag') kick()
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }

  // ---- Pointer: grab near the corner (wherever it currently is)
  const nearCorner = (p) => Math.hypot(p.x - P.x, p.y - P.y) < 120
  svg.addEventListener('pointermove', (e) => {
    if (state === 'drag') {
      const p = toLocal(e)
      T = clampP({ x: p.x + grab.x, y: p.y + grab.y }); kick(); return
    }
    if (state !== 'rest' && state !== 'settle') return
    const near = nearCorner(toLocal(e))
    svg.classList.toggle('can-grab', near)
    // Hover invite: the corner lifts a little
    if (!reduce) { T = near ? { x: C.x - 22, y: C.y - 16 } : { ...C }; state = 'settle'; kick() }
  })
  svg.addEventListener('pointerleave', () => {
    if (state === 'settle' || state === 'rest') { T = { ...C }; state = 'settle'; kick() }
  })
  svg.addEventListener('pointerdown', (e) => {
    if (state !== 'rest' && state !== 'settle') return
    const p = toLocal(e)
    if (!nearCorner(p)) return
    svg.setPointerCapture(e.pointerId)
    grab = { x: P.x - p.x, y: P.y - p.y }
    state = 'drag'; svg.classList.add('grabbing'); kick()
  })
  const release = () => {
    if (state !== 'drag') return
    svg.classList.remove('grabbing')
    const progress = Math.hypot(C.x - P.x, C.y - P.y) / DIAG
    if (progress > .3) complete()
    else { T = { ...C }; state = 'settle'; kick() }
  }
  svg.addEventListener('pointerup', release)
  svg.addEventListener('pointercancel', release)

  // Continue the pull in the direction it was going until no film is left on the lid
  function complete() {
    state = 'complete'
    if (reduce) { film.classList.add('faded'); flapOuter.classList.add('gone'); return setTimeout(finish, 220) }
    let dx = P.x - C.x, dy = P.y - C.y, d = Math.hypot(dx, dy)
    if (d < 1) { dx = -W; dy = -H; d = DIAG }
    const ux = dx / d, uy = dy / d
    const far = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => (x - C.x) * ux + (y - C.y) * uy))
    const L = 2 * far + 90
    tween = { from: { ...T }, to: { x: C.x + ux * L, y: C.y + uy * L }, t0: performance.now(), dur: 750 }
    flapOuter.dataset.dx = ux; flapOuter.dataset.dy = uy
    kick()
  }

  function finish() {
    state = 'gone'
    svg.classList.remove('can-grab')
    if (!reduce) {
      const ux = +flapOuter.dataset.dx || -.8, uy = +flapOuter.dataset.dy || -.6
      flapOuter.style.transform = `translate(${ux * 260}px, ${uy * 260 - 60}px) rotate(-9deg)`
      flapOuter.classList.add('gone')
      glint.classList.add('run')
    }
    copyBox.classList.add('peeled')
    $('done').hidden = false
    svg.setAttribute('aria-label', 'A new laptop lid, film peeled off')
  }

  $('peelBtn').addEventListener('click', () => {
    if (state !== 'rest' && state !== 'settle') return
    T = { x: C.x - 40, y: C.y - 30 }; P = { ...T }; draw()
    complete()
  })

  $('again').addEventListener('click', () => {
    if (state !== 'gone') return
    flapOuter.style.transition = 'none'
    flapOuter.style.transform = ''
    flapOuter.classList.remove('gone')
    void flapOuter.getBoundingClientRect()
    flapOuter.style.transition = ''
    glint.classList.remove('run')
    film.classList.remove('faded')
    P = { ...C }; T = { ...C }; tween = null; state = 'rest'; draw()
    copyBox.classList.remove('peeled')
    $('done').hidden = true
    svg.setAttribute('aria-label', 'A new laptop lid still wrapped in its protective film')
    $('peelBtn').focus()
  })

  // Idle nudge: the tab lifts once in a while until someone touches it
  let touched = false
  svg.addEventListener('pointerdown', () => { touched = true }, { once: true })
  if (!reduce) setInterval(() => {
    if (touched || state !== 'rest') return
    T = { x: C.x - 26, y: C.y - 18 }; state = 'settle'; kick()
    setTimeout(() => { if (state === 'settle') { T = { ...C }; kick() } }, 420)
  }, 3800)

  draw()
  if (new URLSearchParams(location.search).get('done') === '1') { film.classList.add('faded'); finish() }
})()
