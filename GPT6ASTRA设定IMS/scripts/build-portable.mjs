import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, readdir, rm, copyFile } from 'node:fs/promises';
import path from 'node:path';

if (!process.argv.includes('--skip-vite')) {
  execFileSync('npm', ['run', 'build'], { stdio: 'inherit', shell: process.platform === 'win32' });
}

const sourceHtml = await readFile('index.html', 'utf8');
const viteHtml = await readFile('dist/index.html', 'utf8');
const styleBlocks = [...viteHtml.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
  .filter(match => !match[0].includes('id="ims-fonts"'))
  .map(match => match[1]);

// Support both regular Vite output and preconfigured single-file builds.
try {
  for (const name of await readdir('dist/assets')) {
    if (name.endsWith('.css')) styleBlocks.push(await readFile(`dist/assets/${name}`, 'utf8'));
  }
} catch { /* An inlined Vite build has no assets directory. */ }

if (!styleBlocks.some(css => css.includes('.sidebar'))) {
  throw new Error('Compiled stylesheet not found; run the Vite build before packaging.');
}
const css = styleBlocks.join('\n');
const bundled = await build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  write: false,
  format: 'iife',
  target: ['es2020'],
  platform: 'browser',
  minify: true,
  legalComments: 'eof',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{
    name: 'css-already-compiled-by-vite',
    setup(builder) {
      builder.onLoad({ filter: /\.css$/ }, () => ({ contents: '', loader: 'js' }));
    },
  }],
});
const runtime = bundled.outputFiles[0].text;
let inlineRuntime = runtime;
let fontStyles = sourceHtml.match(/<style id="ims-fonts">([\s\S]*?)<\/style>/)?.[1];
if (!fontStyles) throw new Error('Local font declarations were not found.');
let inlineFonts = fontStyles;

const assets = [
  ['images/forest.webp', 'image/webp'],
  ['images/interior.webp', 'image/webp'],
  ['fonts/noto-sans-sc.woff2', 'font/woff2'],
  ['fonts/manrope.woff2', 'font/woff2'],
  ['fonts/ibm-plex-mono.woff2', 'font/woff2'],
];
for (const [file, mime] of assets) {
  const data = `data:${mime};base64,${(await readFile(`public/${file}`)).toString('base64')}`;
  inlineRuntime = inlineRuntime.replaceAll(`./${file}`, data);
  inlineFonts = inlineFonts.replaceAll(`./${file}`, data);
}
const favicon = `data:image/svg+xml;base64,${(await readFile('public/favicon.svg')).toString('base64')}`;
const themeScript = sourceHtml.match(/<script id="ims-theme">[\s\S]*?<\/script>/)?.[0] || '';
const safeScript = value => value.replace(/<\/script/gi, '<\\/script');
const head = (fonts, styles, icon) => `<!doctype html>\n<html lang="zh-CN" data-theme="dark"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#101716">
<meta name="description" content="IMS 机构基础手册：完整机构规范、项目分类与总部设施说明。">
<title>机构总览 | IMS 机构基础手册</title>
<link rel="icon" type="image/svg+xml" href="${icon}">
${themeScript}<style id="ims-fonts">${fonts}</style>${styles}</head><body><div id="root"></div>
<noscript>请启用 JavaScript 以阅览 IMS 完整基础手册。</noscript>`;

const standalone = `${head(inlineFonts, `<style id="ims-styles">${css}</style>`, favicon)}
<script id="ims-runtime">${safeScript(inlineRuntime)}</script></body></html>`;

if (/\b(?:src|href)=["']\//.test(standalone)) throw new Error('An absolute asset URL survived the standalone build.');
if (standalone.includes('type="module"')) throw new Error('Standalone build must not depend on module loading.');

await rm('dist/assets', { recursive: true, force: true });
await mkdir('dist/assets', { recursive: true });
await writeFile('dist/assets/ims.js', runtime);
await writeFile('dist/assets/ims.css', css);
await writeFile('dist/IMS-Handbook-v1.0.html', standalone);
await writeFile('public/IMS-Handbook-v1.0.html', standalone);

// A classic script carries the ready-to-save document even under file://.
const exportData = `window.__IMS_EXPORT_HTML__=${JSON.stringify(standalone)};\n`;
await writeFile('public/ims-export.js', exportData);
await writeFile('dist/ims-export.js', exportData);
const portable = `${head(fontStyles, '<link rel="stylesheet" href="./assets/ims.css">', './favicon.svg')}
<script id="ims-export-data" async fetchpriority="low" src="./ims-export.js" onerror="this.dataset.failed='true'"></script><script defer src="./assets/ims.js"></script></body></html>`;
await writeFile('dist/index.html', portable);

// Retain every generated original in the delivered folder.
for (const [file] of assets) {
  await mkdir(path.dirname(`dist/${file}`), { recursive: true });
  await copyFile(`public/${file}`, `dist/${file}`);
}
await copyFile('public/favicon.svg', 'dist/favicon.svg');
await writeFile('dist/BUILD-INFO.txt', `IMS Institutional Handbook v1.0\n11 complete chapters. All runtime assets are local.\nOpen index.html directly or deploy this folder to any static host.\nIMS-Handbook-v1.0.html is the self-contained edition.\nGenerated: ${new Date().toISOString()}\n`);
console.log(`Portable build complete: dist/index.html`);
console.log(`Standalone document: ${(Buffer.byteLength(standalone) / 1024 / 1024).toFixed(2)} MiB`);
console.log(`Runtime: ${(Buffer.byteLength(runtime) / 1024).toFixed(1)} KiB; CSS: ${(Buffer.byteLength(css) / 1024).toFixed(1)} KiB`);