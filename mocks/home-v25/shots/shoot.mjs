import { chromium } from 'playwright';
const PAGE = 'http://localhost:3001/mocks/home-v25';
const out = (n) => new URL('./' + n, import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1').replace(/%20/g, ' ');
const b = await chromium.launch({ channel: 'chrome' });
const errs = [];
async function open(w, h) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto(PAGE); await p.waitForSelector('body[data-ready="1"]'); await p.waitForTimeout(800);
  return p;
}
for (const [w, h] of [[1440, 900], [1280, 800]]) {
  const p = await open(w, h);
  console.log(w, h, await p.evaluate(() => ({ sh: document.documentElement.scrollHeight, ih: innerHeight, mainScroll: document.querySelector('main').scrollHeight - document.querySelector('main').clientHeight })));
  await p.screenshot({ path: out(`rest-${w}.png`) });
  if (w === 1440) {
    await p.hover('#xp a[data-id="tesla"]'); await p.waitForTimeout(2500);
    console.log('video', await p.evaluate(() => { const v = document.querySelector('#card video'); return v && { t: v.currentTime, paused: v.paused }; }));
    await p.screenshot({ path: out('hover-1440.png') });
    await p.hover('#prose a[data-id="western"]'); await p.waitForTimeout(600);
    await p.screenshot({ path: out('hover-school-1440.png') });
    await p.mouse.move(700, 880); await p.waitForTimeout(600);
    await p.click('#recbtn'); await p.waitForTimeout(500);
    await p.screenshot({ path: out('rec-1440.png') });
  }
  await p.close();
}
const p = await open(390, 844);
await p.screenshot({ path: out('phone-390.png'), fullPage: true });
console.log('errors', errs);
await b.close();
