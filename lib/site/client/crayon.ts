// Crayon tulip field: chunky pixel tulips coloured in like pencil crayon, olive stair-step leaves, little mustard
// asterisks, on toothy paper. The laptop wallpaper (the 'crayon' motif, fixed on this site).
// Ported from PixelCrayon in mocks/macbook-desktop-v1/pixelflower.js.
import { rng } from './sprites'

type Shade = { base: string; hi: string; alt: string }
const T = ['o..o..o', 'oo.o.oo', 'ooooooo', '.ooooo.', '..ooo..', 'L..g..L', 'L..g..L', 'LL.g.LL', '.L.g.L.', '.LLgLL.', '..LgL..']
const BLOOMS: Shade[] = [
  { base: '#f5a04e', hi: '#f8c06a', alt: '#d99aaa' }, { base: '#ee8fa0', hi: '#f6b6c0', alt: '#e7a35a' },
  { base: '#b9a3e6', hi: '#d3c4f2', alt: '#ee9fb4' }, { base: '#f3cf55', hi: '#f8e08a', alt: '#eaa15a' },
  { base: '#e97a5e', hi: '#f3a37c', alt: '#d99aaa' },
]
const LEAF: Shade = { base: '#8f9d3f', hi: '#bdbb4e', alt: '#6c8434' }
const STEM: Shade = { base: '#97a646', hi: '#c2c25a', alt: '#71873a' }
type G = CanvasRenderingContext2D

const block = (g: G, rand: () => number, x: number, y: number, B: number, c: Shade) => {
  g.globalAlpha = 0.9; g.fillStyle = c.base; g.fillRect(x + (rand() - 0.5) * 1.5, y + (rand() - 0.5) * 1.5, B + 1, B + 1)
  g.lineCap = 'round'
  for (let k = 0; k < B * 1.4; k++) {
    const sx = x + rand() * B, sy = y + rand() * B * 0.3, len = B * (0.5 + rand() * 0.7)
    const r = rand()
    g.strokeStyle = r < 0.45 ? c.hi : r < 0.75 ? c.alt : c.base
    g.globalAlpha = 0.18 + rand() * 0.35; g.lineWidth = 0.8 + rand() * 1.1
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + (rand() - 0.5) * 2, Math.min(y + B, sy + len)); g.stroke()
  }
  g.globalAlpha = 1
}
const star = (g: G, x: number, y: number, r: number) => {
  g.strokeStyle = '#d4c048'; g.lineWidth = Math.max(1.2, r * 0.16); g.lineCap = 'round'; g.globalAlpha = 0.9
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke() }
  g.globalAlpha = 1
}
const tulip = (g: G, rand: () => number, x: number, bottom: number, B: number, bloom: Shade, extra: number) => {
  const top = bottom - (T.length + extra) * B
  T.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return
    block(g, rand, x + i * B, top + j * B, B, ch === 'o' ? bloom : ch === 'L' ? LEAF : STEM)
  }))
  for (let j = 0; j < extra; j++) block(g, rand, x + 3 * B, top + (T.length + j) * B, B, STEM)
}

export function drawCrayon(canvas: HTMLCanvasElement, o: { w: number; h: number; seed?: number; block?: number; paper?: string }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = o.w, H = o.h
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr)
  const g = canvas.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const rand = rng(o.seed || 9)
  g.fillStyle = o.paper || '#f2eee6'; g.fillRect(0, 0, W, H)
  for (let i = 0; i < (W * H) / 60; i++) { g.fillStyle = rand() < 0.5 ? 'rgba(120,100,70,.05)' : 'rgba(255,255,255,.35)'; g.fillRect(rand() * W, rand() * H, 1.2, 1.2) }
  const base = o.block || Math.max(10, Math.min(22, H / 22))
  for (const [scale, lift] of [[0.62, 0.32], [0.8, 0.14], [1, 0]]) {
    const B = Math.round(base * scale), step = B * 7 + B * (3 + rand() * 3)
    for (let x = -B * 3 + rand() * step; x < W; x += step * (0.85 + rand() * 0.4)) {
      const extra = Math.floor(rand() * 4) + (scale === 1 ? 2 : 3)
      tulip(g, rand, Math.round(x), H - H * lift + B * 2, B, BLOOMS[Math.floor(rand() * BLOOMS.length)], extra)
    }
  }
  const nStars = Math.round(W / 70)
  for (let i = 0; i < nStars; i++) star(g, rand() * W, rand() * H * 0.5 + 10, 6 + rand() * 8)
}

/** The wallpaper as the mock draws it: AsciiWalls 'bloom' (seed 11) + 4, the crayon motif */
export const WALL_SEED = 11 + 4
