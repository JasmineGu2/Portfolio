import { chromium } from 'playwright';
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('http://localhost:5195/mocks/macbook-v5/'); await p.waitForTimeout(1000);
const test = async (label, css) => {
  const h = await p.addStyleTag({ content: css });
  await p.mouse.move(5,5); await p.mouse.move(1010,560); await p.waitForTimeout(100);
  console.log(label, await p.evaluate(() => [...document.querySelectorAll(':hover')].slice(-3).map(e=>e.className.baseVal ?? e.className).join('|')));
  await h.evaluate(e => e.remove());
};
await test('base', '*{}');
await test('stickers-z', '.stickers{transform:translateZ(1px)}');
await test('sw-bf', '.sw{backface-visibility:hidden}');
await test('stk-no-clip', '.stk .cut{clip-path:none!important}');
await test('stk-no-ar', '.sw{aspect-ratio:auto!important;height:100px}');
await test('outer-3d', '.outer{transform-style:preserve-3d}');
await b.close();
