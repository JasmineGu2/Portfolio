'use client'

import { useState } from 'react'
import { sprout } from '@/lib/site/client/footer'
import type { SiteCard, SiteData } from '@/lib/site/types'

// The Work tab (mocks/cynthia-v1/app.js + macbook-desktop-v1/work.js): name, intro, social links, Most recently,
// then the Work / Side projects / Community tabs over a grid of "Title / Status Year" cards. Cards and intro links carry
// data-open; SiteApp turns a click on any of them into the case-study popup.

const ICONS: Record<string, string> = {
  GitHub: '<path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
  LinkedIn: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  Resume: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  Email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
}

function Media({ c }: { c: SiteCard }) {
  if (c.video) return <video muted loop playsInline preload="none" poster={c.thumb || c.image} src={c.video} />
  if (!c.image) return null
  const logo = /\.(png|svg)$/.test(c.image) && !/poster|cover|still/.test(c.image)
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={c.image} alt="" loading="lazy" className={logo ? 'contain' : undefined} />
}

export function WorkSection({ data }: { data: SiteData }) {
  const [tab, setTab] = useState(0)
  const current = data.tabs[tab] || data.tabs[0]
  const { cards } = data

  return (
    <main>
      <section className="wrap top" id="work">
        <div className="body">
          <h1 className="sig" id="sig" aria-label={data.name}>
            <span className="name">{data.name}</span>
          </h1>
          <div id="intro">
            {data.intro.map((html, i) => (
              <p key={i} className="intro fade" style={{ animationDelay: `${1.6 + i * 0.15}s` }} dangerouslySetInnerHTML={{ __html: html }} />
            ))}
          </div>
          <ul className="social" id="social">
            {data.links.map((l, i) => (
              <li key={l.label} className="fade" style={{ animationDelay: `${1.9 + i * 0.06}s` }}>
                <a href={l.href} target="_blank" rel="noopener" data-open={data.resume.versions.find((v) => v.file === l.href)?.id}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[l.label] || ICONS.Resume }} />
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <aside className="recent">
          <h2 id="recent-title" className="fade" style={{ animationDelay: '1.7s' }}>{data.recent.title}</h2>
          <ol id="recent">
            {data.recent.rows.map((r, i) => {
              const c = cards[r.id] || ({} as SiteCard)
              return (
                <li key={r.id + i} className="fade" style={{ animationDelay: `${1.8 + i * 0.08}s` }} data-open={r.id} tabIndex={0} role="button">
                  <b>{c.title || r.id}</b>
                  <span className="k">{r.kind}</span>
                  <span className="y">{r.year}</span>
                  <small>{c.blurb}</small>
                </li>
              )
            })}
          </ol>
        </aside>
      </section>
      <div className="pg-divider wrap" aria-hidden="true" data-divider />
      <nav className="tabs" aria-label={data.a11y.sections}>
        <div className="wrap" id="tabs">
          {data.tabs.map((t, i) => (
            <button key={t.name} style={{ ['--c' as string]: t.dot }} className={i === tab ? 'on' : ''} aria-pressed={i === tab} onClick={() => setTab(i)}>
              {t.name}
            </button>
          ))}
        </div>
      </nav>
      <section className="wrap grid-wrap">
        <div className="grid" id="grid">
          {current?.items.map(({ id, year }, i) => {
            const c = cards[id]
            const rest = c.card || year
            return (
              <button
                key={current.name + id}
                className="pj"
                style={{ animationDelay: `${i * 0.05}s` }}
                data-open={id}
                onMouseEnter={(e) => { sprout(e.currentTarget); e.currentTarget.querySelector('video')?.play().catch(() => {}) }}
                onMouseLeave={(e) => e.currentTarget.querySelector('video')?.pause()}
              >
                <div className="th"><Media c={c} /></div>
                <p>
                  <b>{c.title}</b>
                  {rest && <><span className="sl">/</span><span className="st">{rest}</span></>}
                </p>
              </button>
            )
          })}
        </div>
      </section>
    </main>
  )
}
