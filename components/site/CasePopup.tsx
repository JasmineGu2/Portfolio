'use client'

import { useEffect, useRef, useState } from 'react'
import type { SiteData } from '@/lib/site/types'

// The case-study popup (cynthia-v1/app.js, with the header work.js rewrites it into: breadcrumb, sentence-case headline,
// Role / Timeline / Scope, Overview, My role). Cards without a work-meta.md block keep the original cynthia header.
// Write-ups are HTML rendered on the server from content/<id>-case-study.md (escaped there).

export function CasePopup({ data, openId, onClose, onStep }: { data: SiteData; openId: string | null; onClose: () => void; onStep: (d: number) => void }) {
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
  if (openId && c) {
    const cs = data.cases[openId]
    const ov = data.overviews[openId] || {}
    const m = data.meta.items[openId]
    const lede = cs ? cs.lede.map((h, i) => <p key={i} dangerouslySetInnerHTML={{ __html: h }} />)
      : <><p>{c.blurb}</p><p className="pv-soon">{popup['write-up soon']}</p></>
    const visit = c.link && /^https?:/.test(c.link)
      ? <p className="pv-links"><a href={c.link} target="_blank" rel="noopener">{popup.visit} ↗</a></p> : null
    const media = c.video ? (
      <figure className="pv-media"><div className="frame"><div className="pv-chrome"><i /><i /><i /></div><video src={c.video} poster={c.image} muted loop playsInline autoPlay /></div></figure>
    ) : c.image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <figure className="pv-media"><div className="frame"><div className="pv-chrome"><i /><i /><i /></div><img src={c.image} alt="" /></div></figure>
    ) : null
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
          <section className="rc-sec"><h3>{labels.overview}</h3>{lede}{visit}</section>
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
    body = <div className="pv-cin" key={openId}>{head}{media}<div className="pv-write">{write}</div></div>
  }

  return (
    <div className="pv" id="pv" hidden={!openId}>
      <div className="pv-scrim" onClick={onClose} />
      <div className="pv-book" role="dialog" aria-modal="true" aria-labelledby="pv-title">
        <button className="pv-x" onClick={onClose} aria-label={a11y.close}>×</button>
        <button className="pv-turn pv-prev" onClick={() => onStep(-1)} aria-label={a11y['previous project']}>←</button>
        <button className="pv-turn pv-next" onClick={() => onStep(1)} aria-label={a11y['next project']}>→</button>
        <div className="pv-page" id="pv-page" ref={page} onScroll={(e) => { const p = e.currentTarget; setMore(p.scrollHeight - p.scrollTop - p.clientHeight >= 40) }}>
          {body}
        </div>
        <p className={'pv-more' + (more ? '' : ' gone')} aria-hidden="true">{popup.scroll}</p>
      </div>
    </div>
  )
}
