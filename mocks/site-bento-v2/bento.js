// site-bento-v1: a calm intro + bento grid. Copy: content/site-bento.md; name: content/home-cynthia.md (# Name);
// links: content/home-prose.md (# Links). Layout borrows the structure of a bento personal site, nothing else.
;(async () => {
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const [copy, home, prose] = await Promise.all([get('/content/site-bento.md'), get('/content/home-cynthia.md'), get('/content/home-prose.md')])
  const strip = (s) => s.replace(/^---[\s\S]*?\n---\s*/, '').replace(/<!--[\s\S]*?-->/g, '')
  const section = (md, name) => (strip(md).split(new RegExp('^# ' + name + '\\s*$', 'm'))[1] || '').split(/^# /m)[0].trim()
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e }
  const $ = (id) => document.getElementById(id)

  // Name: pill + small signature
  const name = section(home, 'Name').split('\n')[0].trim()
  $('name').textContent = name; $('sig').textContent = name; document.title = name
  // The signature only shows once its script font is in (no flash of a plain italic)
  document.fonts.load("54px 'Mrs Saint Delafield'", name).then(() => $('sig').classList.add('in'), () => {})

  // Nav words
  for (const l of section(copy, 'Nav').split('\n')) {
    const m = l.match(/^- (.+?) · (#\S+)/); if (!m) continue
    const a = el('a', '', esc(m[1])); a.href = m[2]; $('nav').append(a)
  }
  // Social links (skip placeholders)
  for (const l of section(prose, 'Links').split('\n')) {
    const m = l.match(/^- \[(.+?)\]\((.+?)\)/); if (!m || m[2] === '#') continue
    const a = el('a', '', esc(m[1])); a.href = m[2]
    if (/^https?:/.test(m[2])) { a.target = '_blank'; a.rel = 'noopener' }
    $('social').append(a)
  }

  // Intro: **bold** dark, the rest light grey; emoji kept small; "digital garden" dotted
  const emoji = /(\p{Extended_Pictographic}️?)/gu
  for (const para of section(copy, 'Intro').split(/\n\s*\n/)) {
    let h = esc(para.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    h = h.replace(/digital garden/, '<span class="garden">digital garden</span>').replace(emoji, '<span class="emoji" aria-hidden="true">$1</span>')
    $('intro').append(el('p', '', h))
  }

  // Cards
  const cards = []
  for (const block of section(copy, 'Cards').split(/^## /m).slice(1)) {
    const [id, ...lines] = block.split('\n'); const c = { id: id.trim(), items: [] }
    for (const l of lines) {
      let m
      if ((m = l.match(/^(\w+):\s?(.*)$/))) c[m[1].toLowerCase()] = m[2].trim()
      else if ((m = l.match(/^- (.+)$/))) c.items.push(m[1].trim())
    }
    cards.push(c)
  }
  const enc = (p) => p.split('/').map(encodeURIComponent).join('/')
  const img = (src, alt, lazy) => `<img src="${enc(src)}" alt="${esc(alt || '')}"${lazy ? ' loading="lazy"' : ''} decoding="async">`
  // Laptop lid stickers: logo art from public/work (decorative; the card's alt describes the whole lid)
  const stickers = [
    ['/public/work/logos/autodesk-square.png', '', 8, 12, -8], ['/public/work/hack-western.png', 'round', 38, 8, 6],
    ['/public/work/logos/tesla-square.png', '', 70, 14, 10], ['/public/work/omers.svg', 'bar', 12, 60, -4],
    ['/public/work/stealth-startup.png', 'round', 52, 52, -10], ['/public/work/logos/intuit-square.png', '', 74, 58, 7],
  ]
  for (const c of cards) {
    const link = c.link
    const card = el(link ? 'a' : 'article', `card ${c.kind || ''}${c.wide === 'yes' ? ' wide' : ''}`)
    card.id = c.id
    if (link) { card.href = link; card.setAttribute('aria-label', (c.label || '').replace(' · ', ': ')) }
    const [sec, nm] = (c.label || '').split(' · ')
    let art = ''
    if (c.kind === 'laptop') art = `<div class="lid" role="img" aria-label="${esc(c.alt || '')}">${stickers.map(([s, k, x, y, r]) =>
      `<img class="sticker ${k}" src="${enc(s)}" alt="" style="left:${x}%;top:${y}%;transform:rotate(${r}deg)">`).join('')}</div>`
    else if (c.kind === 'reading') art = `<ol>${c.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`
    else if (c.image) art = img(c.image, c.alt, c.place === 'below')
    card.innerHTML = `<span class="label">${esc(sec || '')}${nm ? `<span class="sep">·</span>${esc(nm)}` : ''}</span>` +
      (link ? '<span class="arrow" aria-hidden="true">↗</span>' : '') +
      `<div class="art">${art}</div>` + (c.caption ? `<span class="caption">${esc(c.caption)}</span>` : '')
    $(c.place === 'below' ? 'grid-below' : 'grid-top').append(card)
  }
})()
