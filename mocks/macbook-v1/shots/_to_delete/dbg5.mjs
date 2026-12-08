import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5191/mocks/macbook-v1/?a=95'); await p.waitForTimeout(1800);
const tests = { out: "document.getElementById('out').style.display='none'", base: "document.getElementById('base').style.display='none'", slabs: "document.querySelectorAll('.slab').forEach(e=>e.style.display='none')", ground:"document.getElementById('ground').style.display='none'", stage:"document.getElementById('stage').style.perspective='none'" };
for (const [k, js] of Object.entries(tests)) { await p.evaluate(js); await p.waitForTimeout(300);
  // sample pixel colour at (700, 380): canvas ~ (236,235,232)
  await p.screenshot({ path: 'dbg-t-' + k + '.png', clip: { x: 500, y: 330, width: 300, height: 100 } }); }
await b.close();
