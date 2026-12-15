// The Work tab's footer: a pixel flower bed on grass and dirt that rises in when it scrolls into view (footer.js),
// click the grass to plant a flower while pixel butterflies drift toward the cursor (garden.js), and five principle
// flowers that open a seed-packet card (principles.js). Copy: content/macbook-desktop.md # Principles.
import { bag, closest, reduceMotion, store } from './dispose'
import { C, S, bed, paint, spriteCanvas, type Sprite } from './sprites'
import type { MdSection } from '@/lib/site/types'

const small = ['tulip', 'tulipK', 'tulipO', 'daisy', 'dandelion', 'cornflower', 'allium', 'poppy', 'roseY', 'roseP', 'bells', 'orchid']
const pick = (r: number) => small[Math.floor(r * small.length)]

// Principle flowers: hand-drawn sprites. Extra colours: d dark, h white, D root dark, Q root light
const PAL: Record<string, string> = { ...C, d: '#3a2a1a', h: '#ffffff', D: '#5a3a22', Q: '#8a5d3b' }
const SP: Record<string, Sprite> = {
  delight: ['..k...k...k..', '..kk.kKk.kk..', '..kKkkKkkKk..', '..kkKkkkKkk..', '...kkkKkkk...', '....kkkkk....', '......g......', '..l...g...l..', '..ll..g..ll..', '...ll.g.ll...', '....llgll....', '.....lgl.....', '......g......', '......g......'],
  empathy: ['...y.y.y...', '..yYyyyYy..', '.yyYdddYyy.', '..ydddddy..', '.yYdddddYy.', '..yyYdYyy..', '...y.y.y...', '.....g.....', '..ll.g.....', '...llg.ll..', '.....gll...', '.....g.....', '.....g.....', '....lg.....'],
  roots: ['....l.l....', '...lGlGl...', '....lgl....', '.....g.....', '..l..g..l..', '...l.g.l...', '....lgl....', '.....g.....', '....QDQ....', '...Q.D.Q...', '..Q..D..Q..', '.Q..Q.Q..Q.', '...Q...Q...'],
  tending: ['........B..', '.......BwB.', '..w.w..BBB.', '.wwYww.....', '..wYw......', '.w.w.w.....', '...g.......', '...g.l.....', '.l.gl......', '..lg.......', '...g.......', '...g.......'],
  curiosity: ['........y.d', '.......ydyh', '..PpP...dy.', '.PpPpP.....', '.pPvPp.....', '.PpPpP.....', '..PpP......', '....g......', '....g......', '...lg......', '....gl.....', '....g......', '....g......'],
}
const BELOW: Record<string, number> = { roots: 5 }

