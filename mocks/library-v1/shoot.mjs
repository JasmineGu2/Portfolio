import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' }); const errs = [];
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
await p.goto('http://localhost:5181/mocks/library-v1/'); await p.waitForTimeout(900);
await p.screenshot({ path: 'mocks/library-v1/shot.png' }); console.log(errs.join('\n') || 'no errors'); await b.close();
