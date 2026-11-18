import { readFileSync } from 'fs'
import path from 'path'

/** One column of the overview strip at the top of a case study: a small label over one or more value lines. */
export interface OverviewColumn {
  label: string
  values: string[]
}

/**
 * Reads content/case-overviews.md (format in the comment at its top) on the server at build time.
 * Returns the strip's columns for a slug, or an empty list when the file has no block for it.
 */
export function getCaseOverview(slug: string): OverviewColumn[] {
  const raw = readFileSync(path.join(process.cwd(), 'content', 'case-overviews.md'), 'utf8')
  const body = raw.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const columns: OverviewColumn[] = []
  let inBlock = false
  for (const line of body.split(/\r?\n/)) {
    const h2 = line.match(/^## (.+)$/)
    if (h2) {
      if (inBlock) break
      inBlock = h2[1].trim() === slug
      continue
    }
    if (!inBlock) continue
    const kv = line.match(/^([^:]+):\s*(.+)$/)
    if (kv) columns.push({ label: kv[1].trim(), values: kv[2].split(' · ').map((v) => v.trim()).filter(Boolean) })
  }
  return columns
}
