import { chromium } from 'playwright'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const dir = path.dirname(fileURLToPath(import.meta.url))
const URL = 'http://localhost:3001/mocks/home-v28'
const browser = await chromium.launch({ channel: 'chrome' })
const errs = []
async function open(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errs.push(String(e)))
  p.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()) })
  await p.goto(URL)
  await p.waitForSelector('body[data-ready="1"]')
  await p.waitForTimeout(3400)
  return p
}
const scroll = (p) => p.evaluate(() => ({ scrollHeight: document.documentElement.scrollHeight, innerHeight, bodyScroll: document.body.scrollHeight,
  inner: [...document.querySelectorAll('.body')].map((b) => [b.parentElement.className, b.scrollHeight, b.clientHeight]) }))
let p = await open(1440, 900)
await p.screenshot({ path: path.join(dir, '1440-rest.png') })
console.log('1440x900', JSON.stringify(await scroll(p)))
await p.hover('#xp a[data-id="tesla"]')
await p.waitForTimeout(2500)
console.log('video', JSON.stringify(await p.evaluate(() => { const v = document.querySelector('#card video'); return v && { currentTime: v.currentTime, paused: v.paused } })))
await p.screenshot({ path: path.join(dir, '1440-hover.png') })
await p.mouse.move(700, 880)
await p.waitForTimeout(600)
await p.click('#recbtn')
await p.waitForTimeout(500)
await p.screenshot({ path: path.join(dir, '1440-rec.png') })
await p.close()
p = await open(1280, 800)
await p.screenshot({ path: path.join(dir, '1280-rest.png') })
console.log('1280x800', JSON.stringify(await scroll(p)))
await p.hover('#xp a[data-id="metaverse"]'); await p.waitForTimeout(1200)
await p.screenshot({ path: path.join(dir, '1280-hover.png') })
await p.close()
p = await open(390, 844)
await p.screenshot({ path: path.join(dir, '390-full.png'), fullPage: true })
console.log('390', JSON.stringify(await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth }))))
console.log('errors', JSON.stringify(errs))
await browser.close()
