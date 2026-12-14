import type { Frame, Plate } from './sequence';
import type { Materials } from './materials';

// Canvas-only playback uses the same score and positioning on browsers where
// GPU compositing is blocked. Color the grayscale plates just once on load.
function tint(image: HTMLImageElement, color: string, size: number, strength = 1.15) {
  const canvas = document.createElement('canvas');
  canvas.width = image.width * size;
  canvas.height = image.height * size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const stencil = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = stencil.data;
  for (let i = 0; i < pixels.length; i += 4) pixels[i + 3] = pixels[i] * strength - 16;
  ctx.putImageData(stencil, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

function brush(image: HTMLCanvasElement, timing: HTMLImageElement, id: number) {
  const canvas = document.createElement('canvas');
  const size = id === 4 ? 896 : 448;
  const tile = id === 4 ? 512 : 256;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(timing, id === 4 ? 512 : id % 2 * tile, id === 4 ? 0 : (id >> 1) * tile, tile, tile, 0, 0, size, size);
  const order = ctx.getImageData(0, 0, size, size).data;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(image, 0, 0, size, size);
  const original = ctx.getImageData(0, 0, size, size);
  const paint = new ImageData(new Uint8ClampedArray(original.data), size, size);
  return (progress: number) => {
    if (progress >= 1) return image;
    const end = progress * 269;
    for (let i = 0; i < order.length; i += 4) {
      paint.data[i + 3] = original.data[i + 3] * Math.min(1, Math.max(0, (end - order[i]) / 11));
    }
    ctx.putImageData(paint, 0, 0);
    return canvas;
  };
}

function tear(ctx: CanvasRenderingContext2D, { w, h, t, tear }: Frame) {
  const line = Math.min(w, h) / 54;
  const phase = Math.floor(t * 24);
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const y = h * (i / 9 + .04 * Math.sin(i * 5 + phase * 17));
      const upper = y + .11 * w + sign * line;
      ctx.moveTo(0, upper);
      ctx.lineTo(w, upper - .22 * w);
      ctx.lineTo(w, upper - .22 * w + line);
      ctx.lineTo(0, upper + line);
      ctx.closePath();
    }
    ctx.clip();
    const dx = sign * line * 3.6 * tear;
    ctx.drawImage(ctx.canvas, dx, -.22 * dx, w, h);
    ctx.restore();
  }
}

export function canvas2d(ctx: CanvasRenderingContext2D, m: Materials) {
  const red = '#ef180e';
  const black = '#070707';
  const masks = [m.wu, m.fa, m.wu2, m.tian];
  const letters = masks.map((mask, i) => brush(tint(mask, '#f8f4e9', .59), m.timing, i));
  const under = masks.map(mask => tint(mask, black, .033, 4));
  const mark = tint(m.mark, red, .83);
  const trace = brush(mark, m.timing, 4);
  const negative = tint(m.mark, black, .7);
  const drops = tint(m.spatter, red, .72);
  const soot = tint(m.spatter, black, .65);
  const slash = tint(m.slash, red, .84);

  function print(image: CanvasImageSource, pos: Plate, alpha = 1, swap = false) {
    if (alpha <= 0) return;
    const { width: w, height: h, x, y } = pos;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.translate(x, y);
    ctx.rotate(pos.angle);
    if (swap) ctx.transform(0, h, w, 0, 0, 0);
    else ctx.scale(w, h);
    ctx.drawImage(image, -.5, -.5, 1, 1);
    ctx.restore();
  }

  return {
    draw(f: Frame) {
      ctx.setTransform(ctx.canvas.width / f.w, 0, 0, ctx.canvas.height / f.h, 0, 0);
      ctx.fillStyle = black;
      ctx.fillRect(0, 0, f.w, f.h);
      const portrait = f.w < f.h * .98;
      print(m.ground, f.paper, .5, portrait);
      if (f.red) {
        const wash = ctx.createRadialGradient(f.w / 2, f.h / 2, 0, f.w / 2, f.h / 2, .57 * Math.hypot(f.w, f.h));
        wash.addColorStop(0, '#ff2416');
        wash.addColorStop(.64, '#e41408');
        wash.addColorStop(1, '#620800');
        ctx.globalAlpha = .91 * f.red;
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, f.w, f.h);
        ctx.globalAlpha = 1;
      }
      const density = .39 + f.impact * .48 + f.beat * .12;
      print(drops, f.spatter, (1 - f.red) * density, portrait);
      print(soot, f.spatter, f.red * density, portrait);
      if (f.sweep > 0) print(slash, f.slash, .97);
      f.links.forEach(pos => print(m.iron, pos));
      if (f.drawMark < 1) {
        const scale = 1 / (.55 + .35 * f.drawMark);
        print(mark, { ...f.mark, width: f.mark.width * scale, height: f.mark.height * scale }, .38 * (1 - f.drawMark));
        print(mark, f.mark, .19);
      }
      print(trace(f.drawMark), f.mark, 1 - f.red - f.sweep);
      print(negative, f.mark, f.red + f.sweep);
      f.letters.forEach((pos, i) => {
        print(under[i], { ...pos, x: pos.x + 3, y: pos.y + 6 }, .84 * pos.opacity * pos.reveal);
      });
      f.letters.forEach((pos, i) => {
        if (pos.reveal > 0 && pos.opacity > 0) print(letters[i](pos.reveal), pos, pos.opacity);
      });
      if (f.tear > .04) tear(ctx, f);
      for (let i = 0; i < 175; i++) {
        const theta = i * 73.41;
        const depth = i % 17 / 17;
        const x = ((i * .83173 + f.t * (.01 + depth * .041)) % 1) * f.w;
        const y = ((2 + i * .529 - f.t * (.011 + depth * .063)) % 1) * f.h;
        ctx.fillStyle = i % 3 ? '#ff220f' : '#ede9dd';
        ctx.globalAlpha = .39 + .31 * Math.sin(theta + f.t * 1.6);
        ctx.fillRect(x, y, 1 + depth * 2, .8 + Math.cos(theta));
        if (f.impact > .016) {
          const r = .47 + .3 * depth - .29 * f.impact;
          ctx.globalAlpha = f.impact;
          ctx.fillRect((.5 + Math.cos(theta) * r) * f.w, (.46 + Math.sin(theta) * r) * f.h, 1 + depth * 8, 2);
        }
      }
      ctx.globalAlpha = 1;
    },
    dispose() { ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); },
  };
}