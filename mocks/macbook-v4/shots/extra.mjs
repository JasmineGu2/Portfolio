import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const errs=[];
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:5194/mocks/macbook-v4/?angle=105'); await p.waitForTimeout(1200);
await p.click('#fs'); await p.waitForTimeout(1800);
await p.screenshot({ path: '8-phone-fullscreen.png' });
// sticker click opens popup
const q = await b.newPage({ viewport: { width: 1440, height: 900 } });
q.on('pageerror', e => errs.push(String(e)));
await q.goto('http://localhost:5194/mocks/macbook-v4/'); await q.waitForTimeout(1500);
await q.locator('.sticker[data-id="ship-it"]').click(); await q.waitForTimeout(2500);
await q.screenshot({ path: '9-sticker-popup.png' });
console.log(errs.join('\n')||'ok');
await b.close();
