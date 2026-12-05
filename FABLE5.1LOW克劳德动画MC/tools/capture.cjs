// Frame capture for visual QA: node tools/capture.cjs [times...]
// Serves dist/ and screenshots the film at given times (seconds) into tools/frames/.
// Optional QA tooling. Needs its own install — see tools/README.md
//   npm i -D puppeteer   (Windows: set PUPPETEER_SKIP_DOWNLOAD=true if the Chrome cache is broken)
let puppeteer;
try {
  puppeteer = require('puppeteer');
} catch {
  console.error('[capture] puppeteer is not installed. This is optional QA tooling, not part of the film.\n' +
    'Install it with:  npm i -D puppeteer\n' +
    'If the download fails on Windows, see tools/README.md (corrupted ~/.cache/puppeteer or use your own Chrome).');
  process.exit(1);
}
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'dist');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(root, p);
  if (!fs.existsSync(f)) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  const port = server.address().port;
  const times = process.argv.slice(2).map(Number);
  const W = Number(process.env.W || 1280), H = Number(process.env.H || 720);
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', `--window-size=${W},${H}`],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('CONSOLE', m.type(), m.text().slice(0, 300)); });
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
  await page.waitForFunction('window.__film', { timeout: 60000 });
  fs.mkdirSync(path.join(__dirname, 'frames'), { recursive: true });
  // hide the start overlay for clean captures
  await page.evaluate(() => { const b = document.querySelector('button[aria-label=play]'); if (b && b.parentElement) b.parentElement.style.display = 'none'; });
  for (const t of times) {
    const t0 = Date.now();
    await page.evaluate((tt) => window.__film.seek(tt), t);
    const name = `t${t.toFixed(2).padStart(6, '0')}.png`;
    await page.screenshot({ path: path.join(__dirname, 'frames', name) });
    console.log(name, `${Date.now() - t0}ms`);
  }
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
