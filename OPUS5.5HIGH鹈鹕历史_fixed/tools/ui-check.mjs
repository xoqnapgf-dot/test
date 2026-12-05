// 交互页检查：file:// 打开 → 等待加载 → 点击“开始放映” → 播放推进 → 拖动 → 截图（桌面 + 手机）
import puppeteer from 'puppeteer';
import path from 'path';
const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
for (const [w, h, name] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve('dist/index.html'));
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: `shots/ui-${name}-loading.png` });
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some((b) => b.textContent.includes('开始放映')), { timeout: 180000 });
  const btn = (await page.$$('button')).find(async () => true);
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('开始放映')).click());
  await new Promise((r) => setTimeout(r, 3000));
  const t1 = await page.evaluate(() => document.body.innerText.match(/(\d:\d\d\.\d) \//)?.[1]);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.down('Shift'); for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowRight'); await page.keyboard.up('Shift');
  await new Promise((r) => setTimeout(r, 1500));
  const t2 = await page.evaluate(() => document.body.innerText.match(/(\d:\d\d\.\d) \//)?.[1]);
  await page.screenshot({ path: `shots/ui-${name}.png` });
  console.log(name, 'time after 3s:', t1, 'after seek:', t2, 'errors:', errs.slice(0, 5));
  void btn;
}
await browser.close();
