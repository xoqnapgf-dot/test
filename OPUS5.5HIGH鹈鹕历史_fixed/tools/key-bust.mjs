// 绿幕抠像：assets-src/bust_raw.png -> src/assets/bust.png（透明，宽 560）
import sharp from 'sharp';
const { data, info } = await sharp('assets-src/bust_raw.png').resize({ width: 560 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 4);
for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
  let r = data[i], g = data[i + 1], b = data[i + 2];
  const m = Math.max(r, b), d = g - m;
  const a = d > 60 ? 0 : d > 15 ? Math.round((255 * (60 - d)) / 45) : 255;
  if (g > m) g = m + ((g - m) >> 2);
  out[j] = r; out[j + 1] = g; out[j + 2] = b; out[j + 3] = a;
}
await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9, palette: false }).toFile('src/assets/bust.png');
console.log('ok', info.width, info.height);
