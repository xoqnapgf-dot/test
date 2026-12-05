// 配乐数据检查（无法试听时用数据判断）：各段 RMS/峰值/增益、削波计数，并导出 WAV 到 out/soundtrack.wav
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.log('ERR', String(e)));
const t0 = Date.now();
await page.goto('file://' + path.resolve('dist/index.html') + '?render=1');
await page.waitForFunction(() => window.__pelican && window.__pelican.ready, { timeout: 120000 });
const b64 = await page.evaluate(() => window.__pelican.wav());
console.log('render secs', ((Date.now() - t0) / 1000).toFixed(1));
const st = await page.evaluate(() => window.__pelican.stats());
for (const s of st.stats) console.log(s.name.padStart(3), 'rms', s.rms.toFixed(4), 'peak', s.peak.toFixed(3), 'gain', s.gain.toFixed(2));
console.log('clipped samples', st.clipped);
fs.mkdirSync('out', { recursive: true });
const buf = Buffer.from(b64, 'base64');
fs.writeFileSync('out/soundtrack.wav', buf);
// 按秒的 RMS（dBFS），检查静音段/过响段
const d = new Int16Array(buf.buffer, buf.byteOffset + 44, (buf.length - 44) / 2);
const line = [];
for (let s = 0; s < 137; s++) {
  let sum = 0, pk = 0;
  for (let i = s * 88200; i < (s + 1) * 88200 && i < d.length; i++) { const v = d[i] / 32768; sum += v * v; pk = Math.max(pk, Math.abs(v)); }
  line.push((10 * Math.log10(sum / 88200 + 1e-12)).toFixed(0));
}
console.log('per-second RMS dBFS:', line.join(' '));
await browser.close();
