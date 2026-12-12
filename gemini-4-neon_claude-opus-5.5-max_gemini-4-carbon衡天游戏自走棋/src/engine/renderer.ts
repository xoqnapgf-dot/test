import { CHARACTER_MAP, scaleStats } from '../data/characters';
import {
  BOARD_COLS,
  BOARD_ROWS,
  CombatUnit,
  DragState,
  EnemyPlacement,
  GamePhase,
  PLAYER_ROW_START,
  RosterUnit,
  StarLevel,
  UNIT_HALF,
  VfxEffect,
} from '../types/game';
import { assets } from './assets';
import { AOE_CHEB, CombatSnapshot, RANGE_SLACK } from './combat';
import { drawNameTag, drawToken, drawTokenShadow, rr } from './draw/tokens';
import { drawFloatingText, drawParticle, drawProjectile, drawVfx } from './draw/vfx';

export interface BoardLayout {
  viewW: number;
  viewH: number;
  boardX: number;
  boardY: number;
  boardW: number;
  boardH: number;
  cell: number;
}

export function computeBoardLayout(viewW: number, viewH: number): BoardLayout {
  const padX = Math.max(64, viewW * 0.07);
  const padY = Math.max(18, viewH * 0.035);
  const cell = Math.min((viewW - padX * 2) / BOARD_COLS, (viewH - padY * 2) / BOARD_ROWS);
  const boardW = cell * BOARD_COLS;
  const boardH = cell * BOARD_ROWS;
  return { viewW, viewH, boardX: (viewW - boardW) / 2, boardY: (viewH - boardH) / 2, boardW, boardH, cell };
}

export function cellToScreen(l: BoardLayout, gx: number, gy: number) {
  return { x: l.boardX + gx * l.cell, y: l.boardY + gy * l.cell };
}

export function screenToCell(l: BoardLayout, sx: number, sy: number) {
  const gx = (sx - l.boardX) / l.cell;
  const gy = (sy - l.boardY) / l.cell;
  const col = Math.floor(gx);
  const row = Math.floor(gy);
  return { gx, gy, col, row, inside: col >= 0 && col < BOARD_COLS && row >= 0 && row < BOARD_ROWS };
}

const MOTES = Array.from({ length: 30 }, (_, i) => ({
  x: ((i * 37.3) % 100) / 100,
  y: ((i * 61.7) % 100) / 100,
  r: 0.9 + (i % 4) * 0.5,
  vx: (i % 2 ? 1 : -1) * (0.003 + (i % 5) * 0.001),
  vy: -0.004 - (i % 4) * 0.0012,
  ph: i * 0.9,
  warm: i % 3 === 0,
}));

export interface RenderParams {
  ctx: CanvasRenderingContext2D;
  layout: BoardLayout;
  time: number;
  phase: GamePhase;
  combat: CombatSnapshot | null;
  roster: RosterUnit[];
  enemies: EnemyPlacement[];
  prepVfx: VfxEffect[];
  selectedId: string | null;
  hoveredId: string | null;
  drag: DragState | null;
  boardCount: number;
  boardCap: number;
  canEditEnemies: boolean;
  enemyLabel: string;
}

