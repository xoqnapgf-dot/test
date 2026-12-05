import { chromium } from 'playwright-core';
const EXE=process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1169/chrome-linux/headless_shell';
const browser = await chromium.launch({ executablePath: EXE, args:['--no-sandbox'] });
const errors=[]; const bad=[];
async function makePage(w,h,mobile=false){
  const p = await browser.newPage({viewport:{width:w,height:h}, isMobile:mobile, hasTouch:mobile, deviceScaleFactor:1});
  p.on('pageerror',e=>errors.push(`${w}:${e.message}`));
  p.on('response',r=>{if(r.status()>=400) bad.push(r.status()+' '+r.url())});
  return p;
}
// desktop flow
const page = await makePage(1440,1000);
await page.goto('http://localhost:4183/',{waitUntil:'networkidle'});
await page.getByRole('button',{name:/下一步/}).click();
await page.getByRole('button',{name:/开立账户/}).click();
await page.waitForTimeout(400);
// 5-day sim
for (let i=0;i<5;i++){
  await page.getByRole('button',{name:'收盘',exact:true}).first().click();
  await page.waitForTimeout(600);
  await page.getByRole('button',{name:/进入新交易日/}).click();
  await page.waitForTimeout(300);
}
const state = await page.evaluate(()=>{
  const raw=JSON.parse(localStorage.getItem('cangwu-paper-market-v1'));
  return {session:raw.clock.session, nav:raw.account.navHistory.at(-1), alerts:raw.account.notifications.length};
});
console.log('AFTER_5_DAYS', JSON.stringify(state));
const routes=['dashboard','market','portfolio','news','academy','tournament','stock/688236'];
for (const r of routes){
  await page.goto('http://localhost:4183/#/'+r,{waitUntil:'networkidle'});
  await page.waitForTimeout(350);
  const ov = await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
  const nan = await page.evaluate(()=>document.body.innerText.includes('NaN'));
  console.log('ROUTE', r, 'overflow', ov.sw>ov.cw ? ov.sw-ov.cw : 0, 'NaN', nan);
}
await page.screenshot({path:'.shots/k-stock-day6.png', fullPage:false});
// mobile sell
const m = await makePage(390,844,true);
await m.goto('http://localhost:4183/',{waitUntil:'networkidle'});
await m.screenshot({path:'.shots/k-m-onboard.png'});
console.log('ERRORS', JSON.stringify([...new Set(errors)]), 'BAD', JSON.stringify([...new Set(bad)]));
await browser.close();
