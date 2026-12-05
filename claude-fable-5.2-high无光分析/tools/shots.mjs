// 逐屏滚动截图并拼成缩略联排。用法：node tools/shots.mjs <宽> <高> <每排几张> <缩放> [url]
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const [w, h, cols, scale] = process.argv.slice(2, 6).map(Number);
const url = process.argv[6] || 'file://' + path.join(process.cwd(), 'dist/index.html');
const tag = process.argv[7] || `${w}`;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: w, height: h } });
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.goto(url);
await page.waitForSelector('#jie');
await page.evaluate(() => document.fonts.ready);
const H = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += h) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(30); }
const shots = [];
const step = Math.round(h * 0.94);
for (let y = 0; ; y += step) {
  const yy = Math.min(y, H - h);
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), yy);
  await page.waitForTimeout(160);
  shots.push(await page.screenshot({ type: 'jpeg', quality: 80 }));
  if (yy >= H - h) break;
}
await browser.close();
fs.mkdirSync('.work/shots', { recursive: true });
const tw = Math.round(w * scale), th = Math.round(h * scale);
const rows = Number(process.argv[8] || 2), per = cols * rows;
let n = 0;
for (let i = 0; i < shots.length; i += per) {
  const group = shots.slice(i, i + per);
  const tiles = await Promise.all(group.map((b) => sharp(b).resize(tw, th).toBuffer()));
  const R = Math.ceil(group.length / cols);
  await sharp({ create: { width: cols * tw + (cols - 1) * 6, height: R * th + (R - 1) * 6, channels: 3, background: '#ff00aa' } })
    .composite(tiles.map((b, k) => ({ input: b, left: (k % cols) * (tw + 6), top: Math.floor(k / cols) * (th + 6) })))
    .jpeg({ quality: 78 }).toFile(`.work/shots/${tag}-${String(n).padStart(2, '0')}.jpg`);
  n++;
}
console.log(tag, 'screens:', shots.length, 'sheets:', n, 'pageH:', H);
