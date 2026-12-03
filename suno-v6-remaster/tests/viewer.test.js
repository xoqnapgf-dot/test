const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
test('Suno viewer uses gallery-protected data without a second password', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'src/app.js'), 'utf8');
  assert.match(html, /src="data\/songs\.js"/);
  assert.doesNotMatch(html, /type="password"|vault-form|suno-v6-all-songs\.zip/);
  assert.match(js, /window\.SUNO_SONGS/);
});
