import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { frameBuffer, openPlayer } from './browser.mjs';

const args = process.argv.slice(2);
const value = (key, fallback) => {
  const i = args.indexOf(key);
  return i < 0 ? fallback : args[i + 1];
};
const time = Number(value('--time', '3'));
const width = Number(value('--width', '1920'));
const height = Number(value('--height', '1080'));
const output = value('--output', `tools/qa/shot-${String(time).replace('.', '-')}.jpg`);
if (!Number.isFinite(time) || width <= 0 || height <= 0) throw new Error('Invalid time or size');

const { browser, page } = await openPlayer({ width, height });
try {
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, await frameBuffer(page, time, width, height));
  console.log(`Saved ${output} at ${time.toFixed(2)}s (${width}x${height})`);
} finally { await browser.close(); }