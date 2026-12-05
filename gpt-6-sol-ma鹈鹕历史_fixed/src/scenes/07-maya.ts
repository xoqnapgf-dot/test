import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, paper, polygon, rect, road } from '../kit/draw';

function glyph(ctx: Ctx, x: number, y: number, n: number) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#332820'; ctx.lineWidth = 3;
  ctx.strokeRect(-25, -26, 50, 52);
  ellipse(ctx, 0, -6, 10 + (n % 3) * 2, 10, n % 2 ? '#994934' : '#dcaa69', '#392c22', 2);
  for (let i = 0; i < (n % 4) + 1; i++) line(ctx, [-16 + i * 9, 12, -14 + i * 9, 18], '#3d2b20', 2.7);
  ctx.restore();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  paper(ctx, '#e6d4ab', 707, 580);
  rect(ctx, LEFT, 100, RIGHT - LEFT, 11, '#a34b32');
  rect(ctx, LEFT, 866, RIGHT - LEFT, 13, '#a34b32');
  for (let x = LEFT + 26; x < RIGHT; x += 80) {
    polygon(ctx, [x, 115, x + 33, 133, x + 66, 115, x + 33, 149], x % 3 ? '#3e4b3d' : '#ac6746');
    ellipse(ctx, x + 33, 853, 4.5, 4.5, '#965035');
  }
  for (let i = 0; i < 3; i++) {
    rect(ctx, -321 + i * 405, 190, 2, 611, '#bfa97e');
    for (let j = 0; j < 5; j++) glyph(ctx, -257 + i * 405, 249 + j * 105, i * 5 + j);
  }
  for (let i = 0; i < 6; i++) glyph(ctx, 905 + (i % 3) * 98, 334 + Math.floor(i / 3) * 105, i + 12);
  // Dots = one and bars = five. The imaginary tally advances once per pedal revolution.
  const count = Math.min(6, Math.floor(t) + 1);
  ctx.fillStyle = '#432d22';
  ctx.font = '600 27px "Noto Serif SC Variable", serif';
  ctx.fillText('踏板圈数', 957, 588);
  const dots = count % 5;
  if (count >= 5) rect(ctx, 947, 657, 148, 15, '#9e4332');
  for (let i = 0; i < dots; i++) ellipse(ctx, 959 + i * 28, 630, 8, 8, '#a14931');
  line(ctx, [943, 691, 1110, 691], '#674331', 3);
  for (let i = 0; i < 6; i++) {
    const x = -90 + i * 174;
    polygon(ctx, [x, 801, x + 18, 780, x + 42, 797, x + 17, 821], '#758165', '#3f4d3b', 2);
  }
  road(ctx, global, 'earth');
  drawRider(ctx, global, { mode: 'rock' });
}