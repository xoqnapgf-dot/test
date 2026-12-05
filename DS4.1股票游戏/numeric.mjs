import { chromium } from 'playwright-core';
const EXE=process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1169/chrome-linux/headless_shell';
const browser = await chromium.launch({ executablePath: EXE, args:['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errs=[]; page.on('pageerror', e=>errs.push(e.message));
await page.goto('http://localhost:4173/', {waitUntil:'networkidle'});
await page.getByRole('button', { name: /下一步/ }).click();
await page.getByRole('button', { name: /开立账户/ }).click();
await page.waitForTimeout(500);
const info = await page.evaluate(()=>{
  const raw=JSON.parse(localStorage.getItem('cangwu-paper-market-v1'));
  return raw.account;
});
// read quote prices before close
await page.goto('http://localhost:4173/#/market',{waitUntil:'networkidle'});
const before = await page.evaluate(()=>{
  const rows=[...document.querySelectorAll('tbody tr')].map(r=>r.innerText);
  return rows.slice(0,15);
});
console.log('BEFORE_SAMPLE', before[0]);
await page.getByRole('button',{name:'收盘', exact:true}).click();
await page.waitForTimeout(800);
await page.getByRole('button',{name:/进入新交易日/}).click();
await page.waitForTimeout(600);
await page.goto('http://localhost:4173/#/market',{waitUntil:'networkidle'});
const after = await page.evaluate(()=>[...document.querySelectorAll('tbody tr')].map(r=>r.innerText).slice(0,4));
console.log('AFTER_SAMPLE', after.map(x=>x.split('\n').slice(0,3).join(' | ')));
const nav = await page.evaluate(()=>{
  const raw=JSON.parse(localStorage.getItem('cangwu-paper-market-v1'));
  return {session: raw.clock.session, minute: raw.clock.minute, navHistory: raw.account.navHistory};
});
console.log('NAV', JSON.stringify(nav).slice(0,400));
const snap = await page.evaluate(()=>{
  const raw=JSON.parse(localStorage.getItem('cangwu-paper-market-v1'));
  return raw.account.orders.length;
});
console.log('PENDING', snap, 'ERRORS', errs);
await browser.close();
