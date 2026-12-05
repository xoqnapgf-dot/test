const { chromium } = require('playwright');
(async()=>{
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport:{width:1440,height:1000}, deviceScaleFactor:1 });
  const errors=[]; const bad=[];
  page.on('console', m=>{ if(m.type()==='error') errors.push(m.text()); });
  page.on('pageerror', e=>errors.push('PAGEERROR: '+e.message));
  page.on('response', r=>{ if(r.status()>=400) bad.push(r.status()+' '+r.url()); });
  await page.goto('http://localhost:4173/', {waitUntil:'networkidle'});
  await page.waitForTimeout(1000);
  await page.screenshot({path:'qa/01-cover-desktop.png', fullPage:false});
  await page.getByRole('button',{name:'打开卷宗'}).click();
  await page.waitForTimeout(1300);
  await page.screenshot({path:'qa/02-archive-desktop.png', fullPage:false});
  // inspect every hotspot on prologue
  const hot = page.locator('.hotspot');
  console.log('hotspots', await hot.count());
  if(await hot.count()){ await hot.first().click(); await page.waitForTimeout(300); }
  await page.screenshot({path:'qa/03-hotspot-desktop.png', fullPage:false});
  // advance using next
  for(let i=0;i<12;i++){
    const btn=page.locator('.reader-buttons .btn-primary');
    if(await btn.count() && await btn.isEnabled()) await btn.click();
    await page.waitForTimeout(120);
  }
  await page.screenshot({path:'qa/04-reader-desktop.png', fullPage:false});
  // nav views if not on cover
  const links = page.locator('.rail-tab');
  console.log('rail tabs', await links.count());
  for (const idx of [1,2,3,4,5,6]) {
    if(await links.nth(idx).count()) { await links.nth(idx).click(); await page.waitForTimeout(450); await page.screenshot({path:`qa/05-view-${idx}.png`, fullPage:false}); }
  }
  // board screenshot specifically
  await page.locator('.rail-tab').nth(2).click(); await page.waitForTimeout(700);
  await page.screenshot({path:'qa/06-board-desktop.png', fullPage:false});
  // mobile
  const mob = await browser.newPage({ viewport:{width:390,height:844}, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  mob.on('console', m=>{ if(m.type()==='error') errors.push('MOBILE '+m.text()); });
  mob.on('pageerror', e=>errors.push('MOBILE PAGEERROR: '+e.message));
  mob.on('response', r=>{ if(r.status()>=400) bad.push('MOBILE '+r.status()+' '+r.url()); });
  await mob.goto('http://localhost:4173/', {waitUntil:'networkidle'});
  await mob.waitForTimeout(900);
  await mob.screenshot({path:'qa/07-cover-mobile.png', fullPage:true});
  await mob.getByRole('button',{name:'打开卷宗'}).click();
  await mob.waitForTimeout(900);
  await mob.screenshot({path:'qa/08-archive-mobile.png', fullPage:false});
  await mob.locator('.mobile-tab').nth(1).click(); await mob.waitForTimeout(600);
  await mob.screenshot({path:'qa/09-evidence-mobile.png', fullPage:false});
  await mob.locator('.mobile-tab').nth(2).click(); await mob.waitForTimeout(600);
  await mob.screenshot({path:'qa/10-board-mobile.png', fullPage:false});
  await mob.locator('.mobile-tab').nth(4).click(); await mob.waitForTimeout(600);
  await mob.screenshot({path:'qa/11-notebook-mobile.png', fullPage:false});
  console.log('ERRORS', JSON.stringify(errors,null,2));
  console.log('BAD', JSON.stringify(bad,null,2));
  await browser.close();
})();
