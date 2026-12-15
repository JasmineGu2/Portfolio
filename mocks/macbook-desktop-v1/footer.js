// Footer: the name on a white plate over a pixel flower bed (pixelsprites.js). Copy: content/macbook-desktop.md # Footer.
(async () => {
  const md = await (await fetch('/content/macbook-desktop.md')).text()
  const sec = (md.replace(/<!--[\s\S]*?-->/g, '').split(/^# Footer\s*$/m)[1] || '').split(/^# /m)[0]
  const kv = Object.fromEntries(sec.split(/\r?\n/).map((l) => l.match(/^(\w+): (.+)$/)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
  const foot = document.getElementById('pf-foot'); if (!foot) return
  const top = document.getElementById('pf-top'); top.textContent = kv.top || ''
  top.onclick = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  // the art behind the plate: a packed pixel flower bed, redrawn to the footer's size
  const canvas = foot.querySelector('.pf-canvas')
  const draw = () => window.PixelSprites?.bed(canvas, foot.clientWidth, foot.clientHeight, { px: Math.max(6, Math.round(foot.clientHeight / 56)), seed: 31, groundH: Math.max(6, Math.round(foot.clientHeight / 56)) * 9 })
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 150) })
  draw()
  // the bed rises in once the footer is on screen (scroll check as well, in case the observer never fires)
  const check = () => { if (foot.getBoundingClientRect().top < innerHeight - 40) { foot.classList.add('in'); removeEventListener('scroll', check) } }
  addEventListener('scroll', check, { passive: true }); check()
  if ('IntersectionObserver' in window) new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { foot.classList.add('in'); o.disconnect() } }, { threshold: .2 }).observe(foot)
})()
