import { chromium } from 'playwright';
const browser = await chromium.launch({ args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', m => { if (['error','warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', e => logs.push(`[pageerror] ${e.message}`));
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(900);
await page.screenshot({ path: 'qa/intro.png' });
await page.waitForTimeout(4200);
// stop 01 bridge
await page.locator('.stop-tab').nth(1).click();
await page.waitForTimeout(2400);
await page.screenshot({ path: 'qa/stop1.png' });
// night mode
await page.getByRole('button', { name: /夜色/ }).click();
await page.waitForTimeout(2200);
await page.screenshot({ path: 'qa/stop1-night.png' });
// archive
await page.locator('.topnav button').nth(1).click();
await page.waitForTimeout(1000);
await page.screenshot({ path: 'qa/archive.png' });
await page.keyboard.press('Escape');
await page.waitForTimeout(500);
// notes
await page.locator('.topnav button').nth(2).click();
await page.waitForTimeout(800);
await page.screenshot({ path: 'qa/notes.png' });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
// lighthouse stop
await page.locator('.stop-tab').nth(4).click();
await page.waitForTimeout(2000);
await page.screenshot({ path: 'qa/stop4.png' });
// mobile daytime
await page.setViewportSize({ width: 390, height: 844 });
await page.getByRole('button', { name: /晴日/ }).click();
await page.locator('.stop-tab').nth(5).click();
await page.waitForTimeout(2000);
await page.screenshot({ path: 'qa/mobile.png' });
const measures = await page.evaluate(() => {
  const q = (s) => { const el = document.querySelector(s); if(!el) return null; const r = el.getBoundingClientRect(); return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height), right:Math.round(r.right), bottom:Math.round(r.bottom)}; };
  return {
    vw: innerWidth, vh: innerHeight,
    chapter: q('.chapter'), dock: q('.chapter-dock'), bar: q('.tourbar'), tools: q('.scene-tools'),
    overflow: document.documentElement.scrollWidth > innerWidth,
    toolbarText: document.querySelector('.transport__state')?.textContent,
    side: q('.side-index'),
  };
});
console.log(JSON.stringify(measures, null, 2));
console.log('LOGS:', logs.slice(0,20).join('\n'));
await browser.close();
