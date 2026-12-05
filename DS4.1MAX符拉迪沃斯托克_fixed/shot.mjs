import { chromium } from 'playwright';
const browser = await chromium.launch({
  args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', m => { if (['error','warning'].includes(m.type())) logs.push(`[${m.type()}] ${m.text()}`); });
page.on('pageerror', e => logs.push(`[pageerror] ${e.message}`));
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await page.waitForTimeout(6500);
await page.screenshot({ path: '/tmp/desktop.png' });
const state = await page.evaluate(() => ({
  canvases: document.querySelectorAll('canvas').length,
  curtain: !!document.querySelector('.intro-curtain'),
  fallback: !!document.querySelector('.fallback'),
  chapter: document.querySelector('.chapter__title')?.textContent,
  hotspots: [...document.querySelectorAll('.hotspot')].filter(el => getComputedStyle(el).opacity === '1').length,
  htmlSize: document.documentElement.innerHTML.length,
  webgl: (() => { try { const c=document.createElement('canvas'); return !!(c.getContext('webgl2')||c.getContext('webgl')); } catch { return false; } })(),
}));
console.log(JSON.stringify(state, null, 2));
console.log('LOGS:', logs.slice(0, 30).join('\n'));
await page.waitForTimeout(6500);
await page.screenshot({ path: '/tmp/desktop2.png' });
await browser.close();
