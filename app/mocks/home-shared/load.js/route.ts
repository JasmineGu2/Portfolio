import { readFileSync } from 'fs'
import path from 'path'

// The shared copy loader for the home mocks (see app/mocks/[mock]/route.ts).
export const dynamic = 'force-static'

export function GET() {
  const js = readFileSync(path.join(process.cwd(), 'mocks/home-shared/load.js'), 'utf8')
  return new Response(js, { headers: { 'content-type': 'text/javascript; charset=utf-8' } })
}
