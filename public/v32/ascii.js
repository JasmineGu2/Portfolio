// Fills every <pre data-v-ascii> with a decorative, asymmetric ASCII field (see .v-ascii in /v32/theme.css):
// a dithered mass that thickens toward the right edge, contour lines through it, and two box-drawing frames.
// Purely decorative (aria-hidden on the element). Regenerated on resize; nothing animates.
(function () {
  var RAMP = ' .:-=+░▒▓█';
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function cell(el) {
    var probe = document.createElement('span');
    probe.textContent = 'MMMMMMMMMM';
    el.appendChild(probe);
    var w = probe.getBoundingClientRect().width / 10 || 7.2;
    el.removeChild(probe);
    return { w: w, h: parseFloat(getComputedStyle(el).lineHeight) || 12 };
  }
  function frame(grid, c0, r0, c1, r1, chars) {
    var rows = grid.length, cols = grid[0].length;
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      if (r < 0 || c < 0 || r >= rows || c >= cols) continue;
      var top = r === r0, bot = r === r1, lft = c === c0, rgt = c === c1;
      grid[r][c] = top && lft ? chars[0] : top && rgt ? chars[2] : bot && lft ? chars[5] : bot && rgt ? chars[7]
        : top || bot ? chars[1] : lft || rgt ? chars[3] : chars[4];
    }
  }
  function fill(el) {
    var rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var m = cell(el);
    var cols = Math.ceil(rect.width / m.w) + 1, rows = Math.ceil(rect.height / m.h) + 1;
    var grid = [];
    for (var r = 0; r < rows; r++) {
      var line = [];
      var v = r / rows;
      for (var c = 0; c < cols; c++) {
        var u = c / cols;
        // the mass: a ragged edge that leans in at the top and bottom, heaviest at the right
        var edge = 0.42 + 0.12 * Math.sin(v * 5.2 + 0.6) + 0.06 * Math.sin(v * 17.0);
        var d = smooth(edge, 1.02, u);
        // a stepped notch cut into the middle-right, echoing the pixel block on the left
        if (v > 0.38 && v < 0.5 && u > 0.7 && u < 0.86) d *= 0.25;
        var t = (BAYER[(r % 4) * 4 + (c % 4)] + 0.5) / 16;
        var i = Math.floor(d * (RAMP.length - 1) + (t - 0.5) * 1.6);
        i = Math.max(0, Math.min(RAMP.length - 1, i));
        var ch = RAMP.charAt(i);
        // contour lines running down-left through the field
        var k = (u * 1.3 + v * 0.55) * 11;
        if (d > 0.08 && d < 0.85 && k - Math.floor(k) < 0.07) ch = '╱';
        line.push(ch);
      }
      grid.push(line);
    }
    // two frames, offset and overlapping the edge of the mass
    frame(grid, Math.round(cols * 0.5), Math.round(rows * 0.1), Math.round(cols * 0.74), Math.round(rows * 0.3), '┌─┐│ └─┘');
    frame(grid, Math.round(cols * 0.62), Math.round(rows * 0.62), Math.round(cols * 0.94), Math.round(rows * 0.84), '╔═╗║·╚═╝');
    el.textContent = grid.map(function (l) { return l.join(''); }).join('\n');
  }
  function all() { document.querySelectorAll('[data-v-ascii]').forEach(fill); }
  var t = 0;
  function start() {
    all();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(all, 150); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
