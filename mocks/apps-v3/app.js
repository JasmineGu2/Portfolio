// apps-v3 "gadget workbench". Reads /content/apps-concept.md at runtime; no user-facing text lives in this file.
(async () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const noTodo = (v = '') => (/TODO/i.test(v) ? '' : v.trim());
  const ext = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '');

  // ---- parse content/apps-concept.md (format in its top comment) ----
  const md = await (await fetch('/content/apps-concept.md')).text();
  const body = md.replace(/^---[\s\S]*?\n---/, '').replace(/<!--[\s\S]*?-->/g, '');
  const sec = {};
  let h1 = null, h2 = null;
  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trimEnd();
    let m;
    if ((m = line.match(/^# (.+)$/))) { h1 = m[1].trim().toLowerCase(); h2 = null; sec[h1] = { lines: [], blocks: [] }; continue; }
    if (!h1) continue;
    if ((m = line.match(/^## (.+)$/))) { h2 = { id: m[1].trim(), f: {}, items: [] }; sec[h1].blocks.push(h2); continue; }
    if (!line.trim()) continue;
    const target = h2 || null;
    if ((m = line.match(/^- (.+)$/))) { if (target) target.items.push(m[1].trim()); else sec[h1].lines.push(m[1].trim()); continue; }
    if ((m = line.match(/^([A-Za-z][A-Za-z ]*?):\s*(.*)$/))) {
      if (target) target.f[m[1].trim().toLowerCase()] = m[2].trim();
      else sec[h1].lines.push(line), (sec[h1].kv = sec[h1].kv || {})[m[1].trim()] = m[2].trim();
      continue;
    }
    sec[h1].lines.push(line.trim());
  }
  const plain = (k) => noTodo(((sec[k] || {}).lines || []).join(' '));
  const L = (sec.labels || {}).kv || {};
  const label = (k) => noTodo(L[k] || '');

  const badges = ((sec.badges || {}).blocks || []).map((b) => ({
    id: b.id, place: noTodo(b.f.place), role: noTodo(b.f.role), when: noTodo(b.f.when), link: noTodo(b.f.link),
    items: b.items.map(noTodo).filter(Boolean),
  }));
  const allBadges = badges.flatMap((b) => b.items);
  // "Uses" is a comma list, but some badge texts contain commas ("Google Sheets, Slack and cron integrations"),
  // so match known badge texts first (longest wins) and only fall back to splitting on the next comma.
  const splitUses = (s) => {
    const out = [];
    let rest = noTodo(s);
    const known = [...allBadges].sort((a, b) => b.length - a.length);
    while (rest) {
      const hit = known.find((t) => rest.startsWith(t) && (rest.length === t.length || /^\s*,/.test(rest.slice(t.length))));
      const piece = hit || rest.split(',')[0];
      out.push(piece.trim());
      rest = rest.slice(piece.length).replace(/^\s*,\s*/, '');
    }
    return out.filter(Boolean);
  };
  const apps = ((sec.apps || {}).blocks || []).map((a) => ({
    id: a.id, name: noTodo(a.f.name), does: noTodo(a.f.does), built: noTodo(a.f['built with']),
    uses: splitUses(a.f.uses || ''), link: noTodo(a.f.link), status: noTodo(a.f.status).toLowerCase(),
  })).filter((a) => a.name);

  // ---- headline ----
  document.title = plain('thesis');
  $('thesis').textContent = plain('thesis');
  $('sub').textContent = plain('sub');
  $('apps-t').textContent = label('Apps');
  $('badges-t').textContent = label('Badges');

  // ---- badges: the first two places in the file get the big lanyard ID cards, the rest are patches ----
  const chip = (t) => '<li class="chip" data-badge="' + esc(t) + '">' + esc(t) + '</li>';
  const earned = label('Earned at');
  $('ids').innerHTML = badges.slice(0, 2).map((b) =>
    '<li class="id"><span class="strap" aria-hidden="true"></span><a class="card" href="' + esc(b.link) + '"' + ext(b.link) + '>' +
      '<span class="slot" aria-hidden="true"></span>' +
      '<span class="band">' + (earned ? '<small>' + esc(earned) + '</small>' : '') + '<b>' + esc(b.place) + '</b></span>' +
      '<span class="who">' + esc(b.role) + '</span><span class="when">' + esc(b.when) + '</span></a>' +
      '<ul class="chips">' + b.items.map(chip).join('') + '</ul></li>').join('');
  $('patches').innerHTML = badges.slice(2).map((b) =>
    '<li class="patch"><a class="place" href="' + esc(b.link) + '"' + ext(b.link) + '>' + esc(b.place) + '</a>' +
      '<ul class="chips">' + b.items.map(chip).join('') + '</ul></li>').join('');

  // ---- gadgets ----
  const pad = (n) => String(n).padStart(2, '0');
  const statusTag = (a) => (a.status === 'check' && label('Status check') ? '<span class="draft">' + esc(label('Status check')) + '</span>' : '');
  const usesLine = (a) => (a.uses.length ? a.uses : [a.built]).filter(Boolean).join(' · ');
  const usesKey = (a) => (a.uses.length ? label('Uses') : label('Built with'));
  const gadget = (a, i) => {
    const aria = [a.name, a.does].filter(Boolean).join('. ');
    return '<li class="g ' + gadgetMount(a.id) + '" data-id="' + esc(a.id) + '" style="order:' + i + '">' +
      '<a class="g-link" href="' + esc(a.link) + '"' + ext(a.link) + ' aria-label="' + esc(aria) + '" aria-describedby="tag">' +
        gadgetSVG(a.id, esc(a.name)) +
        '<span class="cap"><span class="n">' + pad(i + 1) + '</span>' + esc(a.name) + statusTag(a) + '</span>' +
        '<span class="info"><span class="does">' + esc(a.does) + '</span>' +
          (usesLine(a) ? '<span class="uses"><span class="k">' + esc(usesKey(a)) + '</span> ' + esc(usesLine(a)) + '</span>' : '') + '</span>' +
      '</a></li>';
  };
  const hang = [], sit = [];
  apps.forEach((a, i) => (gadgetMount(a.id) === 'sit' ? sit : hang).push(gadget(a, i)));
  $('hang').innerHTML = hang.join('');
  $('sit').innerHTML = sit.join('');

  // ---- the label tag: Name, Does, the badges it Uses (or what it is Built with), and the link label ----
  const tag = $('tag'), board = $('board');
  const byId = Object.fromEntries(apps.map((a) => [a.id, a]));
  const tagHTML = (a) =>
    '<span class="hole" aria-hidden="true"></span>' +
    '<p class="t-name">' + esc(a.name) + statusTag(a) + '</p>' +
    (a.does ? '<p class="t-does">' + esc(a.does) + '</p>' : '') +
    (a.uses.length ? '<p class="t-k">' + esc(label('Uses')) + '</p><ul class="chips">' + a.uses.map((u) => '<li class="chip lit">' + esc(u) + '</li>').join('') + '</ul>' : '') +
    (a.built ? '<p class="t-k">' + esc(label('Built with')) + '</p><p class="t-built">' + esc(a.built) + '</p>' : '') +
    (a.link && label('Open') ? '<p class="t-open">' + esc(label('Open')) + ' <span aria-hidden="true">&rarr;</span></p>' : '');
  const isPhone = () => matchMedia('(max-width:900px)').matches;
  let cur = null;
  function show(li) {
    const a = li && byId[li.dataset.id];
    document.querySelectorAll('.g').forEach((g) => g.classList.toggle('on', g === li));
    document.querySelectorAll('.badges .chip').forEach((c) => c.classList.toggle('lit', !!a && a.uses.includes(c.dataset.badge)));
    document.body.classList.toggle('focusing', !!a);
    if (!a) { tag.classList.remove('show'); cur = null; return; }
    cur = li;
    tag.innerHTML = tagHTML(a);
    if (isPhone()) return;
    // place the tag beside the gadget's drawing, flipping to the left near the board's right edge
    const b = board.getBoundingClientRect(), r = li.querySelector('.g-svg').getBoundingClientRect();
    tag.classList.add('show');
    const tw = tag.offsetWidth, th = tag.offsetHeight;
    let x = r.right - b.left - 8, flip = false;
    if (x + tw > b.width - 10) { x = r.left - b.left - tw + 8; flip = true; }
    let y = r.top - b.top + 18;
    y = Math.max(10, Math.min(y, b.height - th - 10));
    tag.style.left = x + 'px'; tag.style.top = y + 'px';
    tag.classList.toggle('flip', flip);
  }
  document.querySelectorAll('.g').forEach((li) => {
    const a = li.querySelector('.g-link');
    li.addEventListener('mouseenter', () => show(li));
    li.addEventListener('mouseleave', () => show(null));
    a.addEventListener('focus', () => show(li));
    a.addEventListener('blur', () => show(null));
  });
  // reverse direction: hovering a badge marks the gadgets built with it
  document.querySelectorAll('.badges .chip').forEach((c) => {
    c.addEventListener('mouseenter', () => document.querySelectorAll('.g').forEach((g) => g.classList.toggle('uses', (byId[g.dataset.id] || { uses: [] }).uses.includes(c.dataset.badge))));
    c.addEventListener('mouseleave', () => document.querySelectorAll('.g.uses').forEach((g) => g.classList.remove('uses')));
  });
  addEventListener('resize', () => { if (cur) show(cur); });

  await document.fonts.ready; // tag size depends on the pixel font
  // #focus=<app id> opens that gadget's tag on load (for screenshots and links)
  const f = (location.hash.match(/focus=([\w-]+)/) || [])[1];
  if (f) { const li = document.querySelector('.g[data-id="' + f + '"]'); if (li) show(li); }
  document.body.dataset.ready = '1';
})();
