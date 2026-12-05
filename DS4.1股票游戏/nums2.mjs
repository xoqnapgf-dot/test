import { chromium } from 'playwright-core';
const EXE=process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1169/chrome-linux/headless_shell';
const browser = await chromium.launch({ executablePath: EXE, args:['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('http://localhost:4173/', {waitUntil:'networkidle'});
await page.getByRole('button', { name: /下一步/ }).click();
await page.getByRole('button', { name: /开立账户/ }).click();
await page.waitForTimeout(400);
async function readRow() {
  return await page.evaluate(()=>{
    const cells=[...document.querySelectorAll('tbody tr')[0].querySelectorAll('td')].map(td=>td.innerText.replace(/\n/g,' '));
    return cells;
  });
}
await page.goto('http://localhost:4173/#/market',{waitUntil:'networkidle'});
const a = await readRow();
await page.getByRole('button',{name:'收盘', exact:true}).click();
await page.waitForTimeout(800);
await page.getByRole('button',{name:/进入新交易日/}).click();
await page.waitForTimeout(400);
await page.goto('http://localhost:4173/#/market',{waitUntil:'networkidle'});
const b = await readRow();
console.log('DAY1', a.slice(0,5));
console.log('DAY2', b.slice(0,5));
await browser.close();
