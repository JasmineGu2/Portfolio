// Shared by mocks/home-v1..v4. Reads content/home-prose.md and returns plain data.
// Serve the repo root (e.g. `npx serve .` or `python -m http.server`) and open /mocks/home-vN/.
// Image paths in the markdown are public/ paths, so they get a /public prefix here.
// Optional `mix`: the name of a content/home-mix-*.md file (the messaging mocks, v9+). Every `#` section in it replaces the
// same section of home-prose.md, except `# Cards`, whose cards are added to (or replace) the base cards one by one.
window.loadHomeProse = async function loadHomeProse(mix) {
  const parse = (md) => {
    const body = md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
    const out = {}
    let cur = null
    for (const line of body.split(/\r?\n/)) {
      const h1 = line.match(/^# (.+)$/)
      if (h1) { cur = h1[1].trim(); out[cur] = []; continue }
      if (cur) out[cur].push(line)
    }
    return out
  }
  const sections = parse(await (await fetch('/content/home-prose.md')).text())
  // `mix` can be one file name or a list (applied in order, later files win), e.g. ['home-mix-ascii', 'home-mix-m']
  for (const m of [].concat(mix || [])) {
    const over = parse(await (await fetch('/content/' + m + '.md')).text())
    for (const [k, v] of Object.entries(over)) sections[k] = k === 'Cards' ? [...(sections.Cards || []), ...v] : v
  }
  const text = (k) => (sections[k] || []).join('\n').trim()
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const pub = (p) => (p && p.startsWith('/') ? '/public' + p : p)

  const intro = text('Intro').split(/\n\s*\n/).filter(Boolean).map((p) =>
    esc(p.trim()).replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2" data-id="$2">$1</a>')
  )
  const links = (sections.Links || [])
    .map((l) => l.match(/^- \[([^\]]+)\]\(([^)]+)\)/))
    .filter(Boolean)
    .map(([, label, href]) => ({ label, href: href.startsWith('/') ? pub(href) : href }))

  const cards = {}
  let id = null
  for (const line of sections.Cards || []) {
    const h2 = line.match(/^## (.+)$/)
    if (h2) { id = h2[1].trim(); cards[id] = { id }; continue }
    const kv = id && line.match(/^(\w+): (.+)$/)
    if (kv) cards[id][kv[1].toLowerCase()] = kv[2].trim()
  }
  for (const c of Object.values(cards)) {
    c.image = pub(c.image)
    c.video = pub(c.video)
    if (c.link && c.link.startsWith('/')) c.link = c.link // site route; mocks just show it
  }
  // `# Panel`: Label / Show lines for what the preview card shows before you hover anything (v9+)
  const panel = {}
  for (const line of sections.Panel || []) { const kv = line.match(/^(\w+): (.+)$/); if (kv) panel[kv[1].toLowerCase()] = kv[2].trim() }
  if (panel.show) panel.show = panel.show.split(',').map((x) => x.trim())
  // Title + bullet list sections: `# Currently` (v17+) and `# Highlights` (v19+). A Title line, then `- ` items;
  // external [text](https://...) links become real links.
  const list = (k) => {
    const out = { title: '', items: [] }
    for (const line of sections[k] || []) {
      const t = line.match(/^Title: (.+)$/)
      if (t) { out.title = t[1].trim(); continue }
      const li = line.match(/^- (.+)$/)
      if (li) out.items.push(esc(li[1].trim()).replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>'))
    }
    return out
  }
  const currently = list('Currently'), highlights = list('Highlights')
  // `# Recs` (v18+): Key: value lines for the "leave me a rec" note; Countries and Kinds are comma lists
  const recs = {}
  for (const line of sections.Recs || []) { const kv = line.match(/^(\w+): (.+)$/); if (kv) recs[kv[1].toLowerCase()] = kv[2].trim() }
  for (const k of ['countries', 'kinds']) if (recs[k]) recs[k] = recs[k].split(',').map((x) => x.trim())
  // `# Chrome` (v20+): Key: value lines for window titles and the status bar
  const chrome = {}
  for (const line of sections.Chrome || []) { const kv = line.match(/^(\w+): (.+)$/); if (kv) chrome[kv[1].toLowerCase()] = kv[2].trim() }
  // `# Experience` (v21+): Title / Hint lines, then `- year · card id · role` rows (role defaults to the card's)
  const experience = { title: '', hint: '', rows: [] }
  for (const line of sections.Experience || []) {
    const kv = line.match(/^(Title|Hint): (.+)$/)
    if (kv) { experience[kv[1].toLowerCase()] = kv[2].trim(); continue }
    const li = line.match(/^- (.+)$/)
    if (li) { const [year, id, role] = li[1].split('·').map((x) => x.trim()); if (cards[id]) experience.rows.push({ year, id, role: role || cards[id].role || '', title: cards[id].title }) }
  }
  return { name: text('Name'), tagline: text('Tagline'), intro, links, cards, panel, currently, highlights, recs, chrome, experience, mixName: text('Mix') }
}
