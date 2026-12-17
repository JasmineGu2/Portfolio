import type { CSSProperties } from 'react'
import type { SiteData } from '@/lib/site/types'

// The resume inside the popup: a large page that scrolls (.pv-book.resume in site.css), with its
// links on top, and a rail beside it: the version toggle, download and open in a new tab. Words, files and links: content/resume.md.

const ICON = {
  download: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  open: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
}
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>

export function ResumeSheet({ resume, id, onOpen }: { resume: SiteData['resume']; id: string; onOpen: (id: string) => void }) {
  const r = resume.versions.find((v) => v.id === id) || resume.versions[0]
  const [w, h] = resume.ratio.split('/').map(Number)
  return (
    <div className="pv-resume" style={{ '--ar': w / h } as CSSProperties}>
      <div className="pv-rail">
        <div className="pv-toggle" role="group" aria-label={resume.toggleLabel}>
          {resume.versions.map((v) => (
            <button key={v.id} aria-pressed={v === r} onClick={() => onOpen(v.id)}>{v.tab}</button>
          ))}
        </div>
        <a className="pv-icon" href={r.file} download={r.downloadAs} aria-label={resume.download} title={resume.download}><Icon d={ICON.download} /></a>
        <a className="pv-icon" href={r.file} target="_blank" rel="noopener" aria-label={resume.open} title={resume.open}><Icon d={ICON.open} /></a>
      </div>
      <div className="pv-sheet" key={r.id}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={r.image} alt={r.alt} width={w} height={h} />
        {r.links.map((l) => (
          <a key={l.href} href={l.href} aria-label={l.label} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener"
            style={{ left: l.box[0] + '%', top: l.box[1] + '%', width: l.box[2] + '%', height: l.box[3] + '%' }} />
        ))}
      </div>
    </div>
  )
}
