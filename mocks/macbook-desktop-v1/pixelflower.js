// Glyph-mosaic flowers: flowers drawn as a grid of little cells (filled squares with x / o / c inside, outlined
// squares, crosses, dots, 1s and 0s for the stem), in lavender, orange, ink and lime, with scattered x marks and dot
// clusters around them. Technique inspired by a reference Jazz saved; the drawing itself is original and generated.
// window.PixelFlowers.draw(canvas, { w, h, cell, seed, flowers: [{ x, y, r, petals, rot, stem }], sprinkle })
//   x, y in px of the logical w x h; r = petal length; stem = [endX, endY] (curves down to it) or null.
window.PixelFlowers = (() => {
  const C = { lav: '#a990f2', lavLt: '#c9b9f8', org: '#e57a45', ink: '#1d1d1f', lime: '#b5f05a', paper: '#fbf8f2' }
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

  // What is at point (px, py)? Returns { col, s (0..1 shade), kind } or null
  const sample = (flowers, px, py, cell) => {
    let hit = null
    for (const f of flowers) {
      // stem: quadratic curve from the centre down to f.stem
      if (f.stem) {
        const [ex, ey] = f.stem, mx = (f.x + ex) / 2 + f.r * .35, my = (f.y + ey) / 2
        for (let t = 0; t <= 1; t += .02) {
          const qx = (1 - t) * (1 - t) * f.x + 2 * (1 - t) * t * mx + t * t * ex, qy = (1 - t) * (1 - t) * f.y + 2 * (1 - t) * t * my + t * t * ey
          const d = Math.hypot(px - qx, py - qy), w = f.r * .06 + cell * 1.1
          if (d < w) { hit = { col: C.ink, s: .55 + .45 * (1 - d / w), kind: 'stem' }; break }
        }
        // one leaf off the stem
        const lx = (f.x + ex) / 2 + f.r * .25, ly = f.y + (ey - f.y) * .62, la = -.7
        const u = (px - lx) * Math.cos(la) + (py - ly) * Math.sin(la), v = -(px - lx) * Math.sin(la) + (py - ly) * Math.cos(la)
        const e = (u - f.r * .35) ** 2 / (f.r * .38) ** 2 + v * v / (f.r * .14) ** 2
        if (e < 1) hit = { col: C.lav, s: .3 + .6 * (1 - e) + (Math.abs(v) < cell * .6 ? .25 : 0), kind: 'leaf' }
      }
      // petals (back layer first, the front ones win)
      const dx = px - f.x, dy = py - f.y
      for (let i = 0; i < f.petals; i++) {
        const a = f.rot + i * Math.PI * 2 / f.petals
        const u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a)
        const e = (u - f.r * .55) ** 2 / (f.r * .5) ** 2 + v * v / (f.r * .3) ** 2
        if (e < 1) {
          const col = i % 3 === 1 ? C.org : i % 3 === 2 ? C.lavLt : C.lav
          const vein = (Math.floor(Math.abs(v) / cell) % 3 === 0) ? .15 : 0
          // the rim of each petal is drawn in ink, so petals read as shapes
          if (e > .8) hit = { col: C.ink, s: .55, kind: 'petal', rim: true }
          else hit = { col, s: Math.min(1, .5 + .5 * Math.pow(1 - u / f.r, .6) + vein), kind: 'petal' }
        }
      }
      const dc = Math.hypot(dx, dy)
      if (dc < f.r * .2) hit = { col: C.ink, s: .7 + .3 * (1 - dc / (f.r * .2)), kind: 'centre' }
    }
    return hit
  }

  const glyphs = { petal: ['x', 'o', 'c', 'x', 'o'], centre: ['o', 'x', '0'], stem: ['1', '0', '1'], leaf: ['c', 'x', 'o'] }

  // o.colors: palette overrides { lav, lavLt, org, ink, lime, paper }; o.mode 'ramp' draws classic typewriter ASCII
  // (characters from light to dense) instead of cells; o.mono draws every character in ink
  const BASE = { ...C }, RAMP = ' .,:;-=+*#%@'
  const draw = (canvas, o) => {
    Object.assign(C, BASE, o.colors || {})
    try { drawWith(canvas, o) } finally { Object.assign(C, BASE) }
  }
  const drawWith = (canvas, o) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const W = o.w, H = o.h, c = o.cell || 12
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const rand = rng(o.seed || 7)
    g.fillStyle = o.paper || C.paper; g.fillRect(0, 0, W, H)
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${c * .62}px "JetBrains Mono", ui-monospace, monospace`

    for (let y = c / 2; y < H; y += c) for (let x = c / 2; x < W; x += c) {
      const h = sample(o.flowers, x, y, c); if (!h) continue
      const s = Math.max(0, Math.min(1, h.s + (rand() - .5) * .3))
      if (o.mode === 'ramp') {
        if (rand() > .9 + s) continue
        const ch = h.rim ? (rand() < .5 ? '#' : '%') : RAMP[Math.max(3, Math.round((.35 + s * .65) * (RAMP.length - 1)))]
        g.font = `700 ${c * 1.05}px "JetBrains Mono", ui-monospace, monospace`
        g.fillStyle = o.mono || h.rim ? C.ink : (h.col === C.lavLt ? C.lav : h.col); g.fillText(ch, x, y + .5)
        continue
      }
      if (h.rim ? rand() < .35 : rand() > .55 + s * .8) continue // dither the edges
      const ch = glyphs[h.kind][Math.floor(rand() * glyphs[h.kind].length)]
      // stems get the odd lime cell, petals the odd ink one
      let col = h.col
      if (h.kind === 'stem' && rand() < .16) col = C.lime
      if (h.kind === 'petal' && rand() < .05) col = C.ink
      const light = col === C.lime || col === C.lavLt
      if (s > .5 && !h.rim || (h.rim && rand() < .25)) {
        const k = c * .86; g.fillStyle = col; g.fillRect(x - k / 2, y - k / 2, k, k)
        g.fillStyle = light ? C.ink : (col === C.ink ? '#fff' : 'rgba(255,255,255,.92)'); g.fillText(ch, x, y + .5)
      } else if (s > .3) {
        const k = c * .7; g.strokeStyle = col; g.lineWidth = 1.2; g.strokeRect(x - k / 2, y - k / 2, k, k)
        g.fillStyle = col; g.fillText(ch, x, y + .5)
      } else if (s > .18) {
        g.fillStyle = col; g.fillText(rand() < .6 ? '×' : ch, x, y)
      } else {
        const k = c * .22; g.fillStyle = col; g.fillRect(x - k / 2, y - k / 2, k, k)
      }
    }

    // Sprinkles around: x marks, lime squares, dot grids, little bar clusters
    const n = (o.sprinkle ?? 1) * W * H / 9000
    g.lineCap = 'round'
    for (let i = 0; i < n; i++) {
      const x = rand() * W, y = rand() * H, r = rand()
      if (sample(o.flowers, x, y, c)) continue
      if (r < .45) { const k = c * .32; g.strokeStyle = C.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - k, y - k); g.lineTo(x + k, y + k); g.moveTo(x + k, y - k); g.lineTo(x - k, y + k); g.stroke() }
      else if (r < .7) { const k = c * (.35 + rand() * .3); g.fillStyle = rand() < .7 ? C.lime : C.org; g.fillRect(x - k / 2, y - k / 2, k, k) }
      else if (r < .88) { g.fillStyle = C.ink; const cols = 1 + Math.floor(rand() * 3), rows = 3 + Math.floor(rand() * 5); for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) g.fillRect(x + a * c * .55, y + b * c * .55, 1.6, 1.6) }
      else { g.fillStyle = rand() < .5 ? C.lav : C.org; const bars = 4 + Math.floor(rand() * 6); for (let a = 0; a < bars; a++) g.fillRect(x + a * c * .4, y, c * .16, c * (1.2 + rand() * .8)) }
    }
  }
  return { draw, colors: C }
})()

// ---------- Pixel meadow: little cross-stitch flowers on cream (second motif, from another reference Jazz saved;
// the sprites are drawn here by hand, one character per pixel). window.PixelMeadow.draw(canvas, { w, h, px, seed })
window.PixelMeadow = (() => {
  const P = { g: '#6fa38a', G: '#4d8580', p: '#f5a3b5', P: '#e8738f', c: '#f2837a', y: '#fbe38a', o: '#f4bd5e', b: '#9cc3ec', B: '#7f9be0',
    l: '#cbb6f4', w: '#e6f2ff', e: '#fde0cc', k: '#6b4a5a', m: '#c7ecc4' }
  const S = [
    ['P.P.P', 'PPPPP', 'PPPPP', '.PPP.', '..g..', 'G.g.G', '.Gg..', '..g..'],
    ['.b.', 'bwb', 'BbB', 'bwb', 'BbB', 'bwb', '.B.', '.g.', 'Gg.', '.gG', '.g.'],
    ['.b.b.', 'bbybb', '.bbb.', '..g..', '.Gg..', '..gG.', '..g..'],
    ['.cc.', 'cPPc', 'cPPc', '.cc.', '.g..', 'Ggg.', '..gG', '..g.'],
    ['.o.o.o.', 'ooyyyoo', '.yykyy.', 'oykkkyo', '.yykyy.', 'ooyyyoo', '.o.o.o.', '...g...', '..Gg...', '...gG..', '...g...'],
    ['.e.e.', 'eeeee', 'eeeee', '.ppp.', '..g..', '.Gg..', '..g..'],
    ['..l..', '.lwl.', 'lwlwl', '.lwl.', '..l..', '..g..', '..gG.', '..g..'],
    ['.G.G.', '..g..', 'G.g.G', '.Gg..', '..g..'],
    ['....GG', '...GGG', '..GGG.', '.GgG..', 'g.G...', 'g.....'],
    ['p.p.p.p', 'PpP.PpP', '.p...p.', '..g.g..', '...g...', '...g...'],
    ['yy.yy', 'yoooy', 'yy.yy', '..g..', '.Gg..', '..g..'],
    ['.p.', 'pyp', '.p.'], ['.b.', 'bwb', '.b.'], ['.y.', 'yoy', '.y.'], ['.m.', 'mgm', '.m.'], ['.l.', 'lpl', '.l.'],
    ['.lll.', 'lwlwl', 'lllll', 'lwlwl', '.lll.', '..g..', '.Gg..'],
    ['.P.', 'PcP', 'P.P', '.g.', 'Gg.', '.g.'],
  ]
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const draw = (canvas, o) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = o.w, H = o.h, px = o.px || 7
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false
    g.fillStyle = o.paper || '#fdfbe8'; g.fillRect(0, 0, W, H)
    const rand = rng(o.seed || 5), cols = Math.ceil(W / px) + 8, rows = Math.ceil(H / px) + 8
    const used = new Uint8Array(cols * rows)
    const free = (x, y, sw, sh) => { for (let j = y - 1; j <= y + sh; j++) for (let i = x - 1; i <= x + sw; i++) { if (i < 0 || j < 0 || i >= cols || j >= rows) continue; if (used[j * cols + i]) return false } return true }
    const tries = cols * rows / 6
    for (let n = 0; n < tries; n++) {
      // big sprites first, then the tiny crosses fill the gaps
      const pool = n < tries * .55 ? S.slice(0, 11).concat(S.slice(16)) : S
      const sp = pool[Math.floor(rand() * pool.length)], sw = sp[0].length, sh = sp.length
      const x = Math.floor(rand() * (cols - sw)) - 4, y = Math.floor(rand() * (rows - sh)) - 4
      if (!free(x + 4, y + 4, sw, sh)) continue
      const flip = rand() < .5
      for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
        const ch = sp[j][flip ? sw - 1 - i : i]; if (ch === '.') continue
        used[(y + 4 + j) * cols + x + 4 + i] = 1
        g.fillStyle = P[ch]; g.fillRect((x + i) * px, (y + j) * px, px, px)
      }
    }
  }
  return { draw }
})()

// ---------- Crayon tulip field: chunky pixel tulips coloured in like pencil crayon, olive stair-step leaves, little
// mustard asterisks, on toothy paper (third motif, from a reference Jazz saved; drawn here, not copied).
// window.PixelCrayon.draw(canvas, { w, h, seed, block, paper })
window.PixelCrayon = (() => {
  const T = [
    'o..o..o',
    'oo.o.oo',
    'ooooooo',
    '.ooooo.',
    '..ooo..',
    'L..g..L',
    'L..g..L',
    'LL.g.LL',
    '.L.g.L.',
    '.LLgLL.',
    '..LgL..',
  ]
  const BLOOMS = [
    { base: '#f5a04e', hi: '#f8c06a', alt: '#d99aaa' }, { base: '#ee8fa0', hi: '#f6b6c0', alt: '#e7a35a' },
    { base: '#b9a3e6', hi: '#d3c4f2', alt: '#ee9fb4' }, { base: '#f3cf55', hi: '#f8e08a', alt: '#eaa15a' },
    { base: '#e97a5e', hi: '#f3a37c', alt: '#d99aaa' },
  ]
  const LEAF = { base: '#8f9d3f', hi: '#bdbb4e', alt: '#6c8434' }, STEM = { base: '#97a646', hi: '#c2c25a', alt: '#71873a' }
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  // One block coloured in with up-and-down pencil strokes
  const block = (g, rand, x, y, B, c) => {
    g.globalAlpha = .9; g.fillStyle = c.base; g.fillRect(x + (rand() - .5) * 1.5, y + (rand() - .5) * 1.5, B + 1, B + 1)
    g.lineCap = 'round'
    for (let k = 0; k < B * 1.4; k++) {
      const sx = x + rand() * B, sy = y + rand() * B * .3, len = B * (.5 + rand() * .7)
      const r = rand(); g.strokeStyle = r < .45 ? c.hi : r < .75 ? c.alt : c.base
      g.globalAlpha = .18 + rand() * .35; g.lineWidth = .8 + rand() * 1.1
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rand() - .5) * 2, Math.min(y + B, sy + len)); g.stroke()
    }
    g.globalAlpha = 1
  }
  const star = (g, x, y, r) => {
    g.strokeStyle = '#d4c048'; g.lineWidth = Math.max(1.2, r * .16); g.lineCap = 'round'; g.globalAlpha = .9
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke() }
    g.globalAlpha = 1
  }
  const tulip = (g, rand, x, bottom, B, bloom, extra) => {
    // stem runs on below the leaves down to `bottom`
    const top = bottom - (T.length + extra) * B
    T.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.') return
      block(g, rand, x + i * B, top + j * B, B, ch === 'o' ? bloom : ch === 'L' ? LEAF : STEM)
    }))
    for (let j = 0; j < extra; j++) block(g, rand, x + 3 * B, top + (T.length + j) * B, B, STEM)
  }
  const draw = (canvas, o) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = o.w, H = o.h
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const rand = rng(o.seed || 9)
    g.fillStyle = o.paper || '#f2eee6'; g.fillRect(0, 0, W, H)
    // paper tooth
    for (let i = 0; i < W * H / 60; i++) { g.fillStyle = rand() < .5 ? 'rgba(120,100,70,.05)' : 'rgba(255,255,255,.35)'; g.fillRect(rand() * W, rand() * H, 1.2, 1.2) }
    // a field: rows of tulips rising from the bottom, the back row smaller
    const base = o.block || Math.max(10, Math.min(22, H / 22))
    for (const [scale, lift] of [[.62, .32], [.8, .14], [1, 0]]) {
      const B = Math.round(base * scale), step = B * 7 + B * (3 + rand() * 3)
      for (let x = -B * 3 + rand() * step; x < W; x += step * (.85 + rand() * .4)) {
        const extra = Math.floor(rand() * 4) + (scale === 1 ? 2 : 3)
        tulip(g, rand, Math.round(x), H - H * lift + B * 2, B, BLOOMS[Math.floor(rand() * BLOOMS.length)], extra)
      }
    }
    // asterisks in the sky
    const nStars = Math.round(W / 70)
    for (let i = 0; i < nStars; i++) star(g, rand() * W, rand() * H * .5 + 10, 6 + rand() * 8)
  }
  return { draw }
})()

// ---------- Blocky flowers: chunky game-style pixel flowers (original sprites, one character per pixel) standing on a
// grass-and-dirt strip, over a pale blue cross-stitch grid. window.PixelBlocky.draw(canvas, { w, h, px, seed })
window.PixelBlocky = (() => {
  const C = { G: '#3f7d2b', g: '#5c9e3c', l: '#8cc65a', r: '#d8352f', R: '#9a1f1f', o: '#ef8a2b', O: '#c76414', y: '#f6d03f', Y: '#e3a317',
    w: '#f6f6f2', W: '#c9d2d6', b: '#3d68d6', B: '#86b6f2', p: '#a35fcf', P: '#d6a3ee', k: '#f2a2c4', K: '#d9719f' }
  const S = [
    ['..rrr..', '.rRrrr.', '.rrRrr.', '..rrr..', '...g...', '...g.l.', '.l.gl..', '..lg...', '...g...'],
    ['r.r.r', 'rrrrr', 'rRrrr', '.rrr.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..'],
    ['o.o.o', 'ooooo', 'oOooo', '.ooo.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..'],
    ['k.k.k', 'kkkkk', 'kKkkk', '.kkk.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..'],
    ['w.w.w', 'wwwww', 'wWwww', '.www.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..'],
    ['.www.', 'wwyww', 'wyYyw', 'wwyww', '.www.', '..g..', '.lg..', '..gl.', '..g..'],
    ['.PpP.', 'PpPpP', 'pPpPp', 'PpPpP', '.PpP.', '..g..', '..g..', '.lg..', '..g..', '..g..'],
    ['b.B.b', 'BbbbB', '.bBb.', '..g..', '.lg..', '..gl.', '..g..'],
    ['.y.', 'yYy', '.y.', '.g.', 'lg.', '.gl', '.g.'],
    ['w...B', '.y.By', 'w.g.B', '.lgl.', '..g..'],
  ]
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const draw = (canvas, o) => {
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = o.w, H = o.h, px = o.px || 8
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
    const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false
    const rand = rng(o.seed || 4), cols = Math.ceil(W / px), rows = Math.ceil(H / px)
    // sky + faint grid
    g.fillStyle = '#e4f3f8'; g.fillRect(0, 0, W, H)
    g.fillStyle = 'rgba(90,140,160,.14)'
    for (let i = 0; i <= cols; i++) g.fillRect(i * px, 0, 1, H)
    for (let j = 0; j <= rows; j++) g.fillRect(0, j * px, W, 1)
    const cell = (i, j, col) => { g.fillStyle = col; g.fillRect(i * px + 1, j * px + 1, px - 1, px - 1) }
    // ground: a bumpy grass top, then dirt with darker and lighter flecks
    const ground = rows - Math.max(5, Math.round(rows * .2))
    const top = []
    for (let i = 0; i < cols; i++) {
      const t = ground + (rand() < .18 ? -1 : 0); top.push(t)
      for (let j = t; j < rows; j++) {
        const d = j - t
        const col = d === 0 ? (rand() < .3 ? C.l : C.g) : d === 1 ? (rand() < .5 ? C.g : C.G) : rand() < .15 ? '#6b4a2f' : rand() < .2 ? '#a7774d' : '#8a6040'
        cell(i, j, col)
      }
    }
    // flowers along the grass, never touching
    let i = 1 + Math.floor(rand() * 3)
    while (i < cols - 2) {
      const sp = S[Math.floor(rand() * S.length)], sw = sp[0].length, sh = sp.length
      const base = Math.min(...top.slice(i, i + sw)) - 1
      sp.forEach((row, j) => [...row].forEach((ch, k) => { if (ch !== '.' && C[ch]) cell(i + k, base - sh + 1 + j, C[ch]) }))
      i += sw + 1 + Math.floor(rand() * 4)
    }
    // a few drifting petals / pollen up in the sky
    for (let n = 0; n < cols / 6; n++) cell(Math.floor(rand() * cols), Math.floor(rand() * ground * .7), [C.P, C.k, C.y, C.B][Math.floor(rand() * 4)])
  }
  return { draw }
})()

// ---------- Which motif is showing: 'ascii' (default) or 'meadow'. Wallpaper and footer redraw on 'motifchange'.
window.Motif = {
  // order: ?motif=, a page's own window.MOTIF_DEFAULT (doesn't touch the visitor's saved pick), the saved pick, then crayon tulips
  get: () => { try { return window.MOTIF_FIXED || new URLSearchParams(location.search).get('motif') || localStorage.getItem('mdv1-motif') || window.MOTIF_DEFAULT || 'crayon' } catch (e) { return 'crayon' } },
  set: (m) => { try { localStorage.setItem('mdv1-motif', m) } catch (e) {} window.dispatchEvent(new CustomEvent('motifchange', { detail: m })) },
  // draw(canvas, w, h, ascii) where ascii is the PixelFlowers options for that spot
  draw: (canvas, w, h, ascii, px = 7) => {
    const m = window.Motif.get()
    if (m === 'meadow') return window.PixelMeadow.draw(canvas, { w, h, px, seed: (ascii.seed || 3) + 2 })
    if (m === 'crayon') return window.PixelCrayon.draw(canvas, { w, h, seed: (ascii.seed || 3) + 4 })
    if (m === 'blocky') return window.PixelBlocky.draw(canvas, { w, h, px: Math.max(11, Math.round(h / 46)), seed: (ascii.seed || 3) + 6 })
    return window.PixelFlowers.draw(canvas, { w, h, ...ascii })
  },
}
// Two little buttons next to the theme dots (mock only)
addEventListener('DOMContentLoaded', () => setTimeout(() => {
  const dock = document.querySelector('.tdock'); if (!dock || dock.querySelector('.mtf')) return
  const wrap = document.createElement('span'); wrap.className = 'mtf'
  wrap.innerHTML = '<button data-m="ascii" title="ASCII flowers">✳</button><button data-m="meadow" title="Pixel meadow">✿</button><button data-m="crayon" title="Crayon tulips">✎</button><button data-m="blocky" title="Blocky flowers">▦</button>'
  const sync = () => wrap.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === window.Motif.get())))
  wrap.onclick = (e) => { const b = e.target.closest('[data-m]'); if (b) { window.Motif.set(b.dataset.m); sync() } }
  dock.prepend(wrap); sync()
}, 0))
