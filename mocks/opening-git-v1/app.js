// opening-git-v1: the opening scene (recreates context/library/uiinspo-38.mp4). Everything is a function of time t,
// so replay and ?t=<seconds> (freeze, for screenshots) are free. Copy: content/opening-git.md.
(async () => {
  const get = async (p) => { try { const r = await fetch(p); return r.ok ? await r.text() : '' } catch (e) { return '' } }
  const md = (await get('/content/opening-git.md')).replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
  const ui = {}, steps = []; let sec = null, st = null
  for (const l of md.split(/\r?\n/)) {
    let m
    if ((m = l.match(/^# (.+)$/))) { sec = m[1].trim(); continue }
    if ((m = l.match(/^## (.+)$/))) { st = { id: m[1].trim() }; steps.push(st); continue }
    if ((m = l.match(/^([A-Za-z]+): (.+)$/))) { if (sec === 'UI') ui[m[1].toLowerCase()] = m[2].trim(); else if (st) st[m[1].toLowerCase()] = m[2].trim() }
  }
  const S = Object.fromEntries(steps.map((s) => [s.id, s]))
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')
  const at = (ago) => new Date(Date.now() - (+ago || 0) * 60000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

  const $ = (id) => document.getElementById(id)
  const NS = 'http://www.w3.org/2000/svg'
  const q = new URLSearchParams(location.search)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  // ---- Geometry (world units; main line at y = 0, branch at y = -60)
  const A = 0, C = 230, B = 370, L = 590
  $('rail0').setAttribute('d', `M ${A - 520} 0 L ${A - 12} 0`)
  $('rail1').setAttribute('d', `M ${A + 14} 0 L ${B - 16} 0`)
  $('br').setAttribute('d', `M ${A + 14} 0 C ${A + 44} 0 ${A + 44} -60 ${A + 76} -60 L ${C - 10} -60`)
  $('mg').setAttribute('d', `M ${C + 10} -60 L ${C + 72} -60 C ${C + 104} -60 ${C + 104} 0 ${B - 16} 0`)
  $('go').setAttribute('d', `M ${B + 16} 0 L ${L - 16} 0`)
  const el = (tag, attrs, parent = $('nodes')) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e }
  // The outer group places the node; the inner one is what pops (CSS transform would override a transform attribute)
  const node = (x) => { const g = el('g', { transform: `translate(${x} 0)` }), i = el('g', {}, g); el('circle', { class: 'halo', r: 13 }, i); el('circle', { class: 'dot', r: 6.5 }, i); return i }
  const label = (x, text, cls = '') => el('text', { class: 'tm ' + cls, x, y: 30 }).appendChild(document.createTextNode(text)).parentNode
  const nA = node(A), nB = node(B)
  const cG = el('circle', { class: 'glow', cx: C, cy: -60, r: 11 }), cD = el('circle', { class: 'cdot', cx: C, cy: -60, r: 7 })
  const ring = el('circle', { class: 'ring', cx: L, cy: 0, r: 13 })
  const headG = el('circle', { class: 'glow', r: 9 }), headD = el('circle', { class: 'cdot', r: 4.5 })
  const tA = label(A, at(S.branch?.ago)), tC = label(C, at(S.commit?.ago)), tB = label(B, at(S.merge?.ago)), tL = label(L, at(S.live?.ago), 'g')
  const paths = ['rail0', 'rail1', 'br', 'mg', 'go'].map((id) => { const p = $(id), n = p.getTotalLength(); p.style.strokeDasharray = n; return [id, p, n] })
  const draw = (id, f) => { const [, p, n] = paths.find((x) => x[0] === id); p.style.strokeDashoffset = n * (1 - Math.max(0, Math.min(1, f))) }

  // ---- Timeline helpers
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
  const span = (t, a, b) => ease((t - a) / (b - a))
  const pop = (t, a) => { const x = clamp((t - a) / .35); return x === 0 ? 0 : 1 + Math.sin(x * Math.PI) * .25 * (1 - x) } // scale with a little overshoot
  const show = (e, s, o = s > 0 ? 1 : 0) => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; e.style.transform = `scale(${s})`; e.style.opacity = o }
  const fadeIn = (e, t, a) => { e.style.opacity = clamp((t - a) / .4) }

  // Pill states: [from t, step id, done?, anchor x, dot class]
  const states = [
    [0, 'branch', false, A, ''], [1.0, 'branch', true, A, ''],
    [2.0, 'commit', false, A, 'p'], [3.4, 'commit', true, C, 'p'],
    [4.4, 'merge', false, C, ''], [5.5, 'merge', true, B, ''],
    [6.4, 'live', false, B, 'g'], [7.5, 'live', true, L, 'g'],
  ]
  const END = 8.6
  let shown = -1, pillX = A, camX = A
  const pill = $('pill'), tx = $('tx')
  const setPill = (i) => {
    const [, id, done, , dot] = states[i], s = S[id] || {}
    const old = tx.querySelector('span:not(.out)')
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 380) }
    const n = document.createElement('span'); n.className = 'in ' + (done ? '' : 'pend'); n.innerHTML = rich(done ? s.done : s.doing)
    tx.appendChild(n)
    $('pd').className = 'd ' + dot
    pill.classList.toggle('live', id === 'live' && done)
    $('diff').classList.toggle('on', i >= 3)
  }
  $('add').textContent = ui.added || ''; $('rem').textContent = (ui.removed || '').replace('-', '−')

  // ---- Frame
  let k = 1, cx = 0, cy = 0
  const layout = () => { k = Math.min(innerWidth / 760, innerHeight / 420, 1.7); cx = innerWidth / 2; cy = innerHeight * .42 }
  addEventListener('resize', layout); layout()
  const frame = (t, dt) => {
    draw('rail0', span(t, 0, .9))
    show(nA, pop(t, .95)); fadeIn(tA, t, 1.0)
    draw('br', span(t, 2.15, 3.3)); draw('rail1', t < 4.5 ? span(t, 2.15, 3.3) * .62 : .62 + span(t, 4.55, 5.4) * .38)
    show(cD, pop(t, 3.3)); fadeIn(tC, t, 3.4); cG.style.opacity = t > 3.3 ? .25 * (1 - clamp((t - 3.6) / .6)) : 0
    draw('mg', span(t, 4.55, 5.4)); show(nB, pop(t, 5.4)); fadeIn(tB, t, 5.5)
    draw('go', span(t, 6.55, 7.4)); show(ring, pop(t, 7.4)); fadeIn(tL, t, 7.5)
    // glowing head that leads whichever line is drawing
    let head = null
    if (t > 2.15 && t < 3.3) head = [$('br'), span(t, 2.15, 3.3), 'p']
    else if (t > 4.55 && t < 5.4) head = [$('mg'), span(t, 4.55, 5.4), 'p']
    else if (t > 6.55 && t < 7.4) head = [$('go'), span(t, 6.55, 7.4), 'g']
    headD.style.opacity = headG.style.opacity = head ? 1 : 0
    let hx = A
    if (head) {
      const pt = head[0].getPointAtLength(head[0].getTotalLength() * head[1])
      for (const c of [headD, headG]) { c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y) }
      headD.setAttribute('class', head[2] === 'g' ? 'gdot' : 'cdot'); headG.setAttribute('class', head[2] === 'g' ? 'gglow' : 'glow')
      hx = pt.x
    }
    // camera follows the newest thing on screen, smoothly
    const i = states.reduce((a, s, j) => (t >= s[0] ? j : a), 0)
    const target = Math.max(hx, states[i][3])
    const a = dt == null ? 1 : 1 - Math.pow(.003, dt)
    camX += (target - 60 - camX) * a
    pillX += (states[i][3] - pillX) * a
    $('cam').setAttribute('transform', `translate(${cx - camX * k} ${cy}) scale(${k})`)
    pill.style.left = cx + (pillX - camX) * k + 'px'
    pill.style.top = cy + 52 * k + 'px'
    pill.style.fontSize = 15 * Math.min(k, 1.25) + 'px'
    if (i !== shown) { shown = i; setPill(i) }
    return t >= END
  }

  // ---- Play
  const next = () => {
    if (q.get('stay')) return
    const r = ring.getBoundingClientRect(), w = $('wipe')
    w.style.left = r.left + r.width / 2 + 'px'; w.style.top = r.top + r.height / 2 + 'px'
    w.style.setProperty('--s', Math.hypot(innerWidth, innerHeight) / 12 + 2)
    w.classList.add('go')
    setTimeout(() => { location.href = ui.next || '/' }, 1050)
  }
  let raf = 0, t0 = 0, last = 0, done = false
  const run = () => {
    cancelAnimationFrame(raf); done = false; shown = -1; tx.innerHTML = ''; camX = A - 60; pillX = A
    t0 = performance.now(); last = t0
    const loop = (now) => {
      const t = (now - t0) / 1000, end = frame(t, (now - last) / 1000); last = now
      if (end && !done) { done = true; setTimeout(next, 500) }
      if (!end) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
  }
  $('replay').textContent = ui.replay || ''; $('skip').textContent = ui.skip || ''
  $('replay').onclick = () => { $('wipe').classList.remove('go'); run() }
  $('skip').onclick = () => { location.href = ui.next || '/' }

  const freeze = q.get('t')
  if (freeze != null || reduce) {
    document.body.classList.add('still')
    const T = freeze != null ? +freeze : END
    for (let x = 0; x <= T; x += 1 / 60) frame(x, 1 / 60) // settle the camera as if it had played
    frame(T, 1)
  } else run()
})()