export function renderBattlefield(p: RenderParams) {
  const { ctx, layout: L, time, combat } = p;
  const toPx = (gx: number, gy: number) => cellToScreen(L, gx, gy);
  ctx.save();
  if (combat && combat.shake > 0.005) {
    const m = combat.shake * L.cell * 0.2;
    ctx.translate(Math.sin(time * 83) * m, Math.cos(time * 97) * m * 0.8);
  }
  drawSurface(ctx, L, p);
  drawMotes(ctx, L, time);

  const inCombat = (p.phase === 'combat' || p.phase === 'round_end') && !!combat;
  if (inCombat && combat) {
    const isGroundVfx = (k: VfxEffect['kind']) =>
      k === 'wukong_crack' || k === 'izanagi_tide_ring' || k === 'izanagi_purify' || k === 'yutu_trail';
    for (const v of combat.vfx) if (isGroundVfx(v.kind)) drawVfx(ctx, toPx, L.cell, v, time);
    const focus = combat.units.find((u) => u.alive && (u.id === (p.hoveredId ?? p.selectedId) || u.rosterUid === p.selectedId));
    if (focus) {
      drawRangeBox(ctx, L, focus.x, focus.y, focus.charId, focus.range, focus.throneNextMode, focus.team, 0.78);
      // 指向当前锁定目标的纤细战术虚线
      const tgt = focus.targetId ? combat.units.find((u) => u.alive && u.id === focus.targetId) : null;
      if (tgt) {
        const a = toPx(focus.x, focus.y);
        const b = toPx(tgt.x, tgt.y);
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.lineDashOffset = -time * 26;
        ctx.strokeStyle = focus.team === 'player' ? 'rgba(126, 240, 196, 0.52)' : 'rgba(248, 132, 124, 0.52)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.translate(b.x, b.y);
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = focus.team === 'player' ? 'rgba(255, 224, 148, 0.85)' : 'rgba(255, 132, 124, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-4, -4, 8, 8);
        ctx.restore();
      }
    }

    const list = combat.units.filter((u) => u.alive || u.deathTimer > 0).sort((a, b) => (a.dash ? 1 : 0) - (b.dash ? 1 : 0) || a.y - b.y);
    for (const u of list) {
      drawTokenShadow(ctx, toPx(u.x, u.y).x, toPx(u.x, u.y).y, L.cell * u.half * 2, u.z, u.team, u.alive ? 1 : u.deathTimer / 0.45);
    }
    for (const u of list) drawCombatToken(ctx, L, u, time, p);
    for (const pr of combat.projectiles) drawProjectile(ctx, toPx, L.cell, pr);
    for (const v of combat.vfx) if (!isGroundVfx(v.kind)) drawVfx(ctx, toPx, L.cell, v, time);
    for (const pt of combat.particles) drawParticle(ctx, toPx, pt);
    for (const f of combat.floatingTexts) drawFloatingText(ctx, toPx, L.cell, f);
    const tag = combat.units.find((u) => u.alive && u.id === p.hoveredId);
    if (tag) {
      const c = toPx(tag.x, tag.y);
      drawNameTag(ctx, c.x, c.y - L.cell * tag.half - tag.z * L.cell, `${tag.isClone ? '小悟空' : `${tag.star}★ ${tag.name}`}`, tag.team);
    }
    if (combat.overtime) {
      ctx.save();
      rr(ctx, L.boardX + 1, L.boardY + 1, L.boardW - 2, L.boardH - 2, 10);
      ctx.strokeStyle = `rgba(245,130,56,${0.35 + 0.3 * (0.5 + 0.5 * Math.sin(time * 5))})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
  } else {
    drawPrepLayer(ctx, L, p);
  }
  for (const v of p.prepVfx) drawVfx(ctx, toPx, L.cell, v, time);
  drawRim(ctx, L, time);
  ctx.restore();
}

function drawCombatToken(ctx: CanvasRenderingContext2D, L: BoardLayout, u: CombatUnit, time: number, p: RenderParams) {
  const c = cellToScreen(L, u.x + u.lungeOffsetX, u.y + u.lungeOffsetY);
  const a = u.alive ? 1 : Math.max(0, u.deathTimer / 0.45);
  const flip = u.yutuFlipProgress > 0 ? Math.max(0.15, Math.abs(Math.cos(u.yutuFlipProgress * Math.PI))) : 1;
  const pulse = 1 + u.scalePulse * 0.4;
  const death = u.alive ? 1 : 0.7 + 0.3 * a;
  const sqX = 1 + u.squash * 0.28;
  const sqY = Math.max(0.76, 1 - u.squash * 0.24);
  drawToken(ctx, {
    cx: c.x,
    cy: c.y,
    size: L.cell * u.half * 2,
    lift: u.z * L.cell,
    scaleX: pulse * death * flip * sqX,
    scaleY: pulse * death * sqY,
    tilt: u.tiltAngle,
    alpha: a,
    charId: u.charId,
    team: u.team,
    star: u.star,
    isClone: u.isClone,
    hp: u.hp,
    trailHp: u.trailHp,
    maxHp: u.maxHp,
    mana: u.mana,
    maxMana: u.maxMana,
    rage: u.yutuForm === 'rage',
    rageRatio: u.yutuRageMax > 0 ? Math.max(0, u.yutuRageTimer / u.yutuRageMax) : 0,
    throneMode: u.throneNextMode,
    throneCharge: u.charId === 'throne' ? Math.max(0, Math.min(1, 1 - u.attackCooldown / 2)) : 0,
    switchFlash: u.throneSwitchFlash,
    hitFlash: u.hitFlash,
    healFlash: u.healFlash,
    manaFlash: u.manaFullFlash,
    selected: p.selectedId === u.id || (!!u.rosterUid && p.selectedId === u.rosterUid),
    hovered: p.hoveredId === u.id,
    time,
    showBars: true,
  });
}

function drawPrepLayer(ctx: CanvasRenderingContext2D, L: BoardLayout, p: RenderParams) {
  type It = { key: string; charId: string; star: StarLevel; team: 'player' | 'enemy'; x: number; y: number; merged: number };
  const items: It[] = [];
  const now = performance.now();
  p.enemies.forEach((e, i) => {
    const key = `enemy_${i}`;
    if (p.drag?.source === 'sandbox_enemy' && p.drag.uid === key) return;
    items.push({ key, charId: e.charId, star: e.star, team: 'enemy', x: e.col + 0.5, y: e.row + 0.5, merged: 0 });
  });
  for (const u of p.roster) {
    if (u.location !== 'board') continue;
    if (p.drag?.source === 'board' && p.drag.uid === u.uid) continue;
    const age = u.justMergedAt ? (now - u.justMergedAt) / 1000 : 9;
    items.push({ key: u.uid, charId: u.charId, star: u.star, team: 'player', x: u.col + 0.5, y: u.row + 0.5, merged: age < 0.7 ? 1 - age / 0.7 : 0 });
  }
  items.sort((a, b) => a.y - b.y);

  // 选中 / 悬停 / 拖拽 的射程预览
  const dc = p.drag?.hoverCell;
  if (p.drag && dc) {
    const enemyDrag = p.drag.source === 'sandbox_enemy';
    const ok = enemyDrag ? dc.row < PLAYER_ROW_START : dc.row >= PLAYER_ROW_START;
    const def = CHARACTER_MAP[p.drag.charId];
    if (ok && def) drawRangeBox(ctx, L, dc.col + 0.5, dc.row + 0.5, def.id, def.stats1.range, 'punch', enemyDrag ? 'enemy' : 'player', 0.85);
    const c = cellToScreen(L, dc.col + 0.5, dc.row + 0.5);
    const s = L.cell * UNIT_HALF * 2;
    ctx.save();
    rr(ctx, c.x - s / 2, c.y - s / 2, s, s, s * 0.12);
    ctx.fillStyle = ok ? 'rgba(214,232,248,0.14)' : 'rgba(240,96,90,0.14)';
    ctx.fill();
    ctx.setLineDash([5, 4]);
    ctx.lineDashOffset = -p.time * 24;
    ctx.strokeStyle = ok ? 'rgba(230,240,250,0.85)' : 'rgba(250,120,110,0.85)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  } else {
    const key = p.hoveredId ?? p.selectedId;
    const it = items.find((i) => i.key === key);
    if (it) {
      const def = CHARACTER_MAP[it.charId];
      drawRangeBox(ctx, L, it.x, it.y, it.charId, def.stats1.range, 'punch', it.team, 0.7);
    }
  }

  const S = L.cell * UNIT_HALF * 2;
  for (const it of items) {
    const c = cellToScreen(L, it.x, it.y);
    drawTokenShadow(ctx, c.x, c.y, S, it.merged * 0.4, it.team, 1);
  }
  for (const it of items) {
    const c = cellToScreen(L, it.x, it.y);
    const hov = p.hoveredId === it.key;
    const st = scaleStats(CHARACTER_MAP[it.charId].stats1, it.star);
    drawToken(ctx, {
      cx: c.x,
      cy: c.y,
      size: S,
      lift: (hov ? 3 : 0) + it.merged * 12 + Math.sin(p.time * 2 + it.x + it.y) * 1.2,
      scaleX: 1 + (hov ? 0.04 : 0) + it.merged * 0.12,
      scaleY: 1 + (hov ? 0.04 : 0) + it.merged * 0.12,
      tilt: 0,
      alpha: 1,
      charId: it.charId,
      team: it.team,
      star: it.star,
      isClone: false,
      hp: st.hp,
      trailHp: st.hp,
      maxHp: st.hp,
      mana: 0,
      maxMana: st.mana,
      rage: false,
      rageRatio: 0,
      throneMode: 'punch',
      throneCharge: 1,
      switchFlash: 0,
      hitFlash: 0,
      healFlash: 0,
      manaFlash: 0,
      selected: p.selectedId === it.key,
      hovered: hov,
      time: p.time,
      showBars: false,
    });
  }
  const tagIt = items.find((i) => i.key === p.hoveredId);
  if (tagIt) {
    const c = cellToScreen(L, tagIt.x, tagIt.y);
    drawNameTag(ctx, c.x, c.y - S / 2, `${tagIt.star}★ ${CHARACTER_MAP[tagIt.charId].name}`, tagIt.team);
  }

  if (p.phase === 'prep') {
    ctx.save();
    ctx.font = '600 12px "HengtianSans", sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = p.boardCount > p.boardCap ? 'rgba(255,130,120,0.95)' : 'rgba(216,226,236,0.6)';
    ctx.fillText(`己方上阵 ${p.boardCount}/${p.boardCap}`, L.boardX + L.boardW - 14, L.boardY + L.boardH - 10);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(240,170,160,0.6)';
    ctx.fillText(p.enemyLabel, L.boardX + 14, L.boardY + 10);
    ctx.restore();
  }
}

/** 方形射程框：射程 N = 切比雪夫 N 格（与判定一致） */
function drawRangeBox(ctx: CanvasRenderingContext2D, L: BoardLayout, gx: number, gy: number, charId: string, range: number, throneMode: 'punch' | 'cannon', team: 'player' | 'enemy', alpha: number) {
  const c = cellToScreen(L, gx, gy);
  ctx.save();
  rr(ctx, L.boardX, L.boardY, L.boardW, L.boardH, 9);
  ctx.clip();
  const box = (r: number, stroke: string, fill: string | null, dash: number[], label: string, labelColor: string, below = false) => {
    const h = (r + RANGE_SLACK + UNIT_HALF * 0.5) * L.cell;
    rr(ctx, c.x - h, c.y - h, h * 2, h * 2, Math.min(14, h * 0.16));
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.setLineDash(dash);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '600 11px "HengtianSans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = below ? 'top' : 'bottom';
    ctx.fillStyle = labelColor;
    ctx.fillText(label, c.x, below ? c.y + h + 3 : c.y - h - 3);
  };
  const tint = team === 'player' ? '' : '';
  void tint;
  if (charId === 'throne') {
    box(3, `rgba(232,96,86,${alpha * (throneMode === 'cannon' ? 0.95 : 0.6)})`, `rgba(232,96,86,${alpha * 0.05})`, [6, 5], '炮击 3格', `rgba(255,150,140,${alpha})`);
    box(1, `rgba(242,193,133,${alpha * (throneMode === 'punch' ? 0.95 : 0.6)})`, `rgba(242,193,133,${alpha * 0.07})`, [4, 4], '拳击 1格', `rgba(250,210,160,${alpha})`, true);
  } else {
    const col = charId === 'wukong' ? '240,182,84' : charId === 'izanagi' ? '95,224,216' : '245,150,92';
    box(range, `rgba(${col},${alpha * 0.9})`, `rgba(${col},${alpha * 0.06})`, [6, 5], `射程 ${range}格`, `rgba(${col},${alpha})`);
    if (charId === 'izanagi') {
      const h = (AOE_CHEB + UNIT_HALF * 0.35) * L.cell;
      rr(ctx, c.x - h, c.y - h, h * 2, h * 2, 10);
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = `rgba(126,242,200,${alpha * 0.9})`;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '600 11px "HengtianSans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = `rgba(150,248,214,${alpha})`;
      ctx.fillText('治疗 1格', c.x, c.y + h + 3);
    }
  }
  ctx.restore();
}

function drawSurface(ctx: CanvasRenderingContext2D, L: BoardLayout, p: RenderParams) {
  const { viewW, viewH, boardX, boardY, boardW, boardH } = L;
  const sky = ctx.createLinearGradient(0, 0, 0, viewH);
  sky.addColorStop(0, '#0c121b');
  sky.addColorStop(0.5, '#111a26');
  sky.addColorStop(1, '#0a0f17');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewW, viewH);
  const img = assets.get('./images/arena_bg.jpg');
  if (img) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.drawImage(img, 0, 0, iw, ih * 0.19, 0, 0, viewW, viewH * 0.56);
    ctx.translate(0, viewH);
    ctx.scale(1, -1);
    ctx.drawImage(img, 0, ih * 0.82, iw, ih * 0.18, 0, 0, viewW, viewH * 0.52);
    ctx.restore();
    const halo = ctx.createRadialGradient(viewW / 2, viewH / 2, boardH * 0.25, viewW / 2, viewH / 2, viewW * 0.65);
    halo.addColorStop(0, 'rgba(36,52,72,0.25)');
    halo.addColorStop(1, 'rgba(7,11,18,0.8)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 14;
    rr(ctx, boardX - 4, boardY - 4, boardW + 8, boardH + 8, 12);
    ctx.fillStyle = '#121a24';
    ctx.fill();
    ctx.restore();

    ctx.save();
    rr(ctx, boardX, boardY, boardW, boardH, 9);
    ctx.clip();
    const sx = iw * 0.22;
    const sy = ih * 0.22;
    const sw = iw * 0.59;
    const sh = ih * 0.57;
    const sc = Math.max(boardW / sw, boardH / sh);
    ctx.drawImage(img, sx + (sw - boardW / sc) / 2, sy + (sh - boardH / sc) / 2, boardW / sc, boardH / sc, boardX, boardY, boardW, boardH);
    const tone = ctx.createRadialGradient(boardX + boardW / 2, boardY + boardH / 2, boardH * 0.1, boardX + boardW / 2, boardY + boardH / 2, boardW * 0.66);
    tone.addColorStop(0, 'rgba(28,39,52,0.1)');
    tone.addColorStop(1, 'rgba(10,15,22,0.55)');
    ctx.fillStyle = tone;
    ctx.fillRect(boardX, boardY, boardW, boardH);
    const et = ctx.createLinearGradient(0, boardY, 0, boardY + boardH / 2);
    et.addColorStop(0, 'rgba(120,44,50,0.12)');
    et.addColorStop(1, 'rgba(120,44,50,0)');
    ctx.fillStyle = et;
    ctx.fillRect(boardX, boardY, boardW, boardH / 2);
    const pt = ctx.createLinearGradient(0, boardY + boardH / 2, 0, boardY + boardH);
    pt.addColorStop(0, 'rgba(60,140,130,0)');
    pt.addColorStop(1, p.drag ? 'rgba(140,198,224,0.14)' : 'rgba(60,140,130,0.09)');
    ctx.fillStyle = pt;
    ctx.fillRect(boardX, boardY + boardH / 2, boardW, boardH / 2);

    // 左右青铜轨石灯洒落的柔暖呼吸灯晕
    for (let li = 0; li < 5; li++) {
      const ly = boardY + boardH * (0.1 + li * 0.2);
      const flick = 0.085 + 0.028 * Math.sin(p.time * 2.4 + li * 1.7);
      const lr = boardH * 0.14;
      const gl = ctx.createRadialGradient(boardX, ly, 0, boardX, ly, lr);
      gl.addColorStop(0, `rgba(248, 194, 112, ${flick.toFixed(3)})`);
      gl.addColorStop(1, 'rgba(248, 194, 112, 0)');
      ctx.fillStyle = gl;
      ctx.fillRect(boardX, ly - lr, lr, lr * 2);
      const gr = ctx.createRadialGradient(boardX + boardW, ly, 0, boardX + boardW, ly, lr);
      gr.addColorStop(0, `rgba(248, 194, 112, ${flick.toFixed(3)})`);
      gr.addColorStop(1, 'rgba(248, 194, 112, 0)');
      ctx.fillStyle = gr;
      ctx.fillRect(boardX + boardW - lr, ly - lr, lr, lr * 2);
    }

    // 台心缓慢旋转的浅刻浑仪罗盘（石刻质感，绝无方格线）
    const mx = boardX + boardW / 2;
    const my = boardY + boardH / 2;
    const rotSpeed = p.combat?.overtime ? 0.18 : 0.032;
    ctx.save();
    ctx.translate(mx, my);
    ctx.strokeStyle = 'rgba(218, 228, 238, 0.075)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, boardH * 0.16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, boardH * 0.295, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.rotate(p.time * rotSpeed);
    ctx.setLineDash([4, 8]);
    ctx.strokeStyle = 'rgba(226, 200, 152, 0.1)';
    ctx.beginPath();
    ctx.arc(0, 0, boardH * 0.228, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      const r0 = boardH * (k % 3 === 0 ? 0.272 : 0.285);
      const r1 = boardH * 0.3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.rotate(-p.time * rotSpeed * 0.7);
    ctx.strokeStyle = 'rgba(205, 220, 236, 0.055)';
    const dr = boardH * 0.115;
    ctx.beginPath();
    ctx.moveTo(0, -dr);
    ctx.lineTo(dr, 0);
    ctx.lineTo(0, dr);
    ctx.lineTo(-dr, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    const ma = p.phase === 'prep' ? (p.drag ? 0.45 : 0.22) : 0.07;
    const lg = ctx.createLinearGradient(boardX, 0, boardX + boardW, 0);
    lg.addColorStop(0, 'rgba(210,220,232,0)');
    lg.addColorStop(0.5, `rgba(236,214,170,${ma * 1.3})`);
    lg.addColorStop(1, 'rgba(210,220,232,0)');
    ctx.strokeStyle = lg;
    ctx.beginPath();
    ctx.moveTo(boardX + 12, my);
    ctx.lineTo(boardX + boardW - 12, my);
    ctx.stroke();
    if (p.drag && p.phase === 'prep') {
      const enemyDrag = p.drag.source === 'sandbox_enemy';
      ctx.fillStyle = enemyDrag ? `rgba(224,92,92,${0.05 + 0.025 * Math.sin(p.time * 4)})` : `rgba(180,218,240,${0.05 + 0.025 * Math.sin(p.time * 4)})`;
      ctx.fillRect(boardX, enemyDrag ? boardY : my, boardW, boardH / 2);
    }
    ctx.restore();

    const railW = Math.min(56, Math.max(0, boardX - 8));
    if (railW >= 18) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.drawImage(img, iw * 0.085, ih * 0.195, iw * 0.11, ih * 0.61, boardX - railW, boardY - 2, railW + 2, boardH + 4);
      ctx.drawImage(img, iw * 0.835, ih * 0.195, iw * 0.085, ih * 0.61, boardX + boardW - 2, boardY - 2, railW + 2, boardH + 4);
      ctx.restore();
    }
  } else {
    rr(ctx, boardX, boardY, boardW, boardH, 9);
    ctx.fillStyle = '#1b2430';
    ctx.fill();
  }
}

function drawRim(ctx: CanvasRenderingContext2D, L: BoardLayout, time: number) {
  const { boardX: x, boardY: y, boardW: w, boardH: h } = L;
  ctx.save();
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, 'rgba(220,230,240,0.5)');
  g.addColorStop(0.5, 'rgba(182,158,124,0.34)');
  g.addColorStop(1, 'rgba(128,142,160,0.42)');
  rr(ctx, x, y, w, h, 9);
  ctx.strokeStyle = g;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = `rgba(224,206,172,${0.55 + 0.18 * Math.sin(time * 1.8)})`;
  ctx.lineWidth = 2;
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 20, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMotes(ctx: CanvasRenderingContext2D, L: BoardLayout, time: number) {
  ctx.save();
  for (const m of MOTES) {
    const px = L.boardX + ((((m.x + m.vx * time) % 1) + 1) % 1) * L.boardW;
    const py = L.boardY + ((((m.y + m.vy * time) % 1) + 1) % 1) * L.boardH;
    const a = 0.1 + 0.12 * Math.sin(time * 1.6 + m.ph);
    ctx.fillStyle = m.warm ? `rgba(244,212,152,${a.toFixed(3)})` : `rgba(200,224,244,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
