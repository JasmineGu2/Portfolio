import { existsSync, readFileSync } from 'fs'
import path from 'path'
import { getReading } from '@/lib/portfolio/reading'
import { parseStory } from './story'
import type { LibraryItem, MdDoc, SiteCard, SiteCase, SiteData, SiteStory, SiteTab, Sticker } from './types'

// Reads every content/*.md the site uses, on the server at build time, with the same parsing rules as the mock scripts
// (mocks/site-v1 + macbook-desktop-v1 + cynthia-v1), and returns plain data for the client components.

const read = (file: string) => {
  const p = path.join(process.cwd(), 'content', file)
  return existsSync(p) ? readFileSync(p, 'utf8') : ''
}
const strip = (md: string) => md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
const lines = (md: string) => strip(md).split(/\r?\n/)
export const esc = (s: unknown) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
/** **bold**, [text](#card) (opens that card) and [text](https://...) links, on escaped text */
const inline = (s: string) =>
  esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(#([^)]+)\)/g, '<a href="#$2" data-open="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')

/** `# Heading` sections, lines kept raw */
const h1s = (md: string) => {
  const o: Record<string, string[]> = {}
  let c: string | null = null
  for (const l of lines(md)) {
    const m = l.match(/^# (.+)$/)
    if (m) { c = m[1].trim(); o[c] = []; continue }
    if (c) o[c].push(l)
  }
  return o
}
/** `## id` blocks of `Key: value` lines */
const kvBlocks = (ls: string[] = [], key = /^([\w-]+(?: [\w-]+)?): (.+)$/) => {
  const o: Record<string, Record<string, string>> = {}
  let id: string | null = null
  for (const l of ls) {
    const h = l.match(/^## (.+)$/)
    if (h) { id = h[1].trim(); o[id] = { id }; continue }
    const kv = id && l.match(key)
    if (kv && id) o[id][kv[1].toLowerCase()] = kv[2].trim()
  }
  return o
}
const kv = (ls: string[] = [], key = /^([\w-]+(?: [\w-]+)?): (.+)$/) => {
  const o: Record<string, string> = {}
  for (const l of ls) { const m = l.match(key); if (m) o[m[1].toLowerCase()] = m[2].trim() }
  return o
}
/** `# Section` -> { kv, list, subs } (os.js) */
export const parseDoc = (md: string): MdDoc => {
  const out: MdDoc = {}
  let sec: MdDoc[string] | null = null
  let sub: MdDoc[string]['subs'][number] | null = null
  for (const l of lines(md)) {
    let m
    if ((m = l.match(/^# (.+)$/))) { sec = out[m[1].trim()] = { kv: {}, list: [], subs: [] }; sub = null; continue }
    if (!sec) continue
    if ((m = l.match(/^## (.+)$/))) { sub = { name: m[1].trim(), kv: {}, list: [] }; sec.subs.push(sub); continue }
    const tgt = sub || sec
    if ((m = l.match(/^- (.+)$/))) { tgt.list.push(m[1].trim()); continue }
    if ((m = l.match(/^([A-Za-z][\w -]*?):\s?(.*)$/))) tgt.kv[m[1].trim().toLowerCase()] = m[2].trim()
  }
  return out
}

/** content/home-prose.md with content/home-mix-d.md over it (mocks/home-shared/load.js): name, links and cards */
function homeProse() {
  const sections = h1s(read('home-prose.md'))
  for (const [k, v] of Object.entries(h1s(read('home-mix-d.md')))) sections[k] = k === 'Cards' ? [...(sections.Cards || []), ...v] : v
  const text = (k: string) => (sections[k] || []).join('\n').trim()
  const links = (sections.Links || [])
    .map((l) => l.match(/^- \[([^\]]+)\]\(([^)]+)\)/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map(([, label, href]) => ({ label, href }))
  const cards = kvBlocks(sections.Cards, /^(\w+): (.+)$/) as unknown as Record<string, SiteCard>
  return { name: text('Name'), links, cards }
}

/** content/<id>-case-study.md rendered the way cynthia-v1/app.js does */
function caseStudy(id: string): SiteCase | null {
  const md = read(`${id}-case-study.md`)
  if (!md || !/^# /m.test(md)) return null
  const out: SiteCase = { title: '', lede: [], sections: [] }
  type Sec = { title: string; html: string[]; paras: string[] }
  let sec: Sec | null = null
  const secs: Sec[] = []
  let block: string[] = []
  const kind = (x: string) => (x.startsWith('|') ? 't' : x.startsWith('- ') ? 'l' : x.startsWith('> ') ? 'q' : x.startsWith('### ') ? 'h' : 'p')
  const flush = () => {
    if (!block.length || !sec) { block = []; return }
    const b = block
    block = []
    if (b[0].startsWith('|')) {
      const rows = b.map((r) => r.replace(/^\||\|$/g, '').split('|').map((x) => x.trim()))
      sec.html.push(`<table><tr>${rows[0].map((x) => `<th>${inline(x)}</th>`).join('')}</tr>${rows.slice(1).map((r) => `<tr>${r.map((x) => `<td>${inline(x)}</td>`).join('')}</tr>`).join('')}</table>`)
    } else if (b[0].startsWith('- ')) sec.html.push(`<ul>${b.map((x) => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`)
    else if (b[0].startsWith('> ')) sec.html.push(`<p class="note">${inline(b.map((x) => x.slice(2)).join(' '))}</p>`)
    else if (b[0].startsWith('### ')) sec.html.push(`<h4>${inline(b[0].slice(4))}</h4>`)
    else { sec.html.push(`<p>${inline(b.join(' '))}</p>`); sec.paras.push(b.join(' ')) }
  }
  for (const l of lines(md)) {
    let m
    if ((m = l.match(/^# (.+)$/))) { out.title = m[1].trim(); continue }
    if ((m = l.match(/^## (.+)$/))) { flush(); sec = { title: m[1].trim(), html: [], paras: [] }; secs.push(sec); continue }
    if (/^(Eyebrow|Dek|Meta|TOC): /.test(l)) continue
    if (!l.trim()) { flush(); continue }
    if (block.length && (kind(l) !== kind(block[0]) || kind(l) === 'h')) flush()
    block.push(l)
  }
  flush()
  if (!secs.length) return null
  out.lede = secs[0].paras.map(inline)
  out.sections = secs.slice(1).map((s) => ({ title: inline(s.title), html: s.html.join('') }))
  return out
}

export function getSiteData(): SiteData {
  // Work | Play words, then the # Labels section
  const [wpTop, wpLabels = ''] = strip(read('site-workplay.md')).split(/^# Labels\s*$/m)
  const wp = kv(wpTop.split(/\r?\n/), /^([\w ]+?): (.+)$/)
  const a11y = kv(wpLabels.split(/\r?\n/), /^([\w ]+?): (.+)$/)

  const home = homeProse()
  const cynMd = read('home-cynthia.md')
  const S = h1s(cynMd)
  const cards: Record<string, SiteCard> = { ...home.cards }
  for (const [id, c] of Object.entries(kvBlocks(S['Side projects']))) cards[id] = { ...(c as unknown as SiteCard), id }
  for (const [id, p] of Object.entries(kv(S.Thumbs))) if (cards[id]) cards[id].thumb = p
  // # Slides: `## card id`, then `Folder: /served/path` and `- file · what the slide shows` rows in order
  const doc = parseDoc(cynMd)
  const rows = (folder: string, list: string[]) => list.map((l) => { const [file, ...title] = l.split(' · '); return { src: `${folder}/${file.trim()}`, title: title.join(' · ').trim() } })
  for (const d of doc.Slides?.subs || []) {
    if (!cards[d.name]) continue
    cards[d.name].slides = rows(d.kv.folder, d.list)
    if (d.kv.recording) cards[d.name].recording = { src: d.kv.recording, poster: d.kv['recording poster'] }
    if (d.kv.prototype) cards[d.name].prototype = d.kv.prototype
  }
  // # Decks: `## card id / name` with a Title, then its own rows or `Same as: card id`
  for (const d of doc.Decks?.subs || []) {
    const card = cards[d.name.split('/')[0].trim()]
    const slides = d.kv['same as'] ? cards[d.kv['same as']]?.slides : rows(d.kv.folder, d.list)
    if (card && slides?.length) (card.decks ??= []).push({ title: d.kv.title || '', ratio: d.kv.ratio, slides })
  }
  const para = (k: string) => (S[k] || []).join('\n').trim()

  const recentKv = kv(S.Recent)
  const recentRows = (S.Recent || [])
    .map((l) => l.match(/^- (.+)$/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => { const [id, kind, year] = m[1].split('·').map((x) => x.trim()); return { id, kind: kind || '', year: year || '' } })

  const tabs: SiteTab[] = []
  let t: SiteTab | null = null
  for (const l of S.Tabs || []) {
    const h = l.match(/^## (.+)$/)
    if (h) { t = { name: h[1].trim(), dot: '#888', items: [] }; tabs.push(t); continue }
    const d = t && l.match(/^Dot: (.+)$/)
    if (d && t) { t.dot = d[1].trim(); continue }
    const li = t && l.match(/^- (.+)$/)
    if (li && t) { const [id, year] = li[1].split('·').map((x) => x.trim()); if (cards[id]) t.items.push({ id, year: year || '' }) }
  }
  const section: Record<string, string> = {}
  for (const tab of tabs) for (const it of tab.items) section[it.id] ??= tab.name

  // content/work-meta.md: # Labels and ## card blocks under # Items
  const labels: Record<string, string> = {}
  const items: Record<string, Record<string, string>> = {}
  {
    let sec: string | null = null
    let cur: Record<string, string> | null = null
    for (const l of lines(read('work-meta.md'))) {
      let m
      if ((m = l.match(/^# (.+)$/))) { sec = m[1].trim(); cur = null; continue }
      if ((m = l.match(/^## (.+)$/))) { cur = items[m[1].trim()] = {}; continue }
      if ((m = l.match(/^([A-Za-z][\w ]*?): (.+)$/))) { if (sec === 'Labels') labels[m[1].toLowerCase()] = m[2].trim(); else if (cur) cur[m[1].toLowerCase()] = m[2].trim() }
    }
  }
  for (const [id, m] of Object.entries(items)) if (cards[id] && m.card) cards[id].card = m.card

  const cases: Record<string, SiteCase> = {}
  for (const id of Object.keys(cards)) { const c = caseStudy(id); if (c) cases[id] = c }

  const stories: Record<string, SiteStory> = {}
  for (const id of Object.keys(cards)) { const s = parseStory(read(`${id}-story.md`)); if (s) stories[id] = s }

  // Stickers on the lid (content/macbook-desktop-stickers.md)
  const stickers: Sticker[] = []
  const stickerUi: Record<string, string> = {}
  {
    let cur: Sticker | null = null
    let inUi = false
    for (const l of lines(read('macbook-desktop-stickers.md'))) {
      if (/^# /.test(l)) { inUi = /^# UI/.test(l); cur = null; continue }
      const h = l.match(/^## (.+)$/)
      if (h) { cur = { id: h[1].trim() }; stickers.push(cur); continue }
      const m = l.match(/^(\w+): (.+)$/)
      if (!m) continue
      if (inUi) stickerUi[m[1].toLowerCase()] = m[2].trim()
      else if (cur) (cur as unknown as Record<string, string>)[m[1].toLowerCase()] = m[2].trim()
    }
  }

  const library: LibraryItem[] = getReading().items.map((i) => ({ kind: i.kind, title: i.title, href: i.href, by: i.byline }))

  const cv = parseDoc(read('resume.md')).Resume
  const resume = {
    title: cv.kv.title, ratio: cv.kv.ratio, toggleLabel: cv.kv['toggle label'], download: cv.kv.download, open: cv.kv.open,
    versions: cv.subs.map((v) => ({
      id: v.name, tab: v.kv.tab, file: v.kv.file, downloadAs: v.kv['download as'], image: v.kv.image, alt: v.kv.alt,
      links: v.list.map((l) => { const [label, href, box] = l.split(' · '); return { label, href, box: box.trim().split(/\s+/).map(Number) } }),
    })),
  }

  return {
    resume,
    workplay: { work: wp.work || '', play: wp.play || '', label: wp.label || '', playHint: wp['play hint'] || '' },
    name: para('Name') || home.name,
    intro: para('Intro').split(/\n\s*\n/).filter(Boolean).map((p) => inline(p.trim())),
    links: home.links.filter((l) => l.href && l.href !== '#'),
    recent: { title: recentKv.title || '', rows: recentRows },
    tabs,
    cards,
    popup: kv(S.Popup),
    overviews: kvBlocks(lines(read('case-overviews.md'))),
    meta: { labels, items },
    section,
    cases,
    stories,
    a11y,
    desk: parseDoc(read('macbook-desktop.md')),
    reading: parseDoc(read('reading.md')),
    library,
    stickers: { items: stickers, ui: stickerUi },
  }
}
