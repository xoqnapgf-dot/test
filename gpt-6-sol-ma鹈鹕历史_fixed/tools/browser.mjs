import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer';

export const SITE = 'dist/index.html';

export async function openPlayer({ width = 1920, height = 1080 } = {}) {
  if (!existsSync(SITE)) throw new Error('Build first: npm run build -- --base ./');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(pathToFileURL(resolve(SITE)).href, { waitUntil: 'load', timeout: 90000 });
  await page.waitForFunction(() => Boolean(window.__pelican), { timeout: 90000 });
  await page.evaluate(() => window.__pelican.ready);
  if (errors.length) console.warn('Browser messages:', errors.slice(0, 8));
  return { browser, page, errors };
}

export async function frameBuffer(page, seconds, width = 1920, height = 1080) {
  const data = await page.evaluate((t, w, h) => window.__pelican.frame(t, w, h), seconds, width, height);
  return Buffer.from(data.split(',')[1], 'base64');
}