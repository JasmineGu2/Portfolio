// macbook-desktop-v2: the site window. It opens maximised on the home page (mocks/cynthia-v1, same origin, in an iframe);
// minimise it (yellow light) to find the desktop. Its words come from content/macbook-desktop.md # UI.
// Adds an iframe's data-css to the page inside it (same origin). os.js also calls it for the still copy on the 3D screen.
window.injectCss = (f) => {
  const d = f.contentDocument; if (!d || !f.dataset.css) return
  const st = d.createElement('style'); st.textContent = f.dataset.css; d.head.appendChild(st)
  // Jazz's own work-section styling (from v1) goes in too
  const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = '/mocks/macbook-desktop-v1/work.css'; d.head.appendChild(l)
  const s = d.createElement('script'); s.src = '/mocks/macbook-desktop-v1/work.js'; d.body.appendChild(s)
  // ...and the pixel flower footer, same as Desktop v1
  if (!d.getElementById('pf-foot')) {
    const fl = d.createElement('link'); fl.rel = 'stylesheet'; fl.href = '/mocks/macbook-desktop-v1/footer.css'; d.head.appendChild(fl)
    const f = d.createElement('footer'); f.className = 'pf-foot'; f.id = 'pf-foot'
    f.innerHTML = '<canvas class="pf-canvas" aria-hidden="true"></canvas><button class="pf-top" id="pf-top"></button>'
    d.querySelector('main')?.after(f)
    const sp = d.createElement('script'); sp.src = '/mocks/macbook-desktop-v1/pixelsprites.js'
    sp.onload = () => { const fs = d.createElement('script'); fs.src = '/mocks/macbook-desktop-v1/footer.js'; d.body.appendChild(fs) }
    d.body.appendChild(sp)
  }
}
window.SITE_APPS = [{
  id: 'site',
  titleKey: 'site title',
  size: [1000, 664],
  max: true,
  icon: '<rect width="64" height="64" rx="15" fill="#0e3b8f"/><text x="32" y="41" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="600" font-size="26" fill="#fff" letter-spacing="-1">jg</text>',
  body(el, rec, ui) {
    el.classList.add('sv')
    el.innerHTML = `<div class="sv-tool"><span class="sv-url">${ui['site title'] || ''}</span><span class="sv-hint">${ui['site hint'] || ''}</span></div><iframe class="sv-frame" src="../cynthia-v1/" title="${ui['site title'] || ''}"></iframe>`
    // Inside the laptop the page needs no motif placeholder or its own clock (the menu bar has one)
    const f = el.querySelector('iframe')
    f.dataset.css = '.motif, .corner { display: none !important; } .top { margin-top: 44px !important; }'
    f.addEventListener('load', () => window.injectCss(f))
  },
}]
// A case study picked in Finder or Spotlight: bring the site back and open that case study's popup inside it
window.SITE_OPEN_CASE = (OS, id) => {
  OS.open('site')
  const d = document.querySelector('.sv-frame')?.contentDocument
  if (!d) return
  const a = d.createElement('a'); a.dataset.open = id; a.hidden = true
  d.body.appendChild(a); a.click(); a.remove()
}
