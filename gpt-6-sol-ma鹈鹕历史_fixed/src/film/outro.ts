import { drawRider } from '../rig/pelican';
import { SCENES, clamp, smooth } from '../beat/timeline';
import { Ctx, LEFT, RIGHT, ellipse, line, paper, rect, vignette } from '../kit/draw';
import { scenes } from '../scenes';

const TILE_W = 300;
const TILE_H = 210;
const GRID_X = -296;
const GRID_Y = 148;
const CELL_W = 214;
const CELL_H = 198;
const GAP_X = 14;
const GAP_Y = 19;
let tiles: HTMLCanvasElement[] | null = null;

function ensureTiles() {
  if (tiles || typeof document === 'undefined') return;
  tiles = scenes.map((scene, i) => {
    const canvas = document.createElement('canvas');
    canvas.width = TILE_W; canvas.height = TILE_H;
    const c = canvas.getContext('2d', { alpha: false });
    if (c) {
      c.setTransform(TILE_W / 1800, 0, 0, TILE_H / 1000, 400 * TILE_W / 1800, 0);
      const local = i === 14 ? 4.3 : i === 19 ? 5.4 : 3.45;
      scene.renderAt(c, local, 5 + i * 6 + local);
    }
    return canvas;
  });
}

function pressRoom(ctx: Ctx, x: number, y: number, t: number, global: number) {
  ctx.save(); ctx.translate(x, y);
  rect(ctx, 0, 0, CELL_W, CELL_H, '#e3ded1');
  rect(ctx, 9, 9, CELL_W - 18, 141, '#d5d2c6');
  for (let i = 0; i < 6; i++) line(ctx, [22 + i * 34, 10, 22 + i * 34, 146], '#b8b9ad', 1, 0.56);
  if (t > 10.7 && t < 11.18) {
    const progress = clamp((t - 10.7) / 0.48);
    drawRider(ctx, global, { mode: 'code', x: 252 - progress * 350, y: 200, scale: 0.26 });
  }
  // Chair is layered in front of the fleeting rider; the seat is empty again at the final hold.
  rect(ctx, 66, 58, 86, 89, '#383d3b');
  ctx.beginPath(); ctx.roundRect(58, 53, 101, 76, 25); ctx.fillStyle = '#444844'; ctx.fill();
  rect(ctx, 76, 117, 66, 6, '#222b29');
  rect(ctx, 101, 124, 8, 33, '#252b29');
  rect(ctx, 5, 139, CELL_W - 10, 48, '#765e4e');
  rect(ctx, 5, 138, CELL_W - 10, 8, '#ab8b70');
  for (let i = 0; i < 5; i++) {
    const mx = 28 + i * 38;
    line(ctx, [mx, 139, mx - 4, 107], '#282c2a', 2.1);
    ellipse(ctx, mx - 4, 104, 9, 4, '#414744');
  }
  rect(ctx, 67, 153, 82, 20, '#ece1c8');
  ctx.fillStyle = '#39332f'; ctx.font = '600 10px "Noto Serif SC Variable", serif';
  ctx.textAlign = 'center'; ctx.fillText('鹈鹕（本人）', 108, 167);
  ctx.restore();
}

export function renderOutro(ctx: Ctx, t: number, global: number) {
  ensureTiles();
  paper(ctx, '#d7d1c3', 999, 270);
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, 'rgba(43,44,42,.12)');
  rect(ctx, LEFT, 0, RIGHT - LEFT, 91, '#312f2c');
  ctx.fillStyle = '#e7decc'; ctx.font = '18px Georgia, serif';
  ctx.fillText('THE PELICAN TEST   /   THE COMPLETE EXHIBITION', -293, 56);

  const push = smooth((t - 3.65) / 4.12);
  const zoom = 1 + push * 2.38;
  const targetX = GRID_X + 6 * (CELL_W + GAP_X) + CELL_W / 2;
  const targetY = GRID_Y + 2 * (CELL_H + GAP_Y) + CELL_H / 2;
  ctx.save();
  ctx.translate(push * (500 - targetX * zoom), push * (459 - targetY * zoom));
  ctx.scale(zoom, zoom);
  for (let i = 0; i < 21; i++) {
    const col = i % 7;
    const row = Math.floor(i / 7);
    const x = GRID_X + col * (CELL_W + GAP_X);
    const y = GRID_Y + row * (CELL_H + GAP_Y);
    ctx.save();
    ctx.shadowColor = 'rgba(45,33,23,.28)'; ctx.shadowBlur = 7; ctx.shadowOffsetY = 5;
    rect(ctx, x - 5, y - 5, CELL_W + 10, CELL_H + 10, '#a18d6d');
    ctx.restore();
    rect(ctx, x, y, CELL_W, CELL_H, '#ede4d2');
    if (i < 20 && tiles) {
      ctx.save(); ctx.beginPath(); ctx.rect(x + 6, y + 6, CELL_W - 12, CELL_H - 27); ctx.clip();
      ctx.drawImage(tiles[i], x + 6, y + 6, CELL_W - 12, CELL_H - 27);
      ctx.restore();
      rect(ctx, x + 4, y + CELL_H - 20, CELL_W - 8, 17, '#eee8da');
      ctx.fillStyle = '#5c534a'; ctx.font = '10px "Noto Sans SC Variable", sans-serif';
      ctx.fillText(`${String(i + 1).padStart(2, '0')}  ${SCENES[i].chinese}`, x + 10, y + CELL_H - 8);
    } else {
      pressRoom(ctx, x, y, t, global);
    }
  }
  ctx.restore();

  // Flashbulbs are tied to the push beats, not a permanent screen effect.
  const flash = [4, 6, 8].reduce((a, b) => Math.max(a, Math.exp(-Math.max(0, t - b) * 16) * (t >= b ? 1 : 0)), 0);
  if (flash > 0.018) rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, `rgba(255,250,231,${flash * 0.68})`);
  ctx.save();
  ctx.textAlign = 'center'; ctx.fillStyle = '#292b29';
  ctx.font = '600 40px "Noto Serif SC Variable", serif';
  if (t < 4.35) {
    ctx.globalAlpha = smooth(t / 0.62) * (1 - smooth((t - 3.8) / 0.55));
    ctx.fillText('截至目前，人类共提交了 20 份答卷。', 500, 904);
  } else if (t > 7.25) {
    ctx.globalAlpha = smooth((t - 7.25) / 0.8);
    ctx.fillText('鹈鹕本人对此尚未发表评论。', 500, 904);
  }
  ctx.restore();
  vignette(ctx, 0.16);
}