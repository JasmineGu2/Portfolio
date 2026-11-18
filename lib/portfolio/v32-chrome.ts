import { readFileSync } from 'fs'
import path from 'path'

/** The status bar the home shows, for the Next-rendered pages (case studies, /play): same copy, same files. */
export interface V32Chrome {
  /** Left segment, e.g. "jasmine gu · toronto" (content/home-mix-ascii.md `# Chrome` Status line). */
  status: string
  /** Centre links (content/home-prose.md `# Links`). */
  links: { label: string; href: string }[]
}

const section = (md: string, name: string) => {
  const lines = md.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)
  const start = lines.findIndex((l) => l.trim() === `# ${name}`)
  if (start < 0) return ''
  const end = lines.findIndex((l, i) => i > start && l.startsWith('# '))
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n')
}

export function getV32Chrome(): V32Chrome {
  const read = (f: string) => readFileSync(path.join(process.cwd(), 'content', f), 'utf8')
  const prose = read('home-prose.md')
  const ascii = read('home-mix-ascii.md')
  const status = section(ascii, 'Chrome').match(/^Status:\s*(.+)$/m)?.[1].trim() ?? ''
  const links = [...section(prose, 'Links').matchAll(/^- \[([^\]]+)\]\(([^)]+)\)/gm)].map(([, label, href]) => ({ label, href }))
  return { status, links }
}