export function initFooter(foot: HTMLElement, principles: MdSection | undefined) {
  const b = bag()
  const reduce = reduceMotion()
  const owned: Element[] = []
  const own = <T extends Element>(el: T) => { owned.push(el); return el }
  b.add(() => owned.forEach((el) => el.remove()))
  const unit = () => Math.max(6, Math.round(foot.clientHeight / 56))
  const groundH = () => unit() * 9

  // ---------- the bed
  const canvas = foot.querySelector<HTMLCanvasElement>('.pf-canvas')!
  const draw = () => bed(canvas, foot.clientWidth, foot.clientHeight, { px: unit(), seed: 31, groundH: groundH() })
  let rt = 0
  b.on(window, 'resize', () => { clearTimeout(rt); rt = window.setTimeout(draw, 150) })
  b.add(() => clearTimeout(rt))
  draw()
  const check = () => { if (foot.getBoundingClientRect().top < innerHeight - 40) foot.classList.add('in') }
  b.on(window, 'scroll', check, { passive: true }); check()
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) foot.classList.add('in') }, { threshold: 0.2 })
  io.observe(foot); b.add(() => io.disconnect())

  // ---------- plant flowers, butterflies (garden.js)
  const layer = own(document.createElement('canvas'))
  layer.className = 'pf-play'; layer.setAttribute('aria-hidden', 'true'); foot.append(layer)
  const g = layer.getContext('2d')!
  g.imageSmoothingEnabled = false
  const fit = () => { layer.width = foot.clientWidth; layer.height = foot.clientHeight }
  fit(); b.on(window, 'resize', fit)
  type Planted = { sp: Sprite; x: number; base: number; born: number }
  const planted: Planted[] = []
  const petals: { x: number; y: number; vx: number; vy: number; col: string; life: number }[] = []
  const bflies = [0, 1, 2].map((i) => ({ x: 120 + i * 260, y: 50 + i * 20, vx: 0, vy: 0, ph: i * 2, col: [C.P, C.k, C.B][i] }))
  let mouse: { x: number; y: number } | null = null
  b.on(foot, 'mousemove', (e) => { const r = foot.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top } })
  b.on(foot, 'mouseleave', () => { mouse = null })
  b.on(foot, 'click', (e) => {
    if (closest(e, 'button, .pp-card')) return
    const r = foot.getBoundingClientRect(), p = unit(), x = Math.round((e.clientX - r.left) / p) * p
    const sp = S[pick(Math.random())], ground = foot.clientHeight - Math.round(p * 6)
    planted.push({ sp, x: x - Math.floor(sp[0].length / 2) * p, base: ground, born: performance.now() })
    for (let i = 0; i < 10; i++) petals.push({ x, y: ground - sp.length * p, vx: (Math.random() - 0.5) * 3, vy: -2 - Math.random() * 2, col: [C.k, C.P, C.y, C.q][i % 4], life: 1 })
    wake()
  })
  const wing = (bf: (typeof bflies)[number], t: number) => {
    const open = Math.sin(t / 90 + bf.ph) > 0, s = 4
    g.fillStyle = C.G; g.fillRect(bf.x, bf.y, s, s * 2)
    g.fillStyle = bf.col
    if (open) { g.fillRect(bf.x - s * 2, bf.y - s, s * 2, s * 2); g.fillRect(bf.x + s, bf.y - s, s * 2, s * 2) }
    else { g.fillRect(bf.x - s, bf.y, s, s * 2); g.fillRect(bf.x + s, bf.y, s, s * 2) }
  }
  let raf = 0, visible = false
  const loop = (t: number) => {
    g.clearRect(0, 0, layer.width, layer.height)
    const p = unit()
    for (const f of planted) {
      const k = reduce ? 1 : Math.min(1, (t - f.born) / 900), rows = Math.ceil(f.sp.length * k)
      paint(g, f.sp.slice(f.sp.length - rows), f.x, f.base - rows * p, p)
    }
    for (let i = petals.length - 1; i >= 0; i--) {
      const q = petals[i]
      q.x += q.vx; q.y += q.vy; q.vy += 0.12; q.life -= 0.015
      if (q.life <= 0) { petals.splice(i, 1); continue }
      g.globalAlpha = q.life; g.fillStyle = q.col; g.fillRect(Math.round(q.x / 3) * 3, Math.round(q.y / 3) * 3, 4, 4); g.globalAlpha = 1
    }
    for (const bf of bflies) {
      const tx = mouse ? mouse.x + Math.sin(t / 700 + bf.ph) * 60 : 100 + ((t / 30 + bf.ph * 300) % Math.max(1, layer.width - 200))
      const ty = mouse ? mouse.y - 30 + Math.cos(t / 500 + bf.ph) * 30 : 40 + Math.sin(t / 900 + bf.ph) * 30
      bf.vx += (tx - bf.x) * 0.0015; bf.vy += (ty - bf.y) * 0.0015; bf.vx *= 0.94; bf.vy *= 0.94
      bf.x += bf.vx + Math.sin(t / 160 + bf.ph) * 0.6; bf.y += bf.vy + Math.cos(t / 130 + bf.ph) * 0.5
      wing(bf, t)
    }
    if (visible && !reduce) raf = requestAnimationFrame(loop)
  }
  const wake = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop) }
  const vio = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else cancelAnimationFrame(raf) })
  vio.observe(foot)
  b.add(() => { vio.disconnect(); cancelAnimationFrame(raf) })

  // ---------- principle flowers (principles.js)
  const top = principles?.kv || {}
  const items: Record<string, Record<string, string>> = {}
  for (const s of principles?.subs || []) items[s.name] = s.kv
  const flower = (id: string, px: number) => spriteCanvas(SP[id], px, '', PAL)
  const pLayer = own(document.createElement('div'))
  pLayer.className = 'pp-layer'; foot.append(pLayer)
  const order = ['delight', 'empathy', 'roots', 'tending', 'curiosity'], xs = [9, 27, 47, 64, 79]
  const ppx = () => Math.max(7, Math.round(foot.clientHeight / 26))
  const btns = order.filter((id) => items[id]).map((id, i) => {
    const el = document.createElement('button')
    el.className = 'pp pp-' + id; el.dataset.id = id
    el.setAttribute('aria-label', items[id].title || id); el.setAttribute('aria-expanded', 'false')
    el.style.left = xs[i] + '%'; el.style.setProperty('--sway', 3.2 + i * 0.7 + 's'); el.style.setProperty('--delay', -i * 0.9 + 's')
    el.append(flower(id, ppx())); pLayer.append(el)
    return el
  })
  const place = () => {
    const p = ppx()
    btns.forEach((el) => {
      const id = el.dataset.id!
      el.querySelector('canvas')!.replaceWith(flower(id, p))
      el.style.bottom = groundH() - (BELOW[id] || 0) * p - p + 'px'
    })
  }
  place(); b.on(window, 'resize', place)

  let seen = store.get('mdv1-principles') === '1'
  if (!seen && top.hint) { const hint = own(document.createElement('p')); hint.className = 'pp-hint'; hint.textContent = top.hint; foot.append(hint) }

  const sun = pLayer.querySelector<HTMLElement>('.pp-empathy')
  if (sun && !reduce) b.on(foot, 'mousemove', (e) => {
    const r = sun.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2)
    sun.style.setProperty('--lean', Math.max(-14, Math.min(14, dx / 30)) + 'deg')
  })

  const card = own(document.createElement('div'))
  card.className = 'pp-card'; card.setAttribute('role', 'dialog'); card.hidden = true
  foot.append(card)
  let openFor: HTMLElement | null = null
  const close = () => {
    if (!openFor) return
    openFor.setAttribute('aria-expanded', 'false'); openFor.classList.remove('open')
    const was = openFor
    openFor = null; card.classList.remove('in')
    b.timeout(() => { if (!openFor) card.hidden = true }, 220)
    was.focus({ preventScroll: true })
  }
  const open = (el: HTMLElement) => {
    if (openFor === el) { close(); return }
    if (openFor) { openFor.classList.remove('open'); openFor.setAttribute('aria-expanded', 'false') }
    const id = el.dataset.id!, it = items[id]
    card.innerHTML = '<span class="pp-tape"></span><div class="pp-art"></div><div><p class="pp-title"></p><p class="pp-line"></p></div><button class="pp-x" aria-label=""></button>'
    card.querySelector('.pp-art')!.append(flower(id, 4))
    card.querySelector('.pp-title')!.textContent = it.title || ''
    card.querySelector('.pp-line')!.textContent = it.line || ''
    const x = card.querySelector<HTMLButtonElement>('.pp-x')!
    x.setAttribute('aria-label', top.close || ''); x.onclick = close
    card.setAttribute('aria-label', it.title || '')
    const fr = foot.getBoundingClientRect(), br = el.getBoundingClientRect()
    card.hidden = false
    const w = card.offsetWidth, left = Math.max(12, Math.min(fr.width - w - 12, br.left - fr.left + br.width / 2 - w / 2))
    card.style.left = left + 'px'; card.style.bottom = fr.bottom - br.top + 10 + 'px'
    card.style.setProperty('--tilt', (Math.random() < 0.5 ? -1.5 : 1.5) + 'deg')
    void card.offsetWidth; card.classList.add('in')
    el.classList.add('open'); el.setAttribute('aria-expanded', 'true'); openFor = el
    if (!reduce) for (let i = 0; i < 8; i++) {
      const s = document.createElement('i')
      s.className = 'pp-petal'
      s.style.left = br.left - fr.left + br.width / 2 + 'px'; s.style.bottom = fr.bottom - br.top + 'px'
      s.style.setProperty('--dx', (Math.random() - 0.5) * 90 + 'px'); s.style.setProperty('--dy', -30 - Math.random() * 50 + 'px')
      s.style.background = [PAL.k, PAL.P, PAL.y, PAL.w, PAL.q][i % 5]
      foot.append(s); b.timeout(() => s.remove(), 1100)
    }
    if (!seen) { seen = true; store.set('mdv1-principles', '1'); foot.querySelector('.pp-hint')?.classList.add('gone') }
  }
  b.on(pLayer, 'click', (e) => { const el = closest(e, '.pp'); if (el) { e.stopPropagation(); open(el) } })
  b.on(document, 'click', (e) => { if (openFor && !closest(e, '.pp-card, .pp')) close() })
  b.on(document, 'keydown', (e) => { if (e.key === 'Escape') close() })

  return () => { b.dispose(); foot.classList.remove('in') }
}

/** A row of tiny flowers above the tabs (garden.js) */
export function fillDivider(row: HTMLElement) {
  const order = ['dandelion', 'tulipK', 'daisy', 'cornflower', 'allium', 'tulip', 'roseP', 'bells', 'poppy', 'orchid', 'tulipO', 'daisy']
  row.replaceChildren(...Array.from({ length: 26 }, (_, i) => spriteCanvas(S[order[i % order.length]], 3)))
  return () => row.replaceChildren()
}

/** A sprout grows out of a card's corner on hover (garden.js) */
export function sprout(card: HTMLElement) {
  if (card.querySelector('.pg-sprout')) return
  const s = spriteCanvas(S[pick(Math.random())], 4, 'pg-sprout')
  card.append(s)
  card.addEventListener('mouseleave', () => s.remove(), { once: true })
}
