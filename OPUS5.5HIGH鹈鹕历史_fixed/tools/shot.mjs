// 逐帧截图 + 接触表：node tools/shot.mjs out.png t1 t2 ...  （打开 dist/index.html?render=1，以 file:// 方式，验证脱离环境可运行）
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import path from 'path';
const [out, ...ts] = process.argv.slice(2);
const times = ts.map(Number);
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
await page.setViewport({ width: 1280, height: 800 });
await page.goto('file://' + path.resolve('dist/index.html') + '?render=1');
await page.waitForFunction(() => window.__pelican && window.__pelican.ready, { timeout: 120000 });
const tiles = [];
const W = 640, H = 360;
for (const t of times) {
  const t0 = Date.now();
  const url = await page.evaluate((t) => window.__pelican.renderFrame(t), t);
  const ms = Date.now() - t0;
  const buf = Buffer.from(url.split(',')[1], 'base64');
  const label = Buffer.from(`<svg width="${W}" height="28"><rect width="100%" height="100%" fill="black" opacity="0.6"/><text x="8" y="20" font-size="18" fill="white" font-family="monospace">t=${t.toFixed(2)}s  ${ms}ms</text></svg>`);
  tiles.push(await sharp(buf).resize(W, H).composite([{ input: label, top: 0, left: 0 }]).png().toBuffer());
}
const cols = Math.min(4, tiles.length);
const rows = Math.ceil(tiles.length / cols);
await sharp({ create: { width: cols * W, height: rows * H, channels: 3, background: '#222' } })
  .composite(tiles.map((b, i) => ({ input: b, left: (i % cols) * W, top: Math.floor(i / cols) * H })))
  .jpeg({ quality: 82 }).toFile(out);
console.log('saved', out, 'errors:', errs.slice(0, 10));
await browser.close();
