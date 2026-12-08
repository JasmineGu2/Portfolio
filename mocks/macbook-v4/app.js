// macbook-v4: hinge simulator. CSS-3D laptop, lid angle by direct manipulation (momentum + soft rest angles), orbit, full-screen zoom.
// Open /mocks/macbook-v4/ from a server rooted at the repo (content is fetched from /content/).
(async () => {
  const $ = (s) => document.querySelector(s)
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const kvLines = (lines) => { const o = {}; for (const l of lines) { const m = l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (m) o[m[1].toLowerCase()] = m[2].trim() } return o }
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches

  // ---------- copy ----------
  const [stMd, uiMd] = await Promise.all([get('/content/macbook-stickers.md'), get('/content/macbook-v4.md')])
  const ui = kvLines(strip(uiMd).split(/\r?\n/))
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = ui[el.dataset.t] || '' })
  const stickers = []
  { let cur = null
    for (const l of strip(stMd).split(/\r?\n/)) {
      const h = l.match(/^## (.+)$/); if (h) { cur = { id: h[1].trim() }; stickers.push(cur); continue }
      const m = cur && l.match(/^(\w+): (.*)$/); if (m) cur[m[1].toLowerCase()] = m[2].trim()
    } }

  // ---------- dimensions (px in laptop space) ----------
  const W = 700, D = 480, BH = 18, L = 470, LT = 10
  const HINGE_Y = -BH / 2, HINGE_Z = -D / 2
  const REST = [0, 105], MAXA = 125

  // ---------- 3D box helper ----------
  const el = (cls, parent, css) => { const e = document.createElement('div'); e.className = cls; if (css) Object.assign(e.style, css); parent && parent.appendChild(e); return e }
  function box(parent, w, h, d, cls, pos, faceCls = {}) {
    const g = el('box ' + cls, parent, { transform: `translate3d(${pos[0]}px,${pos[1]}px,${pos[2]}px)` })
    const f = (name, fw, fh, tf) => el(`face f-${name} ${faceCls[name] || 'f-edge'}`, g, { width: fw + 'px', height: fh + 'px', left: -fw / 2 + 'px', top: -fh / 2 + 'px', transform: tf })
    return {
      g,
      front: f('front', w, h, `translateZ(${d / 2}px)`), back: f('back', w, h, `rotateY(180deg) translateZ(${d / 2}px)`),
      right: f('right', d, h, `rotateY(90deg) translateZ(${w / 2}px)`), left: f('left', d, h, `rotateY(-90deg) translateZ(${w / 2}px)`),
      top: f('top', w, d, `rotateX(90deg) translateZ(${h / 2}px)`), bottom: f('bottom', w, d, `rotateX(-90deg) translateZ(${h / 2}px)`),
    }
  }

  const laptop = $('#laptop')
  // base slab + deck
  const base = box(laptop, W, BH, D, 'base', [0, 0, 0], { top: 'f-top', front: 'f-front' })
  const deck = el('deck', base.top)
  deck.innerHTML = '<div class="spk l"></div><div class="spk r"></div><div class="keys" id="keys"></div><div class="pad"></div>'
  const rows = [
    ['fn', 15], ['', 13, 'del'], ['', 12, 'tab'], ['', 11, 'ret'], ['', 10, 'shift'],
  ]
  const keys = deck.querySelector('#keys')
  const rowSpec = [
    { c: 'fn', k: Array(15).fill(1) },
    { k: [...Array(13).fill(1), 1.5] },
    { k: [1.5, ...Array(12).fill(1), 1.5] },
    { k: [1.8, ...Array(11).fill(1), 1.8] },
    { k: [2.3, ...Array(10).fill(1), 2.3] },
    { k: [1.1, 1.1, 1.1, 1.3, 5.1, 1.3, 1.1, 1, 1, 1] },
  ]
  keys.innerHTML = rowSpec.map((r) => `<div class="krow ${r.c || ''}">${r.k.map((w) => `<i class="key" style="--w:${w}"></i>`).join('')}</div>`).join('')
  // hinge bar sits at the back edge of the deck
  box(laptop, 520, 8, 14, 'hingebox', [0, HINGE_Y - 3, HINGE_Z + 5], { top: 'hingebar', front: 'hingebar', back: 'hingebar', left: 'hingebar', right: 'hingebar', bottom: 'hingebar' })

  // lid: pivot at the hinge, box extends toward +z so rotateX(angle) lifts the free edge
  const hinge = el('hinge', laptop, { transform: `translate3d(0,${HINGE_Y}px,${HINGE_Z}px)` })
  const lid = box(hinge, W, LT, L, 'lid lidbox', [0, -LT / 2 - 0.6, L / 2], { top: 'f-out', bottom: 'f-in' })
  lid.g.classList.add('lid')
  for (const k of ['front', 'back', 'left', 'right']) lid[k].classList.add('lidedge')
  // outside of the lid: mark + stickers
  lid.top.innerHTML = '<div class="jmark" aria-hidden="true">j</div>'

  // ---------- sticker art (original, flat, white die-cut border) ----------
  const poly = (n, cx, cy, R, r, rot) => { const pts = []; for (let i = 0; i < n * (r ? 2 : 1); i++) { const a = rot + (Math.PI * 2 * i) / (n * (r ? 2 : 1)); const rr = r && i % 2 ? r : R; pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)) } return pts.join(' ') }
  const cut = (shape, sw = 12) => `<g fill="#fff" stroke="#fff" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${shape}</g>`
  const art = {
    'ship-it': () => { const s = poly(5, 50, 53, 43, 21, -Math.PI / 2); return cut(`<polygon points="${s}"/>`) + `<polygon points="${s}" fill="#f6c845" stroke="#f6c845" stroke-width="5" stroke-linejoin="round"/><polygon points="${poly(5, 50, 53, 36, 17, -Math.PI / 2)}" fill="none" stroke="#fbe08a" stroke-width="1.6" stroke-linejoin="round"/><text x="50" y="62" text-anchor="middle" font-size="22" fill="#8a6200">ship it</text>` },
    nfc: () => cut('<rect x="16" y="16" width="68" height="68" rx="18"/>') + '<rect x="16" y="16" width="68" height="68" rx="18" fill="#e4b64c"/><rect x="19" y="19" width="62" height="62" rx="15" fill="none" stroke="#f3d78a" stroke-width="2"/><g fill="none" stroke="#6e4f0d" stroke-width="4.5" stroke-linecap="round"><path d="M38 36q12 14 0 28"/><path d="M48 28q18 22 0 44"/><path d="M58 21q24 29 0 58"/></g>',
    catan: () => { const h = poly(6, 50, 50, 43, 0, Math.PI / 6); return cut(`<polygon points="${h}"/>`, 11) + `<polygon points="${h}" fill="#ebc95e" stroke="#ebc95e" stroke-width="5" stroke-linejoin="round"/><polygon points="${poly(6, 50, 50, 35, 0, Math.PI / 6)}" fill="none" stroke="#d1a937" stroke-width="2"/><g stroke="#c99a2c" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M24 70q4-14 0-26M32 72q4-14 0-26M68 70q-4-14 0-26M76 72q-4-14 0-26"/></g><circle cx="50" cy="50" r="14" fill="#f8efd6" stroke="#caa84e" stroke-width="2"/><text class="fig" x="50" y="56" text-anchor="middle" font-size="17" font-weight="600" fill="#b3392f">8</text>` },
    poker: () => cut('<circle cx="50" cy="50" r="41"/>') + '<circle cx="50" cy="50" r="41" fill="#d4443f"/><circle cx="50" cy="50" r="35" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="14.3 13.4"/><circle cx="50" cy="50" r="25" fill="#c63a36" stroke="#fff" stroke-width="2.5"/><circle cx="50" cy="50" r="15" fill="none" stroke="#fff" stroke-width="1.8" stroke-dasharray="3 4"/>',
    plane: () => cut('<circle cx="50" cy="50" r="41"/>') + '<circle cx="50" cy="50" r="41" fill="#dce6f5"/><path d="M16 74c8 8 16-8 26-2" fill="none" stroke="#0e3b8f" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="1 6"/><polygon points="26 54 78 26 58 74 48 60" fill="#14418f"/><polygon points="48 60 78 26 56 56" fill="#0b2f70"/><polygon points="48 60 52 72 58 74 56 56" fill="#1d55b3"/>',
    thrift: () => cut('<polygon points="33,14 67,14 79,28 79,88 21,88 21,28"/><path d="M50 27C44 6 72 2 77 14" fill="none"/>') + '<path d="M50 27C44 6 72 2 77 14" fill="none" stroke="#7b5a3a" stroke-width="2.4" stroke-linecap="round"/><polygon points="33,14 67,14 79,28 79,88 21,88 21,28" fill="#d6b887" stroke="#b79660" stroke-width="2"/><circle cx="50" cy="27" r="5" fill="#f3ede2" stroke="#b79660" stroke-width="1.5"/><g stroke="#8a6a40" stroke-width="3" stroke-linecap="round"><path d="M34 52h32M34 63h32M34 74h20" opacity=".7"/></g>',
    headphones: () => cut('<path d="M24 58C24 12 76 12 76 58" fill="none" stroke-width="20"/><rect x="14" y="50" width="20" height="34" rx="10"/><rect x="66" y="50" width="20" height="34" rx="10"/>', 6) + '<path d="M24 58C24 15 76 15 76 58" fill="none" stroke="#f4a9c6" stroke-width="8" stroke-linecap="round"/><rect x="14" y="50" width="20" height="34" rx="10" fill="#f8bfd4"/><rect x="66" y="50" width="20" height="34" rx="10" fill="#f8bfd4"/><rect x="20" y="58" width="9" height="18" rx="4.5" fill="#ee92b6"/><rect x="71" y="58" width="9" height="18" rx="4.5" fill="#ee92b6"/>',
    badge: () => cut('<rect x="12" y="12" width="76" height="76" rx="20"/>') + '<rect x="12" y="12" width="76" height="76" rx="20" fill="#0e3b8f"/><text x="50" y="66" text-anchor="middle" font-size="54" fill="#fff">jg</text>',
  }
  const place = { 'ship-it': [44, 34, 108, -9], plane: [214, 44, 78, 5], catan: [548, 30, 96, 8], thrift: [44, 300, 92, -6], headphones: [158, 342, 96, 4], nfc: [462, 332, 84, -8], poker: [580, 196, 78, 10], badge: [338, 380, 70, -3] }
  const stickerInfo = {}
  for (const s of stickers) {
    const p = place[s.id]; if (!p || !art[s.id]) continue
    const b = document.createElement('button')
    b.type = 'button'; b.className = 'sticker'; b.dataset.id = s.id
    b.style.cssText = `left:${p[0]}px;top:${p[1]}px;width:${p[2]}px;--r:${p[3]}deg`
    b.setAttribute('aria-label', s.label + '. ' + s.note)
    b.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${art[s.id]()}</svg>`
    lid.top.appendChild(b); stickerInfo[s.id] = s
  }

  // ---------- the screen ----------
  const display = el('display', lid.bottom)
  display.innerHTML = '<div class="wall"></div><div class="menubar"><span></span><span id="clock"></span></div><div class="notch"></div><div class="glare"></div><div class="sleep"></div>'
  display.querySelector('.menubar span').textContent = ui.title
  const winEl = el('win', display); winEl.id = 'win'
  const tick = () => { $('#clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
  tick(); setInterval(tick, 20000)
  const siteApi = await window.Site.mount(winEl, ui)

  // ---------- state ----------
  const st = { ang: 0, vel: 0, tgt: null, drag: false, yawT: -24, pitchT: 0, yaw: -24, pitch: 0, f: 0, fv: 0, fT: 0, saved: 105, pending: null, touched: false }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
  const slider = $('#angle'), degOut = $('#deg'), note = $('#note'), world = $('#world'), rig = $('#rig'), stage = $('#stage')
  const vw = () => innerWidth, vh = () => innerHeight
  let fit = 1
  const resize = () => { fit = clamp(Math.min((vw() * (vw() < vh() * 0.9 ? 0.74 : 0.9)) / 780, (vh() - 220) / 640), 0.3, 1.2); world.style.perspective = Math.round(2400 * fit) + 'px'; dirty = true }
  let dirty = true
  addEventListener('resize', resize); resize()

  const goTo = (a) => { st.touched = true; if (RM) { st.ang = a; st.vel = 0; st.tgt = null } else st.tgt = clamp(a, 0, MAXA); dirty = true }
  const stepAng = (d) => goTo((st.tgt ?? st.ang) + d)

  // ---------- render ----------
  let last = {}, flatVars = { ws: 1, rz: 0 }
  const flat = el('flat', document.body); flat.hidden = true
  let isFlat = false
  const body_ = () => winEl.querySelector('.win-body')
  const reparent = (to) => { const sc = body_().scrollTop, ae = document.activeElement; to.appendChild(winEl); body_().scrollTop = sc; if (ae && winEl.contains(ae)) ae.focus({ preventScroll: true }) }
  const flatten = () => { if (isFlat) return; isFlat = true; flat.style.setProperty('--ws', flatVars.ws); flat.style.setProperty('--rz', flatVars.rz + 'deg'); flat.style.setProperty('--top', flatVars.top); flat.style.setProperty('--ty', flatVars.ty); flat.style.setProperty('--org', flatVars.org); reparent(flat); winEl.classList.add('flatwin'); flat.hidden = false }
  const unflatten = () => { if (!isFlat) return; isFlat = false; reparent(display); winEl.classList.remove('flatwin'); flat.hidden = true }
  function render() {
    const th = (st.ang * Math.PI) / 180
    const f = st.f
    // camera
    const restPitch = lerp(-40, -13, smooth(0, 105, st.ang))
    let pitch = clamp(restPitch + st.pitch, -80, 8)
    const portrait = vw() < vh() * 0.9
    const S = portrait ? Math.min(vh() / 660, vw() / 430) : Math.max(vw() / 660, vh() / 430)
    const rz = portrait ? 90 : 0
    const shiftFS = portrait ? 0 : (430 * S - vh()) / 2
    const cy = HINGE_Y - 241 * Math.sin(th), cz = HINGE_Z + 241 * Math.cos(th)
    const ty = (fit * 0.5 * L * Math.sin(th) * Math.cos((pitch * Math.PI) / 180)) - 52
    const p = lerp(pitch, 90 - st.ang, f)
    const tf = `translate3d(0,${(ty * (1 - f) + shiftFS * f).toFixed(2)}px,0) scale(${lerp(fit, S, f).toFixed(4)}) rotateZ(${(rz * f).toFixed(2)}deg) rotateX(${p.toFixed(2)}deg) rotateY(${(st.yaw * (1 - f)).toFixed(2)}deg) translate3d(0,${(-cy * f).toFixed(2)}px,${(-cz * f).toFixed(2)}px)`
    if (tf !== last.tf) { rig.style.transform = tf; last.tf = tf }
    const lt = `translate3d(0,${HINGE_Y}px,${HINGE_Z}px) rotateX(${st.ang.toFixed(2)}deg)`
    if (lt !== last.lt) { hinge.style.transform = lt; last.lt = lt }
    const wake = smooth(6, 34, st.ang), frost = smooth(22, 100, st.ang)
    winEl.classList.toggle('clear', frost > 0.995)
    const css = wake.toFixed(3) + frost.toFixed(3)
    if (css !== last.css) { display.style.setProperty('--wake', wake.toFixed(3)); winEl.style.setProperty('--frost', frost.toFixed(3)); last.css = css }
    flatVars = { ws: S * 0.6346, rz, top: portrait ? '50%' : '0px', ty: portrait ? '-50%' : '0%', org: portrait ? '50% 50%' : '50% 0%' }
    const deg = Math.round(st.ang)
    if (deg !== last.deg) {
      degOut.textContent = deg + '°'; last.deg = deg
      if (document.activeElement !== slider || true) slider.value = deg
      const live = deg >= 20
      if (live !== last.live) { winEl.inert = !live; last.live = live }
    }
  }

  // ---------- physics loop ----------
  let t0 = performance.now()
  function frame(t) {
    const dt = Math.min(0.033, (t - t0) / 1000); t0 = t
    if (!st.drag) {
      if (st.tgt != null) {
        const k = 240, c = 2 * Math.sqrt(k) * 0.95
        st.vel += (k * (st.tgt - st.ang) - c * st.vel) * dt; st.ang += st.vel * dt
        if (Math.abs(st.tgt - st.ang) < 0.04 && Math.abs(st.vel) < 0.2) { st.ang = st.tgt; st.vel = 0; st.tgt = null }
        dirty = true
      } else {
        const zone = REST.find((r) => st.ang !== r && Math.abs(r - st.ang) < 16)
        if (Math.abs(st.vel) > 0.05 || zone !== undefined) {
          st.vel *= Math.exp(-dt * 2.4)
          if (zone !== undefined) { st.vel += (zone - st.ang) * 70 * dt; st.vel *= Math.exp(-dt * 7) }
          st.ang += st.vel * dt
          if (st.ang < 0) { st.ang = 0; st.vel = Math.abs(st.vel) * 0.2 }
          if (st.ang > MAXA) { st.ang = MAXA; st.vel = 0 }
          if (zone !== undefined && Math.abs(zone - st.ang) < 0.05 && Math.abs(st.vel) < 0.3) { st.ang = zone; st.vel = 0 }
          if (zone === undefined && Math.abs(st.vel) <= 0.05) st.vel = 0
          dirty = true
        }
      }
    }
    // orbit smoothing
    const ea = 1 - Math.exp(-dt * (RM ? 60 : 12))
    if (Math.abs(st.yawT - st.yaw) > 0.01 || Math.abs(st.pitchT - st.pitch) > 0.01) { st.yaw += (st.yawT - st.yaw) * ea; st.pitch += (st.pitchT - st.pitch) * ea; dirty = true }
    // full-screen blend (critically damped spring)
    if (RM) { if (st.f !== st.fT) { st.f = st.fT; dirty = true } }
    else if (Math.abs(st.fT - st.f) > 0.0005 || Math.abs(st.fv) > 0.001) {
      const k = 60, c = 2 * Math.sqrt(k)
      st.fv += (k * (st.fT - st.f) - c * st.fv) * dt; st.f += st.fv * dt
      if (Math.abs(st.fT - st.f) < 0.0005 && Math.abs(st.fv) < 0.002) { st.f = st.fT; st.fv = 0 }
      dirty = true
    }
    if (st.pending && st.ang >= 60) { const fn = st.pending; st.pending = null; fn() }
    if (dirty) { dirty = false; render() }
    if (st.fT === 1 && st.f >= 0.999) flatten()
    if (isFlat) { flat.style.setProperty('--ws', flatVars.ws); flat.style.setProperty('--rz', flatVars.rz + 'deg'); flat.style.setProperty('--top', flatVars.top); flat.style.setProperty('--ty', flatVars.ty); flat.style.setProperty('--org', flatVars.org) }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  // ---------- pointer: lid drag, orbit, sticker taps ----------
  let drag = null
  stage.addEventListener('pointerdown', (e) => {
    if (document.body.classList.contains('fs')) return
    if (e.target.closest('.win')) return
    if (e.pointerType === 'mouse' && e.button !== 0) return
    st.touched = true
    const onLid = !!e.target.closest('.lid')
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, a0: st.ang, yaw0: st.yawT, pit0: st.pitchT, mode: onLid ? 'lid' : 'orbit', moved: 0, target: e.target, ly: e.clientY, lt: performance.now() }
    if (onLid) { st.drag = true; st.tgt = null; st.vel = 0 }
    stage.setPointerCapture(e.pointerId); stage.classList.add('grabbing')
  })
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy))
    if (drag.moved < 4) return
    if (drag.mode === 'lid') {
      const k = 105 / (L * fit * 0.8)
      const prev = st.ang
      const next = clamp(drag.a0 - dy * k, 0, MAXA)
      const now = performance.now(), dtm = Math.max(8, now - drag.lt) / 1000
      st.vel = lerp(st.vel, (next - prev) / dtm, 0.5); drag.lt = now
      st.ang = next; dirty = true
    } else {
      st.yawT = clamp(drag.yaw0 + dx * 0.4, -110, 110)
      st.pitchT = clamp(drag.pit0 - dy * 0.25, -30, 45)
      if (RM) { st.yaw = st.yawT; st.pitch = st.pitchT }
      dirty = true
    }
  })
  const endDrag = (e, cancelled) => {
    if (!drag || e.pointerId !== drag.id) return
    const d = drag; drag = null; stage.classList.remove('grabbing')
    if (d.mode === 'lid') {
      st.drag = false
      if (performance.now() - d.lt > 90) st.vel = 0 // held still before release: no flick
      if (RM) { const near = REST.find((r) => Math.abs(r - st.ang) < 16); if (near !== undefined) st.ang = near; st.vel = 0 }
      dirty = true
    }
    if (!cancelled && d.moved < 5) { const s = d.target.closest('.sticker'); if (s) pickSticker(s.dataset.id) }
  }
  stage.addEventListener('pointerup', (e) => endDrag(e, false))
  stage.addEventListener('pointercancel', (e) => endDrag(e, true))

  // ---------- stickers ----------
  const showNote = (s) => { note.innerHTML = `<b>${s.label}.</b> ${s.note}` }
  const pickSticker = (id) => {
    const s = stickerInfo[id]; if (!s) return
    showNote(s)
    const o = s.opens
    if (o && o !== 'about' && siteApi.has?.(o)) { goTo(105); st.pending = () => { siteApi.top(); siteApi.open(o) } }
    else if (o === 'about') { goTo(105); st.pending = () => siteApi.top() }
  }
  lid.top.addEventListener('mouseover', (e) => { const s = e.target.closest('.sticker'); if (s) showNote(stickerInfo[s.dataset.id]) })
  lid.top.addEventListener('mouseleave', () => { note.textContent = '' })

  // ---------- controls ----------
  slider.addEventListener('input', () => { if (st.f > 0.01) return; goTo(+slider.value) })
  document.addEventListener('keydown', (e) => {
    const fs = document.body.classList.contains('fs')
    if (e.key === 'Escape') { if (siteApi.isOpen?.()) siteApi.close(); else if (fs) exitFS(); return }
    if (fs || siteApi.isOpen?.()) return
    const t = e.target
    const free = t === document.body || t === stage || t.closest?.('.sticker') || t.id === 'fs' || t.id === 'reset'
    if (!free) return
    const map = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }
    if (e.key in map) { e.preventDefault(); stepAng(map[e.key]) }
  })
  $('#reset').addEventListener('click', () => { st.yawT = -24; st.pitchT = 0; if (RM) { st.yaw = -24; st.pitch = 0 }; dirty = true })

  // ---------- full screen (camera zoom) ----------
  const enterFS = () => {
    if (document.body.classList.contains('fs')) return
    st.saved = st.tgt ?? st.ang
    st.vel = 0; goTo(102); st.fT = 1
    document.body.classList.add('fs'); $('#exit').hidden = false
    history.pushState({ fs: 1 }, '', '#fullscreen')
    st.pending = () => {} ; winEl.inert = false
    $('#exit').focus({ preventScroll: true })
  }
  const exitFSInternal = () => {
    if (!document.body.classList.contains('fs')) return
    unflatten(); void winEl.offsetWidth; document.body.classList.remove('fs'); $('#exit').hidden = true
    st.fT = 0; goTo(st.saved)
    $('#fs').focus({ preventScroll: true })
  }
  const exitFS = () => { if (history.state && history.state.fs) history.back(); else exitFSInternal() }
  addEventListener('popstate', () => { if (document.body.classList.contains('fs')) exitFSInternal() })
  $('#fs').addEventListener('click', enterFS)
  $('#exit').addEventListener('click', exitFS)
  if (location.hash === '#fullscreen') history.replaceState(null, '', location.pathname + location.search)

  // ---------- test / deep-link hooks: ?angle=45&yaw=-60&pitch=10 ----------
  const q = new URLSearchParams(location.search)
  if (q.has('angle')) { st.ang = clamp(+q.get('angle'), 0, MAXA); st.touched = true }
  if (q.has('yaw')) { st.yaw = st.yawT = +q.get('yaw') }
  if (q.has('pitch')) { st.pitch = st.pitchT = +q.get('pitch') }
  if (q.has('fs')) enterFS()
  dirty = true
  window.__lap = st

  // a small peek on arrival, so the lid reads as movable
  if (!RM && !q.toString()) setTimeout(() => { if (!st.touched) { goTo(9); st.touched = false } }, 1100)
  note.textContent = ''
})()
