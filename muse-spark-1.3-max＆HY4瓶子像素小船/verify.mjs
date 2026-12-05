import { chromium } from 'playwright';
import fs from 'node:fs';

const OUT = process.env.SHOT_DIR || 'shots';
fs.mkdirSync(OUT, { recursive: true });
const url = 'file://' + process.cwd() + '/dist/index.html';
const allSizes = [
  ['desktop', 1440, 900],
  ['wide', 1920, 1080],
  ['tablet', 820, 1180],
  ['mobile', 390, 844],
];
const sizes = process.env.ONLY ? allSizes.filter(s => s[0] === process.env.ONLY) : allSizes;
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
for (const [name, w, h] of sizes) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(120000);
  const errors = [];
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type().toUpperCase() + ' ' + m.text().slice(0, 220)); });
  page.on('requestfailed', r => errors.push('REQFAIL ' + r.url().slice(0, 120)));
  await page.goto(url, { waitUntil: 'load' });
  const WAIT = Number(process.env.WAIT || 14000);
  try {
    await page.waitForFunction(() => {
      const els = [...document.querySelectorAll('div')].filter(e => e.className.includes('z-50'));
      return els.every(e => Number(getComputedStyle(e).opacity) < 0.06);
    }, { timeout: WAIT });
  } catch { console.log('!! overlay did not clear within ' + WAIT + 'ms'); }
  await page.waitForTimeout(1200);
  const info = await page.evaluate(() => {
    const de = document.documentElement;
    const canvases = [...document.querySelectorAll('canvas')];
    return {
      scrollW: de.scrollWidth, clientW: de.clientWidth,
      scrollH: de.scrollHeight, clientH: de.clientHeight,
      canvasCount: canvases.length,
      canvasSize: canvases[0] ? [canvases[0].width, canvases[0].height] : null,
      title: document.title,
      overlay: (() => { const els = [...document.querySelectorAll('div')].filter(e => e.className.includes('z-50')); return els.map(e => getComputedStyle(e).opacity); })(),
      fpsText: (document.body.innerText.match(/\d+ fps/) || [''])[0],
      hasWebGL: (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })(),
      bodyText: document.body.innerText.slice(0, 260),
    };
  });
  await page.screenshot({ path: `${OUT}/${name}.png`, timeout: 120000, animations: 'disabled' });
  console.log(`\n== ${name} ${w}x${h} ==`);
  console.log(JSON.stringify(info));
  console.log(errors.length ? errors.slice(0, 12).join('\n') : 'no console/page errors');
  await page.close();
}
await browser.close();
