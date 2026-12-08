import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5191/mocks/macbook-v1/?a=110'); await p.waitForTimeout(2500);
await p.screenshot({ path: 'dbg-a.png' });
await p.evaluate(() => document.getElementById('ground').style.display='none'); await p.waitForTimeout(300);
await p.screenshot({ path: 'dbg-b.png' });
await b.close();
