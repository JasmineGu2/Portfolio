// Shared by mocks/home-v1..v4. Reads content/home-prose.md and returns plain data.
// Serve the repo root (e.g. `npx serve .` or `python -m http.server`) and open /mocks/home-vN/.
// Image paths in the markdown are public/ paths, so they get a /public prefix here.
window.loadHomeProse = async function loadHomeProse() {
  const md = await (await fetch('/content/home-prose.md')).text()
  const body = md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const sections = {}
  let current = null
  for (const line of body.split(/\r?\n/)) {
    const h1 = line.match(/^# (.+)$/)
    if (h1) { current = h1[1].trim(); sections[current] = []; continue }
    if (current) sections[current].push(line)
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
    if (c.link && c.link.startsWith('/')) c.link = c.link // site route; mocks just show it
  }
  return { name: text('Name'), tagline: text('Tagline'), intro, links, cards }
}
