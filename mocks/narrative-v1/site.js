{
  // theme: dark by default, light remembered per browser
  const root = document.documentElement, btn = document.getElementById('tgl')
  let saved = null
  try { saved = localStorage.getItem('nv1-theme') } catch (e) {}
  const set = (light) => {
    if (light) root.dataset.theme = 'light'; else delete root.dataset.theme
    if (btn) { btn.textContent = light ? '☾' : '☀'; btn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode') }
  }
  set(saved === 'light')
  if (btn) btn.addEventListener('click', () => {
    const light = root.dataset.theme !== 'light'
    set(light)
    try { localStorage.setItem('nv1-theme', light ? 'light' : 'dark') } catch (e) {}
  })

  // reveal: fade up with a little blur, once
  const els = document.querySelectorAll('.rv')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || !('IntersectionObserver' in window)) els.forEach(e => e.classList.add('in'))
  else {
    const revealObs = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target) }
    }, { rootMargin: '0px 0px -8% 0px' })
    els.forEach(e => revealObs.observe(e))
  }

  // toc: highlight the section in view
  const links = [...document.querySelectorAll('.toc a')]
  if (links.length && 'IntersectionObserver' in window) {
    const byId = Object.fromEntries(links.map(a => [a.getAttribute('href').slice(1), a]))
    const tocObs = new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) {
        links.forEach(a => a.classList.remove('on'))
        const a = byId[en.target.id]; if (a) a.classList.add('on')
      }
    }, { rootMargin: '-30% 0px -60% 0px' })
    Object.keys(byId).forEach(id => { const s = document.getElementById(id); if (s) tocObs.observe(s) })
  }
}

{
  // style switcher (mock only): grey palettes × type styles, remembered per browser, or ?p=slate&t=modern
  const root = document.documentElement
  const PAL = [['graphite', 'Graphite', '#161616', '#fafafa'], ['slate', 'Slate', '#14171c', '#f5f6f8'], ['stone', 'Stone', '#1a1817', '#f7f5f2'],
               ['navy', 'Night navy', '#1c2331', '#f6f5f3'], ['paper', 'Ink & paper', '#0b0b0b', '#ffffff'], ['fog', 'Fog', '#202124', '#e9e9e7']]
  const TYPE = [['editorial', 'Baskerville'], ['instrument', 'Instrument Serif'], ['newsreader', 'Newsreader'], ['modern', 'Geist sans'], ['mono', 'Sans + mono labels']]
  const f = document.createElement('link'); f.rel = 'stylesheet'
  f.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Newsreader:opsz,wght@6..72,400&display=swap'
  document.head.appendChild(f)
  const q = new URLSearchParams(location.search)
  const get = (k) => { try { return localStorage.getItem(k) } catch (e) { return null } }
  const put = (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} }
  const apply = (attr, val, def) => { if (val === def) delete root.dataset[attr]; else root.dataset[attr] = val }
  let p = q.get('p') || get('nv1-pal') || 'graphite', t = q.get('t') || get('nv1-type') || 'editorial'
  apply('palette', p, 'graphite'); apply('type', t, 'editorial')

  const sw = document.createElement('div'); sw.className = 'sw'
  sw.innerHTML = `<div class="pn" role="dialog" aria-label="Style options">
    <p class="k">Palette</p><div class="row" data-g="p">${PAL.map(([id, n, d, l]) => `<button class="chip" data-v="${id}"><span class="dot" style="background:linear-gradient(90deg,${d} 50%,${l} 50%)"></span>${n}</button>`).join('')}</div>
    <p class="k">Headings</p><div class="row" data-g="t">${TYPE.map(([id, n]) => `<button class="chip" data-v="${id}">${n}</button>`).join('')}</div>
    <p class="k">Use ☀ / ☾ at the top to check light and dark.</p></div>
    <button type="button" aria-expanded="false">Style</button>`
  document.body.appendChild(sw)
  const open = sw.querySelector(':scope > button')
  const sync = () => sw.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.v === (c.parentNode.dataset.g === 'p' ? p : t))))
  sync()
  open.addEventListener('click', () => { const o = sw.classList.toggle('open'); open.setAttribute('aria-expanded', String(o)) })
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { sw.classList.remove('open'); open.setAttribute('aria-expanded', 'false') } })
  sw.addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return
    if (c.parentNode.dataset.g === 'p') { p = c.dataset.v; apply('palette', p, 'graphite'); put('nv1-pal', p) }
    else { t = c.dataset.v; apply('type', t, 'editorial'); put('nv1-type', t) }
    sync()
  })
}
