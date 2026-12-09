// Pastel-paper colour + font themes for the cynthia-v1 page (the work section). The laptop and its desktop stay as they are.
// Used by cynthia-v1, macbook-desktop-v1 and v2 (v2's site window follows the pick live). A mock-only picker sits bottom-left.
// ?theme=<id> picks one on load; the choice is remembered. "cream" is the original cynthia-v1 look.
(() => {
  const T = [
    { id: 'cream', name: 'Classic sky', dot: '#d6edfb', accent: '#79b7f0' },
    { id: 'slate', name: 'Overcast', dot: '#eef2f6', accent: '#9fb4c8', sig: 'Mrs Saint Delafield', sigSize: '76px', sigW: 400,
      v: { paper: '#fdfdfc', pg: '#ffffff', ink: '#32404f', body: '#4f5b68', soft: '#7a8490', faint: '#9aa2ab', line: 'rgba(50,64,79,.12)', teal: '#e65f2e', thumb: '#eef0f2' } },
    { id: 'peach', name: 'Pink sorbet', dot: '#fde3d3', accent: '#f4a99a', body: 'DM Sans', sig: 'Homemade Apple', sigSize: '50px', sigW: 400,
      v: { paper: '#fbeee6', pg: '#fff6f0', ink: '#3b2d2a', body: '#5e4a45', soft: '#8a716a', faint: '#a8918a', line: 'rgba(59,45,42,.12)', teal: '#d98068', thumb: '#f3dfd4' } },
    { id: 'mint', name: 'Aqua', dot: '#dff5ee', accent: '#7fd3c6', body: 'Nunito', sig: 'Caveat', sigSize: '78px', sigW: 600,
      v: { paper: '#edf4ec', pg: '#f6faf4', ink: '#24322a', body: '#4a5a50', soft: '#6c7c72', faint: '#8e9c93', line: 'rgba(36,50,42,.12)', teal: '#5e9b7e', thumb: '#dceadb' } },
    { id: 'lavender', name: 'Lilac', dot: '#ebe5fb', accent: '#a99be8', body: 'Instrument Sans', sig: 'Instrument Serif', sigSize: '74px', sigW: 400, sigStyle: 'italic',
      v: { paper: '#f2eff8', pg: '#f9f7fd', ink: '#2d2a3c', body: '#514c66', soft: '#75708b', faint: '#9792ab', line: 'rgba(45,42,60,.12)', teal: '#8b7fd0', thumb: '#e4def3' } },
    { id: 'sky', name: 'Deep blue', dot: '#bcdcf8', accent: '#4f93e8', body: 'Manrope', sig: 'Dancing Script', sigSize: '70px', sigW: 500,
      v: { paper: '#edf3f9', pg: '#f7fafd', ink: '#22303f', body: '#4a5868', soft: '#6d7b8b', faint: '#909cab', line: 'rgba(34,48,63,.12)', teal: '#5b8fc7', thumb: '#dce7f2' } },
    { id: 'butter', name: 'Golden hour', dot: '#fdf1cc', accent: '#f3c75a', body: 'Space Grotesk', sig: 'Fraunces', sigSize: '64px', sigW: 400, sigStyle: 'italic',
      v: { paper: '#fbf4dc', pg: '#fffbeb', ink: '#2f2a1e', body: '#5b5340', soft: '#7f765f', faint: '#a39a80', line: 'rgba(47,42,30,.13)', teal: '#e07a5f', thumb: '#f2e8c4' } },
  ]

  // Fonts for every theme in one request
  const fams = [...new Set(T.flatMap((t) => [t.body, t.sig]).filter(Boolean))]
  const link = document.createElement('link'); link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?' + fams.map((f) => 'family=' + f.replace(/ /g, '+') + (f === 'Fraunces' || f === 'Instrument Serif' ? ':ital@0;1' : ':wght@400;500;600;700')).join('&') + '&display=swap'
  document.head.appendChild(link)

  // Picker + paper grain styles live here so any page can load just this file
  const base = document.createElement('style')
  base.textContent = `
    body::after { content: ''; position: fixed; inset: 0; z-index: 90; pointer-events: none; opacity: .32; mix-blend-mode: multiply;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .4 0 0 0 0 .35 0 0 0 .09 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
    html.dark body::after { mix-blend-mode: screen; opacity: .12; }
    .tdock { position: fixed; left: 14px; bottom: 14px; z-index: 95; display: flex; align-items: center; gap: 6px; padding: 6px 12px 6px 8px; border-radius: 999px;
      background: color-mix(in srgb, var(--pg) 92%, transparent); box-shadow: 0 0 0 1px var(--line), 0 10px 22px -14px rgba(30, 36, 44, .5); font: 500 12px 'Figtree', sans-serif; color: var(--soft); }
    .tdock button { all: unset; cursor: pointer; width: 20px; height: 20px; border-radius: 50%; background: linear-gradient(to bottom, var(--a), var(--d)); box-shadow: 0 0 0 1px rgba(0, 0, 0, .12); transition: transform .2s; }
    .tdock button:hover { transform: scale(1.15); }
    .tdock button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--pg), 0 0 0 3.5px var(--ink); }
    .tdock button:focus-visible { outline: 2px solid #0e3b8f; outline-offset: 3px; }
    .tname { margin-left: 4px; white-space: nowrap; font-family: 'Figtree', sans-serif !important; }`
  document.head.appendChild(base)
  const style = document.createElement('style'); document.head.appendChild(style)
  const apply = (id) => {
    const t = T.find((x) => x.id === id) || T[0]
    const html = document.documentElement
    if (t.id === 'cream') { html.removeAttribute('data-theme'); style.textContent = '' }
    else {
      html.dataset.theme = t.id
      const vars = Object.entries(t.v).map(([k, v]) => `--${k}: ${v};`).join(' ')
      style.textContent = `
        html[data-theme]:not(.dark) { ${vars} }
        /* Fonts stay as work.css sets them (serif headings, Inter body); a theme only changes colours and the signature */
        /* The name stays in the original cursive (Mrs Saint Delafield) in every theme */
        html[data-theme] .pop-go { color: ${t.accent}; border-color: color-mix(in srgb, ${t.accent} 40%, transparent); }
      `
    }
    try { localStorage.setItem('mdv1-theme', t.id) } catch (e) {}
    window.dispatchEvent(new CustomEvent('themechange', { detail: t.id }))
    picker.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === t.id)))
    picker.querySelector('.tname').textContent = t.name
  }

  const picker = document.createElement('div')
  picker.className = 'tdock'
  picker.setAttribute('role', 'group'); picker.setAttribute('aria-label', 'Theme (mock only)')
  picker.innerHTML = T.map((t) => `<button data-t="${t.id}" title="${t.name}" aria-label="${t.name}" style="--d:${t.dot};--a:${t.accent}"></button>`).join('') + '<span class="tname"></span>'
  picker.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) apply(b.dataset.t) })
  window.applyTheme = apply
  // Another page on this site picked a theme (v2's site window follows the outer page)
  addEventListener('storage', (e) => { if (e.key === 'mdv1-theme' && e.newValue) apply(e.newValue) })
  const start = () => {
    if (window.top === window) document.body.appendChild(picker)
    let saved = null; try { saved = localStorage.getItem('mdv1-theme') } catch (e) {}
    apply(new URLSearchParams(location.search).get('theme') || saved || 'peach')
  }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start)
})()
