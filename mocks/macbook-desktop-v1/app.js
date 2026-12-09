// macbook-desktop-v1: the laptop motif. Closed: top-down lid with peelable stickers (look from macbook-v5).
// Scroll on the laptop, drag its front lip up, or press "Open the laptop" to open it onto the desktop (os.js).
// Scrolling anywhere else just scrolls the page down to the case studies (cynthia-v1, loaded before this file).
// ?open=1 lands open, ?open=<app> lands open with that app.
(async () => {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const $ = (id) => document.getElementById(id)
  const W = 960, H = 670, OSW = 1000
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  // Stickers: logos of where I've worked + a few favourites (content/macbook-desktop-stickers.md)
  const stickersMd = await get('/content/macbook-desktop-stickers.md')
  const stickers = [], stickerUi = {}; let cur = null, inUi = false
  for (const l of strip(stickersMd).split(/\r?\n/)) {
    if (/^# /.test(l)) { inUi = /^# UI/.test(l); cur = null; continue }
    const h = l.match(/^## (.+)$/); if (h) { cur = { id: h[1].trim() }; stickers.push(cur); continue }
    const m = l.match(/^(\w+): (.+)$/); if (!m) continue
    if (inUi) stickerUi[m[1].toLowerCase()] = m[2].trim(); else if (cur) cur[m[1].toLowerCase()] = m[2].trim()
  }

  // v2 (<body data-mode="site">): the laptop fills the window, opens on the site, and the keyboard's power key closes it
  const SITE = document.body.dataset.mode === 'site'
  const OS = await window.MacOS($('os'), SITE ? { extra: window.SITE_APPS || [] } : {})
  const ui = OS.copy

  // ---------- Sticker art: real logos, each on its own backing. The #die filter adds the white die-cut border.
  // Vector logos are Simple Icons (CC0) paths in a 24 box; the rest are the repo's public/work images.
  const L = {"autodesk": "m.129 20.202 14.7-9.136h7.625c.235 0 .445.188.445.445 0 .21-.092.305-.21.375l-7.222 4.323c-.47.283-.633.845-.633 1.265l-.008 2.725H24V4.362a.561.561 0 0 0-.585-.562h-8.752L0 12.893V20.2h.129z", "tesla": "M12 5.362l2.475-3.026s4.245.09 8.471 2.054c-1.082 1.636-3.231 2.438-3.231 2.438-.146-1.439-1.154-1.79-4.354-1.79L12 24 8.619 5.034c-3.18 0-4.188.354-4.335 1.792 0 0-2.146-.795-3.229-2.43C5.28 2.431 9.525 2.34 9.525 2.34L12 5.362l-.004.002H12v-.002zm0-3.899c3.415-.03 7.326.528 11.328 2.28.535-.968.672-1.395.672-1.395C19.625.612 15.528.015 12 0 8.472.015 4.375.61 0 2.349c0 0 .195.525.672 1.396C4.674 1.989 8.585 1.435 12 1.46v.003z", "intuit": "M12.32 12.38c0 1.174.974 2.033 2.211 2.033 1.237 0 2.212-.859 2.212-2.033v-2.7h-1.198v2.56c0 .633-.44 1.06-1.017 1.06s-1.017-.424-1.017-1.06V9.68h-1.198l.008 2.699zm7.624-1.619h1.429v3.563h1.198V10.76H24V9.68h-4.056v1.082zM19.17 9.68h-1.198v4.645h1.198V9.679zM7.482 10.761h1.43v3.563h1.197V10.76h1.428V9.68H7.482v1.082zM1.198 9.68H0v4.645h1.198V9.679zm5.653 1.94c0-1.174-.974-2.032-2.212-2.032-1.238 0-2.212.858-2.212 2.032v2.705h1.198v-2.56c0-.633.44-1.06 1.017-1.06s1.018.425 1.018 1.06v2.56h1.197L6.85 11.62h.001z", "obsidian": "M19.355 18.538a68.967 68.959 0 0 0 1.858-2.954.81.81 0 0 0-.062-.9c-.516-.685-1.504-2.075-2.042-3.362-.553-1.321-.636-3.375-.64-4.377a1.707 1.707 0 0 0-.358-1.05l-3.198-4.064a3.744 3.744 0 0 1-.076.543c-.106.503-.307 1.004-.536 1.5-.134.29-.29.6-.446.914l-.31.626c-.516 1.068-.997 2.227-1.132 3.59-.124 1.26.046 2.73.815 4.481.128.011.257.025.386.044a6.363 6.363 0 0 1 3.326 1.505c.916.79 1.744 1.922 2.415 3.5zM8.199 22.569c.073.012.146.02.22.02.78.024 2.095.092 3.16.29.87.16 2.593.64 4.01 1.055 1.083.316 2.198-.548 2.355-1.664.114-.814.33-1.735.725-2.58l-.01.005c-.67-1.87-1.522-3.078-2.416-3.849a5.295 5.295 0 0 0-2.778-1.257c-1.54-.216-2.952.19-3.84.45.532 2.218.368 4.829-1.425 7.531zM5.533 9.938c-.023.1-.056.197-.098.29L2.82 16.059a1.602 1.602 0 0 0 .313 1.772l4.116 4.24c2.103-3.101 1.796-6.02.836-8.3-.728-1.73-1.832-3.081-2.55-3.831zM9.32 14.01c.615-.183 1.606-.465 2.745-.534-.683-1.725-.848-3.233-.716-4.577.154-1.552.7-2.847 1.235-3.95.113-.235.223-.454.328-.664.149-.297.288-.577.419-.86.217-.47.379-.885.46-1.27.08-.38.08-.72-.014-1.043-.095-.325-.297-.675-.68-1.06a1.6 1.6 0 0 0-1.475.36l-4.95 4.452a1.602 1.602 0 0 0-.513.952l-.427 2.83c.672.59 2.328 2.316 3.335 4.711.09.21.175.43.253.653z", "claude": "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z"}
  let clipN = 0
  const glyph = (d, fg, scale = .62) => { const k = 100 * scale / 24, o = (100 - 24 * k) / 2; return `<path transform="translate(${o.toFixed(2)} ${o.toFixed(2)}) scale(${k.toFixed(3)})" fill="${fg}" d="${d}"/>` }
  const img = (src, shape, bg = '#fff', pad = 14) => {
    const id = 'clp' + (++clipN), sh = shape === 'circle' ? '<circle cx="50" cy="50" r="40"/>' : '<rect x="10" y="10" width="80" height="80" rx="20"/>'
    return `<defs><clipPath id="${id}">${sh}</clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="100" fill="${bg}"/><image href="/public${src}" x="${10 + pad}" y="${10 + pad}" width="${80 - 2 * pad}" height="${80 - 2 * pad}" preserveAspectRatio="xMidYMid meet"/></g>`
  }
  const art = {
    autodesk: () => `<rect x="10" y="10" width="80" height="80" rx="20" fill="#0a0a0a"/>` + glyph(L.autodesk, '#fff', .56),
    tesla: () => `<circle cx="50" cy="50" r="40" fill="#fff"/>` + glyph(L.tesla, '#e31937', .5),
    intuit: () => `<rect x="6" y="26" width="88" height="48" rx="14" fill="#fff"/>` + glyph(L.intuit, '#236cff', .72),
    obsidian: () => `<rect x="10" y="10" width="80" height="80" rx="20" fill="#2a2440"/>` + glyph(L.obsidian, '#a88bfa', .56),
    claude: () => `<circle cx="50" cy="50" r="40" fill="#f5efe6"/>` + glyph(L.claude, '#d97757', .56),
    omers: () => img('/work/omers.svg', 'rect', '#fff', 8),
    metaverse: () => img('/work/metaverse.png', 'circle', '#0f1d2b', 6),
    stealth: () => img('/work/stealth-startup.png', 'circle', '#000', 2),
    'hack-western': () => img('/work/hack-western.png', 'rect', '#f3ecf7', 2),
    // Stand-in until there's a real Ivey Product Society logo file
    ivey: () => `<rect x="8" y="22" width="84" height="56" rx="12" fill="#6d4ad1"/><text x="50" y="49" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="700" font-size="20" fill="#fff" letter-spacing="-.5">Ivey</text><text x="50" y="66" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="500" font-size="10.5" fill="#e4dbff">Product Society</text>`,
  }
  // Position (centre, % of the lid), size (% of lid width) and tilt; the Apple logo keeps the middle clear
  const home = {
    autodesk: [17, 22, 12.5, -6], tesla: [39, 15, 10.5, 5], intuit: [63, 16, 15, 6], claude: [85, 27, 11, 10],
    obsidian: [87, 62, 11.5, -8], 'hack-western': [71, 83, 12, 6], omers: [48, 85, 14, -3], metaverse: [26, 80, 11, -10],
    stealth: [10, 56, 10.5, -5], ivey: [72, 49, 12.5, 8],
  }
  let place = {}
  try { place = JSON.parse(localStorage.getItem('mdv1-logo-stickers') || '{}') } catch (e) {}
  const pos = (id) => place[id] || home[id] || [50, 50, 12, 0]
  const svgOf = (id, cls) => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#die)">${art[id] ? art[id]() : ''}</g></svg>`
  const wrap = $('stickers')
  const drawStickers = () => {
    wrap.innerHTML = stickers.filter((s) => art[s.id]).map((s) => {
      const [x, y, w, r] = pos(s.id)
      return `<div class="sw" data-id="${esc(s.id)}" style="left:${x}%;top:${y}%;width:${w}%;--r:${r}deg">
        <button class="stk" aria-label="${esc(s.label)}">${svgOf(s.id, 'full')}${svgOf(s.id, 'cut')}<span class="flap"></span></button></div>`
    }).join('')
    $('b-reset').hidden = !Object.keys(place).length
  }
  drawStickers()

  // ---------- Text
  const lip = $('lip'), bOpen = $('b-open'), bFull = $('b-full'), bClose = $('b-close'), bReset = $('b-reset')
  $('hint').textContent = ui.hint || ''
  bOpen.textContent = ui.open || ''; bFull.textContent = ui.full || ''; bClose.textContent = ui.close || ''; bReset.textContent = ui['reset stickers'] || ''
  lip.setAttribute('aria-label', ui.open || '')

  // ---------- Camera. p = 0 closed (top-down) .. 1 open (screen facing you)
  const fade = $('fade'), lt = $('lt'), world = $('world'), lid = $('lid'), glass = $('glass'), host = $('host'), screen = $('screen'), replica = $('replica'), pop = $('pop')
  let p = 0, s0 = 1, ty0 = 0, s1 = 1, ty1 = 0, settled = true, full = false
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
  const lerp = (a, b, t) => a + (b - a) * t
  const layout = () => {
    const vw = innerWidth, vh = Math.max(innerHeight, SITE ? 0 : 620), barH = $('bar').offsetHeight + 16
    s0 = Math.min(vw * (vw < 600 ? .9 : .56) / W, (vh - barH - 40) / H)
    ty0 = 24 + (vh - barH - 24 - H * s0) / 2
    // Open: the screen (.951 of the lid's height once tilted) fills the space above the buttons; the hinge sits at its bottom
    // Open: zoomed in until the laptop frame fills the window (bezel all round, the keyboard's top edge and power key below)
    s1 = Math.min(vw * .985 / W, (vh - 64) / H)
    ty1 = 6 + H * s1 + 18
    render()
  }
  const render = () => {
    const e = ease(p)
    world.style.transform = `translateY(${lerp(ty0, ty1, e)}px) scale(${lerp(s0, s1, e)}) rotateX(${72 * e}deg)`
    lid.style.transform = `translateZ(7px) rotateX(${108 * e}deg)`
    glass.style.opacity = String(Math.max(0, Math.min(1, 1 - (e - .45) / .4)))
    // The keyboard fades into the page below. The hinge (top edge of the world) sits at ty1 when open.
    fade.style.display = 'none'
    const stage = $('stage'), fTop = ty1 + 14, fEnd = fTop + innerHeight * .32
    const m = e > 0 ? `linear-gradient(to bottom, #000 ${fTop}px, transparent ${fEnd}px)` : ''
    stage.style.webkitMaskImage = stage.style.maskImage = m
    lid.classList.toggle('flat', p === 0)
    wrap.inert = p > 0
    lt.classList.toggle('moving', p > 0 && p < 1)
    lt.classList.toggle('is-open', p === 1)
    cornerCheck()
    bOpen.hidden = p === 1; bFull.hidden = true; bClose.hidden = p !== 1
    if (power) power.hidden = p !== 1
    bReset.hidden = p > 0 || !Object.keys(place).length
    // The lip sits on the front edge of the closed lid
    const r = lid.getBoundingClientRect(), hr = lt.getBoundingClientRect()
    lip.style.left = (r.left - hr.left + r.width / 2) + 'px'
    lip.style.top = (r.bottom - hr.top) + 'px'
    lip.style.opacity = p === 0 ? '' : '0'
    if (p === 1) placeHost(); else if (!host.inert) hideHost()
  }
  const placeHost = () => {
    if (full) return
    const r = screen.getBoundingClientRect(), hr = lt.getBoundingClientRect()
    host.style.cssText = `left:${r.left - hr.left}px;top:${r.top - hr.top}px;width:${r.width}px;height:${r.height}px`
    const k = r.width / OSW
    $('os').style.transform = `scale(${k})`; OS.setScale(k)
    host.inert = false; host.classList.add('on')
    if (power) { power.style.left = (r.right - hr.left - 40) + 'px'; power.style.top = (r.bottom - hr.top + 26) + 'px' }
  }
  const hideHost = () => {
    replica.replaceChildren(OS.snapshot())
    host.classList.remove('on'); host.inert = true
  }

  // Animate p to a target
  let anim = 0
  const go = (to, then) => {
    cancelAnimationFrame(anim)
    if (p === 1 && to < 1) hideHost()
    const from = p, t0 = performance.now(), dur = reduce ? 1 : 900 * Math.abs(to - from) + 200
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur)
      p = from + (to - from) * (1 - Math.pow(1 - k, 3))
      if (k === 1) p = to
      render()
      if (k < 1) anim = requestAnimationFrame(step); else then?.()
    }
    anim = requestAnimationFrame(step)
  }
  let settleT = 0
  const settleSoon = () => { clearTimeout(settleT); settleT = setTimeout(() => { if (p > 0 && p < 1) go(p > .3 ? 1 : 0) }, 180) }
  const nudge = (d) => { cancelAnimationFrame(anim); if (p === 1 && d < 0) hideHost(); p = Math.max(0, Math.min(1, p + d)); render(); settleSoon() }

  // Scroll on the laptop opens it. Scroll anywhere else (or once it's open) moves the page as usual.
  const overLaptop = (e) => SITE || e.target.closest?.('#world, #lip')
  lt.addEventListener('wheel', (e) => {
    if (full || !overLaptop(e) || p === 1) return
    if (p === 0 && e.deltaY < 0) return
    e.preventDefault(); closePop()
    nudge(e.deltaY / 500)
  }, { passive: false })
  let ty = null
  lt.addEventListener('touchstart', (e) => { ty = overLaptop(e) && p < 1 ? e.touches[0].clientY : null }, { passive: true })
  lt.addEventListener('touchmove', (e) => {
    if (ty === null) return
    const d = (ty - e.touches[0].clientY) / 320; ty = e.touches[0].clientY
    if (p === 0 && d < 0) return
    e.preventDefault(); nudge(d)
  }, { passive: false })

  // Drag the front lip up to lift the lid
  lip.addEventListener('pointerdown', (e) => {
    e.preventDefault(); closePop()
    const y0 = e.clientY, p0 = p, span = lid.getBoundingClientRect().height * .8
    lip.setPointerCapture(e.pointerId); lt.classList.add('lifting')
    let moved = false
    const mv = (ev) => { if (Math.abs(ev.clientY - y0) > 3) moved = true; cancelAnimationFrame(anim); p = Math.max(0, Math.min(.999, p0 + (y0 - ev.clientY) / span)); render() }
    const up = () => {
      lip.removeEventListener('pointermove', mv); lip.removeEventListener('pointerup', up); lt.classList.remove('lifting')
      go(!moved || p > .25 ? 1 : 0)
    }
    lip.addEventListener('pointermove', mv); lip.addEventListener('pointerup', up)
  })
  bOpen.onclick = () => { closePop(); go(1) }
  // Power key: the screen goes dark, then the lid closes
  const power = $('power')
  if (power) {
    power.setAttribute('aria-label', ui.power || '')
    power.onclick = () => { host.classList.add('off'); setTimeout(() => { go(0, () => host.classList.remove('off')) }, 450) }
  }
  bClose.onclick = () => { setFull(false); go(0) }

  // ---------- Full screen: the desktop fills the window
  // ---------- Full screen: the camera dives into the laptop until the screen is the whole window.
  // The desktop grows to the window's shape (height sets the scale, width stretches), so there are no black bars.
  const stage = $('stage'), osEl = $('os')
  let fullTimer = 0
  const fullSize = () => {
    const k = innerHeight / 688
    host.style.cssText = `left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;border-radius:0`
    osEl.style.width = innerWidth / k + 'px'; osEl.style.transform = `scale(${k})`; OS.setScale(k)
  }
  const setFull = (on) => {
    if (full === on || (on && p !== 1)) return
    full = on; clearTimeout(fullTimer)
    const dur = reduce ? 0 : 700
    if (on) {
      const r = screen.getBoundingClientRect(), lr = stage.getBoundingClientRect()
      // pin the desktop where it is, in window coordinates, then grow it to the window
      host.classList.add('full'); host.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`
      void host.offsetWidth
      host.classList.add('anim'); document.body.classList.add('locked')
      stage.style.transformOrigin = `${r.left - lr.left + r.width / 2}px ${r.top - lr.top + r.height / 2}px`
      stage.style.transition = `transform ${dur}ms var(--swing)`; stage.style.transform = `scale(${innerWidth / r.width * 1.06})`
      fullSize()
      host.appendChild(exitBtn)
      fullTimer = setTimeout(() => host.classList.remove('anim'), dur + 50)
    } else {
      exitBtn.remove()
      // where the screen will be once the camera pulls back
      stage.style.transition = 'none'; const keep = stage.style.transform; stage.style.transform = 'none'
      const r = screen.getBoundingClientRect()
      stage.style.transform = keep; void stage.offsetWidth
      stage.style.transition = `transform ${dur}ms var(--swing)`; stage.style.transform = ''
      host.classList.add('anim')
      host.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`
      osEl.style.width = ''; osEl.style.transform = `scale(${r.width / OSW})`; OS.setScale(r.width / OSW)
      fullTimer = setTimeout(() => { host.classList.remove('anim', 'full'); document.body.classList.remove('locked'); stage.style.transition = ''; placeHost() }, dur + 50)
    }
  }
  const exitBtn = document.createElement('button'); exitBtn.className = 'pill lt-exit'; exitBtn.textContent = ui['exit full'] || ''
  exitBtn.onclick = () => setFull(false)
  bFull.onclick = () => setFull(!full)

  // ---------- Stickers: drag to peel off and re-stick; a tap opens a little card
  const lidRect = () => $('outer').getBoundingClientRect()
  wrap.addEventListener('pointerdown', (e) => {
    const sw = e.target.closest('.sw'); if (!sw || p > 0) return
    e.preventDefault()
    const id = sw.dataset.id, r = lidRect()
    const [x0, y0, w, rot0] = pos(id)
    const sx = e.clientX, sy = e.clientY
    let peeling = false, vx = 0, lastX = sx
    sw.setPointerCapture(e.pointerId)
    const mv = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy
      if (!peeling && Math.hypot(dx, dy) < 5) return
      if (!peeling) { peeling = true; closePop(); sw.classList.add('peel'); wrap.appendChild(sw) }
      vx = vx * .7 + (ev.clientX - lastX) * .3; lastX = ev.clientX
      const x = Math.max(2, Math.min(98, x0 + dx / r.width * 100)), y = Math.max(3, Math.min(97, y0 + dy / r.height * 100))
      sw.style.left = x + '%'; sw.style.top = y + '%'
      sw.style.setProperty('--tilt', Math.max(-18, Math.min(18, vx * 1.6)) + 'deg')
      sw.dataset.x = x; sw.dataset.y = y
    }
    const up = () => {
      sw.removeEventListener('pointermove', mv); sw.removeEventListener('pointerup', up); sw.removeEventListener('pointercancel', up)
      if (!peeling) { openPop(id, sw); return }
      sw.classList.remove('peel'); sw.classList.add('stick'); sw.style.setProperty('--tilt', '0deg')
      setTimeout(() => sw.classList.remove('stick'), 420)
      place[id] = [+sw.dataset.x, +sw.dataset.y, w, rot0 + Math.round((Math.random() - .5) * 8)]
      sw.style.setProperty('--r', place[id][3] + 'deg')
      try { localStorage.setItem('mdv1-logo-stickers', JSON.stringify(place)) } catch (e) {}
      bReset.hidden = false
    }
    sw.addEventListener('pointermove', mv); sw.addEventListener('pointerup', up); sw.addEventListener('pointercancel', up)
  })
  // Keyboard: Enter on a focused sticker opens its card
  wrap.addEventListener('keydown', (e) => { const sw = e.target.closest('.sw'); if (sw && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPop(sw.dataset.id, sw) } })
  bReset.onclick = () => { place = {}; try { localStorage.removeItem('mdv1-logo-stickers') } catch (e) {} drawStickers(); render(); slapIn() }

  // ---------- Stickers put themselves on: each one drops from above, lands with a little squash, and the lid bumps
  const BASE = 'drop-shadow(0 3px 5px rgba(30,36,44,.22)) drop-shadow(0 1px 1px rgba(30,36,44,.18))'
  function slapIn(first = 450) {
    const sws = [...wrap.querySelectorAll('.sw')]
    sws.forEach((sw, i) => {
      const stk = sw.querySelector('.stk'), r = parseFloat(sw.style.getPropertyValue('--r')) || 0
      const delay = first + i * 170
      if (reduce) { stk.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay, fill: 'backwards' }); return }
      const x = parseFloat(sw.style.left) || 50, dx = (x - 50) * 2.4, spin = (i % 2 ? 1 : -1) * (18 + (i * 7) % 14)
      stk.animate([
        { transform: `translate(${dx}px, -150px) rotate(${r + spin}deg) scale(1.7)`, opacity: 0, filter: 'drop-shadow(0 34px 26px rgba(30,36,44,.22)) drop-shadow(0 8px 8px rgba(30,36,44,.1))' },
        { offset: .2, opacity: 1 },
        { offset: .56, transform: `translate(0, 0) rotate(${r}deg) scale(1.06)`, filter: 'drop-shadow(0 7px 7px rgba(30,36,44,.24)) drop-shadow(0 2px 2px rgba(30,36,44,.16))' },
        { offset: .7, transform: `rotate(${r}deg) scale(.92, .95)`, filter: BASE },
        { offset: .85, transform: `rotate(${r}deg) scale(1.03)` },
        { transform: `rotate(${r}deg) scale(1)`, opacity: 1, filter: BASE },
      ], { duration: 760, delay, easing: 'cubic-bezier(.3, .6, .4, 1)', fill: 'backwards' })
      // the lid gives a tiny bump as each one lands
      setTimeout(() => $('outer').animate([{ transform: 'none' }, { transform: 'translateY(1.5px) scale(.998)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }), delay + 430)
    })
  }

  // The little card
  let popFor = null
  const openPop = (id, sw) => {
    if (popFor === id) { closePop(); return }
    const s = stickers.find((x) => x.id === id) || {}, opens = (s.opens || '').split(' ')
    const link = opens[0] === 'case' ? `<button class="pop-go" data-case="${esc(opens[1])}">${esc(stickerUi.case)} →</button>`
      : opens[0] ? `<button class="pop-go" data-go="${esc(opens[0])}">${esc(ui['open app'])} ${esc(OS.title(opens[0]))} →</button>` : ''
    pop.innerHTML = `<div class="pop-art">${svgOf(id, 'pa')}</div><div><b>${esc(s.label)}</b><p>${esc(s.note)}</p>${link}</div>`
    const r = sw.getBoundingClientRect(), hr = lt.getBoundingClientRect()
    const left = Math.max(12, Math.min(lt.clientWidth - 292, r.left - hr.left + r.width / 2 - 140))
    const below = r.bottom - hr.top + 10 + 150 < lt.clientHeight
    pop.style.left = left + 'px'
    pop.style.top = (below ? r.bottom - hr.top + 10 : r.top - hr.top - 10) + 'px'
    pop.classList.toggle('up', !below)
    pop.hidden = false; pop.classList.remove('in'); void pop.offsetWidth; pop.classList.add('in')
    popFor = id
    sw.querySelector('.stk').classList.add('wiggle'); setTimeout(() => sw.querySelector('.stk')?.classList.remove('wiggle'), 500)
  }
  const closePop = () => { pop.hidden = true; popFor = null }
  pop.addEventListener('click', (e) => {
    const c = e.target.closest('[data-case]')
    if (c) { closePop(); const id = c.dataset.case; if (SITE) go(1, () => $('os').dispatchEvent(new CustomEvent('opencase', { detail: id }))); else $('os').dispatchEvent(new CustomEvent('opencase', { detail: id })); return }
    const b = e.target.closest('[data-go]'); if (!b) return
    const app = b.dataset.go; closePop()
    go(1, () => OS.open(app))
  })
  document.addEventListener('pointerdown', (e) => { if (!pop.hidden && !e.target.closest('#pop, .sw')) closePop() })

  // ---------- Case studies opened from the desktop (Finder, Spotlight): leave full screen and open cynthia's popup
  $('os').addEventListener('opencase', (e) => {
    if (SITE) { window.SITE_OPEN_CASE?.(OS, e.detail); return }
    setFull(false)
    const a = document.createElement('a'); a.dataset.open = e.detail; a.hidden = true
    document.body.appendChild(a); a.click(); a.remove()
  })

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && p === 1) { e.preventDefault(); OS.spot(true) }
    else if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey && p === 1 && !e.target.closest?.('input, textarea, [contenteditable="true"]')) setFull(!full)
    else if (e.key === 'Escape' && document.getElementById('pv').hidden) { if (!pop.hidden) closePop(); else if (full) setFull(false) }
  })
  addEventListener('resize', () => { if (full) fullSize(); else layout() })
  $('os').addEventListener('togglefull', () => setFull(!full))
  // The page's clock + theme corner would sit on the desktop's menu bar; hide it while the open laptop is in view
  function cornerCheck() { document.body.classList.toggle('lt-open', p > 0 && scrollY < lt.offsetHeight * .6) }
  addEventListener('scroll', () => { if (!pop.hidden) closePop(); cornerCheck() }, { passive: true })

  const first = SITE ? new URLSearchParams(location.search).get('open') || '1' : new URLSearchParams(location.search).get('open')
  if (SITE) OS.open('site')
  if (!SITE || first !== '1') OS.open(first && first !== '1' ? first : 'notes')
  replica.replaceChildren(OS.snapshot())
  layout()
  // The garden opening plays first (once per tab, unless ?intro=1); the stickers slap on when it hands back
  const introQ = new URLSearchParams(location.search).get('intro')
  let seen = false; try { seen = sessionStorage.getItem('mdv1-intro') === '1' } catch (e) {}
  const playIntro = (SITE || !first) && introQ !== '0' && (introQ === '1' || !seen)
  if (first) { p = 1; render() }
  if (playIntro) {
    const intro = $('opener'); intro.hidden = false; document.body.classList.add('locked')
    wrap.style.visibility = 'hidden'
    intro.querySelector('iframe').src = '../opening-git-v7/'
    const done = () => {
      try { sessionStorage.setItem('mdv1-intro', '1') } catch (e) {}
      intro.classList.add('out'); document.body.classList.remove('locked')
      wrap.style.visibility = ''; if (p === 0) slapIn(350)
      setTimeout(() => { intro.remove() }, 700)
    }
    addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'intro-done') done() }, { once: true })
  } else if (!first) slapIn()
  if (document.fonts) document.fonts.ready.then(layout)
})()
