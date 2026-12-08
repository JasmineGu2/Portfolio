// macbook-v5: stickers are the menu. Builds everything from content/ markdown. Serve the repo root and open /mocks/macbook-v5/.
// ?open=<sticker id> opens the lid on load (used for screenshots).
(async () => {
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const pub = (p) => (p && p.startsWith('/') ? '/public' + p : p)
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const inline = (s) => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2" data-open="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  const h1s = (md) => { const o = {}; let c = null; for (const l of strip(md).split(/\r?\n/)) { const m = l.match(/^# (.+)$/); if (m) { c = m[1].trim(); o[c] = []; continue } if (c) o[c].push(l) } return o }
  const kvBlocks = (lines) => { const o = {}; let id = null; for (const l of lines || []) { const h = l.match(/^## (.+)$/); if (h) { id = h[1].trim(); o[id] = { id }; continue } const kv = id && l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (kv) o[id][kv[1].toLowerCase()] = kv[2].trim() } return o }
  const kv = (lines) => { const o = {}; for (const l of lines || []) { const m = l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (m) o[m[1].toLowerCase()] = m[2].trim() } return o }

  const [home, mine, overviewsMd, stickersMd, uiMd] = await Promise.all([
    window.loadHomeProse('home-mix-d'), get('/content/home-cynthia.md'), get('/content/case-overviews.md'),
    get('/content/macbook-stickers.md'), get('/content/macbook-v5.md')])
  const S = h1s(mine)
  const cards = { ...home.cards }
  for (const [id, c] of Object.entries(kvBlocks(S['Side projects']))) cards[id] = { ...c, image: pub(c.image) }
  const overviews = kvBlocks(strip(overviewsMd).split(/\r?\n/))
  const popupText = kv(S.Popup)
  const ui = kv(h1s(uiMd).UI)
  const para = (k) => (S[k] || []).join('\n').trim()
  const stickers = Object.values(kvBlocks(strip(stickersMd).split(/\r?\n/).map((l) => (/^## /.test(l) ? l : l))))

  const $ = (id) => document.getElementById(id)
  const root = document.documentElement
  const W = 960, H = 670
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const phone = () => matchMedia('(max-width: 600px)').matches

  // ---- Static text
  const name = para('Name') || home.name
  $('sig').textContent = name
  $('mb-name').textContent = name
  $('mark').textContent = name.charAt(0).toLowerCase()
  $('hint').textContent = ui.hint || ''
  $('close').textContent = ui.close || ''
  const introParas = para('Intro').split(/\n\s*\n/)
  // One line for a skimmer: the first two sentences of the intro
  $('line').textContent = (introParas[0].match(/^.+?\.\s.+?\./) || [introParas[0]])[0].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
  const tick = () => { $('clock').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) }
  tick(); setInterval(tick, 20000)

  // ---- Sticker art. Each is the drawing only; the #die filter adds the white die-cut border.
  const star = (() => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 19 : 41; p.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (53 + r * Math.sin(a)).toFixed(1)) } return p.join(' ') })()
  const art = {
    'ship-it': `<polygon points="${star}" fill="#f6c63f" stroke="#e2a921" stroke-width="2" stroke-linejoin="round"/><text x="50" y="58" text-anchor="middle" transform="rotate(-10 50 54)" font-family="Mrs Saint Delafield, cursive" font-size="19" fill="#7a5410">ship it</text>`,
    nfc: `<rect x="12" y="12" width="76" height="76" rx="19" fill="#e8b94a" stroke="#c99a2e" stroke-width="2"/><rect x="20" y="20" width="60" height="60" rx="13" fill="none" stroke="#f6dc94" stroke-width="2"/><g fill="none" stroke="#6f4f0e" stroke-width="4.5" stroke-linecap="round"><path d="M38 40q7 10 0 20"/><path d="M47 33q13 17 0 34"/><path d="M56 26q19 24 0 48"/></g>`,
    catan: `<polygon points="50,8 87,29 87,71 50,92 13,71 13,29" fill="#efcf63" stroke="#d3ac38" stroke-width="2" stroke-linejoin="round"/><g stroke="#c79b2b" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M26 66q2-12 0-24M32 68q2-10 0-20M72 66q-2-12 0-24M66 68q-2-10 0-20"/></g><circle cx="50" cy="50" r="15" fill="#fbf1d2" stroke="#b78d26" stroke-width="2"/><text x="50" y="56" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="17" fill="#8a2f23">8</text>`,
    poker: `<circle cx="50" cy="50" r="40" fill="#d4443c"/><circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="10.7 10.7"/><circle cx="50" cy="50" r="27" fill="#d4443c" stroke="#fff" stroke-width="2.5"/><circle cx="50" cy="50" r="19" fill="none" stroke="#f3a9a4" stroke-width="2" stroke-dasharray="3 4"/>`,
    plane: `<path d="M8 84C20 60 30 86 42 66" fill="none" stroke="#1d3b73" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/><polygon points="26 48 90 12 62 88 49 62" fill="#243f78"/><polygon points="49 62 90 12 36 54" fill="#142a5c"/><polygon points="49 62 56 78 62 88" fill="#34508f"/>`,
    thrift: `<path d="M50 28C46 4 86 2 84 22" fill="none" stroke="#8a6a3d" stroke-width="2.5" stroke-linecap="round"/><polygon points="34,26 66,26 78,38 78,90 22,90 22,38" fill="#d2a96f" stroke="#b58649" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="38" r="5" fill="#f5eedf" stroke="#a97f47" stroke-width="1.8"/><path d="M32 58h36M32 68h26M32 78h30" stroke="#8b6a3a" stroke-width="2.6" stroke-linecap="round"/>`,
    headphones: `<path d="M23 60V48a27 27 0 0 1 54 0v12" fill="none" stroke="#f0a1bf" stroke-width="8" stroke-linecap="round"/><rect x="13" y="52" width="20" height="32" rx="9" fill="#f7bdd4" stroke="#e58fb1" stroke-width="2"/><rect x="67" y="52" width="20" height="32" rx="9" fill="#f7bdd4" stroke="#e58fb1" stroke-width="2"/><rect x="26" y="58" width="9" height="20" rx="4.5" fill="#e58fb1"/><rect x="65" y="58" width="9" height="20" rx="4.5" fill="#e58fb1"/>`,
    badge: `<rect x="12" y="12" width="76" height="76" rx="20" fill="#0e3b8f"/><text x="50" y="62" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="34" fill="#fff" letter-spacing="-1">jg</text>`,
  }
  // Position (centre, % of the lid), size (% of lid width) and tilt
  const place = {
    badge: [21, 24, 13.5, -6], 'ship-it': [72, 21, 17, 8], plane: [86, 50, 13, 10], nfc: [79, 79, 14, -8],
    poker: [51, 83, 12, 5], thrift: [22, 79, 13, -10], headphones: [11, 52, 14, -5], catan: [47, 15, 14.5, 4],
  }
  const svgOf = (id, cls) => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#die)">${art[id] || ''}</g></svg>`

  const wrap = $('stickers')
  wrap.innerHTML = stickers.filter((s) => art[s.id]).map((s) => {
    const [x, y, w, r] = place[s.id] || [50, 50, 12, 0]
    return `<div class="sw${x > 70 ? ' left' : ''}" style="left:${x}%;top:${y}%;width:${w}%;aspect-ratio:1;--r:${r}deg">
      <button class="stk" data-sticker="${esc(s.id)}" aria-label="${esc(s.label)}">${svgOf(s.id, 'full')}${svgOf(s.id, 'cut')}<span class="flap"></span></button>
      <span class="lab" aria-hidden="true">${esc(s.label)}</span></div>`
  }).join('')
  $('dock').innerHTML = stickers.filter((s) => art[s.id]).map((s) =>
    `<button data-sticker="${esc(s.id)}" aria-label="${esc(s.label)}" title="${esc(s.label)}">${svgOf(s.id, 'ic')}</button>`).join('')

  // ---- Case-study markdown (same rules as cynthia-v1)
  const caseCache = {}
  const loadCase = async (id) => {
    if (id in caseCache) return caseCache[id]
    const md = /^\/work\//.test(cards[id]?.link || '') ? await get(`/content/${id}-case-study.md`) : ''
    if (!md || !/^# /m.test(md)) return (caseCache[id] = null)
    const out = { title: '', sections: [] }
    let sec = null, block = []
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

  // ---- Window bodies
  const windowHtml = (title, body) => `<div class="win" role="dialog" aria-label="${esc(title)}"><div class="win-bar"><i></i><i></i><i></i><span>${esc(title)}</span></div><div class="win-body" id="win-body" tabindex="-1">${body}</div></div>`
  const cardBody = async (id) => {
    const c = cards[id]; if (!c) return ['', '']
    const cs = await loadCase(id), ov = overviews[id] || {}
    const lede = cs ? cs.sections[0].paras.map((p) => `<p>${inline(p)}</p>`).join('') : `<p>${inline(c.blurb)}</p>`
    const scope = (ov.scope || '').split(' · ').filter(Boolean)
    const facts = [['Role', ov.role || c.role], ['Timeline', ov.timeline || c.when], ['Goal', ov.goal]].filter(([, v]) => v)
    const media = c.image ? `<figure class="media" style="margin-left:0;margin-right:0"><img src="${esc(c.image)}" alt=""></figure>` : ''
    const write = cs ? cs.sections.slice(1).map((s) => `<section><h3>${inline(s.title)}</h3>${s.html.join('')}</section>`).join('') : `<p class="soon">${esc(popupText['write-up soon'])}</p>`
    return [c.title, `<h2>${esc(c.title)} <span>| ${esc(cs ? cs.title : c.role)}</span></h2>
      <div class="head"><div>${lede}</div><aside class="side">
        ${scope.length ? `<h4>${esc(popupText.features)}</h4><ul>${scope.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}</aside></div>
      ${media}<div class="write">${write}</div>`]
  }
  // Which words of the intro belong to each sticker (matching only; the words themselves come from the markdown)
  const hl = { catan: /Catan \(very competitively\)/, poker: /poker club/, plane: /traveling \(not vacationing, there's a difference\)/, headphones: /Hip Hop Western/, badge: /^Hi, I'm Jasmine\./ }
  const aboutBody = (s) => {
    let html = introParas.map((p) => inline(p.trim())).map((h) => `<p>${h}</p>`)
    const re = hl[s.id]
    if (re) html = html.map((h) => h.replace(new RegExp(re.source.replace(/'/g, "(?:'|&#39;)?"), 'i'), (m) => `<mark>${m}</mark>`))
    return [name, `<p class="w-name">${esc(name)}</p><p class="note-hl"><small>${esc(s.label)}</small>${esc(s.note)}</p>${html.join('')}`]
  }

  // ---- Camera: closed is top-down; open tilts the camera and swings the lid until the screen faces you
  const lidEl = $('lid'), world = $('world'), stage = $('stage'), closeBtn = $('close'), caption = $('caption'), sheet = $('sheet'), body = document.body
  let s0 = 1, ty0 = 0, s1 = 1, ty1 = 0, isOpen = false, cur = null, lastFocus = null, token = 0
  const closedT = () => `translateY(${ty0}px) scale(${s0}) rotateX(0deg)`
  const openT = () => `translateY(${ty1}px) scale(${s1}) rotateX(72deg)`
  const layout = () => {
    const vw = innerWidth, vh = innerHeight, capH = caption.offsetHeight + 12
    const availH = vh - capH - 8
    s0 = Math.min(vw * (phone() ? .94 : .8) / W, availH * .9 / H)
    ty0 = 8 + (availH - H * s0) / 2
    s1 = Math.min(vw * .94 / W, vh * .74 / (.951 * H))
    ty1 = vh * (phone() ? .36 : .45) + .4755 * H * s1
    lidEl.style.setProperty('--inv', 1 / s0)
    world.style.transform = isOpen ? openT() : closedT()
  }
  const noAnim = (fn) => { world.style.transition = 'none'; lidEl.style.transition = 'none'; fn(); void world.offsetWidth; world.style.transition = ''; lidEl.style.transition = '' }

  const show = async (target, sticker) => {
    const my = ++token
    let r
    if (target.card) r = await cardBody(target.card)
    else r = aboutBody(sticker)
    if (my !== token || !r[1]) return
    const host = phone() ? sheet : $('desk')
    ;(phone() ? $('desk') : sheet).innerHTML = ''
    host.innerHTML = windowHtml(r[0], r[1])
    if (phone()) sheet.classList.add('on')
    document.querySelectorAll('#dock button').forEach((b) => b.classList.toggle('on', b.dataset.sticker === cur))
  }
  const open = (stickerId, from) => {
    const s = stickers.find((x) => x.id === stickerId); if (!s) return
    if (!isOpen) lastFocus = from || document.activeElement
    cur = stickerId
    const t = s.opens === 'about' || !s.opens ? { about: true } : { card: s.opens }
    show(t, s)
    if (!isOpen) {
      isOpen = true
      lidEl.classList.remove('flat')
      body.classList.add('is-open')
      world.style.transform = openT()
      lidEl.style.transform = 'translateZ(7px) rotateX(108deg)'
      $('stickers').inert = true
      closeBtn.inert = false
      closeBtn.focus({ preventScroll: true })
    }
  }
  const close = () => {
    if (!isOpen) return
    token++
    isOpen = false
    body.classList.remove('is-open')
    sheet.classList.remove('on')
    world.style.transform = closedT()
    lidEl.style.transform = 'translateZ(7px) rotateX(0deg)'
    $('stickers').inert = false
    closeBtn.inert = true
    history.replaceState(null, '', location.pathname + location.search)
    lastFocus?.focus?.({ preventScroll: true })
  }

  wrap.addEventListener('click', (e) => { const b = e.target.closest('[data-sticker]'); if (b) open(b.dataset.sticker, b) })
  $('dock').addEventListener('click', (e) => { const b = e.target.closest('[data-sticker]'); if (b) open(b.dataset.sticker) })
  closeBtn.addEventListener('click', close)
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.win [data-open]'); if (!t) return
    e.preventDefault(); show({ card: t.dataset.open })
  })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
  // Closed and at rest the lid is flat so pointer hits reach the stickers (Chrome loses them inside a preserve-3d lid)
  world.addEventListener('transitionend', (e) => { if (e.target === world && e.propertyName === 'transform' && !isOpen) lidEl.classList.add('flat') })
  addEventListener('resize', () => noAnim(layout))

  lidEl.classList.add('flat')
  noAnim(layout)
  const first = new URLSearchParams(location.search).get('open')
  if (first) noAnim(() => open(first))
  if (document.fonts) document.fonts.ready.then(() => layout())
})()
