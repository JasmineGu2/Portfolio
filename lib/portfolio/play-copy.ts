import { readFileSync } from 'fs'
import path from 'path'

/** Window titles and small labels for /play, from content/play.md (`Key: value` lines). */
export interface PlayCopy {
  title: string
  back: string
  intro: string
  tools: string
  freetime: string
  gallery: string
  galleryhint: string
  reading: string
  trends: string
  skyline: string
}

export function getPlayCopy(): PlayCopy {
  const raw = readFileSync(path.join(process.cwd(), 'content', 'play.md'), 'utf8')
  const body = raw.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const out: Record<string, string> = {}
  for (const line of body.split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.+)$/)
    if (kv) out[kv[1].toLowerCase()] = kv[2].trim()
  }
  return out as unknown as PlayCopy
}
