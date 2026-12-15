// Shared pixel flowers in a game-ish style (original sprites, one character per pixel, 2-3 shades each).
// Ported from mocks/macbook-desktop-v1/pixelsprites.js. Used by the footer bed, the garden bits and the principle flowers.
export type Sprite = string[]
type G = CanvasRenderingContext2D

export const C: Record<string, string> = {
  G: '#2f6b2a', g: '#4e9a3a', l: '#86c45a', L: '#b5dd6a', r: '#d8262b', R: '#8f1518', q: '#f27c7c', p: '#b48ad8', P: '#dcbdf2', v: '#8b5fc0',
  k: '#f6aac0', K: '#cf5a80', y: '#f7d23a', Y: '#e3a21a', o: '#f08a2a', O: '#c2600f', b: '#4aa3e8', B: '#a8d6f7', n: '#2f5fb8', w: '#fdfdfb', W: '#cdd5da', s: '#f2b8a0',
}
export const S: Record<string, Sprite> = {
  lilac: ['...P...', '..PpP..', '.PpvpP.', '..pPp..', '.PpvpP.', '..pPp..', '.PpvpP.', '..pPp..', '.PpgpP.', '..lgl..', '.l.g.l.', '..lgl..', '...g...', '..lg...', '...gl..', '...g...'],
  rosebush: ['...r...R...', '..rqr.rqr..', '...rR.Rr...', '.g.Gg.gG.r.', 'GgrGgGlgrqr', 'glqrgGgG.rR', 'GgRrGlgr.gG', '.gGgGgqrrgG', 'Grqr.gGRrGg', 'gGrRgGgGgGl', '.lGgGlgGgG.', '..GgGgGgG..'],
  peony: ['..kPk...kk..', '.kPkKk.kPKk.', '..kKk.GkKk..', '.G.gG.gGgG..', 'GgGkkGlgGkk.', 'gkPKkgGgkPKk', 'GkKkGlgGkKk.', '.gGgGgGgGgG.', 'GgkkGgGkkGg.', 'gkPKgGgkPKgG', '.GgGgGgGgGg.', '..GgGgGgGg..'],
  tulip: ['r.r.r', 'rrRrr', '.rrr.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..', '..g..'],
  tulipO: ['o.o.o', 'ooOoo', '.ooo.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..', '..g..'],
  tulipW: ['w.w.w', 'wwWww', '.www.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..', '..g..'],
  tulipK: ['k.k.k', 'kkKkk', '.kkk.', '..g..', 'l.g.l', 'llgll', '.lgl.', '..g..', '..g..'],
  dandelion: ['.y.y.', 'yyYyy', '.yYy.', '..y..', '..g..', 'l.g..', '..gl.', '..g..', '..g..'],
  poppy: ['.rr.r.', 'rrRrrr', 'rRRRr.', '.rrr..', '..g...', '..g.l.', '.lgl..', '..g...', '..g...'],
  orchid: ['b.....B', 'Bb..bB.', '.nb.b..', '..lgl..', '...g...', '..lg...', '...g...', '...g...'],
  allium: ['.PpP.', 'PpPpP', 'pPvPp', 'PpPpP', '.PpP.', '..g..', '..g..', '.lg..', '..g..', '..g..', '..g..'],
  daisy: ['.w.w.', 'wwYww', '.wYw.', 'w.w.w', '..g..', '.lg..', '..gl.', '..g..', '..g..'],
  cornflower: ['b.B.b', 'BnbnB', '.bBb.', '..g..', '.lg..', '..g..', '..gl.', '..g..'],
  bells: ['..g....', '.gwg...', 'w.g.w..', '..gw...', '.lg....', 'l.g.l..', 'llgll..', '.lgl...', '..g....'],
  roseY: ['.yyy.', 'yYyYy', 'yyYyy', '.yyy.', '..g..', '.lgl.', '..g.l', '..g..', '..g..', '..g..'],
  roseP: ['.sss.', 'skssk', 'sskss', '.sss.', '..g..', '.lgl.', '..g.l', '..g..', '..g..', '..g..'],
  roseM: ['.KKK.', 'KkKkK', 'KKkKK', '.KKK.', '..g..', '.lgl.', 'l.g..', '..g..', '..g..', '..g..'],
}
export const names = Object.keys(S)

export const rng = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export const vine = (rand: () => number, h: number): Sprite =>
  Array.from({ length: h }, (_, j) => [...Array(5)].map((_, i) => (rand() < (i === 2 || (j + i) % 3 === 0 ? 0.8 : 0.25) ? (rand() < 0.5 ? 'G' : 'g') : '.')).join(''))
export const paint = (g: G, sp: Sprite, x: number, y: number, px: number, pal: Record<string, string> = C) =>
  sp.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x + i * px, y + j * px, px, px) } }))

/** A canvas with one sprite on it, px CSS pixels per sprite pixel */
export const spriteCanvas = (sp: Sprite, px: number, cls = '', pal: Record<string, string> = C) => {
  const c = document.createElement('canvas')
  const w = sp[0].length * px, h = sp.length * px
  c.width = w; c.height = h; c.style.width = w + 'px'; c.style.height = h + 'px'
  if (cls) c.className = cls
  c.setAttribute('aria-hidden', 'true')
  const g = c.getContext('2d')!
  g.imageSmoothingEnabled = false
  paint(g, sp, 0, 0, px, pal)
  return c
}

/** A packed flower bed standing on a soft ground strip: tall plants at the back, small ones in front */
export const bed = (canvas: HTMLCanvasElement, W: number, H: number, o: { seed?: number; px?: number; groundH?: number; noGround?: boolean } = {}) => {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = W * dpr; canvas.height = H * dpr
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false
  const rand = rng(o.seed || 31), px = o.px || 6, ground = H - (o.groundH || 26)
  if (!o.noGround) for (let y = ground; y < H; y += px) for (let x = 0; x < W; x += px) {
    const d = (y - ground) / px, r = rand()
    g.fillStyle = d < 1 ? (r < 0.35 ? C.L : C.l) : d < 2 ? (r < 0.4 ? C.g : r < 0.7 ? C.l : '#7a5232') : r < 0.12 ? '#6b4528' : r < 0.3 ? '#a3714a' : '#8a5d3b'
    g.fillRect(x, y, px, px)
  }
  if (!o.noGround) for (let x = 0; x < W; x += px) if (rand() < 0.5) { g.fillStyle = rand() < 0.5 ? C.l : C.g; g.fillRect(x, ground - px, px, px) }
  for (const [row, scale] of [[0, 1.15], [1, 1]]) {
    const p = Math.round(px * scale)
    let x = -p * 3 + rand() * p * 6
    while (x < W) {
      const pool = row === 0 ? ['lilac', 'rosebush', 'peony', 'allium', 'lilac'] : names
      let sp = S[pool[Math.floor(rand() * pool.length)]]
      if (row === 0 && rand() < 0.15) sp = vine(rand, 16)
      paint(g, sp, Math.round(x), ground - sp.length * p + (row === 0 ? -p * 2 : 0), p)
      x += sp[0].length * p + p * (row === 0 ? 3 + rand() * 6 : 1 + rand() * 3)
    }
  }
}
