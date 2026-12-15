// Pixel signature: redraws the cursive "Jasmine Gu" (.sig .name, font Mrs Saint Delafield) as chunky pixel art, the
// same handwriting rebuilt from squares to match the pixel tabs and stickers. The real text stays in the page for
// screen readers and copy-paste (it's just made transparent); the canvas sits on top. Redraws on resize.
(() => {
  const PX = 3 // size of one "pixel" in CSS px
  const draw = (name) => {
    const cs = getComputedStyle(name), r = name.getBoundingClientRect(); if (!r.width) return
    let cv = name.querySelector('canvas.sig-px')
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'sig-px'; cv.setAttribute('aria-hidden', 'true'); name.append(cv) }
    const W = Math.ceil(r.width / PX) + 4, H = Math.ceil(r.height / PX) + 4
    const off = document.createElement('canvas'); off.width = W; off.height = H
    const g = off.getContext('2d')
    g.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) / PX}px ${cs.fontFamily}`
    g.textBaseline = 'middle'; g.fillStyle = '#000'; g.strokeStyle = '#000'; g.lineWidth = .55; g.lineJoin = 'round'
    const tx = parseFloat(cs.paddingLeft) / PX + 1, txt = name.textContent.trim()
    g.fillText(txt, tx, H / 2); g.strokeText(txt, tx, H / 2) // a touch thicker so the thin cursive strokes survive as pixels
    // hard edges: every small pixel is either ink or nothing
    const img = g.getImageData(0, 0, W, H), d = img.data
    cv.width = W; cv.height = H; cv.style.width = W * PX + 'px'; cv.style.height = H * PX + 'px'
    const out = cv.getContext('2d'), ink = getComputedStyle(name.closest('.sig') || name).color
    out.clearRect(0, 0, W, H); out.fillStyle = ink
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 70) out.fillRect(x, y, 1, 1)
    name.classList.add('sig-pixel')
  }
  const all = () => document.querySelectorAll('.sig .name').forEach(draw)
  const go = () => (document.fonts ? document.fonts.ready.then(() => setTimeout(all, 50)) : all())
  // cynthia-v1 fills the name in after its content loads, so wait for it
  const t = setInterval(() => { if (document.querySelector('.sig .name')?.textContent.trim()) { clearInterval(t); go() } }, 80)
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(all, 150) })
  new MutationObserver(() => all()).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }) // dark mode changes the ink
})()
