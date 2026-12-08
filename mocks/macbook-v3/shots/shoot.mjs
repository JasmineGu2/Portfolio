import { chromium } from 'playwright';
const PAGE = 'http://localhost:5193/mocks/macbook-v3/';
const out = (n) => new URL('./' + n, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1').replace(/%20/g, ' ');
const b = await chromium.launch({ channel: 'chrome' });
const errs = [];
const hook = (p) => { p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); };
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
hook(p);
await p.goto(PAGE); await p.waitForTimeout(1200);
await p.screenshot({ path: out('1-start.png') });

const center = async (sel) => { const r = await p.locator(sel).boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
const lid = await p.locator('#outside').boundingBox();
const drag = async (id, tx, ty, hold = false) => {
  const c = await center(`.st[data-id="${id}"]`);
  await p.mouse.move(c.x, c.y); await p.waitForTimeout(350);
  await p.mouse.down();
  const steps = 24;
  for (let i = 1; i <= steps; i++) { await p.mouse.move(c.x + (tx - c.x) * i / steps, c.y + (ty - c.y) * (i / steps) - Math.sin(i / steps * Math.PI) * 40); await p.waitForTimeout(16); }
  if (hold) { await p.waitForTimeout(60); return; }
  await p.mouse.up(); await p.waitForTimeout(600);
};
// hover curl
const c0 = await center('.st[data-id="catan"]'); await p.mouse.move(c0.x, c0.y); await p.waitForTimeout(500);
await p.screenshot({ path: out('1b-hover.png') });

await drag('ship-it', lid.x + 150, lid.y + 110);
// mid-drag: lifted with rotation
const c = await center('.st[data-id="nfc"]');
await p.mouse.move(c.x, c.y); await p.waitForTimeout(300); await p.mouse.down();
for (let i = 1; i <= 14; i++) { await p.mouse.move(c.x + i * 22, c.y + i * 4 - i * 3); await p.waitForTimeout(16); }
await p.screenshot({ path: out('2-mid-drag.png') });
await p.mouse.move(lid.x + 500, lid.y + 120); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(600);
await drag('poker', lid.x + 210, lid.y + 340);
await p.screenshot({ path: out('3-placed.png') });
// third sticker triggers auto-open? it is already 3 -> wait for it. Capture mid-open then done
await p.waitForTimeout(1500);
await p.screenshot({ path: out('4a-opening.png') });
await p.waitForTimeout(1800);
await p.screenshot({ path: out('4-opened.png') });
// play with the site: open a popup
await p.locator('#sRecent li').first().click(); await p.waitForTimeout(500);
await p.screenshot({ path: out('4b-popup.png') });

const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
hook(m);
await m.goto(PAGE + '?stickers=2'); await m.waitForTimeout(1200);
await m.screenshot({ path: out('5-phone.png') });
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
