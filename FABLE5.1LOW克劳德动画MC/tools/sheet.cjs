// Build a contact sheet from tools/frames/*.png -> tools/sheet.jpg
// Optional QA tooling: npm i -D sharp  (see tools/README.md)
let sharp;
try { sharp = require('sharp'); } catch {
  console.error('[sheet] sharp is not installed. Optional QA tooling — install with: npm i -D sharp');
  process.exit(1);
}
const fs = require('fs'); const path = require('path');
(async () => {
  const dir = path.join(__dirname, 'frames');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).sort();
  const cols = Number(process.env.COLS || 3), tw = 640, th = 360;
  const rows = Math.ceil(files.length / cols);
  const comps = [];
  for (let i = 0; i < files.length; i++) {
    const buf = await sharp(path.join(dir, files[i])).resize(tw, th).toBuffer();
    comps.push({ input: buf, left: (i % cols) * tw, top: Math.floor(i / cols) * th });
  }
  await sharp({ create: { width: cols * tw, height: rows * th, channels: 3, background: '#000' } }).composite(comps).jpeg({ quality: 85 }).toFile(path.join(__dirname, process.env.OUT || 'sheet.jpg'));
  console.log('sheet', files.join(' '));
})();
