import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const a of [80, 95, 110]) {
  await p.goto('http://localhost:5191/mocks/macbook-v1/?a=' + a); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const f = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), Math.round(r.left), Math.round(r.right)] }; return { lid: f('#lid'), base: f('#base'), scr: f('#scr'), tf: document.getElementById('lid').style.transform, rig: document.getElementById('rig').style.transform } });
  console.log(a, JSON.stringify(r));
}
await b.close();
