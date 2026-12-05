import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, gradient, line, polygon, rect, road, star, vignette } from '../kit/draw';

function palm(ctx: Ctx, x: number, y: number, s: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  polygon(ctx, [-25, 0, 17, 0, -8, -250, -42, -250], '#263956');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI + i * 0.46;
    const dx = Math.cos(a) * 180;
    const dy = Math.sin(a) * 72;
    polygon(ctx, [-26, -247, dx, -247 + dy, dx * 0.73, -225 + dy * 0.62], '#283e5a');
  }
  ctx.restore();
}

function bust(ctx: Ctx, x: number, y: number) {
  ctx.save(); ctx.translate(x, y);
  polygon(ctx, [-104, 138, -89, 80, -52, 38, -40, -19, 55, -19, 70, 54, 110, 79, 129, 138], '#dde4e4', '#8d98b4', 4);
  ellipse(ctx, 7, -73, 70, 92, '#d8dbdf', '#98a1b6', 4);
  polygon(ctx, [-42, -21, 61, -9, 52, 46, -48, 41], '#c8cdd4');
  ellipse(ctx, -53, -145, 40, 52, '#d0d6d9');
  ellipse(ctx, 30, -169, 52, 31, '#d0d6d9');
  line(ctx, [30, -74, 65, -67, 31, -53], '#8791a4', 3);
  line(ctx, [0, -110, 25, -104], '#8992a8', 4);
  for (let i = 0; i < 8; i++) line(ctx, [-46 + i * 10, -148, -35 + i * 12, -168], '#a0a8b8', 3);
  rect(ctx, -118, 131, 251, 32, '#bdc3ca');
  ctx.restore();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  gradient(ctx, '#442c74', '#e6a6c6');
  rect(ctx, LEFT, 0, RIGHT - LEFT, 518, '#6c4c8f');
  for (let i = 0; i < 10; i++) {
    const y = 220 + i * 23;
    line(ctx, [LEFT, y, RIGHT, y], i % 2 ? '#ad78ac' : '#7659a3', 11, 0.19);
  }
  ellipse(ctx, 493, 501, 223, 223, '#f5b2c6');
  for (let i = 0; i < 10; i++) rect(ctx, 268, 429 + i * 23, 452, 8 + i * 0.25, '#77509a');
  rect(ctx, LEFT, 525, RIGHT - LEFT, 475, '#433976');
  const glitch = t > 2.55 && t < 3.5 ? 2.25 + ((t - 2.55) % 0.25) : t;
  for (let i = 0; i <= 21; i++) {
    const x = LEFT + i * 86 - ((glitch * 16) % 86);
    line(ctx, [x, 1000, 502, 526], '#6dd0d6', 1.9, 0.75);
  }
  for (let i = 0; i < 13; i++) {
    const dy = (i / 13) ** 1.92 * 480;
    line(ctx, [LEFT, 526 + dy, RIGHT, 526 + dy], '#68cad1', 2, 0.7);
  }
  palm(ctx, -271, 739, 1.32);
  palm(ctx, 1290, 714, 1.15);
  palm(ctx, 1115, 653, 0.59);
  bust(ctx, 1069, 510);
  for (let i = 0; i < 14; i++) star(ctx, LEFT + (i * 167) % (RIGHT - LEFT), 97 + (i * 71) % 300, 1.5 + (i % 3), '#f3e2eb', 8);
  road(ctx, global, 'light');
  drawRider(ctx, global - t + glitch, { mode: 'vapor' });
  vignette(ctx, 0.23);
}