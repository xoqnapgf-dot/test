import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join, extname } from 'node:path';
import { createServer } from 'node:http';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const requireOrbit = createRequire(new URL('../ai-orbit-cube/package.json', import.meta.url));
const chromiumModule = requireOrbit('@sparticuz/chromium');
const chromiumBinary = chromiumModule.default;
const { inflate, setupLambdaEnvironment } = chromiumModule;
const { chromium: playwright } = requireOrbit('playwright-core');

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const orbitRoot = join(root, 'ai-orbit-cube');
const port = 5300 + (process.pid % 500);
const origin = `http://127.0.0.1:${port}`;
// Isolated, ephemeral fixture; never depend on or disclose the real vault password.
const PASSWORD = crypto.randomBytes(24).toString('hex');
const salt = crypto.randomBytes(16);
const key = crypto.pbkdf2Sync(PASSWORD, salt, 120000, 32, 'sha256');
function encrypt(data) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  return { iv: iv.toString('base64'), data: Buffer.concat([cipher.update(data), cipher.final(), cipher.getAuthTag()]).toString('base64') };
}
const config = JSON.stringify({v:1, salt:salt.toString('base64'), iterations:120000, canary:encrypt(Buffer.from('GALLERY_OK'))});
const exhibit = JSON.stringify({v:1, ...encrypt(Buffer.from('<!doctype html><html><head><title>Test Exhibit</title></head><body>Fixture</body></html>'))});

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.zip': 'application/zip',
};

let server;
let browser;
let page;
const pageErrors = [];

before(async () => {
  const chromiumArchive = join(orbitRoot, 'node_modules/@sparticuz/chromium/bin/al2023.tar.br');
  await inflate(chromiumArchive);
  setupLambdaEnvironment('/tmp/al2023/lib');
  const executablePath = await chromiumBinary.executablePath();

  server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent(new URL(req.url, origin).pathname);
      if (urlPath === '/standalone/config.json') { res.writeHead(200, {'Content-Type':'application/json'}); res.end(config); return; }
      if (urlPath === '/standalone/道家三十六天-v5.html.enc') { res.writeHead(200, {'Content-Type':'application/json'}); res.end(exhibit); return; }
      const filePath = join(root, urlPath === '/' ? 'index.html' : urlPath);
      const data = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404); res.end('not found');
    }
  });
  await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));

  browser = await playwright.launch({
    executablePath,
    args: [...chromiumBinary.args, '--no-sandbox'],
    headless: true,
  });
  page = await browser.newPage();
  page.on('pageerror', error => pageErrors.push(String(error)));
});

after(async () => {
  await browser?.close();
  await new Promise(resolve => server?.close(resolve));
});

test('gallery gate unlocks with the password and decrypts a standalone exhibit', async () => {
  await page.goto(origin, { waitUntil: 'load' });

  // Gate is visible and blocks the gallery.
  await page.waitForSelector('#gate:not(.unlocked)');
  await page.waitForFunction(() => !document.getElementById('gate-submit').disabled);
  const gateVisible = await page.isVisible('#gate');
  assert.equal(gateVisible, true);

  // Wrong password is rejected.
  await page.fill('#gate-password', 'wrong-password');
  await page.click('#gate-submit');
  await page.waitForSelector('#gate-error:not([hidden])');
  const stillLocked = await page.$eval('#gate', el => el.classList.contains('unlocked'));
  assert.equal(stillLocked, false);

  // Correct password unlocks.
  await page.fill('#gate-password', PASSWORD);
  await page.click('#gate-submit');
  await page.waitForSelector('#gate.unlocked');
  await page.waitForTimeout(600);

  // All 22 exhibits render (11 projects + 11 standalone).
  const cardCount = await page.$$eval('.exhibit-card', cards => cards.length);
  assert.equal(cardCount, 22);

  // Open a standalone exhibit preview; it should decrypt and load content.
  const previewButtons = await page.$$('.preview-button');
  assert.ok(previewButtons.length >= 22);
  // The last exhibits are standalone; click the final card's preview.
  await previewButtons[previewButtons.length - 1].click();
  await page.waitForSelector('#preview:not([hidden])');
  await page.waitForFunction(() => {
    const frame = document.getElementById('preview-frame');
    return frame && frame.src.startsWith('blob:');
  }, { timeout: 15000 });
  // Wait for the decrypted document to render a title.
  await page.waitForFunction(() => {
    const frame = document.getElementById('preview-frame');
    try { return frame.contentDocument && frame.contentDocument.title.length > 0; }
    catch { return false; }
  }, { timeout: 15000 });
  const frameTitle = await page.evaluate(() => document.getElementById('preview-frame').contentDocument.title);
  assert.equal(frameTitle, 'Test Exhibit');
  assert.equal(await page.evaluate(() => !!document.getElementById('preview-frame').contentDocument.querySelector('a[href$="/index.html"]')), true);

  // Close preview.
  await page.click('#close-preview');
  await page.waitForSelector('#preview', { state: 'hidden' });

  assert.deepEqual(pageErrors, []);
});
