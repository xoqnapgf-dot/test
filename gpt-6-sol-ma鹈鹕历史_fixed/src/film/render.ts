import { FILM_LENGTH, INTRO, SCENE_LENGTH, SCENES, clamp, locate, smooth } from '../beat/timeline';
import { Ctx, LEFT, RIGHT, rect, line, star } from '../kit/draw';
import { inkTexture } from '../kit/brush';
import { drawRider } from '../rig/pelican';
import { renderIntro } from './intro';
import { renderOutro } from './outro';
import { scenes } from '../scenes';

const INK_SCENES = new Set([2, 3, 4, 5, 8]);

function scene(ctx: Ctx, index: number, local: number, global: number) {
  if (index < 0) renderIntro(ctx, clamp(global, 0, INTRO));
  else if (index >= scenes.length) renderOutro(ctx, clamp(global - INTRO - SCENE_LENGTH * 20, 0, 12), global);
  else {
    scenes[index].renderAt(ctx, clamp(local, 0, SCENE_LENGTH), global);
    const texture = inkTexture();
    if (texture && INK_SCENES.has(index)) {
      ctx.save();
      ctx.globalAlpha = index === 8 ? 0.08 : 0.13;
      ctx.globalCompositeOperation = 'multiply';
      for (let x = LEFT; x < RIGHT; x += 502) {
        for (let y = 0; y < 1000; y += 504) ctx.drawImage(texture, x, y, 505, 505);
      }
      ctx.restore();
    }
  }
}

function titleCard(ctx: Ctx, index: number, local: number) {
  const data = SCENES[index];
  const opacity = smooth(local / 0.38) * (1 - smooth((local - 5.35) / 0.44));
  if (opacity <= 0) return;
  ctx.save(); ctx.globalAlpha = opacity;
  const mono = index === 14 || index === 15 || index === 19;
  const sans = index === 16 || index === 18;
  const face = mono ? 'monospace' : sans ? '"Noto Sans SC Variable", sans-serif' : '"Noto Serif SC Variable", serif';
  ctx.fillStyle = data.ink;
  ctx.strokeStyle = data.ink;
  ctx.shadowColor = index === 11 || index === 12 || index === 15 || index === 17 ? 'rgba(15,20,25,.65)' : 'transparent';
  ctx.shadowBlur = 8;
  ctx.textAlign = 'left';
  ctx.font = `${mono ? '600' : '700'} ${data.chinese.length > 8 ? 42 : 50}px ${face}`;
  ctx.fillText(data.chinese, -272, 195);
  ctx.shadowBlur = 0;
  ctx.font = `${mono ? '20px monospace' : '21px Georgia, serif'}`;
  ctx.fillText(data.english, -267, 234);
  ctx.font = '22px "Noto Sans SC Variable", sans-serif';
  ctx.fillText(data.era, -267, 270);
  line(ctx, [-270, 290, -154, 290], data.tint, 2.6);
  ctx.font = '16px monospace';
  ctx.fillText(`${String(data.id).padStart(2, '0')} / 20`, -267, 322);
  ctx.restore();
}

function portal(ctx: Ctx, edge: number, nextIndex: number, intensity: number, global: number) {
  const tint = nextIndex < 20 ? SCENES[nextIndex].tint : '#b8a680';
  ctx.save();
  ctx.shadowColor = 'rgba(19,16,12,.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetX = -12;
  rect(ctx, edge - 18, 57, 38, 873, tint);
  ctx.shadowBlur = 0; ctx.shadowOffsetX = 0;
  rect(ctx, edge - 18, 57, 7, 873, 'rgba(255,241,199,.37)');
  rect(ctx, edge + 9, 57, 5, 873, 'rgba(31,27,24,.34)');
  rect(ctx, edge - 18, 58, RIGHT - edge + 40, 17, tint);
  rect(ctx, edge - 18, 913, RIGHT - edge + 40, 15, tint);
  for (let y = 115; y < 891; y += 85) {
    star(ctx, edge + 1, y, 2.7, 'rgba(255,245,217,.62)');
  }
  for (let i = 0; i < 5; i++) {
    const x = edge - 30 - i * 12 - intensity * 18;
    line(ctx, [x, 471 + i * 39, x - 34, 471 + i * 39], tint, 2, (1 - i / 6) * intensity * 0.32);
  }
  if (nextIndex === 14) {
    ctx.save(); ctx.globalAlpha = intensity * 0.88;
    ctx.shadowColor = '#69ffae'; ctx.shadowBlur = 29;
    drawRider(ctx, global, { mode: 'scope', opacity: 0.58, scale: 1.04 });
    for (let i = 0; i < 9; i++) {
      const a = (i * 2.4 + global * 3) % 6.28;
      star(ctx, edge + 30 + Math.cos(a) * 83, 467 + Math.sin(a) * 210, 2.7, '#93ffbb', 12);
    }
    ctx.restore();
  }
  ctx.restore();
}

export function renderFilm(canvas: HTMLCanvasElement, seconds: number) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;
  const time = clamp(seconds, 0, FILM_LENGTH - 0.0001);
  // The scene's authored square occupies 1080px; scenery extends equally on both sides.
  ctx.setTransform(canvas.width / 1800, 0, 0, canvas.height / 1000, canvas.width * (400 / 1800), 0);
  const nearest = Math.round((time - INTRO) / SCENE_LENGTH);
  const boundary = INTRO + nearest * SCENE_LENGTH;
  const distance = time - boundary;
  const transitioning = nearest >= 0 && nearest <= 20 && Math.abs(distance) < 0.48;
  if (transitioning) {
    const intensity = 1 - Math.abs(distance) / 0.48;
    const zoom = 1 + 0.031 * intensity;
    ctx.translate(500, 510); ctx.scale(zoom, zoom); ctx.translate(-500, -510);
    const edge = 500 - (distance / 0.48) * 900;
    ctx.save(); ctx.beginPath(); ctx.rect(LEFT - 20, -30, edge - LEFT + 20, 1060); ctx.clip();
    scene(ctx, nearest - 1, time - INTRO - (nearest - 1) * SCENE_LENGTH, time);
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(edge, -30, RIGHT - edge + 20, 1060); ctx.clip();
    scene(ctx, nearest, time - INTRO - nearest * SCENE_LENGTH, time);
    ctx.restore();
    portal(ctx, edge, nearest, intensity, time);
  } else {
    const current = locate(time);
    scene(ctx, current.index, current.local, time);
    if (current.kind === 'scene') titleCard(ctx, current.index, current.local);
  }
}