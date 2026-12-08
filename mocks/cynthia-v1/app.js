// cynthia-v1: builds the page from content/ markdown. Serve the repo root and open /mocks/cynthia-v1/.
(async () => {
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const pub = (p) => (p && p.startsWith('/') ? '/public' + p : p)
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const inline = (s) => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2" data-open="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  // Split a file into `# Heading` sections (lines kept raw)
  const h1s = (md) => { const o = {}; let c = null; for (const l of strip(md).split(/\r?\n/)) { const m = l.match(/^# (.+)$/); if (m) { c = m[1].trim(); o[c] = []; continue } if (c) o[c].push(l) } return o }
  // `## id` blocks of `Key: value` lines
  const kvBlocks = (lines) => { const o = {}; let id = null; for (const l of lines || []) { const h = l.match(/^## (.+)$/); if (h) { id = h[1].trim(); o[id] = { id }; continue } const kv = id && l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (kv) o[id][kv[1].toLowerCase()] = kv[2].trim() } return o }
  const kv = (lines) => { const o = {}; for (const l of lines || []) { const m = l.match(/^([\w-]+(?: [\w-]+)?): (.+)$/); if (m) o[m[1].toLowerCase()] = m[2].trim() } return o }

  const [home, mine, overviewsMd] = await Promise.all([
    window.loadHomeProse('home-mix-d'), get('/content/home-cynthia.md'), get('/content/case-overviews.md')])
  const S = h1s(mine)
  const cards = { ...home.cards }
  for (const [id, c] of Object.entries(kvBlocks(S['Side projects']))) cards[id] = { ...c, image: pub(c.image) }
  for (const [id, path] of Object.entries(kv(S.Thumbs))) if (cards[id]) cards[id].thumb = path
  const overviews = kvBlocks(strip(overviewsMd).split(/\r?\n/))
  const popupText = kv(S.Popup)
  const para = (k) => (S[k] || []).join('\n').trim()

  // ---- Corner: clock + theme
  const clock = document.getElementById('clock')
  const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }) }
  tick(); setInterval(tick, 1000)
  document.getElementById('theme').onclick = () => {
    const dark = document.documentElement.classList.toggle('dark')
    try { localStorage.setItem('cv1-theme', dark ? 'dark' : 'light') } catch (e) {}
  }

  // ---- Motif placeholder, name, intro, social
  document.getElementById('motif-label').textContent = para('Motif')
  const name = para('Name') || home.name
  document.querySelector('#sig .name').textContent = name
  document.getElementById('sig').setAttribute('aria-label', name)
  document.getElementById('intro').innerHTML = para('Intro').split(/\n\s*\n/).map((p, i) =>
    `<p class="intro fade" style="animation-delay:${1.6 + i * .15}s">${inline(p.trim())}</p>`).join('')
  const icons = {
    GitHub: '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    Resume: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    Email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  }
  document.getElementById('social').innerHTML = home.links.filter((l) => l.href && l.href !== '#').map((l, i) =>
    `<li class="fade" style="animation-delay:${1.9 + i * .06}s"><a href="${esc(l.href)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[l.label] || icons.Resume}</svg>${esc(l.label)}</a></li>`).join('')

  // ---- Most recently
  const recent = kv(S.Recent)
  document.getElementById('recent-title').textContent = recent.title || ''
  document.getElementById('recent-title').classList.add('fade')
  document.getElementById('recent-title').style.animationDelay = '1.7s'
  document.getElementById('recent').innerHTML = (S.Recent || []).map((l) => l.match(/^- (.+)$/)).filter(Boolean).map((m, i) => {
    const [id, kind, year] = m[1].split('·').map((x) => x.trim()); const c = cards[id] || {}
    return `<li class="fade" style="animation-delay:${1.8 + i * .08}s" data-open="${esc(id)}" tabindex="0" role="button"><b>${esc(c.title || id)}</b><span class="k">${esc(kind)}</span><span class="y">${esc(year)}</span><small>${esc(c.blurb)}</small></li>`
  }).join('')

  // ---- Tabs + grid
  const tabs = []
  let t = null
  for (const l of S.Tabs || []) {
    const h = l.match(/^## (.+)$/); if (h) { t = { name: h[1].trim(), dot: '#888', items: [] }; tabs.push(t); continue }
    const d = t && l.match(/^Dot: (.+)$/); if (d) { t.dot = d[1].trim(); continue }
    const li = t && l.match(/^- (.+)$/); if (li) { const [id, year] = li[1].split('·').map((x) => x.trim()); if (cards[id]) t.items.push({ id, year }) }
  }
  let current = tabs[+new URLSearchParams(location.search).get('tab') || 0] || tabs[0]
  const tabsEl = document.getElementById('tabs'), grid = document.getElementById('grid')
  const renderTabs = () => {
    tabsEl.innerHTML = tabs.map((x, i) => `<button style="--c:${esc(x.dot)}" class="${x === current ? 'on' : ''}" data-tab="${i}" aria-pressed="${x === current}">${esc(x.name)}</button>`).join('')
  }
  const renderGrid = () => {
    grid.innerHTML = current.items.map(({ id, year }, i) => {
      const c = cards[id]
      const logo = /\.(png|svg)$/.test(c.image || '') && !/poster|cover|still/.test(c.image)
      const media = c.video
        ? `<video muted loop playsinline preload="none" poster="${esc(c.thumb || c.image)}" src="${esc(c.video)}"></video>`
        : c.image ? `<img src="${esc(c.image)}" alt="" loading="lazy" class="${logo ? 'contain' : ''}">` : ''
      return `<button class="pj" style="animation-delay:${i * .05}s" data-open="${esc(id)}"><div class="th">${media}</div><p><b>${esc(c.title)}</b> | ${esc(year)}</p></button>`
    }).join('')
  }
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; current = tabs[+b.dataset.tab]; renderTabs(); renderGrid() })
  grid.addEventListener('mouseover', (e) => { const v = e.target.closest('.pj')?.querySelector('video'); if (v) v.play().catch(() => {}) })
  grid.addEventListener('mouseout', (e) => { const p = e.target.closest('.pj'); if (p && !p.contains(e.relatedTarget)) p.querySelector('video')?.pause() })
  renderTabs(); renderGrid()

  // ---- Case-study markdown (same rules as lib/portfolio/case-studies/markdown.ts)
  const caseCache = {}
  const loadCase = async (id) => {
    if (id in caseCache) return caseCache[id]
    const md = await get(`/content/${id}-case-study.md`)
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
    for (const l of strip(md).split(/\r?\n/)) {
      let m
      if ((m = l.match(/^# (.+)$/))) { out.title = m[1].trim(); continue }
      if ((m = l.match(/^## (.+)$/))) { flush(); sec = { title: m[1].trim(), html: [], paras: [] }; out.sections.push(sec); continue }
      if (/^(Eyebrow|Dek|Meta|TOC): /.test(l)) continue
      if (!l.trim()) { flush(); continue }
      // Blocks of a different kind start a new block (a list right after a paragraph, a heading, etc.)
      const kind = (x) => (x.startsWith('|') ? 't' : x.startsWith('- ') ? 'l' : x.startsWith('> ') ? 'q' : x.startsWith('### ') ? 'h' : 'p')
      if (block.length && (kind(l) !== kind(block[0]) || kind(l) === 'h')) flush()
      block.push(l)
    }
    flush()
    return (caseCache[id] = out)
  }

  // ---- Popup
  const pv = document.getElementById('pv'), page = document.getElementById('pv-page'), more = document.getElementById('pv-more')
  let openId = null, lastFocus = null
  const order = () => (current.items.some((x) => x.id === openId) ? current.items : tabs.flatMap((x) => x.items)).map((x) => x.id)
  const open = async (id, fromHash) => {
    const c = cards[id]; if (!c) return
    if (!openId) lastFocus = document.activeElement
    openId = id
    const cs = await loadCase(id), ov = overviews[id] || {}
    const lede = cs ? cs.sections[0].paras.map((p) => `<p>${inline(p)}</p>`).join('') : `<p>${inline(c.blurb)}</p><p class="pv-soon">${esc(popupText['write-up soon'])}</p>`
    const scope = (ov.scope || '').split(' · ').filter(Boolean)
    const facts = [['Role', ov.role || c.role], ['Timeline', ov.timeline || c.when], ['Goal', ov.goal]].filter(([, v]) => v)
    const visit = c.link && /^https?:/.test(c.link) ? `<p class="pv-links"><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(popupText.visit)} ↗</a></p>` : ''
    const media = c.video
      ? `<figure class="pv-media"><div class="frame"><div class="pv-chrome"><i></i><i></i><i></i></div><video src="${esc(c.video)}" poster="${esc(c.image)}" muted loop playsinline autoplay></video></div></figure>`
      : c.image ? `<figure class="pv-media"><div class="frame"><div class="pv-chrome"><i></i><i></i><i></i></div><img src="${esc(c.image)}" alt=""></div></figure>` : ''
    const write = cs ? cs.sections.slice(1).map((s) => `<section><h3>${inline(s.title)}</h3>${s.html.join('')}</section>`).join('')
      : ''
    page.innerHTML = `<div class="pv-cin">
      <h2 class="pv-title" id="pv-title">${esc(c.title)} <span>| ${esc(cs ? cs.title : c.role)}</span></h2>
      <div class="pv-head">
        <div class="pv-lede">${lede}${visit}</div>
        <aside class="pv-side">
          ${scope.length ? `<h4>${esc(popupText.features)}</h4><ul>${scope.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          ${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
        </aside>
      </div>
      ${media}
      <div class="pv-write">${write}</div>
    </div>`
    page.scrollTop = 0
    more.textContent = popupText.scroll || ''
    pv.hidden = false; document.body.classList.add('locked')
    requestAnimationFrame(updateMore)
    if (!fromHash) history.replaceState(null, '', '#' + id)
    pv.querySelector('.pv-x').focus({ preventScroll: true })
  }
  const close = () => {
    if (!openId) return
    openId = null; pv.hidden = true; page.innerHTML = ''; document.body.classList.remove('locked')
    history.replaceState(null, '', location.pathname + location.search)
    lastFocus?.focus?.({ preventScroll: true })
  }
  const step = (d) => { const o = order(); const i = o.indexOf(openId); open(o[(i + d + o.length) % o.length]) }
  const updateMore = () => more.classList.toggle('gone', page.scrollHeight - page.scrollTop - page.clientHeight < 40)
  page.addEventListener('scroll', updateMore, { passive: true })
  document.getElementById('pv-prev').onclick = () => step(-1)
  document.getElementById('pv-next').onclick = () => step(1)
  pv.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close() })
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open]'); if (!t) return
    e.preventDefault(); open(t.dataset.open)
  })
  document.addEventListener('keydown', (e) => {
    if (openId) {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'Tab') { // keep focus inside the popup
        const f = [...pv.querySelectorAll('button, a[href]')].filter((x) => x.offsetParent)
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
      }
    } else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('li[data-open]')) { e.preventDefault(); open(e.target.dataset.open) }
  })
  const fromHash = decodeURIComponent(location.hash.slice(1))
  if (cards[fromHash]) open(fromHash, true)
})()
