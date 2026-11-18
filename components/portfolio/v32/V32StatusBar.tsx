import { getV32Chrome } from '@/lib/portfolio/v32-chrome'
import { StatusDate } from './StatusDate'

const isExternal = (href: string) => /^https?:/.test(href)

/**
 * The home's pinned status bar (name · city | links | date), shared by the case studies and /play.
 * Styles: .v-status in public/v32/theme.css. The name segment links back to the home.
 */
export function V32StatusBar({ className = '', homeLabel }: { className?: string; homeLabel?: string }) {
  const { status, links } = getV32Chrome()
  return (
    <footer className={`v-status ${className}`}>
      <a className="v-st-l" href="/" aria-label={homeLabel}>
        {status}
      </a>
      <nav className="v-links" aria-label="Elsewhere">
        {links.map((l) => (
          <a key={l.label} href={l.href} {...(isExternal(l.href) ? { target: '_blank', rel: 'noopener' } : {})}>
            {l.label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </nav>
      <StatusDate className="v-st-r" />
    </footer>
  )
}
