import { readFileSync } from 'fs'
import path from 'path'

// Serves the static home mocks from mocks/ (not public/) so they deploy without copying them.
// /mocks/home is the gallery; /mocks/home-v1..v8 are the mocks. Read at build time, so the output is static.
const PAGES: Record<string, string> = {
  home: 'mocks/home-gallery/index.html',
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`home-v${n}`, `mocks/home-v${n}/index.html`])),
}

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return Object.keys(PAGES).map((mock) => ({ mock }))
}

export function GET(_req: Request, { params }: { params: { mock: string } }) {
  const html = readFileSync(path.join(process.cwd(), PAGES[params.mock]), 'utf8')
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex' } })
}
