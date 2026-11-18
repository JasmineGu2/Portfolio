import { chromium } from 'playwright';
const U='http://localhost:3001/mocks/home-v26';
const b=await chromium.launch({channel:'chrome'});
async function open(w,h){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text())});await p.goto(U);await p.waitForSelector('body[data-ready]');await p.waitForTimeout(800);return p}
const sc=async p=>console.log(await p.evaluate(()=>[document.documentElement.scrollHeight,innerHeight,document.documentElement.scrollWidth,innerWidth].join(' ')));
let p=await open(1440,900);await sc(p);await p.screenshot({path:'1440-rest.png'});
await p.hover('#xp a[data-id="tesla"]');await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const v=document.querySelector('#card video');return v?[v.currentTime,v.paused].join(' '):'novideo'}));
await p.screenshot({path:'1440-hover.png'});
await p.mouse.move(5,5);await p.waitForTimeout(600);
await p.click('#recbtn');await p.waitForTimeout(500);await p.click('.chip >> nth=0');await p.screenshot({path:'1440-rec.png'});await p.close();
p=await open(1280,800);await sc(p);await p.screenshot({path:'1280-rest.png'});
await p.hover('#xp a[data-id="metaverse"]');await p.waitForTimeout(1500);await p.screenshot({path:'1280-hover.png'});await p.close();
p=await open(390,844);await sc(p);await p.screenshot({path:'390-full.png',fullPage:true});
await b.close();
