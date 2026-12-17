'use client'

import { useEffect, useRef, useState } from 'react'
import type { SiteData } from '@/lib/site/types'
import { SlideDeck } from './SlideDeck'
import { Prototype } from './Prototype'
import { CaseStory } from './CaseStory'
import { ResumeSheet } from './ResumeSheet'

// The case-study popup (cynthia-v1/app.js, with the header work.js rewrites it into: breadcrumb, sentence-case headline,
// Role / Timeline / Scope, Overview, My role). Cards without a work-meta.md block keep the original cynthia header.
// Write-ups are HTML rendered on the server from content/<id>-case-study.md (escaped there).

export function CasePopup({ data, openId, onClose, onStep, onOpen }: { data: SiteData; openId: string | null; onClose: () => void; onStep: (d: number) => void; onOpen: (id: string) => void }) {
  const page = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(true)
  const { a11y, popup } = data

  useEffect(() => {
    if (!openId || !page.current) return
    page.current.scrollTop = 0
    const p = page.current
    requestAnimationFrame(() => setMore(p.scrollHeight - p.scrollTop - p.clientHeight >= 40))
  }, [openId])

  const c = openId ? data.cards[openId] : null
  let body = null
  const story = openId ? data.stories[openId] : null
  const isResume = data.resume.versions.some((v) => v.id === openId)
  if (openId && isResume) {
    body = <ResumeSheet resume={data.resume} id={openId} onOpen={onOpen} />
  } else if (openId && story) {
    body = <CaseStory key={openId} story={story} tab={data.section[openId] || data.tabs[0]?.name || ''} name={c?.title || ''} sectionsLabel={a11y.sections} />
  } else if (openId && c) {
    const cs = data.cases[openId]
    const ov = data.overviews[openId] || {}
    const m = data.meta.items[openId]
    const lede = cs ? cs.lede.map((h, i) => <p key={i} dangerouslySetInnerHTML={{ __html: h }} />)
      : <><p>{c.blurb}</p>{!c.slides?.length && <p className="pv-soon">{popup['write-up soon']}</p>}</>
    const visit = c.link && /^https?:/.test(c.link)
      ? <p className="pv-visit"><a href={c.link} target="_blank" rel="noopener">{m?.visit || popup.visit} <span aria-hidden="true">↗</span></a></p> : null
    const media = c.slides?.length ? <SlideDeck slides={c.slides} title={c.title || openId} a11y={a11y} /> : c.video ? (
      <figure className="pv-media"><div className="frame"><div className="pv-chrome"><i /><i /><i /></div><video src={c.video} poster={c.image} muted loop playsInline autoPlay /></div></figure>
    ) : c.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <figure className="pv-media"><div className="frame"><div className="pv-chrome"><i /><i /><i /></div><img src={c.image} alt="" /></div></figure>
    ) : null
    const extra = c.recording || c.prototype ? (
      <div className="pv-extra">
        {c.recording && <section><h3>{a11y.recording}</h3><video src={c.recording.src} poster={c.recording.poster} controls muted playsInline preload="none" aria-label={`${c.title}: ${a11y.recording}`} /></section>}
        {c.prototype && <section><h3>{a11y.prototype}</h3><Prototype src={c.prototype} poster={c.recording?.poster} title={`${c.title}: ${a11y.prototype}`} label={a11y['load prototype']} /></section>}
      </div>
    ) : null
    const decks = c.decks?.map((d) => (
      <section className="pv-more-deck" key={d.title}><h3>{d.title}</h3><SlideDeck slides={d.slides} title={d.title} a11y={a11y} ratio={d.ratio} /></section>
    ))
    const write = cs ? cs.sections.map((s, i) => <section key={i}><h3 dangerouslySetInnerHTML={{ __html: s.title }} /><div dangerouslySetInnerHTML={{ __html: s.html }} /></section>) : null

    let head
    if (m) {
      const labels = data.meta.labels
      const field = (k: string, v?: string) => v ? <div key={k}><dt>{labels[k] || k}</dt>{v.split(' · ').map((x, i) => <dd key={i}>{x}</dd>)}</div> : null
      head = (
        <>
          <p className="rc-crumb">{data.section[openId] || data.tabs[0]?.name} <span>/</span> {c.title}</p>
          <h2 className="pv-title rc-h" id="pv-title">{m.headline || c.title}</h2>
          <dl className="rc-meta">{field('role', m.role)}{field('timeline', m.timeline)}{field('scope', m.scope)}</dl>
          {visit}
          <section className="rc-sec"><h3>{labels.overview}</h3>{lede}</section>
          {m['my role'] && <section className="rc-sec"><h3>{labels['my role']}</h3><p>{m['my role']}</p></section>}
        </>
      )
    } else {
      const scope = (ov.scope || '').split(' · ').filter(Boolean)
      const facts = ([[a11y.role, ov.role || c.role], [a11y.timeline, ov.timeline || c.when], [a11y.goal, ov.goal]] as const).filter(([, v]) => v)
      head = (
        <>
          <h2 className="pv-title" id="pv-title">{c.title} <span>| {cs ? cs.title : c.role}</span></h2>
          <div className="pv-head">
            <div className="pv-lede">{lede}{visit}</div>
            <aside className="pv-side">
              {scope.length > 0 && <><h4>{popup.features}</h4><ul>{scope.map((x) => <li key={x}>{x}</li>)}</ul></>}
              {facts.length > 0 && <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
            </aside>
          </div>
        </>
      )
    }
    body = <div className="pv-cin" key={openId}>{head}{media}{decks}{extra}<div className="pv-write">{write}</div></div>
  }

  return (
    <div className="pv" id="pv" hidden={!openId}>
      <div className="pv-scrim" onClick={onClose} />
      <div className={'pv-book' + (story ? ' story' : '') + (isResume ? ' resume' : '')} role="dialog" aria-modal="true" aria-label={isResume ? data.resume.title : undefined} aria-labelledby={isResume ? undefined : 'pv-title'}>
        <button className="pv-x" onClick={onClose} aria-label={a11y.close}>×</button>
        {!isResume && <button className="pv-turn pv-prev" onClick={() => onStep(-1)} aria-label={a11y['previous project']}>←</button>}
        {!isResume && <button className="pv-turn pv-next" onClick={() => onStep(1)} aria-label={a11y['next project']}>→</button>}
        <div className="pv-page" id="pv-page" ref={page} onScroll={(e) => { const p = e.currentTarget; setMore(p.scrollHeight - p.scrollTop - p.clientHeight >= 40) }}>
          {body}
        </div>
        {!isResume && <p className={'pv-more' + (more ? '' : ' gone')} aria-hidden="true">{popup.scroll}</p>}
      </div>
    </div>
  )
}
