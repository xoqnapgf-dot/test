import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { dirname, join, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const requireOrbit = createRequire(new URL('../ai-orbit-cube/package.json', import.meta.url));
const chromiumModule = requireOrbit('@sparticuz/chromium');
const { chromium: playwright } = requireOrbit('playwright-core');
const root = dirname(dirname(fileURLToPath(import.meta.url)));

const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let name = decodeURIComponent(url.pathname);
    if (name.endsWith('/')) name += 'index.html';
    const file = resolve(root, '.' + name);
    if (!file.startsWith(root + sep)) throw new Error('Invalid path');
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end('Not found'); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

await chromiumModule.inflate(join(root, 'ai-orbit-cube/node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
chromiumModule.setupLambdaEnvironment('/tmp/al2023/lib');
const browser = await playwright.launch({ executablePath: await chromiumModule.default.executablePath(), args: [...chromiumModule.default.args, '--no-sandbox'], headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', err => errors.push(String(err)));

const shots = join(root, 'tests', 'shots');
await mkdir(shots, { recursive: true });

async function fresh(width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(origin, { waitUntil: 'load' });
  await page.evaluate(() => { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; window.scrollTo(0, 0); });
  await page.waitForTimeout(2000);
}

async function scrollTo(y) {
  await page.evaluate(v => window.scrollTo(0, v), y);
  await page.waitForTimeout(1400);
  const actual = await page.evaluate(() => window.scrollY);
  console.log(`scroll target=${y} actual=${actual}`);
}

// Warm the font cache with one throwaway load.
await fresh(1440, 900);

await fresh(1440, 900);
console.log('hero-desktop scrollY=', await page.evaluate(() => window.scrollY));
await page.screenshot({ path: join(shots, 'hero-desktop.png') });

await fresh(390, 844);
console.log('hero-mobile scrollY=', await page.evaluate(() => window.scrollY));
await page.screenshot({ path: join(shots, 'hero-mobile.png') });

await fresh(1440, 900);
await scrollTo(620);
await page.screenshot({ path: join(shots, 'collection-desktop.png') });

await fresh(390, 844);
await scrollTo(560);
await page.screenshot({ path: join(shots, 'collection-mobile.png') });

await fresh(1440, 900);
await scrollTo(700);
await page.locator('.exhibit-card').nth(1).hover();
await page.waitForTimeout(800);
await page.screenshot({ path: join(shots, 'cards-hover.png') });

await fresh(1440, 900);
await scrollTo(620);
await page.fill('#search', '魔方');
await page.waitForTimeout(600);
await page.screenshot({ path: join(shots, 'search-active.png') });

await fresh(1440, 900);
await scrollTo(620);
await page.click('#sort-trigger');
await page.waitForTimeout(400);
await page.screenshot({ path: join(shots, 'sort-open.png') });
await page.click('.sort-option[data-value="title"]');
await page.getByRole('button', { name: '游戏原型' }).click();
await page.waitForTimeout(900);
await page.screenshot({ path: join(shots, 'sort-filter.png') });

await fresh(1440, 900);
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(1600);
await page.screenshot({ path: join(shots, 'footer-desktop.png') });

await fresh(390, 844);
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(1600);
await page.screenshot({ path: join(shots, 'footer-mobile.png') });

const overflow = await page.evaluate(() => ({ scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth }));
console.log(JSON.stringify({ overflow, errors }, null, 2));
await browser.close();
server.close();
