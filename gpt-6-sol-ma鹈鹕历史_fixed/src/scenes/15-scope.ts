import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, TAU, ellipse, line, rect, road, vignette } from '../kit/draw';
import { clamp, smooth } from '../beat/timeline';

export function renderAt(ctx: Ctx, t: number, global: number) {
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, '#171f1d');
  rect(ctx, -312, 45, 1630, 897, '#55645e');
  rect(ctx, -288, 69, 1582, 850, '#303b36');
  for (let i = 0; i < 18; i++) {
    line(ctx, [-273, 83 + i * 48, 1275, 83 + i * 48], '#718478', 1, 0.1);
  }
  ellipse(ctx, 468, 488, 403, 403, '#15251c', '#89988b', 23);
  ellipse(ctx, 468, 488, 368, 368, '#0b2419', '#233e2d', 8);
  ctx.save(); ctx.beginPath(); ctx.arc(468, 488, 358, 0, TAU); ctx.clip();
  const screen = ctx.createRadialGradient(464, 485, 22, 465, 490, 365);
  screen.addColorStop(0, '#123525'); screen.addColorStop(1, '#07180f');
  rect(ctx, 97, 118, 748, 746, screen as unknown as string);
  for (let i = 0; i < 22; i++) {
    const x = 121 + i * 31;
    line(ctx, [x, 120, x, 856], '#75c699', 1, 0.09);
    line(ctx, [101, 151 + i * 32, 836, 151 + i * 32], '#75c699', 1, 0.09);
  }
  for (let i = 0; i < 240; i++) {
    const a = (i * TAU) / 240;
    const x = 470 + Math.cos(a) * 304;
    const y = 487 + Math.sin(a) * 306;
    if (i % 3 === 0) ellipse(ctx, x, y, 0.9, 0.9, 'rgba(79,241,145,.13)');
  }
  const twist = smooth((t - 2.21) / 0.15) * (1 - smooth((t - 3.12) / 0.25));
  road(ctx, global, 'light');
  if (twist > 0.02) {
    ctx.save(); ctx.shadowColor = '#67ff9f'; ctx.shadowBlur = 17;
    for (let trail = 0; trail < 4; trail++) {
      ctx.beginPath();
      for (let i = 0; i <= 280; i++) {
        const a = (i / 280) * TAU * 2;
        const x = 469 + (185 + trail * 4) * Math.sin(3 * a + global * 2 + trail * 0.025);
        const y = 493 + (150 + trail * 4) * Math.sin(4 * a + global * 1.5);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = trail === 0 ? '#b1ffc2' : '#56e995';
      ctx.lineWidth = trail === 0 ? 2.4 : 1.4;
      ctx.globalAlpha = clamp(twist * (0.9 - trail * 0.18)); ctx.stroke();
    }
    ctx.restore();
  }
  drawRider(ctx, global, { mode: 'scope', x: 468, scale: 0.9, opacity: 1 - twist });
  for (let y = 125; y < 850; y += 5) line(ctx, [101, y, 834, y], '#051810', 1, 0.16);
  ctx.restore();
  // Analog control bank with a hand touching only the offending X-Y knob.
  rect(ctx, 909, 172, 325, 591, '#79877a');
  for (let i = 0; i < 4; i++) {
    const y = 247 + i * 133;
    ellipse(ctx, 1076, y, 59, 59, '#1e2925', '#b1b9a0', 5);
    ellipse(ctx, 1076, y, 34, 34, '#465650', '#161f1c', 3);
    line(ctx, [1076, y, 1076 + Math.sin(i + (i === 2 ? twist * 1.8 : 0)) * 29, y - Math.cos(i + (i === 2 ? twist * 1.8 : 0)) * 29], '#d5d8b8', 3);
  }
  ctx.fillStyle = '#c6d1bd'; ctx.font = '20px monospace';
  ctx.fillText('X-Y / PHASE', 961, 767);
  if (t > 2) {
    ctx.save(); ctx.translate(1137, 624);
    ctx.rotate(0.3 + twist * 0.2);
    ellipse(ctx, 70, 99, 75, 43, '#b99f85', '#353833', 3);
    line(ctx, [28, 60, -33, -13], '#b99f85', 26);
    ellipse(ctx, -36, -17, 13, 18, '#c8aa8a');
    ctx.restore();
  }
  vignette(ctx, 0.29);
}