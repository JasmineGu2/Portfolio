// macbook-v4: the website that lives on the laptop screen. Builds from content/*.md (same sources as mocks/cynthia-v1).
// Exposes window.Site once ready. app.js builds the laptop and calls Site.mount(winEl, ui).
window.Site = (() => {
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

  let api = { open() {}, top() {}, close() {} }
  const ready = (async () => {})()

  async function mount(winEl, ui) {
    const [home, mine, overviewsMd] = await Promise.all([window.loadHomeProse('home-mix-d'), get('/content/home-cynthia.md'), get('/content/case-overviews.md')])
    const S = h1s(mine)
    const cards = { ...home.cards }
    for (const [id, c] of Object.entries(kvBlocks(S['Side projects']))) cards[id] = { ...c, image: pub(c.image) }
    for (const [id, path] of Object.entries(kv(S.Thumbs))) if (cards[id]) cards[id].thumb = path
    const overviews = kvBlocks(strip(overviewsMd).split(/\r?\n/))
    const popupText = kv(S.Popup)
    const para = (k) => (S[k] || []).join('\n').trim()

    winEl.innerHTML = `
      <div class="win-bg"></div>
      <div class="win-in">
        <div class="tbar"><i></i><i></i><i></i><span>${esc(ui['window title'])}</span></div>
        <div class="win-body" id="winBody"><div class="site" id="site"></div></div>
      </div>
      <div class="pv" id="pv" hidden><div class="pv-card" role="dialog" aria-modal="true" aria-labelledby="pv-title"><button class="pv-x" aria-label="${esc(ui.close)}">×</button><div id="pv-page"></div></div></div>`
    const site = winEl.querySelector('#site'), body = winEl.querySelector('#winBody'), pv = winEl.querySelector('#pv'), page = winEl.querySelector('#pv-page')

    const recent = kv(S.Recent)
    const recentHtml = (S.Recent || []).map((l) => l.match(/^- (.+)$/)).filter(Boolean).map((m) => {
      const [id, kind, year] = m[1].split('·').map((x) => x.trim()); const c = cards[id] || {}
      return `<li data-open="${esc(id)}" tabindex="0" role="button"><b>${esc(c.title || id)}</b><span class="k">${esc(kind)} · ${esc(year)}</span><small>${esc(c.blurb)}</small></li>`
    }).join('')
    const social = home.links.filter((l) => l.href && l.href !== '#').map((l) => `<li><a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join('')
    const name = para('Name') || home.name
    site.innerHTML = `
      <section class="top">
        <div><h2 class="sig" style="all:unset;display:block;font:400 76px/1 'Mrs Saint Delafield',cursive;height:78px">${esc(name)}</h2>
          ${para('Intro').split(/\n\s*\n/).map((p) => `<p>${inline(p.trim())}</p>`).join('')}
          <ul class="social">${social}</ul></div>
        <aside><h2>${esc(recent.title || '')}</h2><ol class="recent">${recentHtml}</ol></aside>
      </section>
      <nav class="tabs" id="tabs"></nav>
      <div class="grid" id="grid"></div>`

    // tabs + grid
    const tabs = []; let t = null
    for (const l of S.Tabs || []) {
      const h = l.match(/^## (.+)$/); if (h) { t = { name: h[1].trim(), dot: '#888', items: [] }; tabs.push(t); continue }
      const d = t && l.match(/^Dot: (.+)$/); if (d) { t.dot = d[1].trim(); continue }
      const li = t && l.match(/^- (.+)$/); if (li) { const [id, year] = li[1].split('·').map((x) => x.trim()); if (cards[id]) t.items.push({ id, year }) }
    }
    let current = tabs[0]
    const tabsEl = site.querySelector('#tabs'), grid = site.querySelector('#grid')
    const renderTabs = () => { tabsEl.innerHTML = tabs.map((x, i) => `<button style="--c:${esc(x.dot)}" class="${x === current ? 'on' : ''}" data-tab="${i}" aria-pressed="${x === current}">${esc(x.name)}</button>`).join('') }
    const renderGrid = () => {
      grid.innerHTML = current.items.map(({ id, year }) => {
        const c = cards[id]
        const logo = /\.(png|svg)$/.test(c.image || '') && !/poster|cover|still/.test(c.image)
        const img = c.thumb || c.image
        return `<button class="pj" data-open="${esc(id)}"><div class="th">${img ? `<img src="${esc(img)}" alt="" loading="lazy" class="${logo && !c.thumb ? 'contain' : ''}">` : ''}</div><p><b>${esc(c.title)}</b> | ${esc(year)}</p></button>`
      }).join('')
    }
    tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; current = tabs[+b.dataset.tab]; renderTabs(); renderGrid() })
    renderTabs(); renderGrid()

    // case-study markdown (first section = lede, rest = write-up)
    const caseCache = {}
    const loadCase = async (id) => {
      if (id in caseCache) return caseCache[id]
      const md = await get(`/content/${id}-case-study.md`)
      if (!md || !/^# /m.test(md)) return (caseCache[id] = null)
      const out = { title: '', sections: [] }; let sec = null, block = []
      const flush = () => {
        if (!block.length || !sec) { block = []; return }
        const b = block; block = []
        if (b[0].startsWith('- ')) sec.html.push(`<ul>${b.map((x) => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`)
        else if (b[0].startsWith('|') || b[0].startsWith('> ') || b[0].startsWith('### ')) return
        else { sec.html.push(`<p>${inline(b.join(' '))}</p>`); sec.paras.push(b.join(' ')) }
      }
      for (const l of strip(md).split(/\r?\n/)) {
        let m
        if ((m = l.match(/^# (.+)$/))) { out.title = m[1].trim(); continue }
        if ((m = l.match(/^## (.+)$/))) { flush(); sec = { title: m[1].trim(), html: [], paras: [] }; out.sections.push(sec); continue }
        if (/^(Eyebrow|Dek|Meta|TOC): /.test(l)) continue
        if (!l.trim()) { flush(); continue }
        block.push(l)
      }
      flush()
      return (caseCache[id] = out)
    }

    let openId = null, lastFocus = null, token = 0
    const open = async (id) => {
      const c = cards[id]; if (!c) return
      const my = ++token
      if (!openId) lastFocus = document.activeElement
      openId = id
      const cs = await loadCase(id); if (my !== token) return
      const ov = overviews[id] || {}
      const lede = cs ? cs.sections[0].paras.map((p) => `<p>${inline(p)}</p>`).join('') : `<p>${inline(c.blurb)}</p><p>${esc(popupText['write-up soon'])}</p>`
      const scope = (ov.scope || '').split(' · ').filter(Boolean)
      const facts = [['Role', ov.role || c.role], ['Timeline', ov.timeline || c.when], ['Goal', ov.goal]].filter(([, v]) => v)
      const visit = c.link && /^https?:/.test(c.link) ? `<p><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(popupText.visit)} ↗</a></p>` : ''
      const more = cs ? cs.sections.slice(1, 3).map((s) => `<h4>${inline(s.title)}</h4>${s.html.join('')}`).join('') : ''
      page.innerHTML = `<h3 id="pv-title">${esc(c.title)} <span>| ${esc(cs ? cs.title : c.role)}</span></h3>
        <div class="pv-grid"><div>${lede}${visit}${more}</div>
        <aside class="pv-side">${scope.length ? `<h4>${esc(popupText.features)}</h4><ul>${scope.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${facts.length ? `<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}</aside></div>
        ${c.image && !c.video ? `<img src="${esc(c.image)}" alt="">` : ''}`
      pv.hidden = false; pv.scrollTop = 0
      pv.querySelector('.pv-x').focus({ preventScroll: true })
    }
    const close = () => {
      if (!openId) return false
      token++; openId = null; pv.hidden = true; page.innerHTML = ''
      lastFocus?.focus?.({ preventScroll: true }); return true
    }
    pv.addEventListener('click', (e) => { if (e.target === pv || e.target.closest('.pv-x')) close() })
    winEl.addEventListener('click', (e) => { const t = e.target.closest('[data-open]'); if (!t) return; e.preventDefault(); open(t.dataset.open) })
    winEl.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('li[data-open]')) { e.preventDefault(); open(e.target.dataset.open) }
      if (e.key === 'Tab' && openId) { // keep focus inside the popup
        const f = [...pv.querySelectorAll('button, a[href]')]
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
      }
    })
    api = { open, close, isOpen: () => !!openId, top: () => { body.scrollTo({ top: 0 }) }, has: (id) => !!cards[id] }
    return api
  }
  return { mount, get api() { return api } }
})()
