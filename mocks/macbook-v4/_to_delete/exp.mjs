import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5194/mocks/macbook-v4/?angle=105&fs=1'); await p.waitForTimeout(2200);
const clip = { x: 80, y: 180, width: 500, height: 160 };
await p.screenshot({ path: 'e0.png', clip });
await p.evaluate(() => { const r = document.getElementById('rig'); r.style.willChange = 'transform'; });
await p.waitForTimeout(600); await p.screenshot({ path: 'e1.png', clip });
await b.close();
