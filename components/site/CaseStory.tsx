'use client'

import { memo, useEffect, useRef } from 'react'
import type { SiteStory, StoryBlock } from '@/lib/site/types'
import { reduceMotion } from '@/lib/site/client/dispose'
import { ResultsDemo, SkeletonDemo } from './StoryDemos'

// A long illustrated case study inside the popup. All words come from content/<id>-story.md (parsed and escaped by lib/site/story.ts).

const DEMOS: Record<string, typeof ResultsDemo> = { results: ResultsDemo, skeleton: SkeletonDemo }

function Blocks({ blocks }: { blocks: StoryBlock[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === 'html') return <div key={i} className="st-html" dangerouslySetInnerHTML={{ __html: b.html }} />
        const Demo = DEMOS[b.name]
        return Demo ? <Demo key={i} words={b.words} note={b.note} /> : null
      })}
    </>
  )
}

// memo matters: the homepage clock re-renders the popup every second, and React would then rewrite the html blocks,
// which closes open dropdowns and restarts the video. Keep the props to plain strings and the stable story object.
export const CaseStory = memo(function CaseStory({ story, tab, name, sectionsLabel }: { story: SiteStory; tab: string; name: string; sectionsLabel: string }) {
  const root = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  const links = story.sections.filter((s) => s.nav)

  useEffect(() => {
    const page = root.current?.closest<HTMLElement>('.pv-page')
    const n = nav.current
    if (!page || !n) return
    const as = [...n.querySelectorAll('button')]
    const ts = as.map((a) => document.getElementById(a.dataset.to || ''))
    const spy = () => {
      n.classList.toggle('off', page.scrollTop < 420)
      const line = page.getBoundingClientRect().top + 180
      let c = -1
      ts.forEach((t, i) => { if (t && t.getBoundingClientRect().top < line) c = i })
      if (page.scrollTop + page.clientHeight > page.scrollHeight - 4) c = as.length - 1
      as.forEach((a, i) => (i === c ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
    }
    spy()
    page.addEventListener('scroll', spy, { passive: true })
    window.addEventListener('resize', spy)

    // With a mouse, a recording plays from the start while the pointer is over its section. On touch screens it plays while it is
    // on screen. It never starts on its own when motion is reduced.
    const vids = [...root.current!.querySelectorAll<HTMLVideoElement>('video[data-story-video]')]
    const off = new AbortController()
    const play = (v: HTMLVideoElement) => { if (!reduceMotion()) v.play().catch(() => {}) }
    const hover = matchMedia('(hover: hover)').matches
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target as HTMLVideoElement
      if (e.isIntersecting) play(v); else v.pause()
    }), { threshold: 0.4 })
    vids.forEach((v) => {
      const area = v.closest('section')
      if (!hover || !area) { io.observe(v); return }
      area.addEventListener('mouseenter', () => { v.currentTime = 0; play(v) }, { signal: off.signal })
      area.addEventListener('mouseleave', () => v.pause(), { signal: off.signal })
    })
    return () => { page.removeEventListener('scroll', spy); window.removeEventListener('resize', spy); io.disconnect(); off.abort() }
  }, [story])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth' })

  return (
    <div className="st-story" ref={root}>
      <nav className="st-nav off" ref={nav} aria-label={sectionsLabel}>
        {links.map((s) => <button key={s.id} type="button" data-to={s.id} onClick={() => go(s.id)}>{s.nav}</button>)}
      </nav>
      <p className="rc-crumb">{tab} <span>/</span> {name}</p>
      <h2 className="pv-title rc-h" id="pv-title">{story.title}</h2>
      <Blocks blocks={story.top} />
      <dl className="st-facts">
        {story.facts.map((f) => <div key={f.name}><dt>{f.name}</dt>{f.values.map((v) => <dd key={v}>{v}</dd>)}</div>)}
      </dl>
      {story.sections.map((s) => (
        <section key={s.id} id={s.id}>
          {s.label && <p className="st-tag">{s.label}</p>}
          {s.title && <h3>{s.title}</h3>}
          <Blocks blocks={s.blocks} />
        </section>
      ))}
    </div>
  )
})
