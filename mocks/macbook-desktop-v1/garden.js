// Pixel flowers through the page, all from the shared sprites (pixelsprites.js):
// - a row of tiny flowers above the tabs, a sprout on card hover
// - an interactive footer: click the grass to plant a flower; pixel butterflies drift toward the cursor
(() => {
  const PS = window.PixelSprites; if (!PS) return
  const { S, C, paint } = PS
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sprite = (name, px, cls = '') => {
    const sp = typeof name === 'string' ? S[name] : name, c = document.createElement('canvas')
    const w = sp[0].length * px, h = sp.length * px
    c.width = w; c.height = h; c.style.width = w + 'px'; c.style.height = h + 'px'; c.className = cls; c.setAttribute('aria-hidden', 'true')
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; paint(g, sp, 0, 0, px)
    return c
  }
  const small = ['tulip', 'tulipK', 'tulipO', 'daisy', 'dandelion', 'cornflower', 'allium', 'poppy', 'roseY', 'roseP', 'bells', 'orchid']
  const pick = (r) => small[Math.floor(r * small.length)]

  const start = () => {
    // ---------- 1. a row of tiny flowers above the tabs
    const tabsNav = document.querySelector('nav.tabs')
    if (tabsNav && !document.querySelector('.pg-divider')) {
      const row = document.createElement('div'); row.className = 'pg-divider wrap'; row.setAttribute('aria-hidden', 'true')
      const order = ['dandelion', 'tulipK', 'daisy', 'cornflower', 'allium', 'tulip', 'roseP', 'bells', 'poppy', 'orchid', 'tulipO', 'daisy']
      for (let i = 0; i < 26; i++) row.append(sprite(order[i % order.length], 3))
      tabsNav.before(row)
    }

    // ---------- 3. a sprout grows out of a card's corner on hover
    const grid = document.getElementById('grid')
    grid?.addEventListener('mouseover', (e) => {
      const pj = e.target.closest('.pj'); if (!pj || pj.querySelector('.pg-sprout')) return
      const s = sprite(pick(Math.random()), 4, 'pg-sprout'); pj.append(s)
      pj.addEventListener('mouseleave', () => s.remove(), { once: true })
    })

    // ---------- interactive footer: plant flowers, butterflies
    const foot = document.getElementById('pf-foot')
    if (foot) {
      const layer = document.createElement('canvas'); layer.className = 'pf-play'; layer.setAttribute('aria-hidden', 'true'); foot.append(layer)
      const g = layer.getContext('2d'); g.imageSmoothingEnabled = false
      const fit = () => { layer.width = foot.clientWidth; layer.height = foot.clientHeight }
      fit(); addEventListener('resize', fit)
      const px = () => Math.max(6, Math.round(foot.clientHeight / 56))
      const planted = [], petals = [], bflies = [0, 1, 2].map((i) => ({ x: 120 + i * 260, y: 50 + i * 20, vx: 0, vy: 0, ph: i * 2, col: [C.P, C.k, C.B][i] }))
      let mouse = null
      foot.addEventListener('mousemove', (e) => { const r = foot.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top } })
      foot.addEventListener('mouseleave', () => { mouse = null })
      foot.addEventListener('click', (e) => {
        if (e.target.closest('button')) return
        const r = foot.getBoundingClientRect(), p = px(), x = Math.round((e.clientX - r.left) / p) * p
        const name = pick(Math.random()), sp = S[name], ground = foot.clientHeight - Math.round(p * 6)
        planted.push({ sp, x: x - Math.floor(sp[0].length / 2) * p, base: ground, born: performance.now() })
        for (let i = 0; i < 10; i++) petals.push({ x, y: ground - sp.length * p, vx: (Math.random() - .5) * 3, vy: -2 - Math.random() * 2, col: [C.k, C.P, C.y, C.q][i % 4], life: 1 })
        wake()
      })
      const wing = (b, t) => {
        const open = Math.sin(t / 90 + b.ph) > 0, s = 4
        g.fillStyle = C.G; g.fillRect(b.x, b.y, s, s * 2)
        g.fillStyle = b.col
        if (open) { g.fillRect(b.x - s * 2, b.y - s, s * 2, s * 2); g.fillRect(b.x + s, b.y - s, s * 2, s * 2) }
        else { g.fillRect(b.x - s, b.y, s, s * 2); g.fillRect(b.x + s, b.y, s, s * 2) }
      }
      let raf = 0, visible = false
      const loop = (t) => {
        g.clearRect(0, 0, layer.width, layer.height)
        const p = px()
        for (const f of planted) {
          const k = reduce ? 1 : Math.min(1, (t - f.born) / 900), rows = Math.ceil(f.sp.length * k)
          paint(g, f.sp.slice(f.sp.length - rows), f.x, f.base - rows * p, p)
        }
        for (let i = petals.length - 1; i >= 0; i--) {
          const q = petals[i]; q.x += q.vx; q.y += q.vy; q.vy += .12; q.life -= .015
          if (q.life <= 0) { petals.splice(i, 1); continue }
          g.globalAlpha = q.life; g.fillStyle = q.col; g.fillRect(Math.round(q.x / 3) * 3, Math.round(q.y / 3) * 3, 4, 4); g.globalAlpha = 1
        }
        for (const b of bflies) {
          const tx = mouse ? mouse.x + Math.sin(t / 700 + b.ph) * 60 : 100 + ((t / 30 + b.ph * 300) % (layer.width - 200)), ty = mouse ? mouse.y - 30 + Math.cos(t / 500 + b.ph) * 30 : 40 + Math.sin(t / 900 + b.ph) * 30
          b.vx += (tx - b.x) * .0015; b.vy += (ty - b.y) * .0015; b.vx *= .94; b.vy *= .94
          b.x += b.vx + Math.sin(t / 160 + b.ph) * .6; b.y += b.vy + Math.cos(t / 130 + b.ph) * .5
          wing(b, t)
        }
        if (visible && !reduce) raf = requestAnimationFrame(loop)
      }
      const wake = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop) }
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else cancelAnimationFrame(raf) }).observe(foot)
    }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start()
})()
