const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ignored = new Set(['.git', 'node_modules']);
const sourceExtensions = new Set(['.html', '.css']);
const fontExtensions = /\.(?:woff2?|ttf|otf)$/i;

function walk(directory, result = []) {
  for (const item of fs.readdirSync(directory, { withFileTypes: true })) {
    if (item.isDirectory() && !ignored.has(item.name)) walk(path.join(directory, item.name), result);
    else if (item.isFile() && sourceExtensions.has(path.extname(item.name).toLowerCase())) result.push(path.join(directory, item.name));
  }
  return result;
}

function assertLocalFont(file, url) {
  const cleanUrl = url.split(/[?#]/, 1)[0];
  const target = path.resolve(path.dirname(file), decodeURIComponent(cleanUrl));
  assert.ok(fs.existsSync(target), `${path.relative(root, file)} references missing font asset ${url}`);
}

test('all showroom HTML and stylesheets resolve local fonts and avoid remote font hosts', () => {
  const sources = walk(root);
  const htmlFiles = sources.filter(file => path.extname(file).toLowerCase() === '.html');
  assert.ok(htmlFiles.length >= 200, `expected to audit every project package, found ${htmlFiles.length} HTML entry files`);

  for (const file of sources) {
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /(?:fonts\.googleapis\.com|fonts\.gstatic\.com)/i, `${path.relative(root, file)} still depends on Google Fonts`);

    // Normal CSS font URLs.
    for (const match of text.matchAll(/url\(\s*["']?([^)'"\s]+\.(?:woff2?|ttf|otf)(?:[?#][^)'"\s]*)?)/gi)) {
      const url = match[1];
      if (!/^(?:data:|https?:|\/\/)/i.test(url)) assertLocalFont(file, url);
    }

    // Fonts referenced through the asset resolver in compiled, self-contained React exports.
    for (const match of text.matchAll(/TS\(\s*["']([^"']+\.(?:woff2?|ttf|otf))["']\s*\)/gi)) {
      assertLocalFont(file, match[1]);
    }
  }
});

test('offline bundle contains every family needed by online-dependent showcase entries', () => {
  const css = fs.readFileSync(path.join(root, 'showroom-fonts/fonts.css'), 'utf8');
  for (const family of [
    'Caveat', 'Cinzel', 'Cormorant Garamond', 'DM Sans', 'IBM Plex Mono',
    'Instrument Serif', 'JetBrains Mono', 'Long Cang', 'Ma Shan Zheng',
    'Noto Sans SC', 'Noto Serif SC', 'Special Elite'
  ]) assert.ok(css.includes(`font-family: '${family}'`), `missing bundled family: ${family}`);

  const serviceWorker = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  assert.ok(serviceWorker.includes('"./showroom-fonts/fonts.css"'), 'font stylesheet should be available from the shell cache');
  assert.ok(serviceWorker.includes("url.pathname.startsWith(toPath('./showroom-fonts/'))"), 'font subsets should be cached as requested for offline reuse');
});
