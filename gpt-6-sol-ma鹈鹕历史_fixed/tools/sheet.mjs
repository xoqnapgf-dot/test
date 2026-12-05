import { mkdir, writeFile } from 'node:fs/promises';
import { frameBuffer, openPlayer } from './browser.mjs';

const args = process.argv.slice(2);
const output = args[args.indexOf('--output') + 1] || 'tools/qa/contact-sheet.jpg';
await mkdir('tools/qa/scenes', { recursive: true });
const { browser, page } = await openPlayer({ width: 1800, height: 1000 });
const images = [];
try {
  for (let i = 0; i < 20; i++) {
    const time = 5 + i * 6 + (i === 14 ? 4.35 : i === 19 ? 5.35 : 3.15);
    const path = `tools/qa/scenes/${String(i + 1).padStart(2, '0')}.jpg`;
    const image = await frameBuffer(page, time, 540, 304);
    await writeFile(path, image);
    images.push(image.toString('base64'));
    process.stdout.write(`${i + 1}/20 `);
  }
  const sheet = await page.evaluate(async encoded => {
    const canvas = document.createElement('canvas');
    canvas.width = 2784; canvas.height = 1450;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#19201c'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < encoded.length; i++) {
      const img = new Image(); img.src = `data:image/jpeg;base64,${encoded[i]}`;
      await img.decode();
      const x = 14 + (i % 5) * 554;
      const y = 14 + Math.floor(i / 5) * 356;
      ctx.drawImage(img, x, y, 540, 304);
      ctx.fillStyle = '#d7c9ab'; ctx.font = '20px monospace';
      ctx.fillText(`${String(i + 1).padStart(2, '0')} / 20`, x + 3, y + 331);
    }
    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  }, images);
  await writeFile(output, Buffer.from(sheet, 'base64'));
} finally { await browser.close(); }
console.log();
console.log(`Contact sheet: ${output}`);