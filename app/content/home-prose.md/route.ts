import { readFileSync } from 'fs'
import path from 'path'

// The home mocks read their copy from content/home-prose.md at this URL (see mocks/home-shared/load.js).
export const dynamic = 'force-static'

export function GET() {
  const md = readFileSync(path.join(process.cwd(), 'content/home-prose.md'), 'utf8')
  return new Response(md, { headers: { 'content-type': 'text/markdown; charset=utf-8' } })
}
