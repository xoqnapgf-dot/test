// 把 art-src 里的原图处理成页面用图：灰度、把纸面压到纯白（便于 multiply 叠在灰天上）、按显示尺寸压缩
import sharp from 'sharp';
import fs from 'node:fs';
const jobs = [
  // [src, out, extract{left,top,width,height} | null, outWidth]
  ['r1-guisheng.png', 'guisheng.jpg', { left: 324, top: 60, width: 600, height: 750 }, 640],
  ['r1-guixian.png', 'guixian.jpg', { left: 305, top: 132, width: 560, height: 700 }, 640],
  ['r1-guifo.png', 'guifo.jpg', { left: 0, top: 80, width: 832, height: 1040 }, 640],
  ['r1-heier.png', 'heier.jpg', { left: 330, top: 100, width: 584, height: 730 }, 640],
  ['r1-dijun.png', 'dijun.jpg', { left: 500, top: 60, width: 610, height: 762 }, 640],
  ['r1-wuxiang.png', 'wuxiang.jpg', { left: 0, top: 150, width: 832, height: 1040 }, 640],
  ['r1-dijun.png', 'dijun-wide.jpg', null, 1400],
];
for (const [src, out, ex, w] of jobs) {
  let im = sharp('art-src/' + src).grayscale();
  if (ex) im = im.extract(ex);
  // 纸白压到 255：v' = (v-8)*1.10，再限幅
  im = im.linear(1.10, -8).resize({ width: w }).jpeg({ quality: 80, mozjpeg: true });
  await im.toFile('public/images/' + out);
  const { size } = fs.statSync('public/images/' + out);
  const m = await sharp('public/images/' + out).metadata();
  console.log(out, m.width + 'x' + m.height, (size / 1024).toFixed(0) + 'KB');
}
