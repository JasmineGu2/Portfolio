import { readFileSync } from 'fs'
import path from 'path'
import { SITE_METADATA } from '@/lib/portfolio/site-copy'

// The home page is the v32 desktop (site/home/index.html, a static page that reads its copy from content/home-*.md at
// runtime via /mocks/home-shared/load.js). Served as-is so it looks exactly like the approved mock. Read at build time.
export const dynamic = 'force-static'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

/** The `# Name` section of content/home-prose.md, used as the tab title before the page script runs. */
function homeName() {
  const md = readFileSync(path.join(process.cwd(), 'content/home-prose.md'), 'utf8')
  return md.match(/^# Name\s*\n+([^\n]+)/m)?.[1].trim() || SITE_METADATA.title
}

export function GET() {
  const html = readFileSync(path.join(process.cwd(), 'site/home/index.html'), 'utf8')
  // Vercel Web Analytics + Speed Insights, the script-tag versions of the <Analytics /> and <SpeedInsights /> in app/layout.tsx
  const vercel = process.env.VERCEL
    ? '<script defer src="/_vercel/insights/script.js"></script>\n<script defer src="/_vercel/speed-insights/script.js"></script>'
    : ''
  const out = html
    .replace('{{title}}', esc(homeName()))
    .replace('{{description}}', esc(SITE_METADATA.description))
    .replace('{{vercel}}', vercel)
  return new Response(out, { headers: { 'content-type': 'text/html; charset=utf-8' } })
}
