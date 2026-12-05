// 自查：横向滚动、控制台报错、失败请求、图片、字体、最小字号、缺字；并导出全部原文引语供人工对照。
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const url = process.argv[2] || 'file://' + path.join(process.cwd(), 'dist/index.html');
const widths = [[360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [w, h] of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const errs = [], fails = [];
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('requestfailed', (r) => fails.push(r.url()));
  page.on('response', (r) => { if (r.status() >= 400) fails.push(r.status() + ' ' + r.url()); });
  await page.goto(url);
  await page.waitForSelector('#jie');
  await page.evaluate(() => document.fonts.ready);
  // 滚一遍让懒加载图片出现
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += h) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(40); }
  await page.waitForTimeout(300);
  const r = await page.evaluate(() => {
    const de = document.documentElement;
    const over = [];
    for (const el of document.querySelectorAll('main *')) {
      const b = el.getBoundingClientRect();
      if (b.width && (b.right > innerWidth + 1 || b.left < -1)) over.push(el.tagName + '.' + String(el.className).slice(0, 30) + ' ' + Math.round(b.left) + '→' + Math.round(b.right));
    }
    const small = new Map();
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = tw.nextNode())) {
      const t = n.textContent.trim();
      if (!t) continue;
      const el = n.parentElement;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const fsz = parseFloat(cs.fontSize);
      if (fsz < 12.9) small.set(el.className + '|' + fsz, t.slice(0, 12));
    }
    const imgs = Array.from(document.images).map((i) => i.getAttribute('src') + ':' + (i.complete && i.naturalWidth > 0 ? 'ok' : 'BROKEN'));
    return {
      scrollW: de.scrollWidth, innerW: innerWidth, height: de.scrollHeight,
      over: over.slice(0, 8), small: Array.from(small.entries()).slice(0, 10),
      imgs: imgs.filter((s) => !s.endsWith('ok')), nimg: imgs.length,
      fontNSC: document.fonts.check('900 20px NSC', '无光明昼认账'), fontZQF: document.fonts.check('20px ZQF', '认账，但不认罪'),
      sky: de.classList.contains('has-sky'),
      rail: getComputedStyle(document.querySelector('.rail')).display, bar: getComputedStyle(document.querySelector('.bar')).display,
    };
  });
  console.log(`[${w}x${h}] hscroll=${r.scrollW > r.innerW ? 'YES ' + r.scrollW : 'no'} height=${r.height} imgs=${r.nimg} broken=${r.imgs.length} NSC=${r.fontNSC} ZQF=${r.fontZQF} sky=${r.sky} rail=${r.rail} bar=${r.bar} errors=${errs.length} failed=${fails.length}`);
  if (r.over.length) console.log('   overflow:', r.over.join(' | '));
  if (r.small.length) console.log('   <13px:', JSON.stringify(r.small));
  if (errs.length) console.log('   errors:', errs.slice(0, 3).join(' | '));
  if (fails.length) console.log('   failed:', fails.slice(0, 3).join(' | '));
  if (w === 1440) {
    const qs = await page.evaluate(() => Array.from(new Set(Array.from(document.querySelectorAll('q.yw')).map((e) => e.textContent))));
    fs.writeFileSync('.work/quotes.txt', qs.join('\n'));
    console.log('   quotes dumped:', qs.length);
  }
  await page.close();
}
await browser.close();
