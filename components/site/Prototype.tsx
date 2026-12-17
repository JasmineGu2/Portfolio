'use client'

import { useEffect, useRef, useState } from 'react'

// A live Figma prototype in the case-study popup. Figma is heavy, so nothing loads until the button is pressed.

export function Prototype({ src, poster, title, label }: { src: string; poster?: string; title: string; label: string }) {
  const [live, setLive] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  // the button that had focus is gone once the prototype opens
  useEffect(() => { if (live) frame.current?.focus() }, [live])

  return live ? <iframe ref={frame} src={src} title={title} allowFullScreen /> : (
    <button className="pv-proto" onClick={() => setLive(true)} style={poster ? { backgroundImage: `url(${poster})` } : undefined}><span>{label}</span></button>
  )
}
