import { mkdir, writeFile } from 'node:fs/promises';
import { frameBuffer, openPlayer } from './browser.mjs';

await mkdir('tools/qa', { recursive: true });
const { browser, page, errors } = await openPlayer({ width: 1440, height: 900 });
const results = [];
try {
  for (const [name, viewport, time] of [
    ['desktop', { width: 1440, height: 900 }, 0],
    ['desktop-playing', { width: 1440, height: 900 }, 61],
    ['mobile', { width: 390, height: 844, isMobile: true }, 0],
    ['mobile-film', { width: 390, height: 844, isMobile: true }, 113],
    ['tablet', { width: 820, height: 1000 }, 54],
  ]) {
    await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
    await page.waitForFunction(() => Boolean(window.__pelican), { timeout: 90000 });
    await page.evaluate(() => window.__pelican.ready);
    await page.evaluate(t => window.__pelican.setTime(t), time);
    await new Promise(resolve => setTimeout(resolve, 125));
    await page.screenshot({ path: `tools/qa/${name}.png`, fullPage: true });
    const metrics = await page.evaluate(() => {
      const canvas = document.querySelector('.film-canvas').getBoundingClientRect();
      const header = document.querySelector('.site-header').getBoundingClientRect();
      const controls = document.querySelector('.transport-main').getBoundingClientRect();
      return {
        viewport: window.innerWidth, scrollWidth: document.documentElement.scrollWidth,
        stage: [Math.round(canvas.width), Math.round(canvas.height)],
        headerBottom: Math.round(header.bottom), controlsTop: Math.round(controls.top),
        current: document.querySelector('.scene-name').textContent,
      };
    });
    results.push({ name, time, ...metrics });
  }
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.waitForFunction(() => Boolean(window.__pelican), { timeout: 90000 });
  await page.evaluate(() => window.__pelican.ready);
  await page.$eval('.text-button', button => button.click());
  const count = await page.$$eval('.chapter-link', buttons => buttons.length);
  if (count !== 20) throw new Error(`Expected 20 chapter controls, found ${count}`);
  await page.$$eval('.chapter-link', buttons => buttons[19].click());
  const chapter = await page.$eval('.scene-name', element => element.textContent);
  if (!chapter.includes('代码美学')) throw new Error(`Chapter seek failed: ${chapter}`);
  const start = await page.evaluate(() => window.__pelican.getTime());
  await page.$eval('.play-button', button => button.click());
  await page.waitForFunction(() => window.__pelican.getTime() > 120.5, { timeout: 30000 });
  await page.$eval('.play-button', button => button.click());
  const end = await page.evaluate(() => window.__pelican.getTime());
  if (end <= start) throw new Error('Audio-synchronized playback did not advance.');
  results.push({ name: 'interactions', chapters: count, playedFrom: start, pausedAt: end });
  for (const time of [0.05, 4.99, 5, 10.98, 11, 34, 88.94, 89, 89.07, 119, 124.99, 125, 136.95]) {
    const image = await frameBuffer(page, time, 960, 540);
    if (image.length < 7000) throw new Error(`Suspiciously empty frame at ${time}`);
    results.push({ name: 'frame', time, bytes: image.length });
  }
  await writeFile('tools/qa/report.json', JSON.stringify({ results, errors }, null, 2) + '\n');
  console.log(JSON.stringify({ results, errors }, null, 2));
  if (errors.length) throw new Error(`Browser emitted ${errors.length} console/page error(s).`);
  if (results.some(row => row.viewport && row.scrollWidth > row.viewport)) throw new Error('Horizontal overflow detected.');
} finally { await browser.close(); }