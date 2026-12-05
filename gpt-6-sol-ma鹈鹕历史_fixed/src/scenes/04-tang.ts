import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, dryStroke, ellipse, inkGround, line, road, wash } from '../kit/draw';

export function renderAt(ctx: Ctx, t: number, global: number) {
  inkGround(ctx, 404);
  wash(ctx, 1020, 358, 525, 185, '#7d8278', 0.11);
  // A figure-drawing rhythm of thick-to-thin strokes, deliberately unlike the rubbing.
  for (let i = 0; i < 13; i++) {
    const wave = Math.sin(t * 1.9 + i * 0.54) * 16;
    const y = 259 + i * 26;
    dryStroke(ctx, [690 + i * 5, y, 820 + wave, y - 26, 970 + wave * 0.6, y - 8, 1260, y - 53], '#45514d', i % 3 === 0 ? 3.5 : 1.5, i + 410, 0.34);
  }
  for (let i = 0; i < 15; i++) {
    const x = LEFT + i * 145;
    dryStroke(ctx, [x, 835, x + 26, 792, x + 47, 831], '#4f5d56', i % 3 === 0 ? 4 : 2, 460 + i, 0.42);
  }
  ctx.save(); ctx.strokeStyle = '#343c35'; ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const x = 815 + i * 83;
    ctx.beginPath(); ctx.moveTo(x, 665); ctx.quadraticCurveTo(x + 11, 575, x + 26, 537); ctx.stroke();
    ellipse(ctx, x + 25, 535, 13, 5, '#4c584c');
  }
  ctx.restore();
  line(ctx, [LEFT, 649, -60, 663, 269, 649, 500, 662, 750, 657, RIGHT, 652], '#70786c', 2, 0.34);
  road(ctx, global, 'ink');
  drawRider(ctx, global, { mode: 'ink' });
  for (let i = 0; i < 15; i++) {
    const x = 342 + i * 25 + Math.sin(t * 1.8 + i) * 8;
    const y = 471 - i * 12 - Math.cos(t + i) * 7;
    dryStroke(ctx, [x, y, x - 17, y + 7, x - 22, y + 19], '#3c4039', i % 3 === 0 ? 2 : 1, 520 + i, 0.45);
  }
}