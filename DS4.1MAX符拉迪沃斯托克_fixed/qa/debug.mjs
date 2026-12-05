import { chromium } from 'playwright';
const browser = await chromium.launch({ args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(5200);
await page.locator('.stop-tab').nth(1).click();
await page.waitForTimeout(2400);
await page.screenshot({ path: 'qa/day-stop1.png', timeout: 60000 });
const info = await page.evaluate(() => {
  const q = (s) => { const el = document.querySelector(s); if(!el) return null; const r = el.getBoundingClientRect(); const cs=getComputedStyle(el); return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),bg:cs.backgroundColor,opacity:cs.opacity,font:cs.fontSize,color:cs.color}; };
  return {
    side: q('.side-index'), sideButtons: [...document.querySelectorAll('.side-index button')].map(el => {const r=el.getBoundingClientRect(); return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height),getComputedStyle(el).fontSize];}),
    hotspotLabels: [...document.querySelectorAll('.hotspot__label')].map(el => ({op:getComputedStyle(el).opacity, text:el.textContent.trim().slice(0,14), rect:(()=>{const r=el.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]})()})),
    chapter: q('.chapter'), body: getComputedStyle(document.body).fontFamily,
    cssText: [...document.styleSheets].map(s=>s.cssRules?.length).slice(0,5),
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
