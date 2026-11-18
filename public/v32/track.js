// The static home (app/route.ts) is served without the React layout, so this is the plain-JS twin of
// components/analytics/VisitTracker.tsx: a client pageview, foreground engagement time, and outbound clicks.
(function () {
  var ENDPOINT = '/api/track';
  var path = location.pathname;
  function send(body, beacon) {
    var payload = JSON.stringify(body);
    if (beacon && navigator.sendBeacon) { navigator.sendBeacon(ENDPOINT, new Blob([payload], { type: 'application/json' })); return; }
    try { fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: payload, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  send({
    name: 'pageview_client', path: path, href: location.href, referrer: document.referrer || undefined,
    screen: innerWidth + 'x' + innerHeight, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  var ms = 0, since = document.visibilityState === 'visible' ? Date.now() : null;
  function acc() { if (since !== null) { ms += Date.now() - since; since = null; } }
  function flush() { var s = Math.round(ms / 1000); if (s < 3) return; send({ name: 'engagement', path: path, seconds: s }, true); ms = 0; }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { since = Date.now(); return; }
    acc(); flush();
  });
  addEventListener('pagehide', function () { acc(); flush(); });
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a');
    var href = a && a.getAttribute('href');
    if (!href) return;
    if (/^(mailto:|tel:)/.test(href) || /\.pdf$/.test(href) || (/^http/.test(href) && href.indexOf(location.host) < 0)) {
      send({ name: 'outbound_click', path: path, href: href }, true);
    }
  }, true);
})();
