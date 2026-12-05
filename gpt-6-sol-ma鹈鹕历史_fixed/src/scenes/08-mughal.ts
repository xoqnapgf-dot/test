import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, paper, polygon, rect, road, smallHuman, star } from '../kit/draw';
import { smooth } from '../beat/timeline';

function flower(ctx: Ctx, x: number, y: number, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, [0, 23, 0, -21], '#466963', 2);
  for (let i = 0; i < 5; i++) {
    const a = i * (Math.PI * 2 / 5);
    ellipse(ctx, Math.cos(a) * 12, -28 + Math.sin(a) * 12, 6, 9, i % 2 ? '#af5e54' : '#e4aa75', '#895340', 1);
  }
  ellipse(ctx, 0, -28, 4, 4, '#efcf82');
  ctx.restore();
}

function archedDoor(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w * 0.55);
  ctx.quadraticCurveTo(x + w * 0.1, y + 8, x + w * 0.5, y);
  ctx.quadraticCurveTo(x + w * 0.9, y + 8, x + w, y + w * 0.55);
  ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.fillStyle = '#496967'; ctx.fill(); ctx.strokeStyle = '#d1aa67'; ctx.lineWidth = 6; ctx.stroke();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  paper(ctx, '#9c6b62', 808, 350);
  rect(ctx, LEFT + 43, 44, RIGHT - LEFT - 86, 910, '#c9aa77');
  rect(ctx, LEFT + 58, 59, RIGHT - LEFT - 116, 880, '#334c5c');
  rect(ctx, LEFT + 86, 85, RIGHT - LEFT - 172, 824, '#f0ddaf');
  for (let x = LEFT + 75; x < RIGHT - 60; x += 73) {
    flower(ctx, x, 75, 0.49);
    flower(ctx, x, 940, 0.49);
  }
  for (let y = 145; y < 885; y += 80) {
    flower(ctx, LEFT + 67, y, 0.65);
    flower(ctx, RIGHT - 65, y, 0.65);
  }
  rect(ctx, LEFT + 100, 400, RIGHT - LEFT - 200, 430, '#b2c7a1');
  for (let i = 0; i < 5; i++) {
    const x = -222 + i * 345;
    archedDoor(ctx, x, 230, 192, 270);
  }
  polygon(ctx, [300, 822, 350, 432, 650, 432, 720, 822], '#a8c6bf', '#e3d3a6', 4);
  for (let i = 0; i < 15; i++) {
    const y = 460 + i * 24;
    line(ctx, [350 - i * 4, y, 650 + i * 4, y], '#f1e6c6', 1.4, 0.47);
  }
  for (const [x, s] of [[-214, 0.71], [15, 0.6], [1056, 0.73], [1240, 0.58]]) {
    smallHuman(ctx, x + smooth((t - 2) / 0.8) * (x < 0 ? 7 : -7), 680, x < 0 ? '#8b4d4d' : '#3c5d58', s, x < 0 ? 1 : -1);
    ellipse(ctx, x, 618, 17 * s, 12 * s, '#d4ab75');
    star(ctx, x, 616, 1.5, '#fff1bc');
  }
  for (let i = 0; i < 8; i++) {
    const x = -145 + i * 180;
    flower(ctx, x, 515 + (i % 2) * 19, 0.95);
  }
  // A composed bird observer echoes the rider but never steals its silhouette.
  ellipse(ctx, 1163, 501, 18, 14, '#2b6371');
  ellipse(ctx, 1174, 479, 6, 27, '#2b6371');
  for (let i = 0; i < 6; i++) line(ctx, [1163, 493, 1195 + i * 5, 458 + i * 12], i % 2 ? '#3d7c79' : '#beaa72', 3);
  road(ctx, global, 'gold');
  drawRider(ctx, global, { mode: 'mughal' });
}