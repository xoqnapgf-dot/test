// usage: node tools/shots.mjs <outdir> [w h] [sceneId:offset ...]
import { createRequire } from 'module';
const require = createRequire('/tmp/pw/');
const { chromium } = require('playwright');
import path from 'path';
const [out = '/tmp/shots', w = '1600', h = '900', ...specs] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
p.on('pageerror', (e) => errs.push(String(e)));
await p.addInitScript(() => { window.__wx_quiet = true; });
await p.goto('file://' + path.resolve('dist/index.html'));
await p.waitForTimeout(1500);
await p.screenshot({ path: `${out}/gate.png` });
await p.click('text=启 卷');
await p.waitForTimeout(300);
await p.evaluate(() => window.__wx.pause());
const scenes = await p.evaluate(() => window.__wx.scenes.map((s) => ({ id: s.id, start: s.start, end: s.end, lines: s.lines.map((l) => l.start) })));
for (let sp of specs) {
  const live = sp.endsWith('~'); if (live) sp = sp.slice(0, -1);
  const stepped = sp.endsWith('^'); if (stepped) sp = sp.slice(0, -1);
  if (sp.startsWith('t=')) { const tt = +sp.slice(2); await p.evaluate((x) => window.__wx.seek(x), tt); await p.waitForTimeout(350); await p.screenshot({ path: `${out}/t_${String(Math.round(tt)).padStart(3, '0')}.png` }); continue; }
  const [id, off] = sp.split(':');
  const s = scenes.find((x) => x.id === id);
  let t;
  if (off.startsWith('L')) { const [li, d] = off.slice(1).split('+'); t = s.lines[+li] + (+(d || 0)); } else t = off === 'end' ? s.end - 0.05 : s.start + +off;
  if (stepped) { await p.evaluate((tt) => window.__wx.seek(tt - 1.0), t); await p.waitForTimeout(200); for (let i = 0; i < 34; i++) { await p.evaluate(() => window.__wx.step(0.03)); await p.waitForTimeout(25); } await p.waitForTimeout(150); }
  else if (live) { await p.evaluate((tt) => { window.__wx.seek(tt - 0.8); window.__wx.play(); }, t); await p.waitForTimeout(800); await p.evaluate(() => window.__wx.pause()); await p.waitForTimeout(120); }
  else { await p.evaluate((tt) => window.__wx.seek(tt), t); await p.waitForTimeout(350); }
  await p.screenshot({ path: `${out}/${id}_${off.replace(/[+.]/g, '_')}.png` });
}
console.log('errors:', errs.slice(0, 10));
await b.close();
