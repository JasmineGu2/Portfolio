// Pastel-paper colour + font themes for the cynthia-v1 page (the work section). The laptop and its desktop stay as they are.
// Used by cynthia-v1, macbook-desktop-v1 and v2 (v2's site window follows the pick live). A mock-only picker sits bottom-left.
// ?theme=<id> picks one on load; the choice is remembered. "cream" is the original cynthia-v1 look.
(() => {
  const T = [
    // A family of soft pinks; Pink sorbet is the default
    { id: 'peach', name: 'Pink sorbet', dot: '#fbeee6', accent: '#d98068', v: { paper: '#fbeee6', pg: '#fff6f0', ink: '#3b2d2a', body: '#6b5d59', soft: '#91847f', faint: '#aea19b', line: 'rgba(59,45,42,.12)', teal: '#d98068', thumb: '#efe2db' } },
    { id: 'petal', name: 'Petal', dot: '#fdf0ee', accent: '#e08f8f', v: { paper: '#fdf0ee', pg: '#fffaf9', ink: '#3b2f2e', body: '#6c5f5e', soft: '#928684', faint: '#afa3a1', line: 'rgba(59,47,46,.12)', teal: '#e08f8f', thumb: '#f1e4e2' } },
    { id: 'ballet', name: 'Ballet slipper', dot: '#f9ecea', accent: '#c98b8b', v: { paper: '#f9ecea', pg: '#fff7f6', ink: '#3a2e2d', body: '#6a5e5c', soft: '#908482', faint: '#ada09e', line: 'rgba(58,46,45,.12)', teal: '#c98b8b', thumb: '#eee1df' } },
    { id: 'blush', name: 'Blush', dot: '#fbe9ec', accent: '#d9718a', v: { paper: '#fbe9ec', pg: '#fff4f5', ink: '#3a2a2e', body: '#6a5a5e', soft: '#918084', faint: '#ae9da0', line: 'rgba(58,42,46,.12)', teal: '#d9718a', thumb: '#efdee1' } },
    { id: 'rose', name: 'Rose quartz', dot: '#f7e4e6', accent: '#c86a80', v: { paper: '#f7e4e6', pg: '#fdf1f2', ink: '#3b2b30', body: '#6a595e', soft: '#907e82', faint: '#ac9a9d', line: 'rgba(59,43,48,.12)', teal: '#c86a80', thumb: '#ecd9db' } },
    { id: 'strawberry', name: 'Strawberry milk', dot: '#fde3e8', accent: '#e46a8c', v: { paper: '#fde3e8', pg: '#fff1f4', ink: '#3d2730', body: '#6d565e', soft: '#937c83', faint: '#b0989e', line: 'rgba(61,39,48,.12)', teal: '#e46a8c', thumb: '#f1d8dd' } },
    { id: 'peony', name: 'Peony', dot: '#f8dfe8', accent: '#c2578a', v: { paper: '#f8dfe8', pg: '#fdeef4', ink: '#3a2433', body: '#6a5360', soft: '#907884', faint: '#ac94a0', line: 'rgba(58,36,51,.12)', teal: '#c2578a', thumb: '#edd4dd' } },
    { id: 'candy', name: 'Cotton candy', dot: '#fbe6f1', accent: '#d46fb0', v: { paper: '#fbe6f1', pg: '#fff3f9', ink: '#36283a', body: '#675868', soft: '#8f7e8c', faint: '#ac9aa8', line: 'rgba(54,40,58,.12)', teal: '#d46fb0', thumb: '#efdbe6' } },
    // A few slightly orange ones
    { id: 'apricot', name: 'Apricot', dot: '#fcebdd', accent: '#e08a5a', v: { paper: '#fcebdd', pg: '#fff5ec', ink: '#3c2d24', body: '#6c5c52', soft: '#928277', faint: '#af9f93', line: 'rgba(60,45,36,.12)', teal: '#e08a5a', thumb: '#f0e0d2' } },
    { id: 'peachfuzz', name: 'Peach fuzz', dot: '#fde6d6', accent: '#e9875e', v: { paper: '#fde6d6', pg: '#fff2e8', ink: '#3d2c25', body: '#6d5a51', soft: '#938075', faint: '#b09c8f', line: 'rgba(61,44,37,.12)', teal: '#e9875e', thumb: '#f1dbcb' } },
    { id: 'creamsicle', name: 'Creamsicle', dot: '#fdeedd', accent: '#f0954a', v: { paper: '#fdeedd', pg: '#fff8ef', ink: '#3b2e22', body: '#6c5e51', soft: '#928476', faint: '#afa192', line: 'rgba(59,46,34,.12)', teal: '#f0954a', thumb: '#f1e2d2' } },
    { id: 'melon', name: 'Melon', dot: '#fde4d8', accent: '#ea7f62', v: { paper: '#fde4d8', pg: '#fff1ea', ink: '#3d2a26', body: '#6d5852', soft: '#937e76', faint: '#b09a91', line: 'rgba(61,42,38,.12)', teal: '#ea7f62', thumb: '#f1d9cd' } },
    { id: 'coral', name: 'Coral blush', dot: '#fbe2da', accent: '#e2735f', v: { paper: '#fbe2da', pg: '#fff0ea', ink: '#3c2928', body: '#6c5754', soft: '#927c78', faint: '#af9893', line: 'rgba(60,41,40,.12)', teal: '#e2735f', thumb: '#f0d7cf' } },
    { id: 'marmalade', name: 'Marmalade', dot: '#fbe8d2', accent: '#de8a3c', v: { paper: '#fbe8d2', pg: '#fff4e6', ink: '#3a2c1f', body: '#6a5b4c', soft: '#918170', faint: '#ae9d8a', line: 'rgba(58,44,31,.12)', teal: '#de8a3c', thumb: '#efddc7' } },
  ]

  // Fonts for every theme in one request
  const fams = [...new Set(T.flatMap((t) => [t.body, t.sig]).filter(Boolean))]
  const link = document.createElement('link'); link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?' + fams.map((f) => 'family=' + f.replace(/ /g, '+') + (f === 'Fraunces' || f === 'Instrument Serif' ? ':ital@0;1' : ':wght@400;500;600;700')).join('&') + '&display=swap'
  if (fams.length) document.head.appendChild(link)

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
  const applyFixed = (id) => { const keep = localStorage.getItem('mdv1-theme'); apply(id); try { keep ? localStorage.setItem('mdv1-theme', keep) : localStorage.removeItem('mdv1-theme') } catch (e) {} }
  // Another page on this site picked a theme (v2's site window follows the outer page)
  addEventListener('storage', (e) => { if (e.key === 'mdv1-theme' && e.newValue) apply(e.newValue) })
  const start = () => {
    // a finished page sets window.THEME_FIXED: that theme, no picker, the visitor's saved pick is ignored
    if (window.THEME_FIXED) { applyFixed(window.THEME_FIXED); return }
    if (window.top === window) document.body.appendChild(picker)
    let saved = null; try { saved = localStorage.getItem('mdv1-theme') } catch (e) {}
    apply(new URLSearchParams(location.search).get('theme') || saved || 'peach')
  }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start)
})()
