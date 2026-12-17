import type { SiteStory, StoryBlock } from './types'

// content/<id>-story.md -> a long illustrated case study for the popup. The syntax is described at the top of that file.
// Runs on the server; every string is escaped here, so the client can render the html as is.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const inline = (s: string) =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(#([\w-]+)\)/g, '<a href="#$2" data-open="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')

const AROW = '<svg class="st-ar" viewBox="0 0 34 16" aria-hidden="true"><path d="M33 7C22 9 12 7 2 9M7 4 2 9l6 4"/></svg>'
const AUP = '<svg class="st-ar up" viewBox="0 0 24 30" aria-hidden="true"><path d="M21 28C9 25 5 15 7 3M2 8l5-6 6 5"/></svg>'
const AFLOW = '<svg class="st-ar flow" viewBox="0 0 20 10" aria-hidden="true"><path d="M1 5c6 1 12 1 18 0M14 1l5 4-5 4"/></svg>'

const split = (s: string) => { const i = s.indexOf('|'); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 1).trim()] }
const kindOf = (l: string) => {
  if (/^> /.test(l)) return 'sticky'
  if (/^\d+\. /.test(l)) return 'card'
  if (/^- /.test(l)) return 'li'
  if (/^= /.test(l)) return 'flow'
  if (/^\+ /.test(l)) return 'drop'
  if (/^!\[/.test(l)) return 'img'
  if (/^!video /.test(l)) return 'video'
  if (/^!demo /.test(l)) return 'demo'
  if (/^#### /.test(l)) return 'h5'
  if (/^### /.test(l)) return 'h4'
  if (/^(<-|\^) /.test(l)) return 'note'
  return 'p'
}
/** the handwritten note that belongs to the picture above it */
const noteHtml = (l: string) => {
  const side = l.match(/^<- (\d+)% (.+)$/)
  if (side) return `<figcaption class="st-note" style="--at:${side[1]}%">${AROW}<span>${inline(side[2])}</span></figcaption>`
  return `<figcaption class="st-below">${AUP}<span>${inline(l.replace(/^(<-|\^) /, ''))}</span></figcaption>`
}

function blocks(ls: string[]): StoryBlock[] {
  const out: StoryBlock[] = []
  const html = (h: string) => { const last = out[out.length - 1]; if (last?.type === 'html') last.html += h; else out.push({ type: 'html', html: h }) }
  for (let i = 0; i < ls.length;) {
    if (!ls[i].trim()) { i++; continue }
    if (/^```/.test(ls[i])) {
      const code: string[] = []
      for (i++; i < ls.length && !/^```/.test(ls[i]); i++) code.push(ls[i])
      i++
      html(`<pre tabindex="0"><code>${esc(code.join('\n')).replace(/type: ('\w+')/g, 'type: <strong>$1</strong>')}</code></pre>`)
      continue
    }
    const k = kindOf(ls[i])
    const run = [ls[i++]]
    if (k !== 'h4' && k !== 'h5' && k !== 'img' && k !== 'video') while (i < ls.length && ls[i].trim() && kindOf(ls[i]) === (k === 'demo' ? 'li' : k)) run.push(ls[i++])
    let note = ''
    if ((k === 'img' || k === 'video' || k === 'demo') && i < ls.length && kindOf(ls[i]) === 'note') note = noteHtml(ls[i++])
    const rest = run.map((l) => l.replace(/^(> |\d+\. |- |= |\+ |#{3,4} )/, ''))
    if (k === 'sticky') html(`<div class="st-sticky">${rest.map((x) => `<p>${inline(x)}</p>`).join('')}</div>`)
    else if (k === 'h4') html(`<h4>${inline(rest[0])}</h4>`)
    else if (k === 'h5') html(`<h4 class="st-label">${inline(rest[0])}</h4>`)
    else if (k === 'card') html(`<ol class="st-cards">${rest.map((x, n) => { const m = x.match(/^(\[ .+? \]) (.+)$/); return `<li><i>0${n + 1}</i>${m ? `<strong>${inline(m[1])}</strong>${inline(m[2])}` : inline(x)}</li>` }).join('')}</ol>`)
    else if (k === 'flow') html(`<div class="st-flow">${rest.map((x) => { const [a, b] = split(x); return `<div><strong>${inline(a)}</strong>${inline(b)}</div>` }).join(AFLOW)}</div>`)
    else if (k === 'drop') html(`<div class="st-drops">${rest.map((x) => { const [a, b] = split(x); return `<details><summary>${inline(a)}</summary><p>${inline(b)}</p></details>` }).join('')}</div>`)
    else if (k === 'li') html(`<ul>${rest.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`)
    else if (k === 'img') {
      const pics = [...run[0].matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)].map((m) => `<img src="${esc(m[2])}" alt="${esc(m[1])}" decoding="async">`)
      html(pics.length > 1 ? `<div class="st-pair">${pics.join('')}</div>` : `<figure>${pics[0] || ''}${note}</figure>`)
    } else if (k === 'video') {
      const m = run[0].match(/^!video (\S+) (\S+) \| (.+)$/)
      if (m) html(`<figure data-deck><video src="${esc(m[1])}" poster="${esc(m[2])}" aria-label="${esc(m[3])}" data-story-video controls muted loop playsinline preload="none"></video>${note}</figure>`)
    } else if (k === 'demo') {
      const words: Record<string, string> = {}
      for (const x of run.slice(1)) { const m = x.match(/^- ([\w ]+?): (.+)$/); if (m) words[m[1]] = m[2].trim() }
      out.push({ type: 'demo', name: run[0].slice(6).trim(), words, note })
    } else {
      const t = run.join(' ')
      html(/^\*[^*].*[^*]\*$/.test(t) && !/[^*]\*[^*]/.test(t.slice(1, -1)) ? `<p class="st-lesson">${inline(t.slice(1, -1))}</p>` : `<p>${inline(t)}</p>`)
    }
  }
  return out
}

export function parseStory(md: string): SiteStory | null {
  const ls = md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)
  const at = ls.findIndex((l) => /^# /.test(l))
  if (at < 0) return null
  const story: SiteStory = { title: ls[at].slice(2).trim(), facts: [], top: [], sections: [] }
  let i = at + 1
  for (; i < ls.length; i++) {
    const m = ls[i].match(/^([A-Z][\w ]*): (.+)$/)
    if (m) story.facts.push({ name: m[1], values: m[2].split(' · ').map((x) => x.trim()) })
    else if (ls[i].trim()) break
  }
  let cur: { head: string | null; body: string[] } = { head: null, body: [] }
  const done = () => {
    if (cur.head === null) { story.top = blocks(cur.body); return }
    const [label, title, nav] = cur.head.split('|').map((x) => x.trim())
    story.sections.push({ id: `st-${story.sections.length + 1}`, label: label || '', title: title || '', nav: nav || '', blocks: blocks(cur.body) })
  }
  for (; i < ls.length; i++) {
    const m = ls[i].match(/^## (.+)$/)
    if (m) { done(); cur = { head: m[1], body: [] } } else cur.body.push(ls[i])
  }
  done()
  return story
}
