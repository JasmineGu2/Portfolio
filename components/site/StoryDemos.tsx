'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'
import { road } from '@/lib/site/client/road'
import { reduceMotion } from '@/lib/site/client/dispose'

// Two drawn, looping walkthroughs for the Tesla popup. Every frame is worked out from one clock value, so pausing and
// jumping to a step always match. They run only while on screen, and start paused when motion is reduced.

type Words = Record<string, string>
type Draw = (t: number, stage: HTMLElement) => void
const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x))
const mix = (a: number[], b: number[], k: number) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]
const CURSOR = <svg className="dm-cur" viewBox="0 0 24 24"><path d="M5 2.5v16.2l4.3-4 2.7 6.3 2.9-1.2-2.7-6.2h6z" /></svg>
const INFO = <svg className="dm-inf" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.4" /><path d="M8 7.2v3.6M8 5v.1" /></svg>

/** runs draw(t) on a loop of `length` seconds; `rest` is the frame shown when motion is reduced */
function useClock(stage: RefObject<HTMLDivElement>, draw: Draw, length: number, starts: number[], rest: number) {
  const clock = useRef(0)
  const playing = useRef(true)
  const [on, setOn] = useState(true)
  const [step, setStep] = useState(0)
  const paint = useRef<() => void>(() => {})

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const still = reduceMotion()
    playing.current = !still
    setOn(!still)
    clock.current = still ? rest : 0
    let seen = false, last = 0, raf = 0
    paint.current = () => {
      draw(clock.current, el)
      let k = 0
      starts.forEach((s, i) => { if (clock.current >= s - 0.01) k = i })
      setStep(k)
    }
    const tick = (n: number) => {
      raf = 0
      if (!seen) return
      if (playing.current) { clock.current = (clock.current + Math.min(0.1, (n - last) / 1000)) % length; paint.current() }
      last = n
      raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver((e) => {
      seen = e[0].isIntersecting
      if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(tick) }
    }, { threshold: 0.35 })
    io.observe(el)
    const size = new ResizeObserver(() => paint.current())
    size.observe(el)
    paint.current()
    return () => { cancelAnimationFrame(raf); io.disconnect(); size.disconnect() }
    // draw, starts and rest are constants of each demo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    on, step,
    toggle: () => { playing.current = !playing.current; setOn(playing.current) },
    jump: (t: number) => { clock.current = t; paint.current() },
  }
}

function Controls({ words, clock, starts, settled }: { words: Words; clock: ReturnType<typeof useClock>; starts: number[]; settled: number[] }) {
  return (
    <div className="dm-ct">
      <button type="button" className="dm-pp" onClick={clock.toggle}>{clock.on ? words.pause : words.play}</button>
      <ol>
        {starts.map((s, i) => (
          <li key={s}><button type="button" aria-current={clock.step === i ? 'step' : undefined} onClick={() => clock.jump(clock.on ? s : settled[i])}>{words[`step ${i + 1}`]}</button></li>
        ))}
      </ol>
      {words.tag && <em className="dm-tag">{words.tag}</em>}
    </div>
  )
}

/** centre of an element inside the stage, ignoring transforms */
const centre = (e: Element | null, stage: HTMLElement) => {
  let x = 0, y = 0
  let n = e as HTMLElement | null
  if (n) { x = n.offsetWidth / 2; y = n.offsetHeight / 2 }
  while (n && n !== stage) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null }
  return [x, y]
}

// ---------- The review grid and Result Details
const R_STARTS = [0, 2, 4.4, 7.2]
const R_SETTLED = [0.5, 2.8, 5.2, 8.4]
const WHERE: (number | null)[] = [0.35, 0.3, null, 0.12, null, null, null, null]
const drawResults: Draw = (t, st) => {
  const q = (s: string) => st.querySelector<HTMLElement>(s)!
  const W = st.clientWidth, H = st.clientHeight, open = t >= 3.2 && t < 11.4
  const cards = [...st.querySelectorAll<HTMLElement>('.dm-card')]
  const clip = centre(cards[0].querySelector('.dm-im'), st), tip = centre(q('.dm-ih'), st), x = centre(q('.dm-x'), st)
  const rest = [W * 0.62, H * 0.86], aside = [W * 0.86, H * 0.7]
  st.classList.toggle('open', open)
  q('.dm-ref').classList.toggle('on', t < 1.1)
  q('.dm-ref i').style.transform = `rotate(${t * 420}deg)`
  cards.forEach((c, i) => { c.style.opacity = t < 0.35 + i * 0.07 ? '.25' : '1' })
  cards[0].classList.toggle('hv', t > 2.4 && t < 3.3)
  q('.dm-ih').classList.toggle('hv', t > 7.6 && t < 10.2)
  q('.dm-x').classList.toggle('hv', t > 11 && t < 11.5)
  const p = t < 1.3 ? rest : t < 2.6 ? mix(rest, clip, ease((t - 1.3) / 1.3)) : t < 6.4 ? mix(clip, aside, ease((t - 3.6) / 0.9))
    : t < 10.2 ? mix(aside, tip, ease((t - 6.4) / 1.1)) : t < 11.4 ? mix(tip, x, ease((t - 10.2) / 0.8)) : mix(x, rest, ease(t - 11.4))
  const cur = st.querySelector<SVGElement>('.dm-cur')!
  cur.style.transform = `translate(${p[0]}px,${p[1]}px)`
  if (open || t < 0.1) {
    const v = Math.min(0.95, 0.06 + Math.max(0, t - 3.4) * 0.085)
    q('.dm-frame').innerHTML = road({ t: v, box: 1 })
    q('.dm-bar u u').style.width = `${v * 100}%`
    q('.dm-tm').textContent = `0:0${Math.floor(v * 8)} / 0:08`
  }
}

