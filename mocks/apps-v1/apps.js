// apps-v1 · "Desktop of apps". All user-facing text comes from content files:
//   /content/apps-concept.md  thesis, sub, badges, apps, labels (parsed below)
//   /content/home-prose.md + home-mix-ascii + home-mix-p (via mocks/home-shared/load.js)  name, window prompt, status line, links
// URL hash `#app=<id>` opens that app; no hash opens the first app in the file.

// ---- pixel icons: 16x16 maps, "#" = a navy pixel. Keyed by app id; unknown ids get the generic tile. ----
const ICONS = {
  'spon-dashboard': [
    '################','#..............#','################','#..............#','#..........##..#','#..........##..#',
    '#......##..##..#','#......##..##..#','#..##..##..##..#','#..##..##..##..#','#..##..##..##..#','#..............#',
    '#.############.#','#..............#','################','................'],
  'job-bot': [
    '.......##.......','.......##.......','....########....','...#........#...','...#.##..##.#...','...#.##..##.#...',
    '...#........#...','...#..####..#...','...#........#...','....########....','......#..#......','..############..',
    '..#..........#..','..#.##....##.#..','..#..........#..','..############..'],
  'ask-jazz': [
    '................','.##############.','#..............#','#..............#','#..............#','#..##..##..##..#',
    '#..##..##..##..#','#..............#','#..............#','.#####...######.','.....#..#.......','.....#.#........',
    '.....##.........','.....#..........','................','................'],
  'deep-work': [
    '..........###...','.........###....','........###.....','.......###......','......###.......','.....#########..',
    '....#########...','.......###......','......###.......','.....###........','....###.........','...###..........',
    '..##............','.#..............','................','................'],
  'nfc-walk': [
    '.......##.......','.......##.......','................','......####......','.....#.##.#.....','....#..##..#....',
    '...#...##...#...','.......##.......','.......##.......','......#..#......','.....#....#.....','....#......#....',
    '....#......#....','...##......##...','................','################'],
  'tailscale': [
    '.......#########','.......#.......#','.......#.......#','.......#.......#','.......#########','..........###...',
    '........#######.','................','#######.........','#.....#.#.#.#.#.','#.....#.........','#######.........',
    '#########.......','................','................','................'],
  _: [
    '################','#..............#','#.############.#','#.#..........#.#','#.#.##....##.#.#','#.#.##....##.#.#',
    '#.#..........#.#','#.#..........#.#','#.#.##....##.#.#','#.#.##....##.#.#','#.#..........#.#','#.############.#',
    '#..............#','#..............#','################','................'],
};
const iconSVG = (id) => {
  const map = ICONS[id] || ICONS._;
  let r = '';
  map.forEach((row, y) => row.replace(/#+/g, (m, x) => { r += '<rect x="' + x + '" y="' + y + '" width="' + m.length + '" height="1"/>'; return m; }));
  return '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">' + r + '</svg>';
};

// ---- parse content/apps-concept.md ----
function parseConcept(md) {
  const body = md.replace(/^---[\s\S]*?---/, '').replace(/<!--[\s\S]*?-->/g, '');
  const sec = {};
  let cur = null;
  for (const line of body.split(/\r?\n/)) {
    const h1 = line.match(/^# (.+)$/);
    if (h1) { cur = h1[1].trim(); sec[cur] = []; continue; }
    if (cur) sec[cur].push(line);
  }
  const clean = (v) => (v && !/TODO/.test(v) ? v.trim() : ''); // never show TODO text
  const text = (k) => clean((sec[k] || []).join(' ').replace(/\s+/g, ' '));
  const kv = (line) => line.match(/^([A-Z][A-Za-z ]*?): (.+)$/);
  const blocks = (k) => {
    const out = [];
    let b = null;
    for (const line of sec[k] || []) {
      const h2 = line.match(/^## (.+)$/);
      if (h2) { b = { id: h2[1].trim(), items: [] }; out.push(b); continue; }
      if (!b) continue;
      const li = line.match(/^- (.+)$/);
      if (li) { const t = clean(li[1]); if (t) b.items.push(t); continue; }
      const m = kv(line);
      if (m) b[m[1].toLowerCase()] = clean(m[2]);
    }
    return out;
  };
  const labels = {};
  for (const line of sec.Labels || []) { const m = kv(line); if (m) labels[m[1]] = m[2].trim(); }
  const badges = blocks('Badges');
  const apps = blocks('Apps');
  // Uses is a comma list, but a badge text can contain commas ("Google Sheets, Slack and cron integrations"),
  // so match whole badge texts against the list instead of splitting on commas.
  const all = [];
  badges.forEach((p) => p.items.forEach((t, i) => all.push({ key: p.id + ':' + i, text: t, place: p })));
  for (const a of apps) {
    const list = ', ' + (a.uses || '') + ',';
    a.uses = all.filter((b) => list.includes(', ' + b.text + ',')).sort((x, y) => list.indexOf(', ' + x.text + ',') - list.indexOf(', ' + y.text + ','));
    a.tools = (a['built with'] || '').split(',').map((s) => s.trim()).filter(Boolean);
    a.image = a.image && a.image.startsWith('/') ? '/public' + a.image : a.image;
  }
  for (const b of all) b.apps = apps.filter((a) => a.uses.includes(b));
  return { thesis: text('Thesis'), sub: text('Sub'), badges, apps, labels, all };
}

(async () => {
  const $ = (id) => document.getElementById(id);
  const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const ext = (h) => (/^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '');
  const [home, c] = await Promise.all([
    loadHomeProse(['home-mix-ascii', 'home-mix-p']),
    fetch('/content/apps-concept.md').then((r) => r.text()).then(parseConcept),
  ]);
  const L = c.labels;
  const byKey = Object.fromEntries(c.all.map((b) => [b.key, b]));
  const byApp = Object.fromEntries(c.apps.map((a) => [a.id, a]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- intro + status bar ----
  document.title = home.name;
  $('name').textContent = home.name;
  $('thesis').textContent = c.thesis;
  $('sub').textContent = c.sub;
  const ch = home.chrome || {};
  if (ch.prompt) { const [pre, sel] = ch.prompt.split('|'); $('prompt').innerHTML = esc(pre) + (sel ? '<b>' + esc(sel) + '</b>' : ''); }
  $('st-l').textContent = ch.status || '';
  $('st-r').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('links').innerHTML = home.links.map((l) => '<a href="' + esc(l.href) + '"' + ext(l.href) + '>' + esc(l.label) + '</a>').join('');

  // ---- badge chip: used in the panel and in the app window (with the place it was earned at) ----
  const badge = (b, withPlace) => {
    const n = b.apps.length;
    return '<button type="button" class="badge' + (n ? '' : ' idle') + '" data-badge="' + esc(b.key) + '"' +
      (withPlace ? '' : ' aria-pressed="false"') + ' title="' + esc((L['Earned at'] || '') + ' ' + b.place.place) + '">' +
      (withPlace ? '<span class="from">' + esc(b.place.place) + '</span>' : '') +
      '<span>' + esc(b.text) + '</span>' +
      (n && !withPlace ? '<span class="pips" aria-hidden="true">' + '<i></i>'.repeat(n) + '</span>' : '') + '</button>';
  };

  // ---- badges window: first four places (file order) as featured cards, the rest as compact rows ----
  $('badges-t').textContent = L.Badges || '';
  const FEATURED = 4;
  const feat = c.badges.slice(0, FEATURED), rest = c.badges.slice(FEATURED);
  const placeLink = (p) => (p.link ? '<a href="' + esc(p.link) + '"' + ext(p.link) + '>' + esc(p.place) + '</a>' : esc(p.place));
  $('badges').innerHTML =
    '<div class="feat">' + feat.map((p) =>
      '<section class="place"><h3 class="place-h">' + placeLink(p) + '<span class="when">' + esc(p.when || '') + '</span></h3>' +
      '<p class="place-r">' + esc(p.role || '') + '</p>' +
      '<div class="chips">' + p.items.map((_, i) => badge(byKey[p.id + ':' + i])).join('') + '</div></section>').join('') + '</div>' +
    (rest.length ? '<div class="rest">' + rest.map((p) =>
      '<section class="row"><div class="row-p"><h3>' + placeLink(p) + '</h3><span class="when">' + esc(p.when || '') + '</span></div>' +
      '<p class="row-r" title="' + esc(p.role || '') + '">' + esc(p.role || '') + '</p>' +
      '<div class="chips">' + p.items.map((_, i) => badge(byKey[p.id + ':' + i])).join('') + '</div></section>').join('') + '</div>' : '');

  // ---- desktop icons ----
  $('apps-t').textContent = L.Apps || '';
  const draft = (a) => (a.status === 'check' && L['Status check'] ? L['Status check'] : '');
  $('icons').innerHTML = c.apps.map((a) =>
    '<li><button type="button" class="icon" data-app="' + esc(a.id) + '" aria-controls="app">' +
    '<span class="tile">' + iconSVG(a.id) + (draft(a) ? '<span class="tag">' + esc(draft(a)) + '</span>' : '') + '</span>' +
    '<span class="nm">' + esc(a.name || a.id) + '</span></button></li>').join('');

  // ---- the opened app ----
  const win = $('app');
  let open = null;
  function openApp(id, opts = {}) {
    const a = byApp[id] || c.apps[0];
    if (!a) return;
    open = a.id;
    document.querySelectorAll('.icon').forEach((i) => i.setAttribute('aria-current', String(i.dataset.app === a.id)));
    const fact = (label, dd) => (dd ? '<div><dt>' + esc(label || '') + '</dt><dd>' + dd + '</dd></div>' : '');
    win.innerHTML =
      '<div class="bar"><h2>' + esc(a.name || a.id) + '</h2></div>' +
      '<div class="body' + (opts.animate && !reduce ? ' opening' : '') + '">' +
        '<div class="hero"><span class="tile">' + iconSVG(a.id) + '</span><div>' +
          '<h3>' + esc(a.name || '') + (draft(a) ? '<span class="st">' + esc(draft(a)) + '</span>' : '') + '</h3>' +
          (a.does ? '<p class="does">' + esc(a.does) + '</p>' : '') + '</div></div>' +
        (a.image ? '<figure class="shot" style="margin:0"><img src="' + esc(a.image) + '" alt="' + esc((a.name || '') + (a.does ? ': ' + a.does : '')) + '"></figure>' : '') +
        '<dl class="facts">' +
          fact(L.Problem, a.problem ? esc(a.problem) : '') +
          fact(L['Built with'], a.tools.length ? '<span class="chips">' + a.tools.map((t) => '<span class="tool">' + esc(t) + '</span>').join('') + '</span>' : '') +
          fact(L.Uses, a.uses.length ? '<span class="chips">' + a.uses.map((b) => badge(b, true)).join('') + '</span>' : '') +
        '</dl>' +
        (a.link && L.Open ? '<a class="more" href="' + esc(a.link) + '"' + ext(a.link) + '>' + esc(L.Open) + '</a>' : '') +
      '</div>';
    if (opts.hash) history.replaceState(null, '', '#app=' + a.id);
  }

  // ---- cross-highlighting: a badge lights the apps that use it; an app lights the badges it uses ----
  let pinned = null; // a clicked badge keeps its highlight (touch has no hover)
  function light(target) {
    const icons = $('icons'), panels = [$('badges'), win];
    document.querySelectorAll('.lit').forEach((e) => e.classList.remove('lit'));
    [icons, ...panels].forEach((e) => e.classList.remove('dim'));
    if (!target) return;
    let keys = [], apps = [];
    if (target.badge) { const b = byKey[target.badge]; keys = [b.key]; apps = b.apps.map((a) => a.id); }
    if (target.app) { const a = byApp[target.app]; apps = [a.id]; keys = a.uses.map((b) => b.key); }
    keys.forEach((k) => document.querySelectorAll('[data-badge="' + k + '"]').forEach((e) => e.classList.add('lit')));
    apps.forEach((id) => document.querySelector('.icon[data-app="' + id + '"]').classList.add('lit'));
    icons.classList.add('dim');
    $('badges').classList.add('dim');
  }
  const targetOf = (el) => {
    const b = el.closest && el.closest('[data-badge]'); if (b) return { badge: b.dataset.badge };
    const i = el.closest && el.closest('.icon'); if (i) return { app: i.dataset.app };
    return null;
  };
  const onEnter = (e) => { const t = targetOf(e.target); if (t) light(t); };
  const onLeave = (e) => {
    const from = targetOf(e.target), to = e.relatedTarget && targetOf(e.relatedTarget);
    if (from && !to) light(pinned ? { badge: pinned } : null);
  };
  document.addEventListener('mouseover', onEnter);
  document.addEventListener('mouseout', onLeave);
  document.addEventListener('focusin', onEnter);
  document.addEventListener('focusout', onLeave);

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-badge]');
    if (b) {
      pinned = pinned === b.dataset.badge ? null : b.dataset.badge;
      document.querySelectorAll('#badges .badge').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.badge === pinned)));
      light(pinned ? { badge: pinned } : null);
      return;
    }
    const i = e.target.closest('.icon');
    if (i) {
      openApp(i.dataset.app, { animate: true, hash: true });
      light({ app: i.dataset.app });
      if (matchMedia('(max-width:900px)').matches) {
        const r = win.getBoundingClientRect();
        if (r.top < 0 || r.top > innerHeight * 0.5) win.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  });
  // Escape clears a pinned badge
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pinned) { pinned = null; document.querySelectorAll('#badges .badge[aria-pressed="true"]').forEach((x) => x.setAttribute('aria-pressed', 'false')); light(null); } });

  const fromHash = () => (location.hash.match(/app=([\w-]+)/) || [])[1];
  window.addEventListener('hashchange', () => openApp(fromHash(), { animate: true }));
  openApp(fromHash());
  document.body.dataset.ready = '1';
})();
