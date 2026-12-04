import { chromium } from 'playwright';
const b = await chromium.launch({headless:true});
const routes = [
  ['home','#/',1440,1000],
  ['home-mobile','#/',390,844],
  ['stages','#/stages',1440,1000],
  ['stage3','#/stages/3',1440,1000],
  ['stage12-mobile','#/stages/12',390,844],
  ['atlas','#/atlas',1440,1000],
  ['atlas-mobile','#/atlas',390,844],
  ['archive','#/archive/preface',1440,1000],
  ['archive-long','#/archive/containment-recursion',1440,1000],
  ['archive-mobile','#/archive/stage-4',390,844],
  ['notes','#/notes',1440,1000],
  ['notes-mobile','#/notes',390,844],
];
const errs=[];
for (const [name,hash,w,h] of routes) {
  const p = await b.newPage({viewport:{width:w,height:h}});
  p.on('console', m=>{if(m.type()==='error') errs.push(name+': '+m.text())});
  p.on('pageerror', e=>errs.push(name+' pageerror: '+e.message));
  await p.goto('http://127.0.0.1:4173/'+hash,{waitUntil:'load',timeout:30000});
  await p.waitForTimeout(800);
  const info = await p.evaluate(()=>({title:document.title, sw:document.documentElement.scrollWidth, cw:document.documentElement.clientWidth, sh:document.documentElement.scrollHeight, fonts:document.fonts.status, h1:document.querySelector('h1')?.innerText.slice(0,30)}));
  console.log(name, JSON.stringify(info));
  await p.screenshot({path:`/home/user/sandbox/.screenshots/${name}.png`});
  if(['home','stages','atlas','archive','notes'].includes(name)) await p.screenshot({path:`/home/user/sandbox/.screenshots/${name}-full.png`,fullPage:true});
  await p.close();
}
console.log('ERRORS', JSON.stringify(errs,null,2));
await b.close();
