import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const a of [70, 85, 95, 102]) { await p.goto('http://localhost:5191/mocks/macbook-v1/?a=' + a); await p.waitForTimeout(1800); await p.screenshot({ path: 'dbg-a' + a + '.png', clip:{x:0,y:0,width:1440,height:600} }); }
await b.close();
