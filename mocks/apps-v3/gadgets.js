// Gadget drawings for apps-v3. Flat technical line drawings with an oblique depth (top face light grey, side face mid grey).
// All gadgets share one 160x140 viewBox so strokes and depth read the same everywhere.
// Each entry: { mount: 'hang' | 'sit', svg: () => inner SVG markup }. Colours come from classes in app.css (f-* fills, s-* strokes).
(function () {
  const K = 0.75, J = -0.55; // depth vector per unit of depth
  const pts = (a) => a.map((p) => p.join(',')).join(' ');
  // an oblique box: side, top, then front
  const box = (x, y, w, h, d, front = 'f-p') => {
    const dx = d * K, dy = d * J;
    return '<polygon class="f-2" points="' + pts([[x + w, y], [x + w + dx, y + dy], [x + w + dx, y + h + dy], [x + w, y + h]]) + '"/>' +
      '<polygon class="f-1" points="' + pts([[x, y], [x + dx, y + dy], [x + w + dx, y + dy], [x + w, y]]) + '"/>' +
      '<rect class="' + front + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>';
  };
  // a rounded slab: a back copy offset by the depth vector, joined at the corners, then the front
  const slab = (x, y, w, h, r, d, front = 'f-p') => {
    const dx = d * K, dy = d * J;
    return '<rect class="f-2" x="' + (x + dx) + '" y="' + (y + dy) + '" width="' + w + '" height="' + h + '" rx="' + r + '"/>' +
      '<path d="M' + (x + w - r * .3) + ' ' + (y + r * .3) + ' l' + dx + ' ' + dy + 'M' + (x + w) + ' ' + (y + h - r) + ' l' + dx + ' ' + dy + '"/>' +
      '<rect class="' + front + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '"/>';
  };
  // a pegboard hook: the peg in its hole and a short wire down to the object
  const peg = (x, y, to) => '<path class="wire" d="M' + x + ' ' + y + ' V' + to + '"/><circle class="f-i nos" cx="' + x + '" cy="' + y + '" r="3.4"/><circle class="f-1 nos" cx="' + (x - 1) + '" cy="' + (y - 1) + '" r="1.1"/>';
  const ring = (x, y, r) => '<circle class="ring" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none"/>';

  const G = {};

  // Spon Dashboard: a monitor on the bench, its screen a tiny dashboard
  G['spon-dashboard'] = { mount: 'sit', svg: () => {
    let s = '<polygon class="f-1" points="70,90 82,90 84,108 68,108"/>' + box(46, 106, 60, 8, 14) + box(18, 18, 112, 72, 12);
    s += '<rect class="f-n" x="26" y="26" width="96" height="56"/>';
    s += '<rect class="f-t nos" x="30" y="30" width="88" height="5"/>';
    s += '<rect class="s-t" fill="none" x="30" y="39" width="16" height="39"/>';
    [[52, 16], [60, 26], [68, 12], [76, 22], [84, 31]].forEach(([x, h]) => { s += '<rect class="f-t nos" x="' + x + '" y="' + (78 - h) + '" width="5" height="' + h + '"/>'; });
    [44, 51, 58, 65, 72].forEach((y, i) => { s += '<path class="s-t dash" d="M96 ' + y + ' h' + (i % 2 ? 16 : 22) + '"/>'; });
    s += '<circle class="f-n nos" cx="122" cy="86" r="1.8"/>';
    return s;
  } };

  // Job Bot: a pager on a belt clip, a paper plane on its screen
  G['job-bot'] = { mount: 'hang', svg: () => {
    let s = peg(78, 8, 32) + box(68, 30, 20, 12, 4, 'f-1') + box(28, 40, 98, 68, 12);
    s += '<rect class="f-n" x="36" y="48" width="62" height="32"/>';
    s += '<polygon class="f-t nos" points="42,66 58,58 52,74 50,68"/>';
    [57, 63, 69].forEach((y, i) => { s += '<path class="s-t" d="M64 ' + y + ' h' + [28, 22, 26][i] + '"/>'; });
    s += '<rect class="f-t nos" x="91" y="51" width="4" height="4"/>';
    [36, 56, 76].forEach((x) => { s += '<rect class="f-1" x="' + x + '" y="88" width="16" height="9" rx="1.5"/>'; });
    s += '<circle class="f-n" cx="112" cy="58" r="5.5"/><circle class="f-1" cx="112" cy="74" r="5.5"/>';
    [88, 92, 96, 100].forEach((y) => { s += '<path d="M105 ' + y + ' h14"/>'; });
    return s;
  } };

  // Ask Jazz: a walkie-talkie on a wrist strap, a speech bubble on its screen
  G['ask-jazz'] = { mount: 'hang', svg: () => {
    let s = '<circle class="f-i nos" cx="96" cy="8" r="3.4"/><path class="wire" d="M96 8 C90 22 110 30 101 42"/>';
    s += box(60, 14, 10, 28, 6, 'f-1') + box(52, 42, 58, 92, 10);
    s += '<rect class="f-n" x="47" y="60" width="5" height="24"/>';
    s += '<rect class="f-1" x="60" y="50" width="42" height="36"/>';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) s += '<circle class="f-i nos" cx="' + (64.5 + i * 6.6) + '" cy="' + (55 + j * 6.6) + '" r="1.3"/>';
    s += '<rect class="f-n" x="60" y="93" width="42" height="20"/>';
    s += '<rect class="f-t nos" x="65" y="97" width="24" height="9" rx="2"/><polygon class="f-t nos" points="69,105 74,105 68,110"/>';
    s += '<path class="s-t" d="M93 99 h5 M93 103 h3"/>';
    s += '<circle class="f-1" cx="67" cy="123" r="3.5"/><circle class="f-1" cx="81" cy="123" r="3.5"/><circle class="f-n" cx="95" cy="123" r="3.5"/>';
    return s;
  } };

  // Deep Work: a desk control box, one big key that opens everything, three toggles with lit LEDs
  G['deep-work'] = { mount: 'sit', svg: () => {
    let s = box(16, 50, 122, 62, 16);
    [[22, 56], [132, 56], [22, 106], [132, 106]].forEach(([x, y]) => { s += '<circle class="f-1" cx="' + x + '" cy="' + y + '" r="2.2"/><path d="M' + (x - 1.3) + ' ' + y + ' h2.6"/>'; });
    s += box(30, 66, 34, 34, 6, 'f-n');
    s += '<path class="s-t" d="M43.5 77.5 a7 7 0 1 0 7 0 M47 74 v8"/>';
    [82, 100, 118].forEach((x) => {
      s += '<circle class="f-n nos" cx="' + x + '" cy="64" r="2.2"/>';
      s += '<rect class="f-1" x="' + (x - 6) + '" y="74" width="12" height="22" rx="1"/>';
      s += '<path class="lever" d="M' + x + ' 86 L' + (x + 3) + ' 72"/><circle class="f-i nos" cx="' + (x + 3) + '" cy="71" r="3"/>';
    });
    s += '<path class="dash" d="M76 104 h48"/>';
    return s;
  } };

  // NFC Walk: an NFC key tag on a split ring, coil and chip inside, signal arcs beside it
  G['nfc-walk'] = { mount: 'hang', svg: () => {
    let s = peg(78, 8, 36) + slab(52, 48, 52, 68, 12, 8);
    s += '<circle class="f-1" cx="78" cy="58" r="4"/>';
    s += '<rect class="s-n" fill="none" x="60" y="70" width="36" height="38" rx="6"/><rect class="s-n" fill="none" x="64.5" y="74.5" width="27" height="29" rx="4"/><rect class="s-n" fill="none" x="69" y="79" width="18" height="20" rx="2.5"/>';
    s += '<rect class="f-n nos" x="74" y="85" width="8" height="8"/>';
    s += ring(78, 47, 10);
    s += '<path class="s-n" fill="none" d="M116 80 a8 8 0 0 1 0 14 M121 75 a14 14 0 0 1 0 24 M126 70 a20 20 0 0 1 0 34"/>';
    return s;
  } };

  // Remote PC: a key fob on a ring, a navy "go" button, a key blade
  G.tailscale = { mount: 'hang', svg: () => {
    let s = peg(78, 8, 22) + ring(78, 30, 9);
    s += '<polygon class="f-1" points="72,108 84,108 84,128 80,134 72,134"/><path d="M72 116 h5 M72 122 h7 M72 128 h4"/>';
    s += slab(58, 40, 40, 70, 15, 8);
    s += '<circle class="f-1" cx="78" cy="49" r="3.2"/>';
    s += '<circle class="f-n nos" cx="78" cy="58" r="1.6"/>';
    s += '<circle class="f-n" cx="78" cy="74" r="8"/><path class="s-t" d="M73.5 74 h8.5 M79 70.5 l3.5 3.5 -3.5 3.5"/>';
    s += '<circle class="f-1" cx="70" cy="94" r="4.5"/><circle class="f-1" cx="86" cy="94" r="4.5"/>';
    return s;
  } };

  // anything else: a small instrument box with a dial and a readout
  G._fallback = { mount: 'hang', svg: () => {
    let s = peg(78, 8, 40) + box(42, 40, 72, 78, 12);
    s += '<rect class="f-n" x="50" y="48" width="56" height="20"/><path class="s-t" d="M55 58 h20"/>';
    s += '<circle class="f-1" cx="78" cy="92" r="15"/><path class="lever" d="M78 92 L88 84"/><circle class="f-i nos" cx="78" cy="92" r="2.5"/>';
    return s;
  } };

  window.GADGETS = G;
  window.gadgetSVG = (id, label) => {
    const g = G[id] || G._fallback;
    return '<svg class="g-svg" viewBox="0 0 160 140" role="img" aria-label="' + label + '"><g class="g-lines">' + g.svg() + '</g></svg>';
  };
  window.gadgetMount = (id) => (G[id] || G._fallback).mount;
})();
