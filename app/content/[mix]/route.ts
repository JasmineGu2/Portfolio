import { readFileSync } from 'fs'
import path from 'path'

// The messaging mocks (mocks/home-v9..v16) read content/home-mix-*.md at /content/home-mix-*.md (see mocks/home-shared/load.js).
const MIXES = [...'abcdefghijklmnop'.split(''), 'ascii'].map((m) => `home-mix-${m}.md`)

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return MIXES.map((mix) => ({ mix }))
}

export function GET(_req: Request, { params }: { params: { mix: string } }) {
  const md = readFileSync(path.join(process.cwd(), 'content', params.mix), 'utf8')
  return new Response(md, { headers: { 'content-type': 'text/markdown; charset=utf-8' } })
}
