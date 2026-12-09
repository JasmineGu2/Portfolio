// Markup tweaks for work.css, written the way rachelchen.tech writes things (copy: content/work-meta.md):
// - cards read "Title / Status Year"
// - the case-study popup opens with a breadcrumb ("Work / Autodesk"), a sentence-case headline, Role / Timeline / Scope
//   (one per line), then "Overview" and a first-person "My role".
// cynthia-v1/app.js renders the grid and popup; this watches them and rewrites what it needs.
(async () => {
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const strip = (md) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const [metaMd, homeMd] = await Promise.all([get('/content/work-meta.md'), get('/content/home-cynthia.md')])
  const meta = {}, labels = {}; let sec = null, cur = null
  for (const l of strip(metaMd).split(/\r?\n/)) {
    let m
    if ((m = l.match(/^# (.+)$/))) { sec = m[1].trim(); cur = null; continue }
    if ((m = l.match(/^## (.+)$/))) { cur = meta[m[1].trim()] = {}; continue }
    if ((m = l.match(/^([A-Za-z][\w ]*?): (.+)$/))) { if (sec === 'Labels') labels[m[1].toLowerCase()] = m[2].trim(); else if (cur) cur[m[1].toLowerCase()] = m[2].trim() }
  }
  // Which tab each card sits under, for the breadcrumb
  const section = {}; let tab = null, inTabs = false
  for (const l of strip(homeMd).split(/\r?\n/)) {
    if (/^# /.test(l)) { inTabs = /^# Tabs/.test(l); continue }
    if (!inTabs) continue
    let m
    if ((m = l.match(/^## (.+)$/))) tab = m[1].trim()
    else if ((m = l.match(/^- ([^·]+)/)) && tab) section[m[1].trim()] ??= tab
  }

  // ---- Cards: "Title / Status Year"
  const fixCards = (root) => root.querySelectorAll('.pj p:not([data-ok])').forEach((p) => {
    const b = p.querySelector('b'); if (!b) return
    const id = p.closest('[data-open]')?.dataset.open
    const rest = meta[id]?.card || p.textContent.slice(b.textContent.length).replace(/^\s*\|\s*/, '').trim()
    p.dataset.ok = '1'
    p.innerHTML = ''; p.append(b)
    if (rest) p.insertAdjacentHTML('beforeend', `<span class="sl">/</span><span class="st">${esc(rest)}</span>`)
  })

  // ---- Popup header
  const fixPopup = (page) => {
    const cin = page.querySelector('.pv-cin'); if (!cin || cin.dataset.ok) return
    const id = decodeURIComponent(location.hash.slice(1)), m = meta[id]; if (!m) return
    cin.dataset.ok = '1'
    const title = cin.querySelector('.pv-title'), head = cin.querySelector('.pv-head'), lede = cin.querySelector('.pv-lede')
    const name = title.childNodes[0]?.textContent.trim() || ''
    title.outerHTML = `<p class="rc-crumb">${esc(section[id] || 'Work')} <span>/</span> ${esc(name)}</p><h2 class="pv-title rc-h" id="pv-title">${esc(m.headline || name)}</h2>`
    const field = (k, v) => v ? `<div><dt>${esc(labels[k] || k)}</dt>${v.split(' · ').map((x) => `<dd>${esc(x)}</dd>`).join('')}</div>` : ''
    const metaHtml = `<dl class="rc-meta">${field('role', m.role)}${field('timeline', m.timeline)}${field('scope', m.scope)}</dl>`
    const links = lede?.querySelector('.pv-links')?.outerHTML || ''
    lede?.querySelector('.pv-links')?.remove()
    head.outerHTML = `${metaHtml}<section class="rc-sec"><h3>${esc(labels.overview)}</h3>${lede ? lede.innerHTML : ''}${links}</section>
      ${m['my role'] ? `<section class="rc-sec"><h3>${esc(labels['my role'])}</h3><p>${esc(m['my role'])}</p></section>` : ''}`
  }

  const start = () => {
    const grid = document.getElementById('grid'), page = document.getElementById('pv-page')
    if (grid) { fixCards(grid); new MutationObserver(() => fixCards(grid)).observe(grid, { childList: true }) }
    if (page) { fixPopup(page); new MutationObserver(() => fixPopup(page)).observe(page, { childList: true }) }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start()
})()
