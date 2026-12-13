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
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.woff':'font/woff','.woff2':'font/woff2'};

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

test('gallery opens directly and all 168 works link to real pages', async () => {
  await page.goto(origin, {waitUntil:'load'});
  await page.locator(".exhibit-card").first().waitFor();
  assert.equal(await page.locator('#gate').count(), 0);
  assert.equal(await page.locator('.exhibit-card').count(), 168);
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

test('all bundled webfont families load from local assets', async () => {
  const failedAssets = [];
  const onResponse = response => {
    if (new URL(response.url()).pathname.startsWith('/showroom-fonts/') && response.status() >= 400) failedAssets.push(response.url());
  };
  page.on('response', onResponse);
  await page.goto(`${origin}/aeria-sky-farm-sandbox/`, {waitUntil:'load'});
  const results = await page.evaluate(async () => {
    const samples = [
      ['Caveat', 'Hello'], ['Cinzel', 'IV'], ['Cormorant Garamond', 'Cormorant'], ['DM Sans', 'Garden'],
      ['IBM Plex Mono', '0101'], ['Instrument Serif', 'Stories'], ['JetBrains Mono', '0101'],
      ['Long Cang', '长巷'], ['Ma Shan Zheng', '山水'], ['Noto Sans SC', '展厅字体'],
      ['Noto Serif SC', '展厅字体'], ['Special Elite', 'CASE']
    ];
    return Promise.all(samples.map(async ([family, sample]) => {
      const faces = await document.fonts.load(`400 16px "${family}"`, sample);
      return [family, faces.length > 0];
    }));
  });
  page.off('response', onResponse);
  assert.deepEqual(results.filter(([, loaded]) => !loaded).map(([family]) => family), []);
  assert.deepEqual(failedAssets, []);

  await page.goto(`${origin}/old-gods-box-codex-gpt61-fable51/`, {waitUntil:'load'});
  const archiveFaces = await page.evaluate(async () => Promise.all([
    ['Archive Serif', '旧神'], ['Archive Sans', '世界'], ['Archive Roman', 'ARCHIVE']
  ].map(async ([family, sample]) => [family, (await document.fonts.load(`400 16px "${family}"`, sample)).length > 0])));
  assert.deepEqual(archiveFaces.filter(([, loaded]) => !loaded).map(([family]) => family), []);
  await page.goto(origin, {waitUntil:'load'});
});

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
    const cache = await caches.open('ai-works-gallery-v10');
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

test('embedded type specimens decode without external font services', async () => {
  const specimen = await browser.newPage();
  try {
    await specimen.route('https://**', route => route.abort());
    await specimen.goto(`${origin}/gemini-4-neon开源字体展示/dist/index.html`);
    await specimen.locator('#font-zh-1').waitFor();
    const result = await specimen.evaluate(async () => {
      const faces = [...document.fonts].filter(face => face.family.startsWith('Specimen-'));
      const decoded = await Promise.allSettled(faces.map(face => face.load()));
      return {
        families: new Set(faces.map(face => face.family)).size,
        failed: faces.filter((_, i) => decoded[i].status === 'rejected').map(face => face.family),
        first: getComputedStyle(document.querySelector('#font-zh-1 .specimen-text')).fontFamily,
      };
    });
    assert.ok(result.families >= 475);
    assert.deepEqual(result.failed, []);
    assert.match(result.first, /^Specimen-zh-1,/);
  } finally {
    await specimen.close();
  }
});
