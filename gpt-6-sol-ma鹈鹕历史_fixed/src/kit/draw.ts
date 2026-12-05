import { clamp, smooth } from '../beat/timeline';

export type Ctx = CanvasRenderingContext2D;
export const LEFT = -400;
export const RIGHT = 1400;
export const WIDTH = RIGHT - LEFT;
export const ROAD_Y = 713;
export const TAU = Math.PI * 2;

export function hash(n: number): number {
  let x = Math.floor(n) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967295;
}

export function range(seed: number, min: number, max: number) {
  return min + hash(seed) * (max - min);
}

export function rect(ctx: Ctx, x: number, y: number, w: number, h: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function line(ctx: Ctx, coords: number[], color: string, width = 2, alpha = 1) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1]);
  ctx.stroke();
  ctx.restore();
}

export function polygon(ctx: Ctx, coords: number[], fill: string, stroke?: string, sw = 1) {
  ctx.beginPath();
  ctx.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    ctx.stroke();
  }
}

export function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string, stroke?: string, sw = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = sw;
    ctx.stroke();
  }
}

export function gradient(ctx: Ctx, top: string, bottom: string, y0 = 0, y1 = 1000) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  rect(ctx, LEFT, 0, WIDTH, 1000, g as unknown as string);
}

export function paper(ctx: Ctx, base: string, seed: number, density = 450) {
  rect(ctx, LEFT, 0, WIDTH, 1000, base);
  ctx.save();
  for (let i = 0; i < density; i++) {
    const x = LEFT + hash(seed * 1039 + i * 19) * WIDTH;
    const y = hash(seed * 661 + i * 47) * 1000;
    const size = 0.6 + hash(i * 17 + seed) * 3.4;
    ctx.fillStyle = hash(i * 73 + seed) > 0.43 ? 'rgba(91,65,36,.065)' : 'rgba(255,255,249,.12)';
    ctx.fillRect(x, y, size * 1.9, size * 0.45);
  }
  ctx.restore();
}

export function grain(ctx: Ctx, seed: number, color: string, amount = 190) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < amount; i++) {
    const x = LEFT + hash(seed * 317 + i * 73) * WIDTH;
    const y = hash(seed * 787 + i * 131) * 1000;
    ctx.fillRect(x, y, 0.8 + 3 * hash(i * 11 + seed), 0.7 + hash(i * 23));
  }
  ctx.restore();
}

export function wash(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string, alpha = 0.25) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(0.55, color);
  g.addColorStop(1, 'transparent');
  ctx.globalAlpha = alpha;
  ellipse(ctx, 0, 0, 1, 1, g as unknown as string);
  ctx.restore();
}

// Repeated translucent strands leave controlled broken pigment instead of a uniform vector outline.
export function dryStroke(ctx: Ctx, points: number[], color: string, weight: number, seed: number, opacity = 1) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let layer = 0; layer < 4; layer++) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = opacity * (layer === 0 ? 0.48 : 0.13);
    ctx.lineWidth = Math.max(0.55, weight * (layer === 0 ? 0.74 : 0.26));
    ctx.beginPath();
    ctx.moveTo(points[0] + range(seed + layer * 7, -2, 2), points[1]);
    for (let i = 2; i < points.length; i += 2) {
      const jitter = range(seed + layer * 71 + i * 7, -weight * 0.38, weight * 0.38);
      if (layer > 1 && hash(seed * 5 + i + layer) < 0.13) ctx.moveTo(points[i] + jitter, points[i + 1]);
      else ctx.lineTo(points[i] + jitter, points[i + 1] + jitter * 0.4);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function inkGround(ctx: Ctx, seed: number, darkness = 0) {
  paper(ctx, darkness ? '#211f1b' : '#eee9dc', seed, 700);
  if (!darkness) {
    for (let i = 0; i < 11; i++) wash(ctx, range(seed + i * 17, LEFT, RIGHT), range(seed * 4 + i * 29, 90, 830), 90, 45, '#746e60', 0.035);
  }
}

export function mountain(ctx: Ctx, offsetX: number, peaks: number[], fill: string, baseline = 704, stroke?: string) {
  ctx.beginPath();
  ctx.moveTo(LEFT + offsetX, baseline);
  for (let i = 0; i < peaks.length; i += 2) ctx.lineTo(peaks[i] + offsetX, peaks[i + 1]);
  ctx.lineTo(RIGHT + offsetX, baseline);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

export function road(ctx: Ctx, global: number, style: 'stone' | 'ink' | 'earth' | 'gold' | 'wood' | 'light' | 'pixel' | 'screen' = 'earth', y = ROAD_Y) {
  const colors = {
    stone: ['#292620', '#e2d5bb'], ink: ['#4a4a40', '#978e79'], earth: ['#614a35', '#e2b476'],
    gold: ['#6f543b', '#d8b878'], wood: ['#163451', '#f5d9ae'], light: ['#79ffb0', '#2e7354'],
    pixel: ['#382750', '#edc468'], screen: ['#829398', '#e9f0e9'],
  }[style];
  const top = (x: number) => y + 2.4 * Math.sin(x * 0.013 + global * 0.6);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = LEFT; x <= RIGHT + 8; x += 12) {
    if (x === LEFT) ctx.moveTo(x, top(x)); else ctx.lineTo(x, top(x));
  }
  ctx.strokeStyle = colors[0];
  ctx.lineWidth = style === 'ink' ? 13 : 27;
  ctx.stroke();
  ctx.strokeStyle = colors[1];
  ctx.lineWidth = style === 'ink' ? 2.5 : 3;
  ctx.globalAlpha = style === 'light' ? 0.7 : 0.48;
  ctx.stroke();
  if (style !== 'ink') {
    const shift = ((global * 155) % 120 + 120) % 120;
    ctx.globalAlpha = style === 'screen' ? 0.5 : 0.28;
    for (let x = LEFT - 120; x < RIGHT + 120; x += 120) {
      line(ctx, [x - shift, y + 16, x + 25 - shift, y + 16], colors[1], style === 'pixel' ? 5 : 2);
    }
  }
  ctx.restore();
}

export function smallHuman(ctx: Ctx, x: number, y: number, color: string, scale = 1, facing = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * facing, scale);
  ellipse(ctx, 0, -55, 9, 12, color);
  polygon(ctx, [-12, -40, 10, -40, 16, -3, -13, -3], color);
  line(ctx, [-8, -4, -15, 26, -22, 29], color, 5);
  line(ctx, [8, -4, 18, 29], color, 5);
  line(ctx, [-8, -36, -27, -20], color, 5);
  line(ctx, [9, -37, 24, -17], color, 5);
  ctx.restore();
}

export function star(ctx: Ctx, x: number, y: number, r: number, color: string, glow = 0) {
  ctx.save();
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
  ellipse(ctx, x, y, r, r, color);
  line(ctx, [x - r * 3.3, y, x + r * 3.3, y], color, Math.max(0.8, r * 0.22), 0.65);
  line(ctx, [x, y - r * 3.3, x, y + r * 3.3], color, Math.max(0.8, r * 0.22), 0.65);
  ctx.restore();
}

export function vignette(ctx: Ctx, strength = 0.3) {
  ctx.save();
  const g = ctx.createRadialGradient(500, 490, 160, 500, 490, 1080);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${clamp(strength, 0, 1)})`);
  rect(ctx, LEFT, 0, WIDTH, 1000, g as unknown as string);
  ctx.restore();
}

export function reveal(ctx: Ctx, value: number, x: number, y: number, w: number, h: number, draw: () => void) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w * smooth(value), h);
  ctx.clip();
  draw();
  ctx.restore();
}