import { chromium } from 'playwright-core';
const EXE=process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1169/chrome-linux/headless_shell';
const browser = await chromium.launch({ executablePath: EXE, args:['--no-sandbox'] });
const errs=[];
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.on('pageerror', e=>errs.push(e.message));
page.on('response', r=>{ if(r.status()>=400) errs.push(r.status()+' '+r.url()); });
await page.goto('http://localhost:4173/', {waitUntil:'networkidle'});
await page.getByRole('button', { name: /下一步/ }).click();
await page.getByRole('button', { name: /开立账户/ }).click();
await page.waitForTimeout(600);
await page.screenshot({path:'.shots/g-dashboard.png', fullPage:true});
// buy
await page.goto('http://localhost:4173/#/stock/600958', {waitUntil:'networkidle'});
await page.getByRole('button',{name:'买入', exact:true}).first().click();
await page.getByRole('button',{name:/确认买入/}).click();
await page.waitForTimeout(500);
// close day
await page.getByRole('button',{name:'收盘', exact:true}).click();
await page.waitForTimeout(700);
await page.screenshot({path:'.shots/g-report.png'});
const txt = await page.locator('body').innerText();
console.log('REPORT', txt.includes('收盘结算单'), 'SESSION', txt.includes('第 2'), 'T1MSG', txt.includes('T+1'));
await page.getByRole('button',{name:/进入新交易日/}).click();
await page.waitForTimeout(500);
// now sell should be possible
await page.goto('http://localhost:4173/#/portfolio', {waitUntil:'networkidle'});
await page.waitForTimeout(300);
await page.screenshot({path:'.shots/g-portfolio.png', fullPage:true});
const priceBefore = await page.locator('body').innerText();
console.log('ERRORS', JSON.stringify([...new Set(errs)]).slice(0,600));
await browser.close();
