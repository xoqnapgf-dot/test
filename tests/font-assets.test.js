const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ignored = new Set(['.git', 'node_modules']);
const sourceExtensions = new Set(['.html', '.css', '.scss', '.js', '.mjs', '.ts', '.tsx', '.jsx']);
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

function collectLocalFontSources(htmlFile) {
  const visited = new Set();
  const pending = [htmlFile];
  let hasFontSource = false;

  while (pending.length) {
    const file = pending.pop();
    const resolved = path.resolve(file);
    if (visited.has(resolved) || !fs.existsSync(resolved)) continue;
    visited.add(resolved);
    const text = fs.readFileSync(resolved, 'utf8');
    const extension = path.extname(resolved).toLowerCase();
    const embeddedFontRule = /@font-face\s*\{/i.test(text)
      && (['.html', '.css', '.scss'].includes(extension) || /data:font\//i.test(text));
    if (/showroom-fonts\/fonts\.css/i.test(text) || embeddedFontRule
      || path.basename(resolved).toLowerCase() === 'fonts.js') hasFontSource = true;

    const references = [];
    if (path.extname(resolved).toLowerCase() === '.html') {
      for (const match of text.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+)["'][^>]*>/gi)) {
        references.push(match[1]);
      }
    } else {
      for (const match of text.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s]+)|import\s+(?:[^;]*?from\s*)?["']([^"']+)["']/gi)) {
        references.push(match[1] || match[2]);
      }
    }

    for (const reference of references) {
      if (!reference || /^(?:https?:|\/\/|data:|#)/i.test(reference)) continue;
      const local = reference.startsWith('/')
        ? path.resolve(path.dirname(htmlFile), `.${reference}`)
        : path.resolve(path.dirname(resolved), reference.split(/[?#]/, 1)[0]);
      const candidates = path.extname(local)
        ? [local]
        : [local, ...['.css', '.scss', '.js', '.mjs', '.ts', '.tsx', '.jsx'].map(extension => `${local}${extension}`)];
      for (const candidate of candidates) {
        if (/\.(?:css|scss|js|mjs|ts|tsx|jsx)$/i.test(candidate) && fs.existsSync(candidate)) pending.push(candidate);
      }
    }
  }

  return hasFontSource;
}

test('all showroom HTML and stylesheets resolve local fonts and avoid remote font hosts', () => {
  const sources = walk(root);
  const htmlFiles = sources.filter(file => path.extname(file).toLowerCase() === '.html');
  assert.ok(htmlFiles.length >= 200, `expected to audit every project package, found ${htmlFiles.length} HTML entry files`);

  for (const file of sources) {
    const text = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(text, /(?:fonts\.googleapis\.com|fonts\.gstatic\.com)/i, `${path.relative(root, file)} still depends on Google Fonts`);

    for (const match of text.matchAll(/(?:href=["']|@import\s+url\(["']?)([^"')\s]*showroom-fonts\/fonts\.css)/gi)) {
      assertLocalFont(file, match[1]);
    }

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

test('every Chinese/Japanese HTML entry resolves to a project-local font source', () => {
  const pages = walk(root).filter(file => path.extname(file).toLowerCase() === '.html');
  const cjkPages = pages.filter(file => {
    const html = fs.readFileSync(file, 'utf8');
    const language = html.match(/<html\b[^>]*lang=["']([^"']+)["']/i)?.[1] || '';
    const visibleText = html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
    const hasCjkCopy = /[\u3040-\u30ff\u3400-\u9fff]/.test(visibleText);
    return /^(?:zh|ja)(?:-|$)/i.test(language) || hasCjkCopy;
  });
  const uncovered = cjkPages.filter(file => !collectLocalFontSources(file));
  assert.ok(cjkPages.length >= 221, `expected all CJK-language and CJK-content pages, found ${cjkPages.length}`);
  assert.deepEqual(uncovered.map(file => path.relative(root, file)), [],
    'every CJK page must define or link its bundled local fonts');
});

test('three-six-heavens pages use locally bundled Chinese fonts before platform fallbacks', () => {
  const cssPath = path.join(root, 'showroom-fonts/fonts.css');
  const css = fs.readFileSync(cssPath, 'utf8');
  const pages = [
    {
      file: path.join(root, 'standalone/道家三十六天-v5.html'),
      families: ['Noto Sans SC', 'Noto Serif SC', 'Ma Shan Zheng']
    },
    {
      file: path.join(root, 'thirty-six-heavens-kalmia/index.html'),
      families: ['Noto Sans SC', 'Noto Serif SC', 'Ma Shan Zheng']
    },
    {
      file: path.join(root, 'standalone/葬天殇·界域全图.html'),
      families: ['Noto Serif SC', 'Ma Shan Zheng']
    }
  ];

  for (const { file, families } of pages) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /<link[^>]+href=["']\.\.\/showroom-fonts\/fonts\.css["']/i,
      `${path.relative(root, file)} must load the local font bundle`);
    assert.ok(fs.existsSync(path.resolve(path.dirname(file), '../showroom-fonts/fonts.css')),
      `${path.relative(root, file)} must resolve the local font stylesheet`);
    for (const family of families) {
      assert.ok(css.includes(`font-family: '${family}'`), `local bundle is missing ${family}`);
    }
  }

  const standalone = fs.readFileSync(path.join(root, 'standalone/道家三十六天-v5.html'), 'utf8');
  assert.match(standalone, /font-family:\s*["']Noto Sans SC["'],sans-serif/i,
    'standalone Three-Six-Heavens body text should prefer the bundled sans font');
  assert.match(standalone, /--kai:[^;]*["']Ma Shan Zheng["']/i,
    'standalone calligraphic text should prefer its bundled brush font');

  const kalmia = fs.readFileSync(path.join(root, 'thirty-six-heavens-kalmia/index.html'), 'utf8');
  assert.match(kalmia, /\.font-brush\{font-family:["']Ma Shan Zheng["']/i,
    'Kalmia brush headings should use a bundled brush font');
  assert.match(kalmia, /body\{font-family:["']Noto Sans SC["']/i,
    'Kalmia base text should use bundled Chinese sans glyphs');
});

test('CJK showcase pages without a project-owned font now load a local default face', () => {
  const cases = [
    ['ai-constellation-cube/index.html', 'sans'],
    ['infinite-monkey-lab/index.html', 'sans'],
    ['shader-seascape-render/index.html', 'sans'],
    ['babylon-drawn-live-fable51/index.html', 'sans'],
    ['twin-towers-particles-fable51/index.html', 'sans'],
    ['summoner-memo-fable51/index.html', 'sans'],
    ['ink-pagoda-brush-fable51/index.html', 'serif'],
    ['seasonal-mood-report-fable51/index.html', 'serif'],
    ['pelican-bicycle-3d-fable51/index.html', 'sans'],
    ['white-light-atlas-gemini4/index.html', 'sans'],
    ['ai-cube-symbiosis-gpt6/index.html', 'sans'],
    ['zizaitian-horned-beast-opus55/index.html', 'sans'],
    ['ai-cube-worlds-opus55/index.html', 'sans'],
    ['ai-cube-worlds-qwen38/index.html', 'sans'],
    ['futan-power-scale-gemini4/index.html', 'sans'],
    ['zizaitian-island-beast-muse/index.html', 'sans'],
    ['ping-pong-apex-55/index.html', 'sans'],
    ['terra-satellite-globe/index.html', 'sans'],
    ['the-bund-particle-shader/index.html', 'sans'],
    ['sin-world-ch1-exhibit/index.html', 'sans'],
    ['villa-sereno-3d-blueprint-gemini4/index.html', 'sans'],
    ['kanyu-baishenlu-character-fable51/index.html', 'serif'],
    ['bangdream-archive-promo-fable51/index.html', 'sans'],
    ['nine-palaces-immortals-gemini4/index.html', 'sans'],
    ['wall-and-brick-1945-gemini4/index.html', 'serif'],
    ['snow-over-three-provinces-gemini4/index.html', 'sans'],
    ['cantor-misdelivered-infinity-muse/index.html', 'serif'],
    ['wxtz-opening-film-opus55-gpt6/index.html', 'brush'],
    ['standalone/opus5.5high一纸为证.html', 'serif'],
    ['standalone/pelican-bike.html', 'sans'],
    ['standalone/sonnect5.5甲骨文视频会卡死.html', 'sans']
  ];
  const bundled = fs.readFileSync(path.join(root, 'showroom-fonts/fonts.css'), 'utf8');
  const familyFor = { sans: 'Noto Sans SC', serif: 'Noto Serif SC', brush: 'Ma Shan Zheng' };

  for (const [relative, kind] of cases) {
    const file = path.join(root, relative);
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, new RegExp(`data-local-cjk-font=["']${kind}["']`), `${relative} should declare its local CJK role`);
    assert.match(html, /<link[^>]+href=["']\.\.\/showroom-fonts\/fonts\.css["']/i, `${relative} should load bundled faces`);
    assert.ok(fs.existsSync(path.resolve(path.dirname(file), '../showroom-fonts/fonts.css')), `${relative} font path should resolve`);
    assert.ok(bundled.includes(`font-family: '${familyFor[kind]}'`), `missing bundled family ${familyFor[kind]}`);
  }
});

test('unlisted CJK pages in the temporary package and standalone copy also use local fonts', () => {
  for (const relative of ['临时/海希CP资料库.html', '临时/睦希_若叶睦x椎名立希_档案.html', '临时/葬天殇·界域全图.html']) {
    const file = path.join(root, relative);
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /<link[^>]+href=["']\.\.\/showroom-fonts\/fonts\.css["']/i, `${relative} must use the bundled font sheet`);
  }
  const hexi = fs.readFileSync(path.join(root, '临时/海希CP资料库.html'), 'utf8');
  assert.match(hexi, /--sans:["']Noto Sans SC["']/i);
  const muxi = fs.readFileSync(path.join(root, '临时/睦希_若叶睦x椎名立希_档案.html'), 'utf8');
  assert.match(muxi, /font-family:["']Noto Sans SC["']/i);
});

test('Suno bilingual Japanese content loads local Noto Sans JP subsets', () => {
  const fontCssPath = path.join(root, 'showroom-fonts/noto-sans-jp-400.css');
  const fontCss = fs.readFileSync(fontCssPath, 'utf8');
  assert.match(fontCss, /font-family:\s*'Noto Sans JP'/);
  assert.ok([...fontCss.matchAll(/url\(\.\/files\/([^)]*\.woff2)\)/g)].length >= 100,
    'Japanese font CSS should include the required per-glyph subsets');
  const html = fs.readFileSync(path.join(root, 'suno-v6-remaster/index.html'), 'utf8');
  assert.match(html, /href=["']\.\.\/showroom-fonts\/noto-sans-jp-400\.css["']/i);
  assert.ok(fs.existsSync(path.resolve(path.dirname(path.join(root, 'suno-v6-remaster/index.html')), '../showroom-fonts/noto-sans-jp-400.css')));
  assert.match(fs.readFileSync(path.join(root, 'showroom-fonts/LICENSES.md'), 'utf8'), /@fontsource\/noto-sans-jp 5\.3\.2/);
  const css = fs.readFileSync(path.join(root, 'suno-v6-remaster/src/style.css'), 'utf8');
  assert.match(css, /font:\s*16px\/1\.65\s*["']Noto Sans JP["']/i,
    'Japanese characters should use the bundled font before system fonts');
});

test('shared static pages use local fonts through their common stylesheets', () => {
  const galleryCss = fs.readFileSync(path.join(root, 'gallery.css'), 'utf8');
  assert.match(galleryCss, /@import\s+url\(["']\.\/showroom-fonts\/fonts\.css["']\)/i);
  assert.match(galleryCss, /--sans:\s*["']Noto Sans SC["']/i,
    'gallery should prefer the bundled sans face over platform fonts');

  const archiveCssPath = path.join(root, 'battle-tier-aleph-archive/assets/style.css');
  const archiveCss = fs.readFileSync(archiveCssPath, 'utf8');
  assert.match(archiveCss, /@import\s+url\(["']\.\.\/\.\.\/showroom-fonts\/fonts\.css["']\)/i);
  assert.ok(fs.existsSync(path.resolve(path.dirname(archiveCssPath), '../../showroom-fonts/fonts.css')),
    'archive font import must resolve to the local bundle');
  assert.match(archiveCss, /--serif:\s*["']Noto Serif SC["']/i);
  assert.match(archiveCss, /--sans:\s*["']Noto Sans SC["']/i);
  const archivePages = walk(path.join(root, 'battle-tier-aleph-archive'))
    .filter(file => path.extname(file).toLowerCase() === '.html');
  assert.ok(archivePages.length >= 50, 'all archive articles should continue sharing the localized stylesheet');
  for (const file of archivePages) {
    assert.match(fs.readFileSync(file, 'utf8'), /href=["'](?:\.\/)?assets\/style\.css["']/i,
      `${path.relative(root, file)} must use the shared localized stylesheet`);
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
