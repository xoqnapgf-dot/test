import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1169/chrome-linux/headless_shell', args:['--no-sandbox','--disable-dev-shm-usage'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors=[];
page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
page.on('pageerror', e => errors.push('PAGEERROR '+e.message));
await page.goto('http://localhost:4173/', { waitUntil:'networkidle' });
await page.getByRole('button', { name: /下一步/ }).click();
await page.getByRole('button', { name: /开立账户/ }).click();
await page.waitForTimeout(1200);
await page.screenshot({ path:'.shots/dashboard.png', fullPage:true });
// buy flow
await page.getByRole('button', { name: /去挑选第一家公司/ }).click();
await page.waitForTimeout(600);
await page.screenshot({ path:'.shots/market.png', fullPage:true });
await page.locator('tbody tr').first().click();
await page.waitForTimeout(700);
await page.screenshot({ path:'.shots/stock.png', fullPage:true });
await page.getByRole('button', { name: '买入', exact:true }).first().click();
await page.waitForTimeout(500);
await page.screenshot({ path:'.shots/ticket.png' });
await page.getByRole('button', { name: /确认买入/ }).click();
await page.waitForTimeout(700);
await page.screenshot({ path:'.shots/after-buy.png', fullPage:true });
// pages
for (const [route, name] of [['portfolio','portfolio'],['news','news'],['academy','academy'],['tournament','tournament']]) {
  await page.goto('http://localhost:4173/#/'+route, { waitUntil:'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path:`.shots/${name}.png`, fullPage:true });
}
console.log('ERRORS', JSON.stringify(errors));
console.log('STORAGE', await page.evaluate(()=>localStorage.getItem('cangwu-paper-market-v1')?.length));
await browser.close();
