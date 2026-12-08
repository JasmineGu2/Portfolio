import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const errs=[]; const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type()==='error') errs.push(m.text()) });
await p.goto('http://localhost:5191/mocks/macbook-v1/?a=60'); await p.waitForTimeout(1500); await p.screenshot({ path: '2-half-open.png' });
await p.goto('http://localhost:5191/mocks/macbook-v1/'); await p.waitForTimeout(1000);
await p.hover('.stk[data-id="catan"]'); await p.waitForTimeout(400); await p.screenshot({ path: '1b-hover.png', clip:{x:300,y:150,width:900,height:700} });
// drag a sticker
const bb = await (await p.$('.stk[data-id="poker"]')).boundingBox();
await p.mouse.move(bb.x+bb.width/2, bb.y+bb.height/2); await p.mouse.down(); await p.mouse.move(bb.x+bb.width/2-120, bb.y+bb.height/2-90, {steps:8}); await p.mouse.up(); await p.waitForTimeout(500);
await p.screenshot({ path: '1c-dragged.png', clip:{x:300,y:150,width:900,height:700} });
// click sticker -> lid opens and card opens
await p.click('.stk[data-id="ship-it"]'); await p.waitForTimeout(3500); await p.screenshot({ path: '6-sticker-click.png' });
console.log('scrollY', await p.evaluate(()=>scrollY), errs.join('|')||'no errors');
await b.close();
