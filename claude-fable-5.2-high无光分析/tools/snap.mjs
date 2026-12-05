// 定点截图：各种打开方式与状态。输出到 .work/snap/
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
const file = 'file://' + path.join(process.cwd(), 'dist/index.html');
const args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args });
fs.mkdirSync('.work/snap', { recursive: true });
const shot = {};
async function open(w, h, url = file, init) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  if (init) await page.addInitScript(init);
  await page.goto(url);
  await page.waitForTimeout(900);
  return page;
}
const to = (page, sel, dy = 0) => page.evaluate(([sel, dy]) => { const e = document.querySelector(sel); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + dy, behavior: 'instant' }); }, [sel, dy]);
const cap = async (page, name) => { await page.waitForTimeout(700); shot[name] = await page.screenshot({ type: 'jpeg', quality: 84 }); };

// 桌面 1440
let p = await open(1440, 900);
await cap(p, 'd-hero');
await to(p, '.gui', -40); await cap(p, 'd-gui');
await to(p, '#dijun', 0); await cap(p, 'd-dijun');
await p.click('.hilt'); await cap(p, 'd-toc'); await p.keyboard.press('Escape');
await to(p, '.gg-settle', -520); await p.click('.gg-btns button:nth-child(2)'); await p.click('.gg-add'); await p.click('.gg-add'); await cap(p, 'd-gg-v1');
await p.click('.gg-btns button:nth-child(3)'); await to(p, '.gg-cols', -20); await cap(p, 'd-gg-v2');
await to(p, '.proto', -30); await cap(p, 'd-proto');
await to(p, '.swords', -120); await cap(p, 'd-swords');
await p.close();
// 打开方式：锚点、页尾、中段刷新、iframe
p = await open(1440, 900, file + '#dijun'); await cap(p, 'o-hash-dijun'); await p.close();
p = await open(1440, 900, file + '#jie'); await cap(p, 'o-hash-jie'); await p.close();
p = await open(1440, 900); await p.evaluate(() => window.scrollTo({ top: 11800, behavior: 'instant' })); await p.waitForTimeout(300); await p.reload(); await p.waitForTimeout(900);
console.log('reload scrollY =', await p.evaluate(() => Math.round(scrollY))); await cap(p, 'o-reload-mid'); await p.close();
fs.writeFileSync('.work/frame.html', `<!doctype html><meta charset=utf8><body style="margin:0;background:#334;font:14px sans-serif;color:#fff"><div style="padding:10px">外壳页面 · iframe 内嵌</div><iframe src="../dist/index.html#yuanxing" style="width:1100px;height:760px;border:0;margin:0 20px"></iframe>`);
p = await open(1440, 900, 'file://' + path.join(process.cwd(), '.work/frame.html')); await cap(p, 'o-iframe'); await p.close();
// 无 WebGL
const nogl = () => { HTMLCanvasElement.prototype.getContext = function () { return null; }; };
p = await open(1440, 900, file, nogl); await cap(p, 'n-hero'); await to(p, '#dijun'); await cap(p, 'n-dijun'); await to(p, '.dusk-q', -500); await cap(p, 'n-dusk');
console.log('nogl has-sky =', await p.evaluate(() => document.documentElement.classList.contains('has-sky')));
await p.close();
// 大屏 2560
p = await open(2560, 1440); await cap(p, 'w-hero'); await to(p, '#dijun'); await cap(p, 'w-dijun'); await to(p, '.proto', -40); await cap(p, 'w-proto'); await to(p, '#liu'); await cap(p, 'w-liu'); await p.close();
// 平板 768
p = await open(768, 1024); await cap(p, 't-hero'); await to(p, '.gg-cols', -30); await cap(p, 't-gg'); await to(p, '.wars', -30); await cap(p, 't-wars'); await to(p, '.proto', -30); await cap(p, 't-proto'); await p.close();
// 手机 390
p = await open(390, 844); await cap(p, 'm-hero'); await to(p, '.wars', -20); await cap(p, 'm-wars'); await to(p, '.dj-quote', -200); await cap(p, 'm-quote');
await p.click('.bar-btn'); await cap(p, 'm-toc'); await p.close();
await browser.close();
const sheet = async (names, cols, scale, out) => {
  const metas = await Promise.all(names.map((n) => sharp(shot[n]).metadata()));
  const tw = Math.round(metas[0].width * scale), th = Math.round(metas[0].height * scale);
  const tiles = await Promise.all(names.map((n) => sharp(shot[n]).resize(tw, th).toBuffer()));
  const R = Math.ceil(names.length / cols);
  await sharp({ create: { width: cols * tw + (cols - 1) * 6, height: R * th + (R - 1) * 6, channels: 3, background: '#ff00aa' } })
    .composite(tiles.map((b, k) => ({ input: b, left: (k % cols) * (tw + 6), top: Math.floor(k / cols) * (th + 6) }))).jpeg({ quality: 82 }).toFile('.work/snap/' + out + '.jpg');
};
await sheet(['d-hero', 'd-gui'], 1, 1, 'A1');
await sheet(['d-dijun', 'd-toc', 'd-gg-v1', 'd-gg-v2'], 2, 0.72, 'A2');
await sheet(['d-proto', 'd-swords', 'o-hash-dijun', 'o-hash-jie', 'o-reload-mid', 'o-iframe'], 3, 0.5, 'B');
await sheet(['n-hero', 'n-dijun', 'n-dusk'], 3, 0.5, 'C');
await sheet(['w-hero', 'w-dijun', 'w-proto', 'w-liu'], 2, 0.42, 'D');
await sheet(['t-hero', 't-gg', 't-wars', 't-proto'], 4, 0.62, 'E');
await sheet(['m-hero', 'm-wars', 'm-quote', 'm-toc'], 4, 1, 'F');
