const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('every project entry has a self-contained return-to-lobby control', () => {
  const folders = fs.readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'index.html')))
    .map(entry => entry.name);
  assert.equal(folders.length, 11);
  for (const folder of folders) {
    const html = read(`${folder}/index.html`);
    assert.match(html, /src=["']\.\/gallery-return\.js["']/);
    assert.ok(fs.existsSync(path.join(root, folder, 'gallery-return.js')));
  }
});

test('the museum catalog points to each local project entry and includes the full collection', () => {
  const source = read('gallery.js');
  const projectBlock = source.split('const categories =')[0];
  const ids = Array.from(projectBlock.matchAll(/\{ id: '([a-z0-9-]+)'/g), match => match[1]);
  assert.equal(new Set(ids).size, 11);
  for (const id of ids) assert.ok(fs.existsSync(path.join(root, id, 'index.html')), `missing project entry: ${id}`);
  assert.match(source, /gallery-close-preview/);
});

test('PWA metadata, icons, and offline shell cache are present', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, icon.src.replace(/^\.\//, ''))));
  assert.ok(fs.existsSync(path.join(root, 'apple-touch-icon.png')));
  assert.match(read('service-worker.js'), /standalone\/config\.json/);
});

test('standalone exhibits are stored only as ciphertext behind the password gate', () => {
  const source = read('gallery.js');
  const config = JSON.parse(read('standalone/config.json'));
  assert.equal(config.files.length, 11);
  assert.ok(config.salt && config.canary && config.iterations >= 100000);
  for (const file of config.files) {
    assert.ok(source.includes(file.enc), `missing catalog entry: ${file.enc}`);
    assert.ok(read('service-worker.js').includes(file.enc), `missing offline cache entry: ${file.enc}`);
    const encPath = path.join(root, 'standalone', file.enc);
    assert.ok(fs.existsSync(encPath), `missing encrypted exhibit: ${file.enc}`);
    const payload = JSON.parse(fs.readFileSync(encPath, 'utf8'));
    assert.equal(payload.v, 1);
    assert.ok(payload.iv && payload.data);
    // No plaintext HTML should remain in the standalone folder.
    assert.ok(!fs.existsSync(path.join(root, 'standalone', file.enc.replace(/\.enc$/, ''))), `plaintext leaked: ${file.enc}`);
  }
  // The gate and WebCrypto decryption path must be wired up.
  assert.match(source, /GALLERY_OK/);
  assert.match(source, /PBKDF2/);
  assert.match(source, /AES-GCM/);
  assert.match(read('index.html'), /id="gate"/);
  assert.match(read('service-worker.js'), /standalone\/config\.json/);
});