export function ResultsDemo({ words, note }: { words: Words; note: string }) {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => { stage.current?.querySelectorAll('.dm-im').forEach((e, i) => { e.querySelector('.dm-sc')!.innerHTML = road({ t: WHERE[i] }) }) }, [])
  const clock = useClock(stage, drawResults, 12.5, R_STARTS, 8.4)
  const clips = WHERE.map((_, i) => (words[`clip ${i + 1}`] || '').split('|').map((x) => x.trim()))
  return (
    <div className="dm">
      <div className="st-pic">
        <div className="dm-st" ref={stage} role="img" aria-label={words.about}>
          <div className="dm-gr" aria-hidden="true">
            <div className="dm-top"><strong>{words.page}</strong><span className="dm-ref"><i /><span>{words.refreshing}</span></span></div>
            <div className="dm-cg">
              {clips.map(([time, cat], i) => (
                <div className="dm-card" key={i}>
                  <div className="dm-im"><div className="dm-sc" /><svg className="dm-pl" viewBox="0 0 20 20"><path d="M5 3v14l12-7z" /></svg></div>
                  <div className="dm-cp">{words.date}, {time}<strong>{cat} {INFO}</strong></div>
                </div>
              ))}
            </div>
          </div>
          <div className="dm-sh" aria-hidden="true" />
          <div className="dm-md" aria-hidden="true">
            <div className="dm-mt"><strong>{words.window}</strong><span className="dm-x">×</span></div>
            <div className="dm-vd"><div className="dm-frame" /><div className="dm-bar"><u><u /></u><span className="dm-tm" /></div></div>
            <div className="dm-dt">
              {words.date}, {clips[0][0]}<br />
              <strong>{words.category}</strong> {clips[0][1]} <span className="dm-ih">{INFO}<span className="dm-tip"><strong>{words['tip title']}</strong>{words.tip}</span></span><br />
              <strong>{words.summary}</strong> {words['summary text']}
            </div>
          </div>
          {CURSOR}
        </div>
        <Controls words={words} clock={clock} starts={R_STARTS} settled={R_SETTLED} />
        <div className="st-cap" dangerouslySetInnerHTML={{ __html: note }} />
      </div>
    </div>
  )
}

// ---------- The image sidebar: placeholders refill it as it is dragged wider
const S_STARTS = [0, 1.4]
const S_SETTLED = [0.6, 5.2]
const TILES = 12
const drawSkeleton: Draw = (t, st) => {
  const q = (s: string) => st.querySelector<HTMLElement>(s)!
  const W = st.clientWidth, H = st.clientHeight
  // two drags: one column to two, then to three; it slides back at the end of the loop
  const w = 0.24 + 0.17 * ease((t - 1.4) / 1.3) + 0.2 * ease((t - 3.5) / 1.3) - 0.37 * ease((t - 6.6) / 0.7)
  const panel = q('.dm-sk-panel'), list = q('.dm-sk-list')
  panel.style.width = `${w * 100}%`
  const gap = W * 0.014, inner = panel.clientWidth - W * 0.036, cols = w < 0.33 ? 1 : w < 0.5 ? 2 : 3
  const tw = (inner - gap * (cols - 1)) / cols, th = tw * 0.72
  const room = H - list.offsetTop
  ;[...list.children].forEach((c, i) => {
    const e = c as HTMLElement, row = Math.floor(i / cols), y = row * (th + gap)
    e.style.width = `${tw}px`
    e.style.height = `${th}px`
    e.style.transform = `translate(${(i % cols) * (tw + gap)}px,${y}px)`
    e.style.visibility = y < room ? 'visible' : 'hidden'
  })
  const edge = [W * w, H * 0.6], away = [W * 0.78, H * 0.78]
  const p = t < 1.3 ? mix(away, edge, ease(t / 1.2)) : t < 5 ? edge : mix(edge, away, ease((t - 5) / 0.9))
  st.querySelector<SVGElement>('.dm-cur')!.style.transform = `translate(${p[0]}px,${p[1]}px)`
  panel.classList.toggle('drag', t > 1.2 && t < 5)
}

export function SkeletonDemo({ words, note }: { words: Words; note: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const clock = useClock(stage, drawSkeleton, 7.6, S_STARTS, 5.2)
  return (
    <div className="dm">
      <div className="st-pic">
        <div className="dm-st dm-side" ref={stage} role="img" aria-label={words.about}>
          <div className="dm-sk-panel" aria-hidden="true">
            <div className="dm-sk-head"><strong>{words.panel}</strong><span>{words.total}</span></div>
            <div className="dm-sk-list">{Array.from({ length: TILES }, (_, i) => <div className="dm-sk-tile" key={i} />)}</div>
          </div>
          <div className="dm-sk-main" aria-hidden="true">
            <div className="dm-sk-nodes"><span>{words['node 1']}</span><i /><span className="peach">{words['node 2']}</span></div>
            <div className="dm-sk-big" />
          </div>
          {CURSOR}
        </div>
        <Controls words={words} clock={clock} starts={S_STARTS} settled={S_SETTLED} />
        <div className="st-cap" dangerouslySetInnerHTML={{ __html: note }} />
      </div>
    </div>
  )
}
