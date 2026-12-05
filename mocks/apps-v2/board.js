// apps-v2 · badge map. Every word on the page comes from content/apps-concept.md (plus the name from content/home-prose.md).
// Serve the repo root (`npx serve .`) and open /mocks/apps-v2/. Add #focus=<app or badge id> to show the hover state.
(async () => {
  const $ = (id) => document.getElementById(id)
  const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
  const pub = (p) => (p && p.startsWith('/') ? '/public' + p : p) // Image: lines are public/ paths
  const clean = (v) => (v && !/TODO/i.test(v) ? v.trim() : '') // never show TODO text

  // ---- parse: strip front matter + comments, split on `# `, then `## id` blocks of `Key: value` and `- ` lines ----
  const sectionsOf = (md) => {
    const body = md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '')
    const out = {}
    let cur = null
    for (const line of body.split(/\r?\n/)) {
      const h1 = line.match(/^# (.+)$/)
      if (h1) { cur = h1[1].trim(); out[cur] = []; continue }
      if (cur) out[cur].push(line)
    }
    return out
  }
  const blocksOf = (lines = []) => {
    const out = []
    let cur = null
    for (const line of lines) {
      const h2 = line.match(/^## (.+)$/)
      if (h2) { cur = { id: h2[1].trim(), items: [] }; out.push(cur); continue }
      if (!cur) continue
      const li = line.match(/^- (.+)$/)
      if (li) { if (clean(li[1])) cur.items.push(li[1].trim()); continue }
      const kv = line.match(/^([A-Za-z][A-Za-z ]*): (.+)$/)
      if (kv) cur[kv[1].toLowerCase()] = clean(kv[2])
    }
    return out
  }
  const text = (s, k) => clean((s[k] || []).join('\n').trim())

  const [concept, prose] = await Promise.all([
    fetch('/content/apps-concept.md').then((r) => r.text()),
    fetch('/content/home-prose.md').then((r) => r.text()).catch(() => ''),
  ])
  const S = sectionsOf(concept)
  const L = {}
  for (const line of S.Labels || []) { const kv = line.match(/^([^:]+): (.+)$/); if (kv) L[kv[1].trim()] = clean(kv[2]) }
  const name = text(sectionsOf(prose), 'Name')
  const places = blocksOf(S.Badges)
  const apps = blocksOf(S.Apps)

  // badges get ids `<place>--<n>`; Uses lines are matched against badge texts (badges can contain commas, so longest first)
  const badges = places.flatMap((p) => p.items.map((t, i) => ({ id: p.id + '--' + i, text: t, place: p })))
  const byLength = [...new Set(badges.map((b) => b.text))].sort((a, b) => b.length - a.length)
  for (const a of apps) {
    let hay = ', ' + (a.uses || '') + ', '
    const hits = []
    for (const t of byLength) {
      const k = ', ' + t + ', '
      if (hay.includes(k)) { hits.push(t); hay = hay.replace(k, ', ') }
    }
    hits.sort((x, y) => a.uses.indexOf(x) - a.uses.indexOf(y))
    a.badges = hits.flatMap((t) => badges.filter((b) => b.text === t))
  }
  const usedBy = (bid) => apps.filter((a) => a.badges.some((b) => b.id === bid))

  // ---- render ----
  document.title = [name, text(S, 'Thesis')].filter(Boolean).join(' · ')
  $('name').textContent = name
  $('thesis').textContent = text(S, 'Thesis')
  $('sub').textContent = text(S, 'Sub')
  $('places-t').textContent = L['Badges'] || ''
  $('apps-t').textContent = L['Apps'] || ''
  const pad = (n) => String(n).padStart(2, '0')
  $('places-n').textContent = pad(badges.length)
  $('apps-n').textContent = pad(apps.length)

  $('places').innerHTML = places.map((p) =>
    '<section class="place" aria-label="' + esc(p.place) + '">' +
      '<a class="ph" href="' + esc(p.link || '#') + '"><b>' + esc(p.place) + '</b><span>' + esc(p.role) + '</span><span>' + esc(p.when) + '</span></a>' +
      '<ul class="badges">' + p.items.map((t, i) => {
        const id = p.id + '--' + i
        const n = usedBy(id).length
        return '<li><button type="button" class="badge' + (n ? '' : ' unused') + '" data-badge="' + esc(id) + '" aria-pressed="false">' + esc(t) + '</button></li>'
      }).join('') + '</ul>' +
    '</section>').join('')

  const tagFor = (a) => {
    const lab = L['Status ' + (a.status || '')]
    return a.status === 'check' && lab ? ' <span class="tag">' + esc(lab) + '</span>' : ''
  }
  $('apps').innerHTML = apps.map((a) =>
    '<li><a class="app" href="' + esc(a.link || '#') + '" data-app="' + esc(a.id) + '">' +
      (a.image ? '<span class="thumb"><img src="' + esc(pub(a.image)) + '" alt="' + esc(a.name + ': ' + (a.does || '')) + '" loading="lazy"></span>'
               : '<span class="thumb none" aria-hidden="true"></span>') +
      '<div class="txt"><h3>' + esc(a.name) + tagFor(a) + '</h3>' +
        (a.does ? '<p>' + esc(a.does) + '</p>' : '') +
        (a['built with'] ? '<p class="bw">' + esc(L['Built with'] || '') + ': ' + esc(a['built with']) + '</p>' : '') +
      '</div>' +
      (a.badges.length ? '<span class="uses"><span class="k">' + esc(L['Uses'] || '') + '</span>' +
        a.badges.map((b) => '<span class="chip">' + esc(b.text) + '</span>').join('') + '</span>' : '') +
    '</a></li>').join('')

  // ---- wires: one <g> per app→badge pair, drawn from the app card's left edge to the badge's right edge ----
  const board = $('board'), svg = $('wires')
  const appEl = (id) => board.querySelector('[data-app="' + id + '"]')
  const badgeEl = (id) => board.querySelector('[data-badge="' + id + '"]')
  const pairs = apps.flatMap((a) => a.badges.map((b) => ({ app: a.id, badge: b.id })))
  function draw() {
    const box = board.getBoundingClientRect()
    svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height)
    svg.innerHTML = pairs.map(({ app, badge }) => {
      const a = appEl(app).getBoundingClientRect(), b = badgeEl(badge).getBoundingClientRect()
      const x1 = a.left - box.left, y1 = a.top + a.height / 2 - box.top
      const x2 = b.right - box.left + 2, y2 = b.top + b.height / 2 - box.top
      const dx = Math.max(40, (x1 - x2) * 0.45)
      return '<g data-app="' + app + '" data-badge="' + badge + '"><path d="M' + x1 + ',' + y1 + ' C' + (x1 - dx) + ',' + y1 + ' ' + (x2 + dx) + ',' + y2 + ' ' + x2 + ',' + y2 + '"/>' +
        '<rect x="' + (x1 - 4) + '" y="' + (y1 - 2) + '" width="4" height="4"/><rect x="' + x2 + '" y="' + (y2 - 2) + '" width="4" height="4"/></g>'
    }).join('')
    if (current) light(current)
  }

  // ---- focus state: an app lights its badges; a badge lights the apps that use it ----
  let current = null, pinned = null
  function light(key) {
    current = key
    const [kind, id] = key ? key.split(':') : []
    const onApps = new Set(), onBadges = new Set()
    if (kind === 'app') { onApps.add(id); apps.find((a) => a.id === id).badges.forEach((b) => onBadges.add(b.id)) }
    if (kind === 'badge') { onBadges.add(id); usedBy(id).forEach((a) => onApps.add(a.id)) }
    board.classList.toggle('lit', !!key)
    board.querySelectorAll('.app').forEach((el) => {
      el.classList.toggle('on', onApps.has(el.dataset.app))
      el.classList.toggle('idle', !!key && !onApps.has(el.dataset.app))
    })
    board.querySelectorAll('.badge').forEach((el) => {
      el.classList.toggle('on', onBadges.has(el.dataset.badge))
      el.classList.toggle('idle', !!key && !onBadges.has(el.dataset.badge))
      el.setAttribute('aria-pressed', String(pinned === 'badge:' + el.dataset.badge))
    })
    svg.querySelectorAll('g').forEach((g) => g.classList.toggle('on',
      kind === 'app' ? g.dataset.app === id : kind === 'badge' ? g.dataset.badge === id : false))
  }
  const release = () => light(pinned)
  board.querySelectorAll('.app').forEach((el) => {
    const k = 'app:' + el.dataset.app
    el.addEventListener('mouseenter', () => light(k)); el.addEventListener('focus', () => light(k))
    el.addEventListener('mouseleave', release); el.addEventListener('blur', release)
  })
  board.querySelectorAll('.badge').forEach((el) => {
    const k = 'badge:' + el.dataset.badge
    el.addEventListener('mouseenter', () => light(k)); el.addEventListener('focus', () => light(k))
    el.addEventListener('mouseleave', release); el.addEventListener('blur', release)
    el.addEventListener('click', () => { pinned = pinned === k ? null : k; light(k) }) // click pins the lit state
  })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pinned) { pinned = null; light(null) } })

  // #focus=<id> shows the hover state (for screenshots and links)
  const fromHash = () => {
    const id = (location.hash.match(/focus=([\w-]+)/) || [])[1]
    if (!id) return
    pinned = apps.some((a) => a.id === id) ? 'app:' + id : badges.some((b) => b.id === id) ? 'badge:' + id : null
    light(pinned)
  }
  addEventListener('hashchange', fromHash)

  await document.fonts.ready
  draw()
  fromHash()
  new ResizeObserver(draw).observe(board)
  board.querySelectorAll('img').forEach((img) => img.addEventListener('load', draw))
  document.body.dataset.ready = '1'
})()
