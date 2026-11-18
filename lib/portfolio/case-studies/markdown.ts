import { readFileSync } from 'fs'
import path from 'path'
import type { CaseStudyBlock, CaseStudySection } from './types'

/** The parts of a case study that come from its markdown file in content/. */
export interface MarkdownCaseStudy {
  eyebrow?: string
  title: string
  dek?: string
  meta: string[]
  sections: CaseStudySection[]
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/^\d+\s*[—-]\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const tableCells = (line: string) => line.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim())

/**
 * Reads content/<file> (format described in the comment at the top of content/autodesk-case-study.md).
 * Runs on the server at build time, so Jazz edits the markdown in Obsidian and the page follows.
 */
export function readCaseStudyMarkdown(file: string): MarkdownCaseStudy {
  const raw = readFileSync(path.join(process.cwd(), 'content', file), 'utf8')
  const body = raw.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const out: MarkdownCaseStudy = { title: '', meta: [], sections: [] }
  let section: CaseStudySection | null = null
  // the lines of the block being collected, plus what kind it is
  let buf: string[] = []
  let kind: 'paragraph' | 'list' | 'table' | null = null

  const flush = () => {
    if (!section || !kind || buf.length === 0) { buf = []; kind = null; return }
    let block: CaseStudyBlock
    if (kind === 'list') block = { type: 'list', items: buf.map((l) => l.replace(/^-\s+/, '')) }
    else if (kind === 'table') {
      const [head, ...rows] = buf.map(tableCells)
      block = { type: 'table', head, rows }
    } else block = { type: 'paragraph', text: buf.join(' ') }
    section.blocks.push(block)
    buf = []
    kind = null
  }

  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) { flush(); continue }
    let m: RegExpMatchArray | null
    if (!section) {
      if ((m = line.match(/^Eyebrow:\s*(.+)$/))) { out.eyebrow = m[1]; continue }
      if ((m = line.match(/^Dek:\s*(.+)$/))) { out.dek = m[1]; continue }
      if ((m = line.match(/^Meta:\s*(.+)$/))) { out.meta = m[1].split(' · ').map((s) => s.trim()); continue }
      if ((m = line.match(/^# (.+)$/))) { out.title = m[1].trim(); continue }
    }
    if ((m = line.match(/^## (.+)$/))) {
      flush()
      section = { id: slugify(m[1]), heading: m[1].trim(), blocks: [] }
      out.sections.push(section)
      continue
    }
    if (!section) continue
    if ((m = line.match(/^TOC:\s*(.+)$/)) && section.blocks.length === 0 && !kind) { section.tocLabel = m[1].trim(); continue }
    if ((m = line.match(/^### (.+)$/))) { flush(); section.blocks.push({ type: 'subhead', text: m[1].trim() }); continue }
    if ((m = line.match(/^>\s*(.+)$/))) { flush(); section.blocks.push({ type: 'emphasis', text: m[1].trim() }); continue }
    const lineKind = line.startsWith('- ') ? 'list' : line.startsWith('|') ? 'table' : 'paragraph'
    if (kind && kind !== lineKind) flush()
    kind = lineKind
    buf.push(line)
  }
  flush()
  return out
}
