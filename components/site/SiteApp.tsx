'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { initLaptop } from '@/lib/site/client/laptop'
import { fillDivider, initFooter } from '@/lib/site/client/footer'
import { reduceMotion } from '@/lib/site/client/dispose'
import type { SiteData } from '@/lib/site/types'
import { WorkSection } from './WorkSection'
import { CasePopup } from './CasePopup'

// The site (ported from mocks/site-v1): two top-level tabs. Work (default) = the work section and the pixel flower footer.
// Play (?tab=play) = only the laptop, one screen tall. The tab is set on <html> (wp-work / wp-play) by the pre-paint script
// in app/(site)/layout.tsx and switched here; the canvas/DOM parts are started from one effect and torn down on unmount.

type Tab = 'work' | 'play'

export function SiteApp({ data }: { data: SiteData }) {
  const [tab, setTab] = useState<Tab>('work')
  const [clock, setClock] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const openRef = useRef<string | null>(null)
  openRef.current = openId
  const lastFocus = useRef<HTMLElement | null>(null)
  const laptop = useRef<ReturnType<typeof initLaptop> | null>(null)
  const ui = data.desk.UI?.kv || {}
  const wp = data.workplay

  // ---------- Case-study popup
  // the resume popup: one id per version (content/resume.md)
  const isResume = useCallback((id: string) => data.resume.versions.some((v) => v.id === id), [data.resume])
  const open = useCallback((id: string, fromHash = false) => {
    if (!data.cards[id] && !isResume(id)) return
    if (!openRef.current) lastFocus.current = document.activeElement as HTMLElement | null
    setOpenId(id)
    document.body.classList.add('locked')
    if (!fromHash) history.replaceState(null, '', '#' + id)
  }, [data.cards, isResume])
  const close = useCallback(() => {
    if (!openRef.current) return
    setOpenId(null)
    document.body.classList.remove('locked')
    history.replaceState(null, '', location.pathname + location.search)
    lastFocus.current?.focus?.({ preventScroll: true })
  }, [])
  const step = useCallback((d: number) => {
    const id = openRef.current
    if (!id || isResume(id)) return
    // the open card's tab if it has it, else every card in tab order
    const inTab = data.tabs.find((t) => t.items.some((x) => x.id === id))
    const order = (inTab ? inTab.items : data.tabs.flatMap((t) => t.items)).map((x) => x.id)
    const i = order.indexOf(id)
    open(order[(i + d + order.length) % order.length])
  }, [data.tabs, open, isResume])

  useEffect(() => {
    if (openId && !document.activeElement?.closest('.pv-toggle')) document.querySelector<HTMLElement>('#pv .pv-x')?.focus({ preventScroll: true })
  }, [openId])

  // ---------- Work | Play
  const show = useCallback((t: Tab, push: boolean) => {
    const root = document.documentElement, play = t === 'play'
    root.classList.toggle('wp-play', play); root.classList.toggle('wp-work', !play)
    setTab(t)
    if (!play) document.body.classList.remove('lt-open')
    if (push) {
      const q = new URLSearchParams(location.search)
      if (play) q.set('tab', 'play')
      else { q.delete('tab'); q.delete('open') }
      history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash)
      scrollTo(0, 0)
    }
    if (play) requestAnimationFrame(() => laptop.current?.relayout())
  }, [])

  useEffect(() => {
    show(document.documentElement.classList.contains('wp-play') ? 'play' : 'work', false)

    // clock
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }))
    tick()
    const clockT = setInterval(tick, 1000)

    // the canvas/DOM parts
    const lt = document.getElementById('lt')!
    const lap = initLaptop(lt, data, { openCase: (id) => open(id), popupOpen: () => !!openRef.current })
    laptop.current = lap
    const offFoot = initFooter(document.getElementById('pf-foot')!, data.desk.Principles)
    const offDivider = fillDivider(document.querySelector<HTMLElement>('[data-divider]')!)
    const playLate = document.documentElement.classList.contains('wp-play') ? setTimeout(() => lap.relayout(), 300) : 0

    // anything with data-open (cards, Most recently rows, intro links) opens its case study
    const onClick = (e: MouseEvent) => {
      const t = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-open]') : null
      if (!t || !t.dataset.open) return
      if (t.matches('a[target]') && (e.metaKey || e.ctrlKey || e.shiftKey)) return // cmd-click still opens the file in a tab
      e.preventDefault(); open(t.dataset.open)
    }
    const onKey = (e: KeyboardEvent) => {
      const id = openRef.current
      if (id) {
        // inside a slide deck the arrow keys turn slides (SlideDeck), not projects
        const inDeck = e.target instanceof Element && !!e.target.closest('[data-deck]')
        if (e.key === 'Escape') close()
        else if (inDeck && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return
        else if (e.key === 'ArrowLeft') step(-1)
        else if (e.key === 'ArrowRight') step(1)
        else if (e.key === 'Tab') { // keep focus inside the popup
          const pv = document.getElementById('pv')!
          const f = [...pv.querySelectorAll<HTMLElement>('button, a[href], summary')].filter((x) => x.offsetParent)
          if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
          else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
        }
      } else if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLElement && e.target.matches('li[data-open]')) {
        e.preventDefault(); open(e.target.dataset.open!)
      }
    }
    document.addEventListener('click', onClick)
    document.addEventListener('keydown', onKey)
    const fromHash = decodeURIComponent(location.hash.slice(1))
    if (data.cards[fromHash] || isResume(fromHash)) open(fromHash, true)

    return () => {
      clearInterval(clockT); clearTimeout(playLate)
      document.removeEventListener('click', onClick)
      document.removeEventListener('keydown', onKey)
      lap.dispose(); laptop.current = null
      offFoot(); offDivider()
    }
  }, [data, open, close, step, show, isResume])

  const onSwitchKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const next: Tab = tab === 'work' ? 'play' : 'work'
    show(next, true)
    document.getElementById('wp-' + next)?.focus()
  }
  const toggleDark = () => {
    const dark = document.documentElement.classList.toggle('dark')
    try { localStorage.setItem('cv1-theme', dark ? 'dark' : 'light') } catch { /* private mode */ }
  }

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="die" filterUnits="userSpaceOnUse" x="-12" y="-12" width="124" height="124">
            {/* blocky: sample the sticker once every 4 units and grow each sample into a square, then a square white border */}
            <feFlood x="2" y="2" width="1" height="1" floodColor="#000" />
            <feComposite width="4" height="4" />
            <feTile result="grid" />
            <feComposite in="SourceGraphic" in2="grid" operator="in" />
            <feMorphology operator="dilate" radius="2" result="px" />
            <feMorphology in="px" operator="dilate" radius="5" result="d" />
            <feFlood floodColor="#fff" />
            <feComposite in2="d" operator="in" result="w" />
            <feMerge><feMergeNode in="w" /><feMergeNode in="px" /></feMerge>
          </filter>
          <linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fafafa" /><stop offset=".38" stopColor="#b9bcc1" /><stop offset=".52" stopColor="#f4f4f5" />
            <stop offset=".7" stopColor="#9da1a7" /><stop offset="1" stopColor="#e9eaec" />
          </linearGradient>
          <path id="apple" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
        </defs>
      </svg>

      {/* Top-level tabs: Work | Play (words: content/site-workplay.md) */}
      <nav className="wp-switch" id="wp-switch" role="tablist" aria-label={wp.label} onKeyDown={onSwitchKey}>
        {(['work', 'play'] as const).map((t) => (
          <button key={t} role="tab" data-wp={t} id={'wp-' + t} aria-controls={t === 'work' ? 'work' : 'lt'} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} className={tab === t ? 'on' : ''} onClick={() => show(t, true)}>
            {t === 'work' ? wp.work : wp.play}
          </button>
        ))}
      </nav>

      <div className="corner">
        <span className="clock" id="clock">{clock}</span>
        <button className="theme" id="theme" aria-label={data.a11y['dark mode']} onClick={toggleDark}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
        </button>
      </div>

      {/* The motif: a laptop. Closed it shows the stickers; open it shows the desktop. */}
      <header className="lt px-stickers" id="lt" role="tabpanel" aria-labelledby="wp-play">
        <div className="lt-stage" id="stage">
          <div className="lt-world" id="world">
            <div className="lt-drop" />
            <div className="lt-base" aria-hidden="true"><div className="lt-deck"><div className="lt-keys" /><div className="lt-pad" /></div></div>
            <div className="lt-lid flat" id="lid">
              <div className="lt-face lt-outer" id="outer">
                <svg className="lt-mark" viewBox="0 0 960 670" aria-hidden="true"><use href="#apple" transform="translate(397.2 252.2) scale(6.9)" fill="url(#mirror)" /></svg>
                <div className="lt-stickers" id="stickers" role="group" />
              </div>
              <div className="lt-face lt-inner">
                <div className="lt-screen" id="screen"><div className="lt-replica" id="replica" aria-hidden="true" /><div className="lt-glass" id="glass" /></div>
              </div>
            </div>
          </div>
          <button className="lt-lip" id="lip" aria-label={ui.open}><span /></button>
        </div>
        <div className="lt-fade" id="fade" aria-hidden="true" />
        {/* The live desktop sits flat over the screen once the lid is open */}
        <div className="lt-host" id="host" {...({ inert: '' } as object)}><div className="os" id="os" /></div>
        <button className="lt-power" id="power" hidden aria-label={ui.power}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8" /><path d="M6.4 6.6a8 8 0 1 0 11.2 0" /></svg>
        </button>
        <div className="lt-pop" id="pop" role="dialog" aria-live="polite" hidden />
        <div className="lt-bar" id="bar">
          <p className="lt-hint" id="hint">{wp.playHint || ui.hint}</p>
          <div className="lt-btns">
            <button className="pill" id="b-open">{ui.open}</button>
            <button className="pill" id="b-full" hidden>{ui.full}</button>
            <button className="pill" id="b-close" hidden>{ui.close}</button>
            <button className="pill quiet" id="b-reset" hidden>{ui['reset stickers']}</button>
          </div>
        </div>
      </header>

      <span id="motif-label" hidden />
      <WorkSection data={data} />

      {/* Footer: a pixel flower bed that fades in from the page */}
      <footer className="pf-foot" id="pf-foot">
        <canvas className="pf-canvas" aria-hidden="true" />
        <button className="pf-top" id="pf-top" onClick={() => scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' })}>
          {data.desk.Footer?.kv.top}
        </button>
      </footer>

      <CasePopup data={data} openId={openId} onClose={close} onStep={step} onOpen={open} />
    </>
  )
}
