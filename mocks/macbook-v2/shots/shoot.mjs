import { chromium } from 'file:///C:/Users/Jasmine%20Gu/career-ops/node_modules/playwright/index.mjs';
const BASE = 'http://localhost:5192/mocks/macbook-v2/';
const out = (n) => new URL('./' + n, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1').replace(/%20/g, ' ');
const b = await chromium.launch({ channel: 'chrome' });
const errs = [];
const mk = async (w, h) => { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); return p; };
const p = await mk(1440, 900);
await p.goto(BASE); await p.waitForTimeout(1200);
await p.screenshot({ path: out('1-wrapped.png') });
// real flow: button peel -> stickers slap (capture mid-slap) -> ready
await p.click('#btn'); await p.waitForTimeout(1900);
await p.screenshot({ path: out('1b-slapping.png') });
await p.waitForTimeout(3500);
await p.click('#st-nfc'); await p.waitForTimeout(400);
await p.screenshot({ path: out('2-stickers-on.png') });
// drag grip partway
const g = await p.locator('#grip').boundingBox();
await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down();
for (let i = 1; i <= 12; i++) { await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2 - i * 11); await p.waitForTimeout(16); if (i === 5) { await p.waitForTimeout(250); await p.screenshot({ path: out('3a-mid-open-early.png') }); } }
await p.waitForTimeout(250);
await p.screenshot({ path: out('3-mid-open.png') });
for (let i = 13; i <= 24; i++) { await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2 - i * 11); await p.waitForTimeout(16); }
await p.mouse.up(); await p.waitForTimeout(2800);
await p.screenshot({ path: out('4-open.png') });
await p.click('[data-open="autodesk"].pj, #recent li'); await p.waitForTimeout(700);
await p.screenshot({ path: out('4b-open-card.png') });
const q = await mk(1440, 900);
await q.goto(BASE + '?open=1'); await q.waitForTimeout(1500);
await q.screenshot({ path: out('4c-open-direct.png') });
const m = await mk(390, 844);
await m.goto(BASE); await m.waitForTimeout(1200); await m.screenshot({ path: out('5-phone-wrapped.png') });
const m2 = await mk(390, 844);
await m2.goto(BASE + '?done=1'); await m2.waitForTimeout(1200); await m2.screenshot({ path: out('5b-phone-stickers.png') });
const m3 = await mk(390, 844);
await m3.goto(BASE + '?open=1'); await m3.waitForTimeout(1500); await m3.screenshot({ path: out('5c-phone-open.png') });
console.log(errs.length ? errs.join('\n') : 'no errors');
await b.close();
