import { chromium } from 'playwright';
const b = await chromium.launch({headless:true});
const errs=[];
async function pageFor(w,h){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error') errs.push(m.text())});return p;}

// Notes coverage + content
let p = await pageFor(1440,1000);
await p.goto('http://127.0.0.1:4173/#/notes',{waitUntil:'load'}); await p.waitForTimeout(500);
console.log('notes coverage text:', (await p.locator('text=完整性核验').first().innerText()).replace(/\s+/g,' '));
await p.locator('section').nth(4).screenshot({path:'/home/user/sandbox/.screenshots/check-notes-method.png'}).catch(e=>console.log('shot err',e.message));
await p.close();

// Archive cover, then nav & compact header
p = await pageFor(1440,1000);
await p.goto('http://127.0.0.1:4173/#/archive',{waitUntil:'load'}); await p.waitForTimeout(400);
await p.screenshot({path:'/home/user/sandbox/.screenshots/check-archive-cover.png'});
await p.getByRole('button',{name:/第三阶段/}).first().click().catch(async()=>{
  await p.locator('aside button').filter({hasText:'盒中之盒'}).first().click();
});
await p.waitForTimeout(700);
console.log('archive nav title:', await p.locator('main h1').first().innerText());
console.log('archive reader header:', await p.locator('header h1').first().innerText().catch(()=>'NO H1'));
console.log('archive visible anchor:', await p.locator('main article p').first().innerText().then(t=>t.slice(0,40)));
await p.screenshot({path:'/home/user/sandbox/.screenshots/check-archive-reader.png'});
// search within archive
const sb = p.locator('aside input').first();
await sb.fill('容纳性'); await p.waitForTimeout(400);
await p.screenshot({path:'/home/user/sandbox/.screenshots/check-archive-search.png'});
await p.close();

// Search dialog keyboard
p = await pageFor(1440,1000);
await p.goto('http://127.0.0.1:4173/#/',{waitUntil:'load'});
await p.keyboard.press('Control+k'); await p.waitForTimeout(300);
await p.keyboard.type('错位性'); await p.waitForTimeout(400);
await p.screenshot({path:'/home/user/sandbox/.screenshots/check-search-dialog.png'});
console.log('search dialog results:', await p.locator('[role=dialog] button, [role=dialog] a').count());
await p.close();

// Atlas node interaction
p = await pageFor(1440,1000);
await p.goto('http://127.0.0.1:4173/#/atlas',{waitUntil:'load'}); await p.waitForTimeout(400);
await p.screenshot({path:'/home/user/sandbox/.screenshots/check-atlas-map.png', clip:{x:0,y:280,width:1440,height:1000}}).catch(()=>{});
await p.locator('.atlas-node').filter({hasText:'错位性'}).click(); await p.waitForTimeout(500);
console.log('atlas selected title:', await p.locator('aside h2').first().innerText());
await p.locator('aside').first().screenshot({path:'/home/user/sandbox/.screenshots/check-atlas-panel.png'}).catch(e=>console.log(e.message));
await p.close();

// mobile menu & archive
p = await pageFor(390,844);
await p.goto('http://127.0.0.1:4173/#/',{waitUntil:'load'}); await p.waitForTimeout(300);
await p.getByRole('button',{name:'打开目录'}).click(); await p.waitForTimeout(300);
await p.screenshot({path:'/home/user/sandbox/.screenshots/check-mobile-menu.png'});
await p.getByRole('link',{name:/原典库/}).first().click(); await p.waitForTimeout(600);
await p.screenshot({path:'/home/user/sandbox/.screenshots/check-mobile-archive.png'});
console.log('mobile archive title:', await p.title());
await p.close();

// stage filter
p = await pageFor(1440,1000);
await p.goto('http://127.0.0.1:4173/#/stages',{waitUntil:'load'});
await p.getByRole('button',{name:/数之卷/}).click(); await p.waitForTimeout(300);
console.log('stage cards after filter:', await p.locator('main a[href^="#/stages/"]').count());
await p.close();

// widths no overflow at 768
for (const [w,h,name] of [[768,1024,'tablet'], [1024,768,'land']]) {
  for (const hash of ['#/','#/stages','#/stage/3','#/atlas','#/archive','#/notes']) {
    p = await pageFor(w,h);
    await p.goto('http://127.0.0.1:4173/'+hash,{waitUntil:'load'}); await p.waitForTimeout(250);
    const m = await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,h:document.documentElement.scrollHeight}));
    console.log(name,hash,JSON.stringify(m));
    await p.close();
  }
}
console.log('ERRORS',JSON.stringify(errs));
await b.close();
