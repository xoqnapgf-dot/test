// 字体子集化 + base64 内联。
// 用法：先 npm run build，再 node tools/build-fonts.mjs，再 npm run build。
// 需要：.work/fonts/NotoSerifSC.ttf（google/fonts, OFL）、.work/fonts/ZhuqueFangsong-Regular.ttf（TrionesType/zhuque, OFL）、pyftsubset、playwright。
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('file://' + path.join(root, 'dist/index.html'));
await page.waitForSelector('#jie');
// 把会动态出现的文字也点出来：功过格三种结算状态
const texts = await page.evaluate(async () => {
  const out = { all: '', fang: '' };
  const grab = () => {
    out.all += document.documentElement.textContent + document.title;
    out.fang += Array.from(document.querySelectorAll('q.yw')).map((e) => e.textContent).join('');
    for (const el of document.querySelectorAll('[title],[aria-label],[alt]'))
      out.all += (el.getAttribute('title') || '') + (el.getAttribute('aria-label') || '') + (el.getAttribute('alt') || '');
  };
  grab();
  const btns = Array.from(document.querySelectorAll('.gg-btns button'));
  btns[1].click(); await new Promise((r) => setTimeout(r, 50)); grab();
  for (let i = 0; i < 3; i++) { const a = document.querySelector('.gg-add:not(.ghost)'); if (a) { a.click(); await new Promise((r) => setTimeout(r, 50)); grab(); } }
  btns[2].click(); await new Promise((r) => setTimeout(r, 50)); grab();
  return out;
});
await browser.close();
const safe = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~' +
  '「」『』“”‘’——……·、。，；：？！（）《》〔〕〈〉％＋→←↑↓－—–　零一二三四五六七八九十百千万两壹贰叁肆伍陆柒捌玖拾Śī';
const uniq = (s) => Array.from(new Set(Array.from(s))).filter((c) => c >= ' ').sort().join('');
const all = uniq(texts.all + safe);
const fang = uniq(texts.fang + '「」，。？！——……；：、' );
fs.mkdirSync('.work', { recursive: true });
fs.writeFileSync('.work/chars-nsc.txt', all);
fs.writeFileSync('.work/chars-zqf.txt', fang);
console.log('NSC chars:', Array.from(all).length, ' ZQF chars:', Array.from(fang).length);
const sub = (src, txt, out) =>
  execFileSync('pyftsubset', [src, '--text-file=' + txt, '--output-file=' + out, '--layout-features=*', '--no-hinting', '--desubroutinize', '--notdef-outline', '--name-IDs=1,2']);
// 思源宋体：先子集，再把字重轴收到 400–900（页面只用 400/600/700/900），再压成 woff2
sub('.work/fonts/NotoSerifSC.ttf', '.work/chars-nsc.txt', '.work/nsc-sub.ttf');
execFileSync('fonttools', ['varLib.instancer', '.work/nsc-sub.ttf', 'wght=400:900', '-o', '.work/nsc-var.ttf']);
execFileSync('pyftsubset', ['.work/nsc-var.ttf', '--unicodes=*', '--flavor=woff2', '--output-file=.work/nsc.woff2', '--layout-features=*', '--no-hinting', '--name-IDs=1,2']);
execFileSync('pyftsubset', ['.work/fonts/ZhuqueFangsong-Regular.ttf', '--text-file=.work/chars-zqf.txt', '--flavor=woff2', '--output-file=.work/zqf.woff2', '--layout-features=*', '--no-hinting', '--desubroutinize', '--name-IDs=1,2']);
const b64 = (f) => fs.readFileSync(f).toString('base64');
const css = `/* 由 tools/build-fonts.mjs 生成，勿手改。
   NSC = Noto Serif SC（思源宋体，可变字重 400–900，SIL OFL 1.1），按本页用字子集化；
   ZQF = 朱雀仿宋 Zhuque Fangsong v0.212（SIL OFL 1.1），只含原文引语用字。
   字体以 base64 写在样式里：导出或双击打开时不依赖任何外部字体文件。 */
@font-face{font-family:"NSC";font-style:normal;font-weight:400 900;font-display:block;src:url(data:font/woff2;base64,${b64('.work/nsc.woff2')}) format("woff2");}
@font-face{font-family:"ZQF";font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${b64('.work/zqf.woff2')}) format("woff2");}
`;
fs.writeFileSync('src/fonts.css', css);
for (const f of ['.work/nsc.woff2', '.work/zqf.woff2']) console.log(f, (fs.statSync(f).size / 1024).toFixed(0) + 'KB');
