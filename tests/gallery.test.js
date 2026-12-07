const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('all project and single-file entries exist without added overlay controls', () => {
  const source = read('gallery.js');
  const block = source.split('const categories =')[0];
  const entries = Array.from(block.matchAll(/\{ id: '([^']+)'(?:[^}]*?entry: '([^']+)')?/g), m => ({ id: m[1], entry: m[2] }));
  const standalone = Array.from(block.matchAll(/\{ file: '([^']+\.html)'/g), m => m[1]);
  assert.equal(new Set(entries.map(entry => entry.id)).size, 145);
  assert.equal(new Set(standalone).size, 11);
  for (const { id, entry } of entries) {
    assert.ok(fs.existsSync(path.join(root, id, entry || 'index.html')), `${id}/${entry || 'index.html'} missing`);
    assert.ok(fs.existsSync(path.join(root, id, 'index.html')));
    assert.doesNotMatch(read(`${id}/index.html`), /gallery-return\.js/);
  }
  for (const name of standalone) {
    assert.doesNotMatch(read(`standalone/${name}`), /gallery-return\.js/);
    assert.ok(read('service-worker.js').includes(name), `${name} missing from cache`);
  }
  assert.doesNotMatch(source, /gallery-close-preview|target = '_blank'/);
});

test('gallery opens without a gate and caches only existing files', () => {
  assert.doesNotMatch(read('index.html'), /id="gate"/);
  assert.doesNotMatch(read('gallery.js'), /crypto\.subtle|GALLERY_PRIVATE_DEPLOYMENT/);
  const sw = read('service-worker.js');
  const networkFirst = JSON.parse(sw.match(/const NETWORK_FIRST_FILES = (\[[\s\S]*?\]);/)[1]);
  const cacheFirst = JSON.parse(sw.match(/const CACHE_FIRST_FILES = (\[[\s\S]*?\]);/)[1]);
  const entries = [...networkFirst, ...cacheFirst];
  for (const entry of entries) assert.ok(fs.existsSync(path.join(root, entry)), `missing cache resource: ${entry}`);
  assert.ok(fs.existsSync(path.join(root, '.nojekyll')));
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, icon.src)));
});

test('Suno collection has 75 accessible records', () => {
  const context = {window:{}};
  vm.runInNewContext(read('suno-v6-remaster/data/songs.js'), context);
  assert.equal(context.window.SUNO_SONGS.length, 75);
  assert.ok(context.window.SUNO_SONGS.every(song => song.title && song.style && song.lyrics));
});
