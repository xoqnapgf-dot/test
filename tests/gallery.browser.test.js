import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname, resolve, sep } from 'node:path';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const requireOrbit = createRequire(new URL('../ai-orbit-cube/package.json', import.meta.url));
const chromiumModule = requireOrbit('@sparticuz/chromium');
const { chromium: playwright } = requireOrbit('playwright-core');
const root = dirname(dirname(fileURLToPath(import.meta.url)));
let server, browser, page, origin;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg'};

before(async () => {
  server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      let name = decodeURIComponent(url.pathname);
      if (name.endsWith('/')) name += 'index.html';
      const file = resolve(root, '.' + name);
      if (!file.startsWith(root + sep)) throw new Error('Invalid path');
      const data = await readFile(file);
      res.writeHead(200, {'Content-Type':mime[extname(file)] || 'application/octet-stream'});
      res.end(data);
    } catch { res.writeHead(404); res.end('Not found'); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  await chromiumModule.inflate(join(root, 'ai-orbit-cube/node_modules/@sparticuz/chromium/bin/al2023.tar.br'));
  chromiumModule.setupLambdaEnvironment('/tmp/al2023/lib');
  browser = await playwright.launch({executablePath:await chromiumModule.default.executablePath(), args:[...chromiumModule.default.args, '--no-sandbox'], headless:true});
  page = await browser.newPage({viewport:{width:390,height:844}});
});
after(async () => { await browser?.close(); if (server) await new Promise(resolve => server.close(resolve)); });

test('gallery opens directly and all 151 works link to real pages', async () => {
  await page.goto(origin, {waitUntil:'load'});
  assert.equal(await page.locator('#gate').count(), 0);
  assert.equal(await page.locator('.exhibit-card').count(), 151);
  const links = await page.locator('.exhibit-card .full-link').evaluateAll(nodes => nodes.map(n => n.href));
  for (const link of links) {
    const result = await page.request.get(link);
    assert.equal(result.status(), 200, `missing entry: ${new URL(link).pathname}`);
    assert.match(result.headers()['content-type'], /text\/html/);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.fill('#search', 'Suno');
  assert.equal(await page.locator('.exhibit-card:visible').count(), 1);
  await page.fill('#search', '');
  await page.getByRole('button', {name:'交互装置'}).click();
  assert.ok(await page.locator('.exhibit-card:visible').count() > 0);
  assert.equal(await page.locator('.exhibit-card:visible').count(), await page.locator('.exhibit-card[data-category="interactive"]').count());
  await page.getByRole('button', {name:'全部展品'}).click();
});

async function backToGallery() {
  await page.goBack({waitUntil:'domcontentloaded'});
  await page.locator('.exhibit-card').first().waitFor();
}

test('Suno opens in the same tab and browser back returns to the gallery', async () => {
  const card = page.locator('.exhibit-card').filter({hasText:'Suno v6 Remaster'});
  await card.locator('.full-link').click();
  await page.locator('details.song').first().waitFor();
  assert.equal(await page.locator('details.song').count(), 75);
  assert.equal(await page.locator('input[type=password], #gallery-return').count(), 0);
  await backToGallery();
});

test('single-file work opens without overlay and browser back returns', async () => {
  const card = page.locator('.exhibit-card').filter({hasText:'葬天殇 · 界域全图'});
  await card.locator('.full-link').click();
  assert.match(page.url(), /standalone/);
  assert.equal(await page.locator('#gallery-return').count(), 0);
  await backToGallery();
});

test('gallery service worker installs with available offline resources', async () => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  const result = await page.evaluate(async () => {
    const cache = await caches.open('ai-works-gallery-v8');
    return {shell:!!(await cache.match('./index.html')), songData:!!(await cache.match('./suno-v6-remaster/data/songs.js')), standalone:!!(await cache.match('./standalone/pelican-bike.html'))};
  });
  assert.deepEqual(result, {shell:true, songData:true, standalone:true});
});

test('AI cubes and the monkey app load and use ordinary browser back', async () => {
  for (const [name, selector] of [['六面星图', '#scene'], ['AI Orbit Cube', '#world-canvas']]) {
    await page.locator('.exhibit-card').filter({hasText:name}).locator('.full-link').click();
    await page.locator(selector).waitFor();
    assert.equal(await page.locator('#gallery-return').count(), 0);
    if (name === '六面星图') assert.equal(await page.locator('#hint').isVisible(), false);
    await backToGallery();
  }
  await page.locator('.exhibit-card').filter({hasText:'无限猴子'}).locator('.full-link').click();
  assert.equal(await page.locator('#standaloneHint, #gallery-return').count(), 0);
  await page.locator('#drawButton').click();
  await page.locator('#saveButton:not([disabled])').waitFor();
  assert.ok(await page.evaluate(() => localStorage.getItem('infinite-monkey-lab.state.v1')));
  await backToGallery();
  await page.locator('.exhibit-card').filter({hasText:'无限猴子'}).locator('.full-link').click();
  assert.ok(await page.evaluate(() => localStorage.getItem('infinite-monkey-lab.state.v1')));
  await backToGallery();
});
