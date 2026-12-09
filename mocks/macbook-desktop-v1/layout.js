// Where the laptop sits on the page, to compare layouts (?layout=):
//   first (default)  the laptop is the entry, above the work section
//   after            the work section first, then the laptop, then the flower footer
//   play             a fourth tab, "Play", next to Work / Side projects / Community; it swaps the grid for the laptop
//   grid             the laptop sits inside the Work grid as a full-width row after the first row of projects
// Runs before app.js so the laptop is measured where it ends up. The words come from content/macbook-desktop.md # UI.
(() => {
  const mode = new URLSearchParams(location.search).get('layout') || 'first'
  if (mode === 'first') return
  const lt = document.getElementById('lt'), main = document.querySelector('main')
  document.documentElement.dataset.layout = mode
  const nudge = () => dispatchEvent(new Event('resize')) // app.js and sky.js re-measure on resize

  if (mode === 'after') { main.after(lt); return }

  if (mode === 'grid') {
    // a full-width row inside the Work grid; cynthia-v1 re-renders the grid on tab changes, so put it back each time
    lt.classList.add('in-grid')
    const grid = document.getElementById('grid')
    const place = () => {
      const onWork = document.querySelector('#tabs button.on')?.dataset.tab === '0'
      if (!onWork) { if (lt.parentNode === grid) lt.remove(); return }
      const third = grid.children[2]
      if (third && lt.previousElementSibling !== third) { third.after(lt); nudge() }
    }
    const park = document.createElement('div'); park.hidden = true; main.after(park); park.append(lt) // until the grid exists
    new MutationObserver(place).observe(grid, { childList: true })
    new MutationObserver(place).observe(document.getElementById('tabs'), { childList: true, subtree: true, attributes: true })
    return
  }

  if (mode === 'play') {
    const tabs = document.getElementById('tabs'), grid = document.getElementById('grid')
    lt.classList.add('in-tab'); lt.hidden = true
    grid.after(lt)
    let label = 'Play'
    fetch('/content/macbook-desktop.md').then((r) => r.text()).then((md) => { const m = md.match(/^Play tab: (.+)$/m); if (m) { label = m[1].trim(); addTab() } })
    let playing = false
    const addTab = () => {
      let b = tabs.querySelector('[data-play]')
      if (!b) { b = document.createElement('button'); b.dataset.play = '1'; b.style.setProperty('--c', '#7fb2ea'); tabs.append(b) }
      b.textContent = label; b.classList.toggle('on', playing); b.setAttribute('aria-pressed', String(playing))
      if (playing) tabs.querySelectorAll('[data-tab]').forEach((x) => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false') })
    }
    new MutationObserver(() => { if (!tabs.querySelector('[data-play]')) addTab() }).observe(tabs, { childList: true })
    tabs.addEventListener('click', (e) => {
      const play = e.target.closest('[data-play]'), other = e.target.closest('[data-tab]')
      if (play) { playing = true; grid.hidden = true; lt.hidden = false; addTab(); nudge() }
      else if (other) { playing = false; grid.hidden = false; lt.hidden = true; addTab() }
    })
    addTab()
  }
})()
