// Pixel signature (sigpixel.js): redraws the cursive name (.sig .name, Mrs Saint Delafield) as chunky pixel art. The real
// text stays in the page for screen readers and copy-paste (made transparent); a canvas sits on top. Redraws on resize
// and when dark mode changes the ink.
import { bag } from './dispose'

const PX = 3

function draw(name: HTMLElement) {
  const cs = getComputedStyle(name), r = name.getBoundingClientRect()
  if (!r.width) return
  let cv = name.querySelector<HTMLCanvasElement>('canvas.sig-px')
  if (!cv) { cv = document.createElement('canvas'); cv.className = 'sig-px'; cv.setAttribute('aria-hidden', 'true'); name.append(cv) }
  const W = Math.ceil(r.width / PX) + 4, H = Math.ceil(r.height / PX) + 4
  const off = document.createElement('canvas')
  off.width = W; off.height = H
  const g = off.getContext('2d')!
  g.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) / PX}px ${cs.fontFamily}`
  g.textBaseline = 'middle'; g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = 0.55; g.lineJoin = 'round'
  const tx = parseFloat(cs.paddingLeft) / PX + 1, txt = (name.textContent || '').trim()
  g.fillText(txt, tx, H / 2); g.strokeText(txt, tx, H / 2)
  const d = g.getImageData(0, 0, W, H).data
  cv.width = W; cv.height = H; cv.style.width = W * PX + 'px'; cv.style.height = H * PX + 'px'
  const out = cv.getContext('2d')!, ink = getComputedStyle(name.closest('.sig') || name).color
  out.clearRect(0, 0, W, H); out.fillStyle = ink
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 70) out.fillRect(x, y, 1, 1)
  name.classList.add('sig-pixel')
}

export function initSigPixel(name: HTMLElement) {
  const b = bag()
  const all = () => draw(name)
  if (document.fonts) document.fonts.ready.then(() => { if (!b.dead) b.timeout(all, 50) })
  else all()
  let rt = 0
  b.on(window, 'resize', () => { clearTimeout(rt); rt = window.setTimeout(all, 150) })
  b.add(() => clearTimeout(rt))
  const mo = new MutationObserver(all)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  b.add(() => mo.disconnect())
  return () => { b.dispose(); name.querySelector('canvas.sig-px')?.remove(); name.classList.remove('sig-pixel') }
}
