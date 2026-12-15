import { notFound } from 'next/navigation'

// The app has two root layouts ((site) for the home, (main) for everything else), so Next has no global 404 for
// unknown URLs. This catch-all sends them to (main)/not-found.tsx, the site's own 404 page.
export default function Missing() {
  notFound()
}
