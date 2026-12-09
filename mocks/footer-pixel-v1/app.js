// footer-pixel-v1: game-style pixel flowers (original sprites, one character per pixel) decorating the footer three ways.
(async () => {
  const md = (await (await fetch('/content/macbook-desktop.md')).text()).replace(/<!--[\s\S]*?-->/g, '')
  const sec = (name) => Object.fromEntries(((md.split(new RegExp(`^# ${name}\\s*$`, 'm'))[1] || '').split(/^# /m)[0])
    .split(/\r?\n/).map((l) => l.match(/^([\w ]+): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
  const foot = sec('Footer'), opts = sec('Footer options')
  document.querySelectorAll('.name').forEach((e) => { e.textContent = foot.name || '' })
  document.querySelectorAll('.line').forEach((e) => { e.textContent = foot.line || '' })
  document.querySelectorAll('.lab').forEach((e, i) => { e.textContent = opts['abc'[i]] || '' })

  const { C, S } = window.PixelSprites
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  // A climbing vine, made fresh each time: a zig-zag of dark and mid greens
  const vine = (rand, h) => Array.from({ length: h }, (_, j) => [...Array(5)].map((_, i) => (rand() < (i === 2 || (j + i) % 3 === 0 ? .8 : .25) ? (rand() < .5 ? 'G' : 'g') : '.')).join(''))

  const setup = (foot) => {
    const cv = foot.querySelector('canvas'), dpr = Math.min(2, devicePixelRatio || 1)
    const W = foot.clientWidth, H = foot.clientHeight
    cv.width = W * dpr; cv.height = H * dpr
    const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false
    return { g, W, H }
  }
  const paint = (g, sp, x, y, px) => sp.forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) { g.fillStyle = C[ch]; g.fillRect(x + i * px, y + j * px, px, px) } }))
  const names = Object.keys(S)

  // A: a packed bed standing on a soft ground line, tall plants at the back, small ones in front
  const bed = (foot) => {
    const { g, W, H } = setup(foot), rand = rng(31), px = 6, ground = H - 26
    g.fillStyle = '#e8dfcc'; g.fillRect(0, ground, W, H - ground)
    for (let x = 0; x < W; x += px) if (rand() < .5) { g.fillStyle = rand() < .5 ? '#86c45a' : '#4e9a3a'; g.fillRect(x, ground - px, px, px) }
    for (const [row, scale] of [[0, 1.15], [1, 1]]) {
      const p = Math.round(px * scale)
      let x = -p * 3 + rand() * p * 6
      while (x < W) {
        const big = row === 0 ? ['lilac', 'rosebush', 'peony', 'allium', 'lilac'] : names
        let n = big[Math.floor(rand() * big.length)], sp = S[n]
        if (row === 0 && rand() < .15) sp = vine(rand, 16)
        paint(g, sp, Math.round(x), ground - sp.length * p + (row === 0 ? -p * 2 : 0), p)
        x += sp[0].length * p + p * (row === 0 ? 3 + rand() * 6 : 1 + rand() * 3)
      }
    }
  }
  // B: a garland strip along the top, flowers pointing up out of a leafy band
  const garland = (foot) => {
    const { g, W } = setup(foot), rand = rng(52), px = 5, band = 96
    for (let x = 0; x < W; x += px) for (let y = band - px * 3; y < band; y += px) if (rand() < .55) { g.fillStyle = rand() < .5 ? '#4e9a3a' : '#2f6b2a'; g.fillRect(x, y, px, px) }
    let x = rand() * px * 4
    while (x < W) {
      const sp = S[names[Math.floor(rand() * names.length)]]
      paint(g, sp, Math.round(x), band - sp.length * px - px * 2 + Math.floor(rand() * 3) * px, px)
      x += sp[0].length * px + px * (2 + rand() * 4)
    }
  }
  // C: a sticker sheet of plants in loose rows across the whole footer
  const sheet = (foot) => {
    const { g, W, H } = setup(foot), rand = rng(77), px = 5, rowH = 96
    for (let y = rowH; y < H + rowH; y += rowH) {
      let x = (y / rowH) % 2 ? 10 : 40
      while (x < W) {
        const sp = S[names[Math.floor(rand() * names.length)]]
        paint(g, sp, Math.round(x), y - sp.length * px, px)
        x += sp[0].length * px + 28 + rand() * 40
      }
    }
  }
  const all = () => { bed(document.querySelector('.bed')); garland(document.querySelector('.garland')); sheet(document.querySelector('.sheet')) }
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(all, 150) })
  all()
})()
