import { chromium } from 'playwright';
const b=await chromium.launch({channel:'chrome'});
const p=await b.newPage({viewport:{width:390,height:844}});
await p.goto('http://localhost:3001/mocks/home-v26');await p.waitForSelector('body[data-ready]');
console.log(await p.evaluate(()=>['xp','now','hl','card'].map(i=>{const e=document.getElementById(i);const c=getComputedStyle(e);return i+' '+c.margin+' '+c.display+' '+c.flex+' '+e.offsetWidth+' '+c.width+' '+c.alignSelf+' '+c.maxWidth+' '+c.position}).join('\n')));
await b.close();
