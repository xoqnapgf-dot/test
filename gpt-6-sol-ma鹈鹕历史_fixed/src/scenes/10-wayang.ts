import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, paper, polygon, rect, road, star, vignette } from '../kit/draw';

export function renderAt(ctx: Ctx, t: number, global: number) {
  paper(ctx, '#d9b77e', 1010, 440);
  const glow = ctx.createRadialGradient(475, 495, 50, 475, 495, 750);
  glow.addColorStop(0, 'rgba(255,237,174,.78)'); glow.addColorStop(1, 'rgba(81,41,19,.08)');
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, glow as unknown as string);
  rect(ctx, LEFT, 0, RIGHT - LEFT, 65, '#553323');
  rect(ctx, LEFT, 905, RIGHT - LEFT, 95, '#553323');
  for (let x = LEFT + 35; x < RIGHT; x += 81) {
    polygon(ctx, [x, 61, x + 35, 104, x + 70, 61, x + 35, 82], '#a16736', '#3c261e', 2);
    polygon(ctx, [x, 905, x + 35, 865, x + 70, 905, x + 35, 888], '#a16736', '#3c261e', 2);
    star(ctx, x + 35, 926, 3, '#d7a757');
  }
  for (let i = 0; i < 9; i++) {
    const x = -329 + i * 224;
    line(ctx, [x, 729, x, 470], '#6a4029', 2.8, 0.72);
    ellipse(ctx, x, 437, 6, 23, '#3b271f');
    polygon(ctx, [x - 18, 486, x + 9, 476, x + 22, 630, x, 684, x - 19, 624], '#564027', '#c1914d', 2);
    for (let j = 0; j < 4; j++) ellipse(ctx, x - 7 + j * 7, 531 + j * 27, 2, 2, '#e1b776');
  }
  // Projected hand and central rod make the mechanical trick visible.
  line(ctx, [524, 917, 477, 683], '#3e2a20', 6);
  ellipse(ctx, 535, 942, 59, 21, '#65492d');
  const stepped = Math.floor(global * 10) / 10;
  road(ctx, global, 'gold');
  drawRider(ctx, stepped, { mode: 'wayang' });
  vignette(ctx, 0.35 + Math.sin(t * 2) * 0.015);
}