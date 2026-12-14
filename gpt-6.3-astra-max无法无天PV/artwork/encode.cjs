// Optional offline master. Run after `npm run build` with Playwright, its
// Chromium binary, and ffmpeg installed. Render at fixed timestamps, not in
// wall-clock time, so a slow GPU never causes dropped frames in the file.
const { chromium } = require('playwright');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');

const fps = 24;
const sample = process.env.PROOF === '1';
const path = sample ? 'proof.mp4' : 'public/downloads/lawless.mp4';

async function encode() {
  mkdirSync('public/downloads', { recursive: true });
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
  // Offline rendering can use the full ink shader even with software WebGL.
  await page.addInitScript(() => {
    const query = WebGL2RenderingContext.prototype.getExtension;
    WebGL2RenderingContext.prototype.getExtension = function (name) {
      return name === 'WEBGL_debug_renderer_info' ? null : query.call(this, name);
    };
  });
  const start = Date.now();
  await page.goto(pathToFileURL(resolve('dist/index.html')).href);
  await page.waitForSelector('canvas');
  await page.addStyleTag({ content: '.mast, .transport { visibility: hidden; } .picture::after { opacity: .56; }' });
  const duration = await page.evaluate(async () => {
    await document.fonts.ready;
    const track = document.querySelector('.track');
    track.step = 'any';
    if (!document.querySelector('canvas').getContext('webgl2')) throw Error('WebGL 2 is required for the master');
    return Number(track.max);
  });
  const mux = spawn(process.env.FFMPEG || 'ffmpeg', [
    '-y', '-v', 'error', '-f', 'image2pipe', '-r', String(fps), '-c:v', 'mjpeg', '-i', 'pipe:0',
    '-i', 'src/plates/lawless.mp3', '-vf', 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-maxrate', '7200k', '-bufsize', '11M',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-af', 'volume=.76', '-shortest', path,
  ], { stdio: ['pipe', 'ignore', 'inherit'] });
  const completed = once(mux, 'exit');
  try {
    for (let i = 0; i < fps * (sample ? 1 : duration); i++) {
      const time = sample ? i + .33 : i / fps;
      await page.evaluate(async (t) => {
        const track = document.querySelector('.track');
        track.value = String(t);
        track.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(requestAnimationFrame);
      }, time);
      const frame = await page.screenshot({ type: 'jpeg', quality: 97 });
      if (!mux.stdin.write(frame)) await once(mux.stdin, 'drain');
      if (i % (fps * 2) === 0) console.log('Frame', i, 'at', Date.now() - start, 'ms');
    }
  } finally {
    mux.stdin.end();
    await browser.close();
  }
  const [code] = await completed;
  if (code !== 0) throw new Error('Video encode failed');
  console.log(path, Date.now() - start, 'ms');
}

encode().catch(e => { console.error(e); process.exit(1); });