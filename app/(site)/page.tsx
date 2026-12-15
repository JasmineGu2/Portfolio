import { SiteApp } from '@/components/site/SiteApp'
import { getSiteData } from '@/lib/site/content'

// The home page: the site ported from mocks/site-v1 (Work | Play). Copy is read from content/*.md at build time.
// The previous home (the v32 desktop) lives at /classic.
export const dynamic = 'force-static'

export default function Home() {
  return <SiteApp data={getSiteData()} />
}
