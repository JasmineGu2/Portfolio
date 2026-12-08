import { chromium } from 'playwright';
const PAGE = 'http://localhost:5181/mocks/peel-start-v1/';
const out = (n) => new URL('./' + n, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1').replace(/%20/g, ' ');
const b = await chromium.launch({ channel: 'chrome' });
const errs = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => errs.push(String(e)));
p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
await p.goto(PAGE); await p.waitForTimeout(900);
await p.screenshot({ path: out('1-rest.png') });
// corner of the lid in screen coords
const c = await p.evaluate(() => { const s = document.getElementById('stage'); const pt = s.createSVGPoint(); pt.x = 640; pt.y = 452; const r = pt.matrixTransform(s.getScreenCTM()); return { x: r.x, y: r.y } });
await p.mouse.move(c.x - 4, c.y - 4); await p.mouse.down();
for (let i = 1; i <= 20; i++) { await p.mouse.move(c.x - 4 - i * 14, c.y - 4 - i * 9); await p.waitForTimeout(16) }
await p.waitForTimeout(400);
await p.screenshot({ path: out('2-mid-peel.png') });
for (let i = 21; i <= 30; i++) { await p.mouse.move(c.x - 4 - i * 14, c.y - 4 - i * 9); await p.waitForTimeout(16) }
await p.mouse.up(); await p.waitForTimeout(500);
await p.screenshot({ path: out('3-completing.png') });
await p.waitForTimeout(1600);
await p.screenshot({ path: out('4-peeled.png') });
const m = await b.newPage({ viewport: { width: 390, height: 844 } });
await m.goto(PAGE); await m.waitForTimeout(900); await m.screenshot({ path: out('5-phone.png') });
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
