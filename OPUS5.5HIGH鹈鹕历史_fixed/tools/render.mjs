// 成片 MP4：Puppeteer 逐帧渲染（file://dist/index.html?render=1）+ OfflineAudioContext 渲染 WAV + ffmpeg 合成
// 用法：node tools/render.mjs [--fps 60] [--from 0] [--to 137] [--out out/pelican-test.mp4]
// 需要：npm run build、Google Chrome（puppeteer 自带）、ffmpeg（PATH 中）
import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const fps = Number(arg('fps', 60)), from = Number(arg('from', 0)), to = Number(arg('to', 137)), out = arg('out', 'out/pelican-test.mp4');
fs.mkdirSync('out/frames', { recursive: true });
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.goto('file://' + path.resolve('dist/index.html') + '?render=1');
await page.waitForFunction(() => window.__pelican && window.__pelican.ready, { timeout: 120000 });
const n0 = Math.round(from * fps), n1 = Math.round(to * fps);
for (let n = n0; n < n1; n++) {
  const url = await page.evaluate((t) => window.__pelican.renderFrame(t), n / fps);
  fs.writeFileSync(`out/frames/${String(n).padStart(6, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
  if (n % fps === 0) console.log(`frame ${n}/${n1}`);
}
fs.writeFileSync('out/soundtrack.wav', Buffer.from(await page.evaluate(() => window.__pelican.wav()), 'base64'));
await browser.close();
const r = spawnSync('ffmpeg', ['-y', '-framerate', String(fps), '-start_number', String(n0), '-i', 'out/frames/%06d.png', '-ss', String(from), '-i', 'out/soundtrack.wav',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-c:a', 'aac', '-b:a', '256k', '-shortest', out], { stdio: 'inherit' });
console.log(r.status === 0 ? 'saved ' + out : 'ffmpeg failed (is ffmpeg installed?)');
