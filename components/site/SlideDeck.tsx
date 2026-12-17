'use client'

import { useEffect, useState, type CSSProperties } from 'react'

// A slide deck inside the case-study popup: one slide at a time, with buttons and arrow keys.
// Slides, their order and their alt text come from content/home-cynthia.md # Slides.

export function SlideDeck({ slides, title, a11y, ratio }: { slides: { src: string; title: string }[]; title: string; a11y: Record<string, string>; ratio?: string }) {
  const [at, setAt] = useState(0)
  const n = slides.length
  const turn = (d: number) => setAt((i) => (i + d + n) % n)
  const s = slides[at]
  const [w, h] = (ratio || '').split('/').map(Number)
  const tall = !!h && w < h // a document page: keep it narrower than the popup so a whole page fits on screen

  // have the neighbours ready so turning a slide doesn't flash
  useEffect(() => {
    for (const i of [at + 1, at - 1]) new Image().src = slides[(i + n) % n].src
  }, [at, n, slides])

  return (
    <div
      className={'pv-media pv-deck' + (tall ? ' tall' : '')}
      data-deck
      role="group"
      aria-label={title}
      style={ratio ? ({ '--deck': ratio } as CSSProperties) : undefined}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') turn(-1); else if (e.key === 'ArrowRight') turn(1) }}
    >
      <div className="frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.src} alt={s.title} />
      </div>
      <div className="pv-deck-bar">
        <button onClick={() => turn(-1)} aria-label={a11y['previous slide']}>←</button>
        <p aria-live="polite"><span className="sr">{a11y.slide} </span>{at + 1}<span aria-hidden="true"> / </span><span className="sr"> {a11y['slide of']} </span>{n}</p>
        <button onClick={() => turn(1)} aria-label={a11y['next slide']}>→</button>
      </div>
    </div>
  )
}
