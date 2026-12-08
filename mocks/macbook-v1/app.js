// macbook-v1 "Scroll hinge": page scroll drives the lid angle (0 closed .. 110 open). Serve the repo root; open /mocks/macbook-v1/.
(async () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const $ = (id) => document.getElementById(id)
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, t) => a + (b - a) * t
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const pub = (p) => (p && p.startsWith('/') ? '/public' + p : p)
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const inline = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2" data-open="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  const h1s = (md) => { const o = {}; let c = null; for (const l of strip(md).split(/\r?\n/)) { const m = l.match(/^# (.+)$/); if (m) { c = m[1].trim(); o[c] = []; continue } if (c) o[c].push(l) } return o }
  const kvBlocks = (lines) => { const o = {}; let id = null; for (const l of lines || []) { const h = l.match(/^## (.+)$/); if (h) { id = h[1].trim(); o[id] = { id }; continue } const kv = id && l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (kv) o[id][kv[1].toLowerCase()] = kv[2].trim() } return o }
  const kv = (lines) => { const o = {}; for (const l of lines || []) { const m = l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (m) o[m[1].toLowerCase()] = m[2].trim() } return o }
  history.scrollRestoration = 'manual'

  // ---------- Copy ----------
  const [home, mine, overviewsMd, uiMd, stkMd] = await Promise.all([
    window.loadHomeProse('home-mix-d'), get('/content/home-cynthia.md'), get('/content/case-overviews.md'),
    get('/content/macbook-v1.md'), get('/content/macbook-stickers.md')])
  const ui = kv(strip(uiMd).split(/\r?\n/))
  const stickerCopy = kvBlocks(strip(stkMd).split(/\r?\n/))
  const S = h1s(mine)
  const cards = { ...home.cards }
  for (const [id, c] of Object.entries(kvBlocks(S['Side projects']))) cards[id] = { ...c, image: pub(c.image) }
  for (const [id, path] of Object.entries(kv(S.Thumbs))) if (cards[id]) cards[id].thumb = path
  const overviews = kvBlocks(strip(overviewsMd).split(/\r?\n/))
  const popupText = kv(S.Popup)
  const para = (k) => (S[k] || []).join('\n').trim()

  $('hint').textContent = ui.hint; $('cap').textContent = ui.idle
  $('reset').textContent = ui.reset; $('angLabel').textContent = ui.angle
  $('slider').setAttribute('aria-label', ui.slider)
  $('stickers').setAttribute('aria-label', ui.stickers)
  $('mark').textContent = ui.mark
  document.querySelector('.pv-x').setAttribute('aria-label', ui['close popup'])
  $('pv-prev').setAttribute('aria-label', ui.previous); $('pv-next').setAttribute('aria-label', ui.next)
  $('dockClose').textContent = ui.close
  const name = para('Name') || home.name
  $('mb-name').textContent = name; $('wt').textContent = name

  // ---------- Sticker art (original drawings, 100x100 boxes) ----------
  const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R; return (cx + d * Math.cos(a)).toFixed(1) + ',' + (cy + d * Math.sin(a)).toFixed(1) }).join(' ')
  const hex = (cx, cy, R) => Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1) }).join(' ')
  const ART = {
    'ship-it': () => `<polygon points="${star(50, 53, 43, 20)}" fill="#f6c744" stroke="#e0a82a" stroke-width="1.5" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" transform="rotate(-8 50 53)" font-family="Mrs Saint Delafield, cursive" font-size="25" fill="#7a4f00">${esc(ui.ship)}</text>`,
    nfc: () => `<rect x="14" y="14" width="72" height="72" rx="19" fill="#ebbd4c" stroke="#c99a2c" stroke-width="1.5"/><circle cx="31" cy="50" r="4.5" fill="#6b4c0f"/><g fill="none" stroke="#6b4c0f" stroke-width="4.2" stroke-linecap="round"><path d="M42 38q12 12 0 24"/><path d="M52 29q20 21 0 42"/><path d="M62 20q28 30 0 60"/></g>`,
    catan: () => `<polygon points="${hex(50, 50, 44)}" fill="#ecc85a" stroke="#c9a032" stroke-width="1.5" stroke-linejoin="round"/><polygon points="${hex(50, 50, 34)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/><g fill="#d6a93a"><path d="M30 66q4-22 8-4M40 68q4-26 8-6M50 68q4-26 8-6M60 66q4-22 8-4"/></g><circle cx="50" cy="40" r="13" fill="#f7eed3" stroke="#b89228" stroke-width="1.5"/><g fill="#b3342a"><circle cx="45" cy="45" r="1.8"/><circle cx="50" cy="45" r="1.8"/><circle cx="55" cy="45" r="1.8"/><circle cx="50" cy="36" r="4.2"/></g>`,
    poker: () => `<circle cx="50" cy="50" r="43" fill="#d8392f"/><circle cx="50" cy="50" r="37.5" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="6.5 3.5"/><circle cx="50" cy="50" r="27" fill="#c4302a" stroke="#fff" stroke-width="2.4"/><path d="M50 36l9 14-9 14-9-14z" fill="#fff"/>`,
    plane: () => `<path d="M6 80c14-4 14-18 28-14" fill="none" stroke="#17408f" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/><polygon points="12 46 90 12 66 86 50 60" fill="#17408f"/><polygon points="50 60 90 12 36 52" fill="#4a6fc0"/><polygon points="50 60 56 80 66 86" fill="#0e2d6a"/>`,
    thrift: () => `<path d="M50 30C40 4 76 2 84 16" fill="none" stroke="#8a6a3a" stroke-width="2.4" stroke-linecap="round"/><path d="M27 34L50 12l23 22v54H27z" fill="#cfa96f" stroke="#a77f46" stroke-width="1.5" stroke-linejoin="round"/><circle cx="50" cy="31" r="4.5" fill="#ecebe8" stroke="#a77f46"/><g stroke="#8a6a3a" stroke-width="2.4" stroke-linecap="round"><path d="M38 56h24M38 66h24M38 76h14"/></g>`,
    headphones: () => `<path d="M22 60C20 12 80 12 78 60" fill="none" stroke="#ef8fb2" stroke-width="9" stroke-linecap="round"/><rect x="12" y="50" width="22" height="34" rx="11" fill="#f8b9d0" stroke="#e8799f" stroke-width="1.5"/><rect x="66" y="50" width="22" height="34" rx="11" fill="#f8b9d0" stroke="#e8799f" stroke-width="1.5"/><rect x="17" y="58" width="12" height="18" rx="6" fill="#fde3ee"/><rect x="71" y="58" width="12" height="18" rx="6" fill="#fde3ee"/>`,
    badge: () => `<rect x="10" y="10" width="80" height="80" rx="20" fill="#0e3b8f"/><text x="50" y="62" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="38" fill="#fff">${esc(ui.badge)}</text>`,
  }
  // Where each sticker sits, as the closed lid looks from the front (fractions of lid width/height) + tilt
  const LAYOUT = {
    badge: [.15, .26, -6], 'ship-it': [.36, .17, 8], nfc: [.83, .24, 5], headphones: [.2, .73, -9],
    catan: [.79, .74, 10], poker: [.58, .83, -12], plane: [.88, .5, -7], thrift: [.13, .5, 7],
  }
  const stickersEl = $('stickers')
  const stk = Object.keys(stickerCopy).filter((id) => ART[id]).map((id, i) => {
    const c = stickerCopy[id], [fx, fy, r] = LAYOUT[id] || [.5, .5, 0]
    const b = document.createElement('button')
    b.className = 'stk'; b.dataset.id = id
    b.setAttribute('aria-label', c.label + '. ' + c.note)
    b.innerHTML = `<span class="sk"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="art-g">${ART[id]()}</g></svg><i class="flap"></i></span>`
    stickersEl.appendChild(b)
    return { id, c, el: b, fx, fy, r, home: { fx, fy, r }, i }
  })

  // ---------- Screen: display + clock ----------
  const display = document.createElement('div'); display.className = 'display'
  $('scr').appendChild(display)
  const os = $('os'); display.appendChild(os); os.removeAttribute('hidden')
  const clock = $('clock')
  const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
  tick(); setInterval(tick, 20000)

  document.getElementById('intro').innerHTML = para('Intro').split(/\n\s*\n/).map((p, i) =>
    `<p class="intro fade" style="animation-delay:${.7 + i * .15}s">${inline(p.trim())}</p>`).join('')
  document.querySelector('#sig .name').textContent = name
  $('sig').setAttribute('aria-label', name)
  const icons = {
    GitHub: '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    Resume: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    Email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  }
  $('social').innerHTML = home.links.filter((l) => l.href && l.href !== '#').map((l, i) =>
    `<li class="fade" style="animation-delay:${.9 + i * .06}s"><a href="${esc(l.href)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[l.label] || icons.Resume}</svg>${esc(l.label)}</a></li>`).join('')
  const recent = kv(S.Recent)
  $('recent-title').textContent = recent.title || ''
  $('recent').innerHTML = (S.Recent || []).map((l) => l.match(/^- (.+)$/)).filter(Boolean).map((m, i) => {
    const [id, kind, year] = m[1].split('·').map((x) => x.trim()); const c = cards[id] || {}
    return `<li class="fade" style="animation-delay:${.8 + i * .08}s" data-open="${esc(id)}" tabindex="0" role="button"><b>${esc(c.title || id)}</b><span class="k">${esc(kind)}</span><span class="y">${esc(year)}</span><small>${esc(c.blurb)}</small></li>`
  }).join('')

  const tabs = []; let t = null
  for (const l of S.Tabs || []) {
    const h = l.match(/^## (.+)$/); if (h) { t = { name: h[1].trim(), dot: '#888', items: [] }; tabs.push(t); continue }
    const d = t && l.match(/^Dot: (.+)$/); if (d) { t.dot = d[1].trim(); continue }
    const li = t && l.match(/^- (.+)$/); if (li) { const [id, year] = li[1].split('·').map((x) => x.trim()); if (cards[id]) t.items.push({ id, year }) }
  }
  let current = tabs[+new URLSearchParams(location.search).get('tab') || 0] || tabs[0]
  const tabsEl = $('tabs'), grid = $('grid')
  const renderTabs = () => { tabsEl.innerHTML = tabs.map((x, i) => `<button style="--c:${esc(x.dot)}" class="${x === current ? 'on' : ''}" data-tab="${i}" aria-pressed="${x === current}">${esc(x.name)}</button>`).join('') }
  const renderGrid = () => {
    grid.innerHTML = current.items.map(({ id, year }, i) => {
      const c = cards[id]
      const logo = /\.(png|svg)$/.test(c.image || '') && !/poster|cover|still/.test(c.image)
      const media = c.video ? `<video muted loop playsinline preload="none" poster="${esc(c.thumb || c.image)}" src="${esc(c.video)}"></video>`
        : c.image ? `<img src="${esc(c.image)}" alt="" loading="lazy" class="${logo ? 'contain' : ''}">` : ''
      return `<button class="pj" style="animation-delay:${i * .05}s" data-open="${esc(id)}"><div class="th">${media}</div><p><b>${esc(c.title)}</b> | ${esc(year)}</p></button>`
    }).join('')
  }
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; current = tabs[+b.dataset.tab]; renderTabs(); renderGrid(); tabsEl.querySelector('.on')?.focus() })
  grid.addEventListener('mouseover', (e) => { const v = e.target.closest('.pj')?.querySelector('video'); if (v) v.play().catch(() => {}) })
  grid.addEventListener('mouseout', (e) => { const p = e.target.closest('.pj'); if (p && !p.contains(e.relatedTarget)) p.querySelector('video')?.pause() })
  renderTabs(); renderGrid()

  // ---------- Case study popup (same parsing rules as cynthia-v1) ----------
  const caseCache = {}
  const loadCase = async (id) => {
    if (id in caseCache) return caseCache[id]
    const md = await get(`/content/${id}-case-study.md`)
    if (!md || !/^# /m.test(md)) return (caseCache[id] = null)
    const out = { title: '', sections: [] }; let sec = null, block = []
    const flush = () => {
      if (!block.length || !sec) { block = []; return }
      const b = block; block = []
      if (b[0].startsWith('|')) {
        const rows = b.map((r) => r.replace(/^\||\|$/g, '').split('|').map((x) => x.trim()))
        sec.html.push(`<table><tr>${rows[0].map((x) => `<th>${inline(x)}</th>`).join('')}</tr>${rows.slice(1).map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join('')}</tr>`).join('')}</table>`)
      } else if (b[0].startsWith('- ')) sec.html.push(`<ul>${b.map((x) => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`)
      else if (b[0].startsWith('> ')) sec.html.push(`<p class="note">${inline(b.map((x) => x.slice(2)).join(' '))}</p>`)
      else if (b[0].startsWith('### ')) sec.html.push(`<h4>${inline(b[0].slice(4))}</h4>`)
      else { sec.html.push(`<p>${inline(b.join(' '))}</p>`); sec.paras.push(b.join(' ')) }
    }
    const kind = (x) => (x.startsWith('|') ? 't' : x.startsWith('- ') ? 'l' : x.startsWith('> ') ? 'q' : x.startsWith('### ') ? 'h' : 'p')
    for (const l of strip(md).split(/\r?\n/)) {
      let m
      if ((m = l.match(/^# (.+)$/))) { out.title = m[1].trim(); continue }
      if ((m = l.match(/^## (.+)$/))) { flush(); sec = { title: m[1].trim(), html: [], paras: [] }; out.sections.push(sec); continue }
      if (/^(Eyebrow|Dek|Meta|TOC): /.test(l)) continue
      if (!l.trim()) { flush(); continue }
      if (block.length && (kind(l) !== kind(block[0]) || kind(l) === 'h')) flush()
      block.push(l)
    }
    flush()
    return (caseCache[id] = out)
  }

  const pv = $('pv'), page = $('pv-page'), more = $('pv-more')
  let openId = null, lastFocus = null, seq = 0
  const order = () => (current.items.some((x) => x.id === openId) ? current.items : tabs.flatMap((x) => x.items)).map((x) => x.id)
  const open = async (id) => {
    const mine = ++seq // a newer open() wins if clicks come in quickly
    let html
    if (id === 'about') {
      html = `<div class="pv-cin"><h2 class="pv-title" id="pv-title">${esc(name)} <span>| ${esc(ui.about)}</span></h2><div class="pv-head"><div class="pv-lede">${para('Intro').split(/\n\s*\n/).map((p) => `<p>${inline(p.trim())}</p>`).join('')}</div></div></div>`
    } else {
      const c = cards[id]; if (!c) return
      const cs = await loadCase(id); if (mine !== seq) return
      const ov = overviews[id] || {}
      const lede = cs ? cs.sections[0].paras.map((p) => `<p>${inline(p)}</p>`).join('') : `<p>${inline(c.blurb)}</p><p class="pv-soon">${esc(popupText['write-up soon'])}</p>`
      const scope = (ov.scope || '').split(' · ').filter(Boolean)
      const facts = [['Role', ov.role || c.role], ['Timeline', ov.timeline || c.when], ['Goal', ov.goal]].filter(([, v]) => v)
      const visit = c.link && /^https?:/.test(c.link) ? `<p class="pv-links"><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(popupText.visit)} ↗</a></p>` : ''
      const frame = (inner) => `<figure class="pv-media"><div class="frame"><div class="pv-chrome"><i></i><i></i><i></i></div>${inner}</div></figure>`
      const media = c.video ? frame(`<video src="${esc(c.video)}" poster="${esc(c.image)}" muted loop playsinline autoplay></video>`) : c.image ? frame(`<img src="${esc(c.image)}" alt="">`) : ''
      const write = cs ? cs.sections.slice(1).map((s) => `<section><h3>${inline(s.title)}</h3>${s.html.join('')}</section>`).join('') : ''
      html = `<div class="pv-cin"><h2 class="pv-title" id="pv-title">${esc(c.title)} <span>| ${esc(cs ? cs.title : c.role)}</span></h2><div class="pv-head"><div class="pv-lede">${lede}${visit}</div>
        <aside class="pv-side">${scope.length ? `<h4>${esc(popupText.features)}</h4><ul>${scope.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}</aside></div>${media}<div class="pv-write">${write}</div></div>`
    }
    if (!openId) lastFocus = document.activeElement
    openId = id
    page.innerHTML = html; page.scrollTop = 0
    more.textContent = popupText.scroll || ''
    pv.hidden = false; document.documentElement.classList.add('pop')
    requestAnimationFrame(updateMore)
    pv.querySelector('.pv-x').focus({ preventScroll: true })
  }
  const close = () => {
    if (!openId) return
    seq++; openId = null; pv.hidden = true; page.innerHTML = ''; document.documentElement.classList.remove('pop')
    lastFocus?.focus?.({ preventScroll: true })
  }
  const step = (d) => { const o = order(); const i = o.indexOf(openId); if (i < 0) return; open(o[(i + d + o.length) % o.length]) }
  const updateMore = () => more.classList.toggle('gone', page.scrollHeight - page.scrollTop - page.clientHeight < 40)
  page.addEventListener('scroll', updateMore, { passive: true })
  $('pv-prev').onclick = () => step(-1); $('pv-next').onclick = () => step(1)
  pv.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close() })
  pv.addEventListener('wheel', (e) => { if (!page.contains(e.target)) e.preventDefault() }, { passive: false })
  document.addEventListener('click', (e) => {
    const tg = e.target.closest('[data-open]'); if (!tg || !os.contains(tg)) return
    e.preventDefault(); open(tg.dataset.open)
  })

  // ---------- Lid: geometry + scroll mapping ----------
  const root = document.documentElement.style
  const rig = $('rig'), lid = $('lid'), runway = $('runway'), slider = $('slider'), toggle = $('toggle')
  const MAX = 110
  let W = 1200, H = 792, narrow = false, scrollLen = 1, closedS = .7, openS = 1
  const size = () => {
    const vw = innerWidth, vh = innerHeight
    narrow = vw < 700
    W = narrow ? 720 : Math.min(vw * .9, ((vh - 120) / 1.26) / .66, 1240)
    H = W * .66
    scrollLen = vh * (narrow ? 1.8 : 2.4)
    closedS = narrow ? Math.min(.9 * vw / (1.18 * W), .6) : Math.min(.86 * vw / (1.18 * W), .72)
    openS = narrow ? .96 * vw / W : 1
    root.setProperty('--W', W + 'px'); root.setProperty('--H', H + 'px'); root.setProperty('--D', H + 'px')
    runway.style.height = (vh + scrollLen) + 'px'
    for (const s of stk) apply(s)
  }
  const apply = (s, extra = 0) => { s.el.style.transform = `translate(${s.fx * W}px, ${s.fy * H}px) rotate(${s.r + extra}deg)` }
  size()
  stk.forEach((s) => apply(s))

  let target = 0, cur = -1, raf = 0, docked = false, live = false
  const readTarget = () => clamp(scrollY / scrollLen, 0, 1) * MAX
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }
  const setAngle = (deg, smoothly) => {
    const y = clamp(deg / MAX, 0, 1) * scrollLen
    scrollTo({ top: y, behavior: smoothly && !reduce ? 'smooth' : 'auto' })
  }
  addEventListener('scroll', () => { target = readTarget(); kick() }, { passive: true })
  addEventListener('resize', () => { const p = scrollY / scrollLen; size(); scrollTo(0, p * scrollLen); target = readTarget(); kick() })

  let pending = null
  function render(a) {
    const t = a / MAX, e = smooth(t)
    const tilt = lerp(56, 17, e), yaw = lerp(-27, 0, smooth(t / .85)), s = lerp(closedS, openS, e)
    const ty = lerp(narrow ? 0 : 6, narrow ? H * .05 : H * .42 - 20, e)
    rig.style.transform = `translate3d(0, ${ty}px, 0) scale(${s}) rotateX(${-tilt}deg) rotateY(${yaw}deg)`
    lid.style.transform = `rotateX(${a - 90}deg)`
    // frosted to clear as the lid opens
    const f = 1 - smooth((a - 22) / 70)
    const blur = Math.round(f * 24) / 2
    $('winbody').style.filter = blur > .4 ? `blur(${blur}px)` : 'none'
    $('frost').style.setProperty('--wash', f.toFixed(3))
    $('frost').style.display = f < .01 ? 'none' : ''
    $('hint').style.opacity = clamp(1 - a / 10, 0, 1)
    $('cap').style.opacity = clamp(1 - (a - 55) / 25, 0, 1)
    slider.value = Math.round(a); $('angOut').textContent = Math.round(a) + '°'
    toggle.textContent = a > 55 ? ui.close : ui.open
    stickersEl.toggleAttribute('inert', a > 80)
    $('out').style.visibility = a > 60 ? 'hidden' : ''
    if (!live && a >= 62) { live = true; os.classList.add('live') }
    if (narrow) {
      if (!docked && a >= 109) dock(true); else if (docked && a < 100) dock(false)
    } else if (docked) dock(false)
    os.toggleAttribute('inert', !docked && a < 90)
    if (pending && a >= 106) { const id = pending; pending = null; open(id) }
  }
  function dock(on) {
    docked = on
    const keep = $('winbody').scrollTop
    if (on) { close(); document.body.appendChild(os); os.classList.add('docked'); $('dockClose').hidden = false }
    else { display.appendChild(os); os.classList.remove('docked'); $('dockClose').hidden = true }
    $('winbody').scrollTop = keep
  }
  function loop() {
    raf = 0
    cur = cur < 0 || reduce ? target : cur + (target - cur) * .2
    if (Math.abs(target - cur) < .04) cur = target
    render(cur)
    if (cur !== target) kick()
  }
  const q = +new URLSearchParams(location.search).get('a')
  if (q) { scrollTo(0, clamp(q / MAX, 0, 1) * scrollLen) }
  target = readTarget(); cur = target; render(cur); kick()

  // ---------- Controls ----------
  slider.addEventListener('input', () => setAngle(+slider.value, false))
  toggle.addEventListener('click', () => { pending = null; setAngle(target > 55 ? 0 : MAX, true) })
  $('dockClose').addEventListener('click', () => { pending = null; setAngle(0, true) })
  for (const ev of ['wheel', 'touchstart']) addEventListener(ev, () => { pending = null }, { passive: true })
  document.addEventListener('keydown', (e) => {
    if (openId) {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'Tab') {
        const f = [...pv.querySelectorAll('button, a[href]')].filter((x) => x.offsetParent)
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
      }
      return
    }
    pending = null
    if (e.target.matches?.('input, textarea')) return
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('li[data-open]')) { e.preventDefault(); open(e.target.dataset.open); return }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setAngle(clamp(target + (e.key === 'ArrowRight' ? 6 : -6), 0, MAX), false) }
  })

  // ---------- Sticker interactions: hover lift (CSS), drag, slap, click to open the lid ----------
  const capIdle = () => { $('cap').innerHTML = esc(ui.idle) }
  const capFor = (s) => { $('cap').innerHTML = `<b>${esc(s.c.label)}</b> · ${esc(s.c.note)}` }
  const probes = [$('p0'), $('p1'), $('p2')]
  // Screen-space affine of the lid face, so a pointer delta can be turned into lid-space px (works at any tilt)
  const affine = () => {
    probes[0].style.cssText = 'left:0;top:0'; probes[1].style.cssText = `left:${W}px;top:0`; probes[2].style.cssText = `left:0;top:${H}px`
    const [a, b, c] = probes.map((p) => { const r = p.getBoundingClientRect(); return [r.left, r.top] })
    const ax = (b[0] - a[0]) / W, ay = (b[1] - a[1]) / W, bx = (c[0] - a[0]) / H, by = (c[1] - a[1]) / H
    const det = ax * by - bx * ay || 1
    return (dx, dy) => [(by * dx - bx * dy) / det, (-ay * dx + ax * dy) / det]
  }
  let suppress = false
  for (const s of stk) {
    const el = s.el
    el.addEventListener('mouseenter', () => capFor(s)); el.addEventListener('focus', () => capFor(s))
    el.addEventListener('mouseleave', capIdle); el.addEventListener('blur', capIdle)
    el.addEventListener('click', () => {
      if (suppress) { suppress = false; return }
      capFor(s)
      const o = s.c.opens
      if (target >= 106) { if (o) open(o); return }
      if (o) pending = o
      setAngle(MAX, true)
    })
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return
      const toLocal = affine(); let lx = e.clientX, ly = e.clientY, moved = false, tilt = 0, lastT = performance.now()
      const mv = (m) => {
        const [dx, dy] = toLocal(m.clientX - lx, m.clientY - ly)
        if (!moved && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 5) return
        if (!moved) { moved = true; el.setPointerCapture(e.pointerId); el.classList.add('drag'); el.classList.remove('reset'); }
        lx = m.clientX; ly = m.clientY
        s.fx = clamp(s.fx - dx / W, .03, .97); s.fy = clamp(s.fy - dy / H, .04, .96)
        const dt = Math.max(8, performance.now() - lastT); lastT = performance.now()
        tilt = lerp(tilt, clamp(-(dx / dt) * 14 * (s.fx > 0 ? 1 : 1), -16, 16), .35) // rotation follows the drag velocity
        apply(s, tilt)
      }
      const up = () => {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
        if (!moved) return
        suppress = true; setTimeout(() => { suppress = false }, 0)
        el.classList.remove('drag'); apply(s)
        if (!reduce) el.querySelector('.sk').animate([{ transform: 'scale(1.14)' }, { transform: 'scale(.9)', offset: .45 }, { transform: 'scale(1.03)', offset: .75 }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.22,.61,.36,1)' })
      }
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up)
    })
  }
  $('reset').addEventListener('click', () => {
    for (const s of stk) {
      s.fx = s.home.fx; s.fy = s.home.fy; s.r = s.home.r
      s.el.style.setProperty('--d', (s.i * .04) + 's')
      s.el.classList.add('reset'); apply(s)
    }
    setTimeout(() => stk.forEach((s) => s.el.classList.remove('reset')), 900)
  })
})()
