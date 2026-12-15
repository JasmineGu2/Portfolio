// site-planting-v6 "Found in the flower bed": the closed stickered laptop lies in the footer's flower bed, half-tucked
// among the flowers (front flowers over its lower edge, a vine over one corner). Hover: the front flowers part.
// Click it (or "Open the garden") and it lifts out into a centred overlay, where app.js opens it onto the desktop.
// Esc, × or the scrim (or closing the lid / the power key) puts it back in the bed.
// The laptop is ../macbook-desktop-v1/app.js + os.js, unchanged: app.js lays #lt out at window size, so in the bed
// this file scales the whole block down (transform on #lt) and in the overlay it's full size. Runs before app.js.
// Copy: content/site-planting.md # Digital garden (Title, Sub, Open, Hint); the × label is macbook-desktop.md # UI Close.
// ?open=1 (or ?open=<app>) lands lifted and open. ?still=1: no lift animation.
(() => {
  const $ = (id) => document.getElementById(id)
  const qs = new URLSearchParams(location.search)
  const still = qs.get('still') === '1'
  const calm = still || matchMedia('(prefers-reduced-motion: reduce)').matches
  const PS = window.PixelSprites
  const foot = $('pf-foot'), slot = $('fb-slot'), lt = $('lt'), world = $('world'), over = $('fb-over'), hit = $('fb-hit')
  const stake = $('fb-stake'), fl = foot.querySelector('.fb-l'), fr = foot.querySelector('.fb-r')
  const W = 960, H = 670, TILT = -3
  const resize = () => dispatchEvent(new Event('resize')) // app.js (and footer.js) re-measure on resize

  // ---- Copy
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const section = (md, name) => {
    const s = (md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '').split(new RegExp(`^# ${name}\\s*$`, 'm'))[1] || '').split(/^# /m)[0]
    return Object.fromEntries(s.split(/\r?\n/).map((l) => l.match(/^([A-Za-z][\w ]*?): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
  }
  Promise.all([get('/content/site-planting.md'), get('/content/macbook-desktop.md')]).then(([plant, mac]) => {
    const G = section(plant, 'Digital garden'), UI = section(mac, 'UI')
    $('fb-title').textContent = G.title || ''
    $('fb-sub').textContent = G.sub || ''
    $('fb-open').textContent = G.open || ''
    hit.setAttribute('aria-label', G.open || '')
    stake.textContent = G.hint || ''
    $('fb-x').setAttribute('aria-label', UI.close || '')
    place()
  })

  // ---- Where the closed lid sits inside #lt (app.js: world = translateY(ty0) scale(s0), centred, origin top centre)
  const lidBox = () => {
    const m = (world.style.transform || '').match(/translateY\(([-\d.]+)px\) scale\(([-\d.]+)\)/)
    const vw = lt.clientWidth, ty = m ? +m[1] : 0, s = m ? +m[2] : 1
    return { x: vw / 2 - W / 2 * s, y: ty, w: W * s, h: H * s }
  }
  // The bed's geometry (footer.js draws the bed with these numbers)
  const bedGeo = () => {
    const fw = foot.clientWidth, fh = foot.clientHeight, px = Math.max(6, Math.round(fh / 56)), groundH = px * 6
    const tw = Math.max(210, Math.min(380, fw * (fw < 700 ? .56 : .25)))
    const th = tw * H / W, base = fh - groundH + px * 2 // where the front flowers stand
    return { fw, fh, px, groundH, tw, th, cx: fw * .5, bottom: base - px * 3, base }
  }
  // The transform that puts the lid at its spot in the bed (in the coordinates of #lt's parent, offset by ox, oy)
  const bedTransform = (ox = 0, oy = 0) => {
    const b = lidBox(), g = bedGeo(), k = g.tw / b.w
    const Ox = b.x + b.w / 2, Oy = b.y + b.h / 2
    lt.style.transformOrigin = `${Ox}px ${Oy}px`
    const cx = g.cx, cy = g.bottom - g.th / 2
    return `translate(${cx - Ox + ox}px, ${cy - Oy + oy}px) rotate(${TILT}deg) scale(${k})`
  }

  // ---- Front flowers, the vine and the marker
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  const front = (g) => {
    if (!PS) return
    const p = Math.round(g.px * 1.2), span = g.tw * .78, top = 14 * p
    const rand = PS.rng(47), pool = ['tulipK', 'daisy', 'roseP', 'allium', 'tulip', 'bells', 'cornflower', 'tulipW', 'roseM', 'dandelion', 'poppy']
    const plants = []; let x = g.cx - span
    while (x < g.cx + span) {
      const sp = PS.S[pool[Math.floor(rand() * pool.length)]]
      plants.push({ sp, x }); x += sp[0].length * p + p * (rand() < .5 ? 0 : 1)
    }
    // a few grass tufts between them
    for (const [cv, left, right] of [[fl, g.cx - span - p * 4, g.cx], [fr, g.cx, g.cx + span + p * 8]]) {
      const w = Math.ceil(right - left), h = top + p
      cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'
      cv.style.left = left + 'px'; cv.style.top = (g.base - top) + 'px'
      const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingEnabled = false
      for (let gx = 0; gx < w; gx += p) if (rand() < .55) { c.fillStyle = rand() < .5 ? PS.C.l : PS.C.g; c.fillRect(gx, top - p * (rand() < .3 ? 2 : 1), p, p * 2) }
      for (const pl of plants) {
        const mid = pl.x + pl.sp[0].length * p / 2
        if ((cv === fl) !== (mid < g.cx)) continue
        PS.paint(c, pl.sp, Math.round(pl.x - left), top - pl.sp.length * p, p)
      }
    }
    stake.style.left = (g.cx + g.tw * .5 + p * 2) + 'px'
    stake.style.bottom = (g.fh - g.base + 40) + 'px'
  }
  // The vine: drawn on the lid in lid units (960 x 670), so it scales and lifts with the laptop
  const vine = () => {
    const cv = $('fb-vine'); if (!cv || !PS || cv.dataset.done) return
    cv.dataset.done = '1'
    const sp = ['...L.l.......k.......', '..lGgGgl...kKk..l....', '.LgG..GgGgGgkgGgGlg..', 'lgG.l..L....l....LGl.', 'gG..lL............Ll.',
      'Gg...................', 'gGl..................', '.Gg..................', 'kgL..................', 'KkG..................', '.kg..................',
      '.Gl..................', 'lG...................', 'Gg...................', '.L...................']
    const u = 22, w = sp[0].length * u, h = sp.length * u
    cv.width = w; cv.height = h; cv.style.width = w + 'px'; cv.style.height = h + 'px'
    const c = cv.getContext('2d'); PS.paint(c, sp, 0, 0, u)
  }

  // ---- Bed / overlay states
  let state = 'bed', wasOpen = false
  const place = () => {
    const g = bedGeo(); front(g); vine()
    if (state !== 'bed') return
    lt.style.transform = bedTransform()
    const r = $('outer').getBoundingClientRect(), f = foot.getBoundingClientRect()
    Object.assign(hit.style, { left: r.left - f.left + 'px', top: r.top - f.top + 'px', width: r.width + 'px', height: r.height + 'px' })
  }
  // app.js re-lays the world out (load, fonts, resize): follow it
  new MutationObserver(() => { if (state === 'bed') place() }).observe(world, { attributes: true, attributeFilter: ['style'] })
  // the laptop's container changed size: tell app.js
  if ('ResizeObserver' in window) { const ro = new ResizeObserver(() => { resize(); place() }); ro.observe(foot); ro.observe(over) }
  addEventListener('resize', () => place())

  const after = (ms, f) => (calm ? f() : setTimeout(f, ms))
  const lift = (instant) => {
    if (state !== 'bed') return
    state = 'up'; wasOpen = false
    const f = foot.getBoundingClientRect()
    const from = bedTransform(f.left, f.top)
    document.documentElement.classList.add('fb-up'); foot.classList.add('lifted', 'parted')
    over.hidden = false; over.insertBefore(lt, $('fb-x'))
    lt.inert = false
    lt.style.transform = from
    if (instant || calm) { over.classList.add('in'); lt.style.transform = ''; resize(); if (!instant) $('b-open').click(); $('fb-x').focus(); return }
    void lt.offsetWidth
    lt.classList.add('fb-anim'); over.classList.add('in')
    lt.style.transform = 'none'
    after(900, () => {
      lt.classList.remove('fb-anim'); lt.style.transform = ''
      foot.classList.remove('parted'); resize()
      if (state === 'up') { $('b-open').click(); $('fb-x').focus() }
    })
  }
  const settle = () => {
    slot.append(lt); lt.inert = true; lt.classList.remove('fb-anim')
    over.hidden = true; over.classList.remove('in')
    document.documentElement.classList.remove('fb-up'); foot.classList.remove('lifted')
    state = 'bed'; resize(); place()
    after(450, () => foot.classList.remove('parted'))
    hit.focus({ preventScroll: true })
  }
  const flyBack = () => {
    state = 'down'; lt.inert = true
    const f = foot.getBoundingClientRect()
    foot.classList.add('parted')
    if (calm) return settle()
    lt.classList.add('fb-anim'); over.classList.remove('in')
    lt.style.transform = bedTransform(f.left, f.top)
    setTimeout(settle, 900)
  }
  const drop = () => {
    if (state !== 'up') return
    // the lid is (partly) open: close it, and the observer below flies it back once it's shut
    const rx = +((world.style.transform.match(/rotateX\(([-\d.]+)deg\)/) || [])[1] || 0)
    if (rx > 0 || lt.classList.contains('is-open') || lt.classList.contains('moving')) { wasOpen = true; $('b-close').click(); return }
    // still closed, but an open may be about to start: cancel it (app.js's Close stops any running lid animation)
    $('b-close').click()
    flyBack()
  }
  // The lid closed (× / Esc above, app.js's Close pill, the power key): put it back in the bed
  new MutationObserver(() => {
    if (state !== 'up') return
    if (lt.classList.contains('is-open') || lt.classList.contains('moving')) wasOpen = true
    else if (wasOpen) { wasOpen = false; after(150, flyBack) }
  }).observe(lt, { attributes: true, attributeFilter: ['class'] })

  hit.addEventListener('click', () => lift())
  $('fb-open').addEventListener('click', () => lift())
  over.addEventListener('click', (e) => { if (e.target.closest('[data-drop]')) drop() })
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || state !== 'up') return
    if (!$('pv').hidden || !$('pop').hidden || $('host').classList.contains('full')) return // app.js handles those first
    e.stopPropagation(); drop()
  }, true)

  place()
  if (qs.get('open')) lift(true) // app.js lands open itself
})()
