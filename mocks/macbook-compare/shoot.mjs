import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
await p.goto('http://localhost:5181/mocks/macbook-compare/'); await p.waitForTimeout(800);
await p.screenshot({ path: 'mocks/macbook-compare/compare.png', fullPage: true });
await b.close();
