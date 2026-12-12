import { BOARD_COLS, BOARD_ROWS, CHARACTER_MAP, scaleStats } from '../data/characters';
import { type CombatEngine, getAttackReach } from './combatEngine';
import { computeSquareCropRect } from './portraits';
import {
  type ArenaViewport,
  BRAZIER_ANCHORS,
  boardToScreen,
  computeArenaViewport,
} from './projection';
import type {
  CombatUnit,
  DragState,
  FloatingText,
  GamePhase,
  Particle,
  Projectile,
  RosterUnit,
  StarLevel,
  VfxEffect,
  WaveUnitSpec,
} from './types';

interface LoadedImages {
  arena: HTMLImageElement | null;
  cards: Map<string, HTMLImageElement>;
}

const IMAGE_PATHS: Record<string, string> = {
  arena: './images/arena_table.jpg',
  wukong: './images/card_wukong.jpg',
  wukong_clone: './images/card_wukong_clone.jpg',
  throne: './images/card_throne.jpg',
  izanagi: './images/card_izanagi.jpg',
  yutu: './images/card_yutu.jpg',
  yutu_rage: './images/card_yutu_rage.jpg',
  pangu: './images/card_pangu.jpg',
  tianshi: './images/card_tianshi.jpg',
  card_back: './images/card_back.jpg',
};

interface AmbientMote {
  u: number;
  v: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  warm: boolean;
}

export interface PrepRenderState {
  phase: GamePhase;
  allyBoard: RosterUnit[];
  enemyWave: WaveUnitSpec[];
  hoveredUnitUid: number | null;
  selectedUnitUid: number | null;
  drag: DragState | null;
  mergeFlashes: Array<{ col: number; row: number; star: StarLevel; startTime: number }>;
  reducedMotion?: boolean;
}

export class ArenaRenderer {
  private images: LoadedImages = { arena: null, cards: new Map() };
  private motes: AmbientMote[] = [];
  private loaded = false;

  constructor() {
    this.initMotes();
    this.loadImages();
  }

  private initMotes(): void {
    this.motes = [];
    for (let i = 0; i < 38; i++) {
      this.motes.push({
        u: Math.random(),
        v: Math.random(),
        vx: (Math.random() - 0.5) * 0.007,
        vy: -0.004 - Math.random() * 0.011,
        r: 0.9 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        warm: i % 3 !== 0,
      });
    }
  }

  private loadImages(): void {
    if (this.loaded || typeof Image === 'undefined') return;
    this.loaded = true;
    for (const [key, src] of Object.entries(IMAGE_PATHS)) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      if (key === 'arena') {
        this.images.arena = img;
      } else {
        this.images.cards.set(key, img);
      }
    }
  }

  public getViewport(canvasW: number, canvasH: number): ArenaViewport {
    return computeArenaViewport(canvasW, canvasH);
  }

  public render(
    ctx: CanvasRenderingContext2D,
    canvasW: number,
    canvasH: number,
    nowSec: number,
    engine: CombatEngine,
    prep: PrepRenderState,
  ): ArenaViewport {
    const vp = computeArenaViewport(canvasW, canvasH);
    const rm = !!prep.reducedMotion;

    ctx.save();
    // 1. 底层暮色背景（与战场画作无缝衔接）
    const bgGrad = ctx.createLinearGradient(0, 0, canvasW, canvasH);
    bgGrad.addColorStop(0, '#16171d');
    bgGrad.addColorStop(0.5, '#111318');
    bgGrad.addColorStop(1, '#0e1219');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const isLiveCombat = prep.phase === 'combat' || prep.phase === 'round_end';
    if (!rm && isLiveCombat && engine.shakeAmount > 0.04) {
      ctx.translate(engine.shakeX, engine.shakeY);
    }

    // 2. 无格子主战场石板台面
    this.drawArenaSurface(ctx, vp, nowSec, prep, rm);

    // 3. 备战期：仅在拖拽/悬停时绘制无格子柔和射程圆环与射程内敌军角标
    if (prep.phase === 'prep') {
      this.drawPrepGuides(ctx, vp, nowSec, prep);
    }

    // 4. 地面层特效
    if (isLiveCombat) {
      this.drawGroundVfx(ctx, vp, engine.vfx);
    }

    // 5. 备战升星光柱
    if (prep.mergeFlashes.length > 0) {
      for (const mf of prep.mergeFlashes) {
        const age = (performance.now() - mf.startTime) / 1000;
        if (age >= 0 && age < 1.15) {
          this.drawMergeFlash(ctx, vp, mf.col + 0.5, mf.row + 0.5, mf.star, age / 1.15);
        }
      }
    }

    // 6. 方形卡牌棋子三层分离渲染（阴影 → 卡牌本体 → 血条/星级）
    const activeFocusUid = prep.hoveredUnitUid ?? prep.selectedUnitUid;
    if (prep.phase === 'title') {
      this.drawAmbientMotes(ctx, vp, nowSec, rm);
    } else if (isLiveCombat) {
      const sorted = [...engine.units]
        .filter((u) => u.alive || u.deathAlpha > 0.02)
        .sort((a, b) => a.y - b.y);
      let focusedUnit: CombatUnit | null = null;

      for (const u of sorted) {
        this.drawUnitShadow(ctx, vp, u, activeFocusUid === u.uid);
      }
      for (const u of sorted) {
        const isFocused = activeFocusUid === u.uid;
        if (isFocused && u.alive) focusedUnit = u;
        this.drawSquareTokenBody(ctx, vp, u, nowSec, isFocused, rm, false);
      }
      for (const u of sorted) {
        this.drawUnitBars(ctx, vp, u, nowSec, activeFocusUid === u.uid, rm, false);
      }

      // 7. 投射物、空中特效、粒子、伤害数字与置顶铭牌
      this.drawProjectiles(ctx, vp, engine.projectiles);
      this.drawAirVfx(ctx, vp, engine.vfx);
      this.drawParticles(ctx, vp, engine.particles);
      this.drawFloatingTexts(ctx, vp, engine.floatingTexts);
      if (focusedUnit) this.drawUnitNameplate(ctx, vp, focusedUnit);
      this.drawAmbientMotes(ctx, vp, nowSec, rm);
    } else {
      const previewUnits = this.buildPrepUnits(prep)
        .filter((u) => !(prep.drag?.source === 'board' && prep.drag.unitUid === u.sourceUid))
        .sort((a, b) => a.y - b.y);
      let focusedUnit: CombatUnit | null = null;

      for (const u of previewUnits) {
        this.drawUnitShadow(ctx, vp, u, !prep.drag && activeFocusUid === u.sourceUid);
      }
      for (const u of previewUnits) {
        const isFocused = !prep.drag && activeFocusUid === u.sourceUid;
        if (isFocused) focusedUnit = u;
        this.drawSquareTokenBody(ctx, vp, u, nowSec, isFocused, rm, true);
      }
      for (const u of previewUnits) {
        this.drawUnitBars(ctx, vp, u, nowSec, !prep.drag && activeFocusUid === u.sourceUid, rm, true);
      }

      // 拖拽落点虚影（方形）
      if (prep.drag && prep.drag.hoverBoardSlot && !prep.drag.hoverSellZone) {
        const slot = prep.drag.hoverBoardSlot;
        const ghost = this.makePreviewUnit(
          prep.drag.charId,
          prep.drag.star,
          'ally',
          slot.col + 0.5,
          slot.row + 0.5,
          prep.drag.unitUid,
        );
        ctx.save();
        ctx.globalAlpha = 0.48;
        this.drawSquareTokenBody(ctx, vp, ghost, nowSec, false, true, true);
        ctx.restore();
      }

      if (focusedUnit) this.drawUnitNameplate(ctx, vp, focusedUnit);
      this.drawAmbientMotes(ctx, vp, nowSec, rm);
    }

    ctx.restore();
    return vp;
  }

  /** 卡牌预览弹窗内的小型实时演武画布（满幅无黑边） */
  public renderShowcase(
    ctx: CanvasRenderingContext2D,
    canvasW: number,
    canvasH: number,
    nowSec: number,
    engine: CombatEngine,
  ): void {
    ctx.save();
    ctx.clearRect(0, 0, canvasW, canvasH);

    const fakeW = canvasW * 1.82;
    const fakeH = Math.max(canvasH * 2.15, canvasW * 0.68);
    const baseVp = computeArenaViewport(fakeW, fakeH);
    const center = boardToScreen(baseVp, 4.38, 5.05);
    const ox = canvasW * 0.5 - center.sx + engine.shakeX * 0.65;
    const oy = canvasH * 0.56 - center.sy + engine.shakeY * 0.65;

    ctx.fillStyle = '#181a1f';
    ctx.fillRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.translate(ox, oy);
    if (this.images.arena && this.images.arena.complete && this.images.arena.naturalWidth > 0) {
      ctx.drawImage(this.images.arena, baseVp.imgX, baseVp.imgY, baseVp.imgW, baseVp.imgH);
    }
    this.drawGroundVfx(ctx, baseVp, engine.vfx);
    const sorted = [...engine.units]
      .filter((u) => u.alive || u.deathAlpha > 0.02)
      .sort((a, b) => a.y - b.y);
    for (const u of sorted) this.drawUnitShadow(ctx, baseVp, u, false);
    for (const u of sorted) this.drawSquareTokenBody(ctx, baseVp, u, nowSec, false, false, false);
    for (const u of sorted) this.drawUnitBars(ctx, baseVp, u, nowSec, false, false, false);
    this.drawProjectiles(ctx, baseVp, engine.projectiles);
    this.drawAirVfx(ctx, baseVp, engine.vfx);
    this.drawParticles(ctx, baseVp, engine.particles);
    this.drawFloatingTexts(ctx, baseVp, engine.floatingTexts);
    ctx.restore();

    const vig = ctx.createRadialGradient(
      canvasW * 0.5,
      canvasH * 0.5,
      canvasW * 0.25,
      canvasW * 0.5,
      canvasH * 0.5,
      canvasW * 0.7,
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(9,11,15,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, canvasW, canvasH);
    ctx.restore();
  }

  /** 方形棋子命中检测 */
  public hitTestUnit(
    vp: ArenaViewport,
    sx: number,
    sy: number,
    units: Array<{ uid: number; x: number; y: number; isClone?: boolean; yutuRaging?: boolean; alive?: boolean }>,
  ): number | null {
    const sorted = [...units].filter((u) => u.alive !== false).sort((a, b) => b.y - a.y);
    for (const u of sorted) {
      const p = boardToScreen(vp, u.x, u.y);
      const side = this.getTokenSize(vp, p.depthScale, !!u.isClone, !!u.yutuRaging);
      const half = side * 0.56;
      if (sx >= p.sx - half && sx <= p.sx + half && sy >= p.sy - half - 14 && sy <= p.sy + half + 4) {
        return u.uid;
      }
    }
    return null;
  }

  /** 计算方形战场棋子边长（确保相邻行之间留有清爽呼吸间距，绝不重叠） */
  private getTokenSize(
    vp: ArenaViewport,
    depthScale: number,
    isClone: boolean,
    isRaging: boolean,
  ): number {
    const base = Math.max(40, Math.min(72, Math.min(vp.avgCellW * 0.78, vp.avgCellH * 0.84)));
    return base * depthScale * (isClone ? 0.76 : 1.0) * (isRaging ? 1.13 : 1.0);
  }

  private getUnitLiftAndScale(
    vp: ArenaViewport,
    u: CombatUnit,
    nowSec: number,
    isFocused: boolean,
    rm: boolean,
    isPrep: boolean,
  ): { jumpZ: number; totalLift: number; scale: number; side: number; sx: number; sy: number } {
    const p = boardToScreen(vp, u.x + u.lungeX, u.y + u.lungeY);
    let jumpZ = 0;
    if (u.leap) {
      const lp = Math.min(1, u.leap.elapsed / u.leap.duration);
      jumpZ = Math.sin(lp * Math.PI) * u.leap.arcHeight * vp.avgCellH * 1.18;
    }
    const isMoving = Math.hypot(u.vx, u.vy) > 0.08;
    const walkBob = !rm && isMoving ? Math.abs(Math.sin(u.walkPhase)) * (u.charId === 'throne' ? 2.4 : 3.0) : 0;
    const idleFloat = !rm && isPrep ? Math.sin(nowSec * 2.2 + u.x * 0.8 + u.y * 0.7) * 1.3 : 0;
    const hoverLift = isFocused ? 4.2 : 0;
    const side = this.getTokenSize(vp, p.depthScale, u.isClone, u.yutuRaging);
    const spawnScale = 0.38 + 0.62 * u.spawnAnim;
    const scale = (1 + u.scalePop - u.recoil * 0.22 + (isFocused ? 0.06 : 0)) * spawnScale;
    return {
      jumpZ,
      totalLift: jumpZ + walkBob + idleFloat + hoverLift,
      scale,
      side,
      sx: p.sx,
      sy: p.sy + 3, // 微向下沉 3px，为上方血条和星级腾出更匀称空间
    };
  }

  private drawArenaSurface(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    nowSec: number,
    prep: PrepRenderState,
    rm: boolean,
  ): void {
    const img = this.images.arena;
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, vp.imgX, vp.imgY, vp.imgW, vp.imgH);

      // 左右外侧柔化羽化过渡
      if (vp.imgX > 0) {
        const feather = Math.min(110, vp.imgW * 0.11);
        const lg = ctx.createLinearGradient(vp.imgX - 2, 0, vp.imgX + feather, 0);
        lg.addColorStop(0, '#121419');
        lg.addColorStop(1, 'rgba(18,20,25,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(vp.imgX - 2, 0, feather + 4, vp.canvasH);

        const rg = ctx.createLinearGradient(vp.imgX + vp.imgW - feather, 0, vp.imgX + vp.imgW + 2, 0);
        rg.addColorStop(0, 'rgba(14,18,25,0)');
        rg.addColorStop(1, '#0e1219');
        ctx.fillStyle = rg;
        ctx.fillRect(vp.imgX + vp.imgW - feather, 0, feather + 4, vp.canvasH);
      }
    } else {
      const fallback = ctx.createRadialGradient(
        vp.canvasW * 0.5,
        vp.canvasH * 0.48,
        40,
        vp.canvasW * 0.5,
        vp.canvasH * 0.48,
        vp.canvasW * 0.5,
      );
      fallback.addColorStop(0, '#363532');
      fallback.addColorStop(1, '#14161b');
      ctx.fillStyle = fallback;
      ctx.fillRect(0, 0, vp.canvasW, vp.canvasH);
    }

    // 中央石板轻微暗角，凸显淡银方形棋子与技能光效
    const slabShade = ctx.createRadialGradient(
      vp.canvasW * 0.5,
      vp.midlineY,
      vp.imgW * 0.08,
      vp.canvasW * 0.5,
      vp.midlineY,
      vp.imgW * 0.45,
    );
    slabShade.addColorStop(0, 'rgba(10, 12, 16, 0.06)');
    slabShade.addColorStop(1, 'rgba(9, 11, 15, 0.24)');
    ctx.fillStyle = slabShade;
    ctx.fillRect(0, 0, vp.canvasW, vp.canvasH);

    // 四角青铜火盆呼吸火光
    if (!rm) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      BRAZIER_ANCHORS.forEach((b, idx) => {
        const bx = vp.imgX + vp.imgW * b.u;
        const by = vp.imgY + vp.imgH * b.v;
        const flicker = 0.85 + 0.14 * Math.sin(nowSec * 6.1 + idx * 1.9) + 0.08 * Math.cos(nowSec * 11.4 + idx);
        const rad = vp.imgW * b.r * (0.94 + 0.13 * flicker);
        const g = ctx.createRadialGradient(bx, by, 1, bx, by, rad);
        g.addColorStop(0, `rgba(255, 204, 116, ${0.38 * flicker})`);
        g.addColorStop(0.45, `rgba(232, 134, 52, ${0.15 * flicker})`);
        g.addColorStop(1, 'rgba(232, 134, 52, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 镶铜水平中线（y = 5.0）呼吸微光（严格无格子）
    const leftMid = boardToScreen(vp, 0, 5);
    const rightMid = boardToScreen(vp, BOARD_COLS, 5);
    const midPulse = rm ? 0.22 : 0.2 + 0.12 * Math.sin(nowSec * 2.0);
    const isDragging = !!prep.drag && prep.phase === 'prep';
    ctx.save();
    const mg = ctx.createLinearGradient(leftMid.sx, 0, rightMid.sx, 0);
    mg.addColorStop(0, 'rgba(226, 190, 122, 0)');
    mg.addColorStop(0.2, `rgba(226, 190, 122, ${isDragging ? 0.56 : midPulse})`);
    mg.addColorStop(0.5, `rgba(255, 232, 174, ${isDragging ? 0.78 : midPulse + 0.12})`);
    mg.addColorStop(0.8, `rgba(226, 190, 122, ${isDragging ? 0.56 : midPulse})`);
    mg.addColorStop(1, 'rgba(226, 190, 122, 0)');
    ctx.strokeStyle = mg;
    ctx.lineWidth = isDragging ? 2.2 : 1.25;
    ctx.beginPath();
    ctx.moveTo(leftMid.sx, vp.midlineY);
    ctx.lineTo(rightMid.sx, vp.midlineY);
    ctx.stroke();
    ctx.restore();
  }

  private drawPrepGuides(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    nowSec: number,
    prep: PrepRenderState,
  ): void {
    if (prep.drag && !prep.drag.hoverSellZone) {
      // 己方下半场柔和连续光雾（绝无网格线）
      const pTL = boardToScreen(vp, 0, 5);
      const pTR = boardToScreen(vp, BOARD_COLS, 5);
      const pBR = boardToScreen(vp, BOARD_COLS, BOARD_ROWS);
      const pBL = boardToScreen(vp, 0, BOARD_ROWS);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pTL.sx, pTL.sy);
      ctx.lineTo(pTR.sx, pTR.sy);
      ctx.lineTo(pBR.sx, pBR.sy);
      ctx.lineTo(pBL.sx, pBL.sy);
      ctx.closePath();
      const zoneGrad = ctx.createLinearGradient(0, pTL.sy, 0, pBL.sy);
      zoneGrad.addColorStop(0, 'rgba(130, 212, 196, 0.085)');
      zoneGrad.addColorStop(1, 'rgba(210, 222, 235, 0.03)');
      ctx.fillStyle = zoneGrad;
      ctx.fill();
      ctx.restore();

      if (prep.drag.hoverBoardSlot) {
        const { col, row } = prep.drag.hoverBoardSlot;
        const bx = col + 0.5;
        const by = row + 0.5;
        this.drawRangeAura(ctx, vp, prep.drag.charId, bx, by, 'ally', nowSec, true);
        this.highlightEnemiesInRange(ctx, vp, prep.drag.charId, bx, by, prep.enemyWave, nowSec);
        if (prep.drag.charId === 'izanagi') {
          this.drawIzanagiAllyLinks(ctx, vp, bx, by, prep.allyBoard, prep.drag.unitUid);
        } else if (prep.drag.charId === 'pangu') {
          this.drawSpecialTargetLink(ctx, vp, bx, by, prep.enemyWave, 'farthest', nowSec);
        } else if (prep.drag.charId === 'tianshi') {
          this.drawSpecialTargetLink(ctx, vp, bx, by, prep.enemyWave, 'lowest_hp', nowSec);
        }
      }
      return;
    }

    const focusUid = prep.hoveredUnitUid ?? prep.selectedUnitUid;
    if (focusUid !== null) {
      if (focusUid > 0) {
        const ally = prep.allyBoard.find((u) => u.uid === focusUid);
        if (ally) {
          const bx = ally.col + 0.5;
          const by = ally.row + 0.5;
          this.drawRangeAura(ctx, vp, ally.charId, bx, by, 'ally', nowSec, false);
          this.highlightEnemiesInRange(ctx, vp, ally.charId, bx, by, prep.enemyWave, nowSec);
          if (ally.charId === 'izanagi') {
            this.drawIzanagiAllyLinks(ctx, vp, bx, by, prep.allyBoard, ally.uid);
          } else if (ally.charId === 'pangu') {
            this.drawSpecialTargetLink(ctx, vp, bx, by, prep.enemyWave, 'farthest', nowSec);
          } else if (ally.charId === 'tianshi') {
            this.drawSpecialTargetLink(ctx, vp, bx, by, prep.enemyWave, 'lowest_hp', nowSec);
          }
        }
      } else {
        const enemy = prep.enemyWave[-focusUid - 1];
        if (enemy) {
          this.drawRangeAura(ctx, vp, enemy.charId, enemy.col + 0.5, enemy.row + 0.5, 'enemy', nowSec, false);
        }
      }
    }
  }

  /** 对当前射程覆盖到的敌军绘制柔和锁定角标（无格子战场直观战术反馈） */
  private highlightEnemiesInRange(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    charId: string,
    bx: number,
    by: number,
    enemies: WaveUnitSpec[],
    nowSec: number,
  ): void {
    const def = CHARACTER_MAP.get(charId);
    if (!def) return;
    const maxRange = charId === 'throne' ? 3 : def.stats1.range;
    const reach = getAttackReach(maxRange);
    const pulse = 0.65 + 0.25 * Math.sin(nowSec * 5.2);

    for (const e of enemies) {
      const ex = e.col + 0.5;
      const ey = e.row + 0.5;
      if (Math.hypot(ex - bx, ey - by) <= reach) {
        const p = boardToScreen(vp, ex, ey);
        const side = this.getTokenSize(vp, p.depthScale, false, false) + 10;
        const h = side * 0.5;
        const corner = 7;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 198, 108, ${pulse})`;
        ctx.lineWidth = 1.8;
        ctx.translate(p.sx, p.sy + 3);
        for (const [sx, sy] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          ctx.beginPath();
          ctx.moveTo(sx * (h - corner), sy * h);
          ctx.lineTo(sx * h, sy * h);
          ctx.lineTo(sx * h, sy * (h - corner));
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  private drawRangeAura(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    charId: string,
    bx: number,
    by: number,
    side: 'ally' | 'enemy',
    nowSec: number,
    isDrag: boolean,
  ): void {
    const p = boardToScreen(vp, bx, by);
    const isEnemy = side === 'enemy';
    const boost = isDrag ? 1.22 : 0.84;

    const drawRing = (tiles: number, stroke: string, fill: string, dashed: boolean, lineW = 1.6) => {
      const rx = tiles * p.cellW;
      const ry = tiles * p.cellH;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy + 3, rx, ry, 0, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      if (dashed) {
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -nowSec * 15;
      }
      ctx.stroke();
      ctx.restore();
    };

    if (isDrag) {
      const ts = this.getTokenSize(vp, p.depthScale, false, false);
      ctx.save();
      ctx.strokeStyle = 'rgba(240, 246, 252, 0.88)';
      ctx.fillStyle = 'rgba(220, 232, 246, 0.14)';
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, p.sx - ts * 0.56, p.sy + 3 - ts * 0.56, ts * 1.12, ts * 1.12, 7);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (charId === 'throne') {
      drawRing(
        3.25,
        isEnemy ? `rgba(235,115,115,${0.48 * boost})` : `rgba(238,196,104,${0.56 * boost})`,
        isEnemy ? 'rgba(220,85,95,0.045)' : 'rgba(232,192,102,0.05)',
        true,
        1.5,
      );
      drawRing(
        1.38,
        isEnemy ? `rgba(240,130,130,${0.65 * boost})` : `rgba(182,208,238,${0.74 * boost})`,
        isEnemy ? 'rgba(220,85,95,0.085)' : 'rgba(148,184,225,0.1)',
        false,
        1.8,
      );
    } else if (charId === 'izanagi') {
      drawRing(
        3.25,
        isEnemy ? `rgba(235,115,115,${0.48 * boost})` : `rgba(88,206,204,${0.54 * boost})`,
        isEnemy ? 'rgba(220,85,95,0.045)' : 'rgba(65,190,185,0.05)',
        false,
        1.5,
      );
      drawRing(
        1.52,
        isEnemy ? `rgba(240,160,120,${0.55 * boost})` : `rgba(94,238,188,${0.8 * boost})`,
        isEnemy ? 'rgba(220,130,95,0.06)' : 'rgba(82,227,182,0.1)',
        true,
        1.75,
      );
    } else if (charId === 'yutu') {
      drawRing(
        4.25,
        isEnemy ? `rgba(235,115,115,${0.48 * boost})` : `rgba(238,150,84,${0.56 * boost})`,
        isEnemy ? 'rgba(220,85,95,0.04)' : 'rgba(235,148,84,0.045)',
        false,
        1.5,
      );
      drawRing(1.36, `rgba(245,96,96,${0.58 * boost})`, '', true, 1.35);
    } else if (charId === 'pangu') {
      drawRing(
        1.38,
        isEnemy ? `rgba(235,115,115,${0.56 * boost})` : `rgba(127,216,194,${0.72 * boost})`,
        isEnemy ? 'rgba(220,85,95,0.06)' : 'rgba(98,212,188,0.09)',
        false,
        1.75,
      );
    } else if (charId === 'tianshi') {
      drawRing(
        1.38,
        isEnemy ? `rgba(235,115,115,${0.56 * boost})` : `rgba(192,162,248,${0.72 * boost})`,
        isEnemy ? 'rgba(220,85,95,0.06)' : 'rgba(176,142,240,0.09)',
        false,
        1.75,
      );
    } else {
      drawRing(
        2.25,
        isEnemy ? `rgba(235,115,115,${0.52 * boost})` : `rgba(238,186,96,${0.64 * boost})`,
        isEnemy ? 'rgba(220,85,95,0.055)' : 'rgba(236,184,96,0.07)',
        false,
        1.65,
      );
    }
  }

  /** 备战期战术指示线：盘古锁定最远敌（遥斩）、天师锁定最低血敌（同化） */
  private drawSpecialTargetLink(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    bx: number,
    by: number,
    enemies: WaveUnitSpec[],
    kind: 'farthest' | 'lowest_hp',
    nowSec: number,
  ): void {
    if (enemies.length === 0) return;
    let pick = enemies[0];
    if (kind === 'farthest') {
      let bestD = -1;
      for (const e of enemies) {
        const d = Math.hypot(e.col + 0.5 - bx, e.row + 0.5 - by);
        if (d > bestD) {
          bestD = d;
          pick = e;
        }
      }
    } else {
      let bestHp = Infinity;
      for (const e of enemies) {
        const def = CHARACTER_MAP.get(e.charId);
        if (!def) continue;
        const base = scaleStats(def.stats1, e.star).hp;
        const mult = e.charId === 'tianshi' ? 1 + 0.025 * Math.min(10, e.growthStacks ?? 0) : 1;
        const hp = Math.round(base * mult);
        if (hp < bestHp) {
          bestHp = hp;
          pick = e;
        }
      }
    }

    const p0 = boardToScreen(vp, bx, by);
    const p1 = boardToScreen(vp, pick.col + 0.5, pick.row + 0.5);
    const color = kind === 'farthest' ? 'rgba(128, 240, 214, 0.72)' : 'rgba(204, 172, 255, 0.76)';
    const ts = this.getTokenSize(vp, p1.depthScale, false, false) + 12;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.7;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -nowSec * 22;
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy + 3);
    ctx.lineTo(p1.sx, p1.sy + 3);
    ctx.stroke();
    ctx.setLineDash([]);

    // 目标旋转菱形/封印框标记
    ctx.translate(p1.sx, p1.sy + 3);
    ctx.strokeStyle = kind === 'farthest' ? '#9ef7e6' : '#e0ccff';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(0, 0, ts * 0.62, ts * 0.52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawIzanagiAllyLinks(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    bx: number,
    by: number,
    allies: RosterUnit[],
    selfUid: number,
  ): void {
    const p0 = boardToScreen(vp, bx, by);
    for (const a of allies) {
      if (a.uid === selfUid || a.location !== 'board') continue;
      const ax = a.col + 0.5;
      const ay = a.row + 0.5;
      if (Math.hypot(ax - bx, ay - by) <= 1.6) {
        const p1 = boardToScreen(vp, ax, ay);
        ctx.save();
        ctx.strokeStyle = 'rgba(104, 242, 196, 0.72)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy + 3);
        ctx.lineTo(p1.sx, p1.sy + 3);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.ellipse(p1.sx, p1.sy + 5, p1.cellW * 0.36, p1.cellH * 0.36, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(104, 242, 196, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  /** 第一层：地面接触阴影与阵营光环 */
  private drawUnitShadow(ctx: CanvasRenderingContext2D, vp: ArenaViewport, u: CombatUnit, isFocused: boolean): void {
    const p = boardToScreen(vp, u.x + u.lungeX, u.y + u.lungeY);
    const side = this.getTokenSize(vp, p.depthScale, u.isClone, u.yutuRaging);
    let jumpZ = 0;
    if (u.leap) {
      const lp = Math.min(1, u.leap.elapsed / u.leap.duration);
      jumpZ = Math.sin(lp * Math.PI) * u.leap.arcHeight * vp.avgCellH * 1.18;
    }
    const shadowScale = Math.max(0.42, 1 - jumpZ / 115);

    ctx.save();
    ctx.globalAlpha = u.alive ? Math.min(1, u.spawnAnim * 1.2) : u.deathAlpha;
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy + side * 0.44, side * 0.56 * shadowScale, side * 0.19 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(4, 6, 10, ${0.62 * shadowScale})`;
    ctx.fill();

    // 敌我阵营底座细环
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy + side * 0.42, side * 0.58, side * 0.18, 0, 0, Math.PI * 2);
    ctx.strokeStyle =
      u.side === 'ally'
        ? isFocused
          ? 'rgba(136, 246, 206, 0.92)'
          : 'rgba(92, 212, 176, 0.52)'
        : isFocused
          ? 'rgba(255, 134, 140, 0.92)'
          : 'rgba(228, 94, 108, 0.54)';
    ctx.lineWidth = isFocused ? 2.1 : 1.35;
    ctx.stroke();
    ctx.restore();
  }

  /** 第二层：方形淡银卡牌棋子本体（头部精准裁切 + 四卡个性化内框） */
  private drawSquareTokenBody(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    u: CombatUnit,
    nowSec: number,
    isFocused: boolean,
    rm: boolean,
    isPrep: boolean,
  ): void {
    const def = CHARACTER_MAP.get(u.charId);
    const theme = def?.cardTheme;
    const { totalLift, scale, side, sx, sy } = this.getUnitLiftAndScale(vp, u, nowSec, isFocused, rm, isPrep);

    const flipCos = Math.cos(u.flipProgress * Math.PI);
    const assimCos = u.assimilateFlip > 0 ? Math.cos(u.assimilateFlip * Math.PI) : 1;
    const scaleX = Math.max(0.08, Math.abs(flipCos) * Math.abs(assimCos));
    const showAltArt = u.charId === 'yutu' && u.flipProgress >= 0.5;
    const centerY = sy - totalLift;

    ctx.save();
    ctx.globalAlpha = u.alive ? Math.min(1, u.spawnAnim * 1.2) : u.deathAlpha;

    // 3★ 孙悟空未触发分身前：环绕三枚柔和金色毫毛光点
    if (!rm && u.charId === 'wukong' && u.star === 3 && !u.isClone && u.alive) {
      for (let i = 0; i < 3; i++) {
        const ang = nowSec * 1.9 + (i * Math.PI * 2) / 3;
        const hx = sx + Math.cos(ang) * (side * 0.68);
        const hy = centerY + Math.sin(ang) * (side * 0.36);
        ctx.fillStyle = 'rgba(255, 226, 132, 0.85)';
        ctx.beginPath();
        ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 御兔狂暴期：背景炽烈脉冲气焰环
    if (!rm && u.yutuRaging && u.alive) {
      const pulse = 0.55 + 0.3 * Math.sin(nowSec * 12);
      const rg = ctx.createRadialGradient(sx, centerY, side * 0.3, sx, centerY, side * 0.82);
      rg.addColorStop(0, `rgba(255, 118, 62, ${0.42 * pulse})`);
      rg.addColorStop(1, 'rgba(255, 62, 52, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(sx, centerY, side * 0.82, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(sx, centerY);
    if (!rm) {
      ctx.rotate(u.tiltAngle + (u.recoil > 0.01 ? -u.facing * u.recoil * 0.24 : 0));
    }
    ctx.scale(scale * scaleX, scale);

    const h = side * 0.5;
    const isChamfer = u.charId === 'throne';
    const radius = isChamfer ? 4 : u.charId === 'izanagi' ? 9 : 6;

    // 施法 / 狂暴 / 选中外发光
    if (u.yutuRaging) {
      ctx.save();
      ctx.shadowColor = 'rgba(255, 76, 62, 0.85)';
      ctx.shadowBlur = 13;
      this.traceSquarePath(ctx, -h, -h, side, radius, isChamfer);
      ctx.fillStyle = 'rgba(255, 80, 65, 0.28)';
      ctx.fill();
      ctx.restore();
    } else if (u.castGlow > 0.05 || isFocused) {
      ctx.save();
      ctx.shadowColor = isFocused ? 'rgba(235, 242, 250, 0.75)' : theme?.barGlow ?? '#ffe29a';
      ctx.shadowBlur = isFocused ? 11 : 14 * u.castGlow;
      this.traceSquarePath(ctx, -h, -h, side, radius, isChamfer);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fill();
      ctx.restore();
    }

    // 费用金属方框：1 费淡银色拉丝框 / 2 费青玉翡翠框 / 被同化分身紫金流光框
    const rimGrad = ctx.createLinearGradient(-h, -h, h, h);
    if (u.assimilated) {
      rimGrad.addColorStop(0, '#f0e2ff');
      rimGrad.addColorStop(0.48, '#b58cf2');
      rimGrad.addColorStop(1, '#5b3c8c');
    } else if (u.isClone) {
      rimGrad.addColorStop(0, '#f7f0de');
      rimGrad.addColorStop(0.5, '#d9ceb4');
      rimGrad.addColorStop(1, '#8f846f');
    } else if (u.cost === 2) {
      if (u.star === 3) {
        rimGrad.addColorStop(0, '#e8fff7');
        rimGrad.addColorStop(0.36, '#9be8d0');
        rimGrad.addColorStop(0.7, '#58b398');
        rimGrad.addColorStop(1, '#2c6e5c');
      } else if (u.star === 2) {
        rimGrad.addColorStop(0, '#d2faec');
        rimGrad.addColorStop(0.46, '#6dc4a9');
        rimGrad.addColorStop(1, '#2c6b58');
      } else {
        rimGrad.addColorStop(0, '#b8f0de');
        rimGrad.addColorStop(0.5, '#59b096');
        rimGrad.addColorStop(1, '#275c4d');
      }
    } else if (u.star === 3) {
      rimGrad.addColorStop(0, '#fbfaf7');
      rimGrad.addColorStop(0.32, '#ebe4d0');
      rimGrad.addColorStop(0.68, '#cfd7e2');
      rimGrad.addColorStop(1, '#98a2b0');
    } else if (u.star === 2) {
      rimGrad.addColorStop(0, '#f7fafe');
      rimGrad.addColorStop(0.45, '#d6dfe9');
      rimGrad.addColorStop(1, '#8c99a8');
    } else {
      rimGrad.addColorStop(0, '#eaeff6');
      rimGrad.addColorStop(0.5, '#c2cbd6');
      rimGrad.addColorStop(1, '#7c8898');
    }

    this.traceSquarePath(ctx, -h, -h, side, radius, isChamfer);
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = 'rgba(12, 15, 20, 0.88)';
    ctx.stroke();

    // 底部极细敌我辨识底边线（一眼区分敌我同款棋子）
    ctx.fillStyle = u.side === 'ally' ? '#49d99f' : '#e85d6b';
    ctx.fillRect(-h * 0.56, h - 2.3, side * 0.56, 1.8);

    // 内嵌方形头部立绘
    const pad = u.isClone ? 2.4 : 3.1;
    const inner = side - pad * 2;
    ctx.save();
    this.traceSquarePath(ctx, -h + pad, -h + pad, inner, Math.max(2, radius - 2), isChamfer);
    ctx.clip();

    const artKey = u.isClone ? 'wukong_clone' : showAltArt ? 'yutu_rage' : u.charId;
    const img = this.images.cards.get(artKey);
    if (img && img.complete && img.naturalWidth > 0) {
      const crop = computeSquareCropRect(artKey, img.naturalWidth, img.naturalHeight);
      ctx.drawImage(img, crop.sx, crop.sy, crop.side, crop.side, -h + pad, -h + pad, inner, inner);
    } else {
      ctx.fillStyle = '#252a33';
      ctx.fillRect(-h + pad, -h + pad, inner, inner);
    }

    // 轻柔内框暗角，提升金属镶嵌质感
    const vig = ctx.createRadialGradient(0, 0, inner * 0.28, 0, 0, inner * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(6,8,12,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(-h + pad, -h + pad, inner, inner);

    // 至高王座处于「炮击」待发状态时，胸口金核泛光
    if (u.charId === 'throne' && u.throneNextMode === 'cannon' && u.alive) {
      const pulse = rm ? 0.48 : 0.36 + 0.28 * Math.sin(nowSec * 7.5);
      const cg = ctx.createRadialGradient(inner * 0.08, inner * 0.08, 1, inner * 0.08, inner * 0.08, inner * 0.42);
      cg.addColorStop(0, `rgba(255, 236, 148, ${pulse})`);
      cg.addColorStop(1, 'rgba(255, 190, 68, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(-h, -h, side, side);
    }

    if (u.hitFlash > 0.02) {
      ctx.fillStyle = `rgba(255, 245, 232, ${u.hitFlash * 0.5})`;
      ctx.fillRect(-h, -h, side, side);
    }
    if (u.healFlash > 0.02) {
      ctx.fillStyle = `rgba(110, 250, 200, ${u.healFlash * 0.34})`;
      ctx.fillRect(-h, -h, side, side);
    }
    ctx.restore();

    // 四张 1 费卡专属方形内框纹饰
    this.drawSquareMotifTrim(ctx, u, h, pad, radius, isChamfer, showAltArt);

    // 特殊状态角标（御兔狂暴倍率 / 3★ 孙悟空金毫毛印）
    if (u.yutuRaging && showAltArt) {
      ctx.fillStyle = 'rgba(162, 26, 32, 0.94)';
      ctx.strokeStyle = '#ffd87a';
      ctx.lineWidth = 1;
      this.roundRect(ctx, -h + 3, h - 14, side - 6, 11.5, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff6dc';
      ctx.font = '700 9.5px "Cinzel", "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`×${u.yutuRageMult.toFixed(2)}`, 0, h - 8);
    } else if (u.charId === 'wukong' && u.star === 3 && !u.isClone) {
      ctx.fillStyle = 'rgba(24, 18, 10, 0.9)';
      ctx.strokeStyle = '#f5c763';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(h - 8, h - 8, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#ffe694';
      ctx.lineWidth = 1.15;
      for (const ang of [-0.45, 0, 0.45]) {
        ctx.beginPath();
        ctx.moveTo(h - 8, h - 4.8);
        ctx.lineTo(h - 8 + Math.sin(ang) * 4.2, h - 11);
        ctx.stroke();
      }
    } else if (u.charId === 'tianshi' && u.tianshiStacks > 0 && !u.assimilated) {
      // 天师「万分日进」成长层数角标（满 10 层亮起鎏金印）
      const maxed = u.tianshiStacks >= 10;
      ctx.fillStyle = maxed ? 'rgba(66, 46, 12, 0.94)' : 'rgba(28, 20, 48, 0.92)';
      ctx.strokeStyle = maxed ? '#ffe28a' : '#c9a8ff';
      ctx.lineWidth = 1;
      this.roundRect(ctx, h - 17, h - 13.5, 14.5, 11, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = maxed ? '#fff4cc' : '#efe6ff';
      ctx.font = '700 8.5px "Cinzel", "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${u.tianshiStacks}`, h - 9.8, h - 7.8);
    }

    // 被天师同化的分身左上角「同」字紫金印
    if (u.assimilated) {
      ctx.fillStyle = 'rgba(54, 30, 88, 0.94)';
      ctx.strokeStyle = '#ffe39a';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(-h + 8.5, -h + 8.5, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff0c2';
      ctx.font = '700 8px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('同', -h + 8.5, -h + 8.8);
    }

    ctx.restore();
  }

  /** 第三层：独立置顶血条 + 个性化资源槽 + 星级宝石（永不被邻近棋子遮挡） */
  private drawUnitBars(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    u: CombatUnit,
    nowSec: number,
    isFocused: boolean,
    rm: boolean,
    isPrep: boolean,
  ): void {
    const { totalLift, scale, side, sx, sy } = this.getUnitLiftAndScale(vp, u, nowSec, isFocused, rm, isPrep);
    const h = side * 0.5 * scale;
    const centerY = sy - totalLift;

    const barW = Math.max(38, side + 4);
    const hpH = u.isClone ? 4.2 : 5.6;
    const subH = u.isClone ? 0 : u.charId === 'throne' ? 5.6 : 3.4;
    const barTop = centerY - h - hpH - subH - 4.2;
    const barX = sx - barW * 0.5;

    ctx.save();
    ctx.globalAlpha = u.alive ? Math.min(1, u.spawnAnim * 1.2) : u.deathAlpha;

    if (!u.isClone) {
      this.drawStarJewels(ctx, sx, barTop - 4.2, u.star);
    }

    // 血条金属外槽
    ctx.fillStyle = 'rgba(9, 11, 15, 0.92)';
    this.roundRect(ctx, barX - 1, barTop - 1, barW + 2, hpH + subH + (subH > 0 ? 3 : 2), 2.2);
    ctx.fill();
    ctx.strokeStyle = u.throneSwapFlash > 0.1
      ? `rgba(255, 224, 130, ${0.5 + u.throneSwapFlash * 0.5})`
      : 'rgba(205, 215, 228, 0.5)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    const hpPct = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
    const dispPct = Math.max(hpPct, Math.min(1, u.displayHp / Math.max(1, u.maxHp)));

    if (dispPct > hpPct + 0.004) {
      ctx.fillStyle = 'rgba(255, 234, 198, 0.88)';
      ctx.fillRect(barX, barTop, barW * dispPct, hpH);
    }

    ctx.fillStyle = u.side === 'ally' ? (u.isClone ? '#8ce39e' : '#35cc8b') : '#e24e5e';
    ctx.fillRect(barX, barTop, barW * hpPct, hpH);

    // 顶部细微高光带增强质感
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(barX, barTop, barW * hpPct, 1.3);

    // 每 250 生命刻度线
    if (!u.isClone && u.maxHp >= 400 && u.maxHp < 6000) {
      const segs = Math.floor(u.maxHp / 250);
      ctx.fillStyle = 'rgba(8, 10, 14, 0.58)';
      for (let s = 1; s <= Math.min(12, segs); s++) {
        const tx = barX + barW * ((s * 250) / u.maxHp);
        ctx.fillRect(tx, barTop, 0.9, hpH * 0.72);
      }
    }

    // 个性化资源槽
    if (!u.isClone) {
      const subY = barTop + hpH + 1;
      if (u.charId === 'throne') {
        const half = (barW - 1.5) * 0.5;
        const isPunch = u.throneNextMode === 'punch';
        ctx.fillStyle = isPunch ? '#cddcef' : 'rgba(52, 62, 78, 0.72)';
        ctx.fillRect(barX, subY, half, subH);
        ctx.fillStyle = !isPunch ? '#ffd261' : 'rgba(66, 58, 40, 0.72)';
        ctx.fillRect(barX + half + 1.5, subY, half, subH);
        // 拳（钢块）/ 炮（金核）微符
        ctx.fillStyle = isPunch ? '#1b222e' : 'rgba(200,210,222,0.42)';
        ctx.fillRect(barX + half * 0.5 - 3.2, subY + 1.4, 6.4, subH - 2.8);
        ctx.fillStyle = !isPunch ? '#3a2704' : 'rgba(224,198,132,0.42)';
        ctx.beginPath();
        ctx.arc(barX + half + 1.5 + half * 0.5, subY + subH * 0.5, 1.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (u.charId === 'yutu' && u.yutuRaging) {
        const ragePct = Math.max(0, Math.min(1, u.yutuRageTimer / Math.max(0.01, u.yutuRageDuration)));
        const rg = ctx.createLinearGradient(barX, 0, barX + barW, 0);
        rg.addColorStop(0, '#ff4545');
        rg.addColorStop(1, '#ffcb59');
        ctx.fillStyle = rg;
        ctx.fillRect(barX, subY, barW * ragePct, subH);
      } else if (u.manaMax > 0) {
        const manaPct = Math.max(0, Math.min(1, u.mana / u.manaMax));
        if (u.charId === 'izanagi') {
          ctx.fillStyle = manaPct >= 0.88 ? '#9cfff7' : '#3ec7c2';
        } else if (u.charId === 'pangu') {
          ctx.fillStyle = manaPct >= 0.85 ? '#c7fff0' : '#46c7b4';
        } else if (u.charId === 'tianshi') {
          ctx.fillStyle = u.assimilation?.active ? '#ffe39a' : manaPct >= 0.85 ? '#ead8ff' : '#a986ec';
        } else if (u.charId === 'yutu') {
          ctx.fillStyle = manaPct >= 0.8 ? '#ff604a' : manaPct >= 0.5 ? '#f29546' : '#58a2eb';
        } else {
          ctx.fillStyle = manaPct >= 0.85 ? '#ffd670' : '#4a98eb';
        }
        const fillW = barW * manaPct;
        ctx.fillRect(barX, subY, fillW, subH);
        // 受击回蓝亮白青光闪脉冲
        if (u.manaFlash > 0.05 && fillW > 1) {
          ctx.fillStyle = `rgba(218, 248, 255, ${u.manaFlash * 0.72})`;
          ctx.fillRect(barX, subY, fillW, subH);
        }
        // 施法后法力锁定期间微暗条纹提示
        if (u.manaLockTimer > 0 && manaPct < 0.05) {
          ctx.fillStyle = 'rgba(130, 145, 168, 0.32)';
          ctx.fillRect(barX, subY, barW, subH);
        }
      }
    }
    ctx.restore();
  }

  private drawSquareMotifTrim(
    ctx: CanvasRenderingContext2D,
    u: CombatUnit,
    h: number,
    pad: number,
    radius: number,
    isChamfer: boolean,
    isYutuRage: boolean,
  ): void {
    ctx.save();
    const x0 = -h + pad;
    const inner = (h - pad) * 2;

    if (u.charId === 'wukong') {
      this.traceSquarePath(ctx, x0, x0, inner, Math.max(2, radius - 2), false);
      ctx.strokeStyle = u.isClone ? 'rgba(255, 226, 140, 0.78)' : 'rgba(232, 174, 86, 0.82)';
      ctx.lineWidth = 1.15;
      ctx.stroke();
      if (!u.isClone) {
        ctx.fillStyle = '#f5c66c';
        for (const [cx, cy] of [
          [x0 + 2.2, x0 + 2.2],
          [-x0 - 2.2, x0 + 2.2],
          [x0 + 2.2, -x0 - 2.2],
          [-x0 - 2.2, -x0 - 2.2],
        ]) {
          ctx.beginPath();
          ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (u.charId === 'throne') {
      this.traceSquarePath(ctx, x0, x0, inner, 2, isChamfer);
      ctx.strokeStyle =
        u.throneNextMode === 'cannon' ? 'rgba(255, 216, 110, 0.9)' : 'rgba(138, 174, 218, 0.85)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#e5c375';
      for (const [rx, ry] of [
        [x0 + 3.6, x0 + 3.6],
        [-x0 - 3.6, x0 + 3.6],
        [x0 + 3.6, -x0 - 3.6],
        [-x0 - 3.6, -x0 - 3.6],
      ]) {
        ctx.fillRect(rx - 1.2, ry - 1.2, 2.4, 2.4);
      }
    } else if (u.charId === 'izanagi') {
      this.traceSquarePath(ctx, x0, x0, inner, Math.max(2, radius - 2), false);
      ctx.strokeStyle = 'rgba(86, 212, 204, 0.82)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#dbfffc';
      for (const [cx, cy] of [
        [x0 + 3, x0 + 3],
        [-x0 - 3, x0 + 3],
        [x0 + 3, -x0 - 3],
        [-x0 - 3, -x0 - 3],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 1.45, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (u.charId === 'yutu') {
      this.traceSquarePath(ctx, x0 + 0.8, x0 + 0.8, inner - 1.6, Math.max(2, radius - 2), false);
      if (isYutuRage) {
        ctx.strokeStyle = '#ff6b52';
        ctx.lineWidth = 1.65;
        ctx.stroke();
      } else {
        ctx.setLineDash([3.6, 2.6]);
        ctx.strokeStyle = 'rgba(242, 154, 92, 0.88)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (u.charId === 'pangu') {
      // 盘古：混沌青碧内框 + 四角太极金印
      this.traceSquarePath(ctx, x0, x0, inner, Math.max(2, radius - 2), false);
      ctx.strokeStyle = 'rgba(127, 216, 194, 0.88)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#e8c27a';
      for (const [cx, cy] of [
        [x0 + 3.4, x0 + 3.4],
        [-x0 - 3.4, x0 + 3.4],
        [x0 + 3.4, -x0 - 3.4],
        [-x0 - 3.4, -x0 - 3.4],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (u.charId === 'tianshi') {
      // 天师：紫金符箓框 + 内层金虚符线
      this.traceSquarePath(ctx, x0, x0, inner, Math.max(2, radius - 2), false);
      ctx.strokeStyle = 'rgba(183, 156, 240, 0.9)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = 'rgba(240, 212, 136, 0.72)';
      ctx.lineWidth = 0.9;
      this.traceSquarePath(ctx, x0 + 2.2, x0 + 2.2, inner - 4.4, Math.max(2, radius - 3), false);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  private drawUnitNameplate(ctx: CanvasRenderingContext2D, vp: ArenaViewport, u: CombatUnit): void {
    const p = boardToScreen(vp, u.x + u.lungeX, u.y + u.lungeY);
    const side = this.getTokenSize(vp, p.depthScale, u.isClone, u.yutuRaging);
    const label = u.isClone
      ? '小悟空 · 分身'
      : u.assimilated
        ? `同化 · ${u.name}`
        : u.charId === 'throne'
          ? `${u.name} · ${u.throneNextMode === 'punch' ? '下击:拳1格' : '下击:炮3格'}`
          : u.charId === 'yutu' && u.yutuRaging
            ? `${u.name} · 狂暴`
            : u.charId === 'tianshi' && u.assimilation?.active
              ? `${u.name} · 同化引导`
              : u.name;
    ctx.save();
    ctx.font = '600 12px "Noto Sans SC", system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    const pw = tw + 16;
    const ph = 22;
    const px = Math.max(8, Math.min(vp.canvasW - pw - 8, p.sx - pw * 0.5));
    const py = Math.min(vp.canvasH - ph - 6, p.sy + side * 0.5 + 8);
    ctx.fillStyle = 'rgba(12, 15, 21, 0.94)';
    ctx.strokeStyle = 'rgba(218, 198, 154, 0.72)';
    ctx.lineWidth = 1;
    this.roundRect(ctx, px, py, pw, ph, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f7f3ea';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + pw * 0.5, py + ph * 0.5 + 0.5);
    ctx.restore();
  }

  private drawStarJewels(ctx: CanvasRenderingContext2D, cx: number, cy: number, star: StarLevel): void {
    const gap = 8.8;
    const startX = cx - ((star - 1) * gap) * 0.5;
    const fill = star === 3 ? '#ffdc70' : star === 2 ? '#f2f7fc' : '#e0b082';
    const stroke = star === 3 ? '#6b4708' : star === 2 ? '#394759' : '#4a2e14';
    const r = star === 3 ? 4.2 : star === 2 ? 3.7 : 3.4;

    ctx.save();
    for (let i = 0; i < star; i++) {
      const x = startX + i * gap;
      ctx.beginPath();
      ctx.moveTo(x, cy - r);
      ctx.lineTo(x + r * 0.78, cy);
      ctx.lineTo(x, cy + r);
      ctx.lineTo(x - r * 0.78, cy);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
    ctx.restore();
  }

  private buildPrepUnits(prep: PrepRenderState): CombatUnit[] {
    const out: CombatUnit[] = [];
    prep.enemyWave.forEach((e, idx) => {
      out.push(
        this.makePreviewUnit(e.charId, e.star, 'enemy', e.col + 0.5, e.row + 0.5, -(idx + 1), e.growthStacks ?? 0),
      );
    });
    for (const a of prep.allyBoard) {
      out.push(this.makePreviewUnit(a.charId, a.star, 'ally', a.col + 0.5, a.row + 0.5, a.uid, a.growthStacks ?? 0));
    }
    return out;
  }

  private makePreviewUnit(
    charId: string,
    star: StarLevel,
    side: 'ally' | 'enemy',
    x: number,
    y: number,
    sourceUid: number,
    growthStacks = 0,
  ): CombatUnit {
    const def = CHARACTER_MAP.get(charId)!;
    const scaled = scaleStats(def.stats1, star);
    const stacks = charId === 'tianshi' ? Math.max(0, Math.min(10, growthStacks)) : 0;
    const mult = charId === 'tianshi' ? 1 + 0.025 * stacks : 1;
    const s = { ...scaled, hp: Math.round(scaled.hp * mult), atk: Math.round(scaled.atk * mult) };
    return {
      uid: sourceUid,
      sourceUid,
      charId,
      name: def.name,
      cost: def.cost,
      star,
      side,
      isClone: false,
      alive: true,
      x,
      y,
      vx: 0,
      vy: 0,
      facing: side === 'ally' ? 1 : -1,
      radius: 0.48,
      mass: charId === 'throne' ? 1.85 : 1.0,
      stuckTimer: 0,
      flankSign: 1,
      lastDistToTarget: 999,
      baseMaxHp: s.hp,
      baseAtk: s.atk,
      baseAp: s.ap,
      baseArmor: s.armor,
      baseMr: s.mr,
      baseAs: s.as,
      baseMs: s.ms,
      baseRange: s.range,
      bonusAsPct: 0,
      maxHp: s.hp,
      hp: s.hp,
      displayHp: s.hp,
      atk: s.atk,
      ap: s.ap,
      armor: s.armor,
      mr: s.mr,
      as: s.as,
      ms: s.ms,
      manaMax: s.mana,
      mana: 0,
      range: charId === 'throne' ? 1 : s.range,
      targetUid: null,
      attackCooldown: 0,
      actionLock: 0,
      manaLockTimer: 0,
      throneNextMode: 'punch',
      throneSwapFlash: 0,
      ccImmuneTimer: 0,
      tianshiStacks: stacks,
      assimilation: null,
      assimilated: false,
      yutuRaging: false,
      yutuRageTimer: 0,
      yutuRageDuration: 0,
      yutuRageMult: 1,
      yutuPunchHand: 1,
      wukongCloneSpawned: false,
      lungeX: 0,
      lungeY: 0,
      recoil: 0,
      hitFlash: 0,
      healFlash: 0,
      manaFlash: 0,
      scalePop: 0,
      tiltAngle: 0,
      flipProgress: 0,
      assimilateFlip: 0,
      walkPhase: 0,
      deathAlpha: 1,
      castGlow: 0,
      spawnAnim: 1,
      debuffs: [],
      dmgPhysical: 0,
      dmgMagic: 0,
      dmgTaken: 0,
      healingDone: 0,
      kills: 0,
      casts: 0,
    };
  }

  // ==================== 地面层特效 ====================
  private drawGroundVfx(ctx: CanvasRenderingContext2D, vp: ArenaViewport, list: VfxEffect[]): void {
    for (const e of list) {
      const t = Math.min(1, e.elapsed / e.duration);
      const p = boardToScreen(vp, e.x, e.y);

      if (e.kind === 'gong_wave') {
        const rad = (e.radius ?? 4) * (0.1 + 0.9 * (1 - Math.pow(1 - t, 2.4)));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.55;
        ctx.strokeStyle = '#f5d482';
        ctx.lineWidth = Math.max(1, 3.2 * (1 - t));
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy, rad * p.cellW, rad * p.cellH * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'wukong_slam_ring') {
        // 定海重砸落点收缩金环预警
        const rad = (e.radius ?? 0.8) * (1.25 - 0.55 * t);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = '#ffd875';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy + 4, rad * p.cellW, rad * p.cellH, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'shockwave') {
        const rad = (e.radius ?? 1) * (0.2 + 0.9 * (1 - Math.pow(1 - t, 2.5)));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.86;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = Math.max(1, 4.5 * (1 - t));
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy + 4, rad * p.cellW, rad * p.cellH, 0, 0, Math.PI * 2);
        ctx.stroke();
        // 内层细回波
        if (t > 0.15) {
          ctx.globalAlpha = (1 - t) * 0.48;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(p.sx, p.sy + 4, rad * 0.68 * p.cellW, rad * 0.68 * p.cellH, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (e.kind === 'water_ripple') {
        const rad = (e.radius ?? 0.5) * (0.25 + 0.95 * t);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.72;
        ctx.strokeStyle = '#82f7ee';
        ctx.lineWidth = 1.8 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy + 4, rad * p.cellW, rad * p.cellH, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'ground_crack') {
        const alpha = t < 0.18 ? t / 0.18 : 1 - (t - 0.18) / 0.82;
        const rad = e.radius ?? 0.9;
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.translate(p.sx, p.sy + 6);
        // 中心焦灼余辉
        const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, rad * p.cellH * 0.65);
        cg.addColorStop(0, 'rgba(255, 200, 96, 0.36)');
        cg.addColorStop(1, 'rgba(255, 160, 50, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * p.cellW * 0.7, rad * p.cellH * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8 + (e.id % 5) * 0.28;
          const lenX = Math.cos(a) * rad * p.cellW * (0.62 + (i % 2) * 0.36);
          const lenY = Math.sin(a) * rad * p.cellH * (0.62 + (i % 2) * 0.36);
          ctx.strokeStyle = 'rgba(10, 8, 6, 0.9)';
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(lenX * 0.5 + lenY * 0.11, lenY * 0.5 - lenX * 0.08);
          ctx.lineTo(lenX, lenY);
          ctx.stroke();
          ctx.strokeStyle = e.color;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }
        ctx.restore();
      } else if (e.kind === 'tide_vortex') {
        // 伊邪那岐「国生み」多层螺旋神潮漩涡
        const rad = e.radius ?? 1.55;
        const grow = 1 - Math.pow(1 - Math.min(1, t * 2.5), 2);
        const alpha = (1 - t) * 0.92;
        const rx = rad * p.cellW * grow;
        const ry = rad * p.cellH * grow;
        ctx.save();
        ctx.globalAlpha = alpha;
        const grad = ctx.createRadialGradient(p.sx, p.sy + 4, 3, p.sx, p.sy + 4, Math.max(rx, ry));
        grad.addColorStop(0, 'rgba(200, 255, 252, 0.55)');
        grad.addColorStop(0.42, 'rgba(42, 178, 190, 0.38)');
        grad.addColorStop(0.78, 'rgba(22, 86, 128, 0.24)');
        grad.addColorStop(1, 'rgba(16, 52, 84, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy + 4, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(p.sx, p.sy + 4);
        ctx.scale(1, ry / Math.max(1, rx));
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          const baseA = t * 5.6 + (k * Math.PI) / 2;
          ctx.arc(0, 0, rx * (0.35 + k * 0.2), baseA, baseA + Math.PI * 0.78);
          ctx.strokeStyle = k >= 2 ? '#ecfffe' : '#65f2e8';
          ctx.lineWidth = k === 3 ? 2.8 : 1.9;
          ctx.stroke();
        }
        // 外圈旋转灵珠
        for (let m = 0; m < 6; m++) {
          const ma = -t * 4.0 + (m * Math.PI * 2) / 6;
          ctx.fillStyle = '#e8fffd';
          ctx.beginPath();
          ctx.arc(Math.cos(ma) * rx * 0.88, Math.sin(ma) * rx * 0.88, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (e.kind === 'heal_lotus') {
        const rad = (e.radius ?? 0.72) * (0.38 + 0.72 * t);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.88;
        ctx.strokeStyle = '#6cf5c8';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy + 6, rad * p.cellW, rad * p.cellH, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 双层上升净化光环
        ctx.strokeStyle = '#ecfff9';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(p.sx, p.sy + 4 - t * 30, rad * p.cellW * 0.72, rad * p.cellH * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // ==================== 空中特效 ====================
  private drawAirVfx(ctx: CanvasRenderingContext2D, vp: ArenaViewport, list: VfxEffect[]): void {
    for (const e of list) {
      const t = Math.min(1, e.elapsed / e.duration);
      const p1 = boardToScreen(vp, e.x, e.y);
      const p2 = e.x2 !== undefined && e.y2 !== undefined ? boardToScreen(vp, e.x2, e.y2) : p1;

      if (e.kind === 'staff_sweep') {
        const ang = Math.atan2(p2.sy - p1.sy, p2.sx - p1.sx);
        const dist = Math.hypot(p2.sx - p1.sx, p2.sy - p1.sy);
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.94;
        ctx.translate(p1.sx, p1.sy - 2);
        ctx.rotate(ang);
        const sweep = -0.9 + t * 1.8;
        // 双层弯月残影
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 6 * (1 - t * 0.55);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(30, dist), sweep - 0.62, sweep);
        ctx.stroke();
        ctx.strokeStyle = '#fff5d1';
        ctx.lineWidth = 2.2 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(30, dist), sweep - 0.45, sweep);
        ctx.stroke();
        // 金箍棒身
        ctx.rotate(sweep);
        ctx.strokeStyle = '#332417';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(dist + 8, 0);
        ctx.stroke();
        ctx.strokeStyle = '#ffdb78';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(dist - 9, 0);
        ctx.lineTo(dist + 10, 0);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'wukong_slam_staff') {
        const slamPhase = Math.min(1, t / 0.45);
        const alpha = t < 0.45 ? Math.min(1, t / 0.1) : 1 - (t - 0.45) / 0.55;
        const dropY = (1 - Math.pow(slamPhase, 2.8)) * 132;
        const staffW = 12 + (e.star ?? 1) * 3.2;
        const staffH = 126 + (e.star ?? 1) * 18;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(p2.sx, p2.sy - dropY + 4);
        // 气浪光柱
        const glow = ctx.createLinearGradient(-staffW * 2.5, 0, staffW * 2.5, 0);
        glow.addColorStop(0, 'rgba(255, 198, 82, 0)');
        glow.addColorStop(0.5, 'rgba(255, 228, 138, 0.62)');
        glow.addColorStop(1, 'rgba(255, 198, 82, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(-staffW * 2.5, -staffH, staffW * 5, staffH);
        // 乌铁棒身
        const body = ctx.createLinearGradient(-staffW * 0.5, 0, staffW * 0.5, 0);
        body.addColorStop(0, '#2a2016');
        body.addColorStop(0.42, '#614c36');
        body.addColorStop(1, '#1a130d');
        ctx.fillStyle = body;
        ctx.fillRect(-staffW * 0.5, -staffH, staffW, staffH);
        // 顶部与底部雕纹金箍
        const cap = ctx.createLinearGradient(-staffW * 0.65, 0, staffW * 0.65, 0);
        cap.addColorStop(0, '#9e6616');
        cap.addColorStop(0.48, '#fff4b8');
        cap.addColorStop(1, '#945b12');
        ctx.fillStyle = cap;
        this.roundRect(ctx, -staffW * 0.66, -28, staffW * 1.32, 30, 3);
        ctx.fill();
        ctx.fillRect(-staffW * 0.56, -staffH * 0.62, staffW * 1.12, 8);
        // 冲击瞬间白金爆闪
        if (slamPhase >= 0.95) {
          const fl = ctx.createRadialGradient(0, 0, 2, 0, 0, staffW * 3.2);
          fl.addColorStop(0, 'rgba(255, 250, 225, 0.95)');
          fl.addColorStop(1, 'rgba(255, 196, 70, 0)');
          ctx.fillStyle = fl;
          ctx.beginPath();
          ctx.arc(0, 0, staffW * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (e.kind === 'golden_hair_burst') {
        ctx.save();
        ctx.globalAlpha = 1 - t;
        for (let i = 0; i < 3; i++) {
          const ang = (i * Math.PI * 2) / 3 + t * 4.2;
          const dist = t * vp.avgCellW * 0.96;
          const x = p1.sx + Math.cos(ang) * dist;
          const y = p1.sy + Math.sin(ang) * dist * 0.72 - 6;
          ctx.strokeStyle = '#ffe89c';
          ctx.lineWidth = 2.8 * (1 - t * 0.4);
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy - 6);
          ctx.quadraticCurveTo(
            p1.sx + Math.cos(ang - 0.65) * dist * 0.6,
            p1.sy + Math.sin(ang - 0.65) * dist * 0.48 - 28,
            x,
            y,
          );
          ctx.stroke();
        }
        ctx.restore();
      } else if (e.kind === 'throne_fist') {
        const ang = Math.atan2(p2.sy - p1.sy, p2.sx - p1.sx);
        const prog = 1 - Math.pow(1 - Math.min(1, t * 2.3), 2);
        const fx = p1.sx + (p2.sx - p1.sx) * prog;
        const fy = p1.sy + (p2.sy - p1.sy) * prog - 2;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.translate(fx, fy);
        ctx.rotate(ang);
        // 至高王座：重装破空冲击波与冷钢金辉拳影（替代简单方盒）
        const cone = ctx.createLinearGradient(-34, 0, 22, 0);
        cone.addColorStop(0, 'rgba(90, 130, 180, 0)');
        cone.addColorStop(0.6, 'rgba(175, 208, 242, 0.42)');
        cone.addColorStop(1, 'rgba(255, 232, 166, 0.88)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(-34, -8);
        ctx.lineTo(14, -20);
        ctx.quadraticCurveTo(28, 0, 14, 20);
        ctx.lineTo(-34, 8);
        ctx.closePath();
        ctx.fill();
        // 机神护臂金纹切面
        ctx.strokeStyle = '#f2d080';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-10, -13);
        ctx.lineTo(12, -11);
        ctx.lineTo(18, 0);
        ctx.lineTo(12, 11);
        ctx.lineTo(-10, 13);
        ctx.stroke();
        // 双层音爆气浪弧
        ctx.strokeStyle = '#fff8de';
        ctx.lineWidth = 3.2 * (1 - t * 0.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(6, 0, 20 + t * 13, -0.92, 0.92);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(182, 214, 248, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 14 + t * 9, -0.78, 0.78);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'throne_beam') {
        // 至高王座高能帝国金束炮 + 螺旋能量环
        const alpha = t < 0.22 ? 1 : 1 - (t - 0.22) / 0.78;
        const beamW = (11 + (e.star ?? 1) * 3.2) * (1 - t * 0.52);
        const dx = p2.sx - p1.sx;
        const dy = p2.sy - p1.sy;
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255, 184, 52, 0.68)';
        ctx.lineWidth = beamW * 2.4;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy - 2);
        ctx.lineTo(p2.sx, p2.sy - 2);
        ctx.stroke();
        ctx.strokeStyle = '#fffce6';
        ctx.lineWidth = beamW * 0.78;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy - 2);
        ctx.lineTo(p2.sx, p2.sy - 2);
        ctx.stroke();
        // 沿光束推进的 3 枚能量压缩环
        ctx.save();
        ctx.translate(p1.sx, p1.sy - 2);
        ctx.rotate(ang);
        ctx.strokeStyle = '#ffe99e';
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          const rx = ((k / 3 + t * 0.9) % 1) * dist;
          ctx.beginPath();
          ctx.ellipse(rx, 0, 4, beamW * 1.45, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        // 命中爆闪
        const flare = ctx.createRadialGradient(p2.sx, p2.sy - 2, 2, p2.sx, p2.sy - 2, 34 * (1 - t * 0.28));
        flare.addColorStop(0, 'rgba(255,253,234,0.98)');
        flare.addColorStop(0.45, 'rgba(255,202,76,0.58)');
        flare.addColorStop(1, 'rgba(255,156,36,0)');
        ctx.fillStyle = flare;
        ctx.beginPath();
        ctx.arc(p2.sx, p2.sy - 2, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (e.kind === 'throne_charge') {
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.92;
        ctx.strokeStyle = '#ffe89c';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(p1.sx, p1.sy - 2, (1 - t) * 26 + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'izanagi_spear') {
        const drop = (1 - Math.min(1, t * 2.8)) * 82;
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.translate(p1.sx, p1.sy - drop);
        // 玉矛光尾
        ctx.strokeStyle = 'rgba(110, 248, 238, 0.45)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(18, -104);
        ctx.lineTo(0, 4);
        ctx.stroke();
        ctx.strokeStyle = '#e8fffd';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(18, -104);
        ctx.lineTo(0, 4);
        ctx.stroke();
        // 矛尖玉芒
        ctx.fillStyle = '#5ef2e6';
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.lineTo(-8, -15);
        ctx.lineTo(3, -20);
        ctx.lineTo(10, -12);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (e.kind === 'heal_ribbon') {
        const mx = (p1.sx + p2.sx) * 0.5;
        const my = Math.min(p1.sy, p2.sy) - 36;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.94;
        ctx.strokeStyle = '#6cf5c8';
        ctx.lineWidth = 4.6 * (1 - t * 0.4);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy - 4);
        ctx.quadraticCurveTo(mx, my, p2.sx, p2.sy - 4);
        ctx.stroke();
        ctx.strokeStyle = '#f2fffb';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // 沿丝带滑行的净化灵珠
        const u = Math.min(1, t * 1.6);
        const bx = (1 - u) * (1 - u) * p1.sx + 2 * (1 - u) * u * mx + u * u * p2.sx;
        const by = (1 - u) * (1 - u) * (p1.sy - 4) + 2 * (1 - u) * u * my + u * u * (p2.sy - 4);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bx, by, 4.2 * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (e.kind === 'yutu_mega_fist' || e.kind === 'yutu_combo_fist') {
        const isMega = e.kind === 'yutu_mega_fist';
        const ang = Math.atan2(p2.sy - p1.sy, p2.sx - p1.sx);
        const r = (isMega ? 32 + (e.star ?? 1) * 5.5 : 18) * (0.75 + t * 0.48);
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.translate(p2.sx, p2.sy - 2);
        ctx.rotate(ang);
        const fg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.45);
        fg.addColorStop(0, '#fff7d6');
        fg.addColorStop(0.42, isMega ? '#ff7638' : '#ff994d');
        fg.addColorStop(1, 'rgba(255, 56, 56, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
        ctx.fill();

        // 放射状冲击速度线
        if (isMega) {
          ctx.strokeStyle = '#fff0b3';
          ctx.lineWidth = 2.2;
          for (let i = 0; i < 6; i++) {
            const sa = (i * Math.PI) / 3 + 0.25;
            ctx.beginPath();
            ctx.moveTo(Math.cos(sa) * r * 0.45, Math.sin(sa) * r * 0.45);
            ctx.lineTo(Math.cos(sa) * r * 1.35, Math.sin(sa) * r * 1.35);
            ctx.stroke();
          }
        }
        ctx.strokeStyle = '#ffe894';
        ctx.lineWidth = isMega ? 4.4 : 2.8;
        ctx.beginPath();
        ctx.arc(-4, 0, r * 0.92, -1.05, 1.05);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'yutu_rage_burst' || e.kind === 'yutu_revert_puff' || e.kind === 'death_smoke') {
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.76;
        const puffs = 6;
        const rad = (e.radius ?? 0.75) * vp.avgCellH * (0.32 + t * 0.68);
        for (let i = 0; i < puffs; i++) {
          const a = (i * Math.PI * 2) / puffs + t * 1.3;
          const px = p1.sx + Math.cos(a) * rad * 0.66;
          const py = p1.sy + Math.sin(a) * rad * 0.48 - t * 14;
          ctx.fillStyle = i % 2 === 0 ? e.color : (e.color2 ?? e.color);
          ctx.beginPath();
          ctx.arc(px, py, (1 - t * 0.46) * 10.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (e.kind === 'carrot_splash') {
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = '#ff983a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(p1.sx, p1.sy - 2, 6 + t * 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'axe_arc') {
        // 盘古「开天辟地·遥斩」：史诗级半月形混沌开天斩波 + 三重渐隐神光残影
        const ang = Math.atan2(p2.sy - p1.sy, p2.sx - p1.sx);
        const prog = Math.min(1, t / 0.68);
        const ease = 1 - Math.pow(1 - prog, 1.8);
        const alpha = t < 0.66 ? 1 : Math.max(0, 1 - (t - 0.66) / 0.34);
        const arcSpan = 34 + (e.star ?? 1) * 8;

        ctx.save();
        for (let trail = 2; trail >= 0; trail--) {
          const tp = Math.max(0, ease - trail * 0.13);
          const tx = p1.sx + (p2.sx - p1.sx) * tp;
          const ty = p1.sy + (p2.sy - p1.sy) * tp - 2;
          const tAlpha = alpha * (trail === 0 ? 0.98 : trail === 1 ? 0.44 : 0.2);
          const r = arcSpan * (1 - trail * 0.11) * (0.78 + tp * 0.34);

          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(ang);
          ctx.globalAlpha = tAlpha;

          // 外侧幽暗混沌裂雾衬底（凸显“劈开混沌”）
          if (trail === 0) {
            ctx.beginPath();
            ctx.moveTo(-r * 0.65, -r * 0.96);
            ctx.quadraticCurveTo(r * 0.52, 0, -r * 0.65, r * 0.96);
            ctx.quadraticCurveTo(-r * 0.12, 0, -r * 0.65, -r * 0.96);
            ctx.fillStyle = 'rgba(10, 26, 28, 0.72)';
            ctx.fill();
          }

          // 半月形翡翠鎏金斧气主体（screen 叠加）
          ctx.globalCompositeOperation = 'screen';
          const waveGrad = ctx.createLinearGradient(-r * 0.35, -r * 0.85, r * 0.55, r * 0.85);
          waveGrad.addColorStop(0, 'rgba(54, 198, 176, 0.25)');
          waveGrad.addColorStop(0.45, '#8cf7e0');
          waveGrad.addColorStop(0.75, '#fff4c4');
          waveGrad.addColorStop(1, 'rgba(240, 198, 112, 0.25)');
          ctx.fillStyle = waveGrad;
          ctx.beginPath();
          ctx.moveTo(-r * 0.32, -r * 0.95);
          ctx.quadraticCurveTo(r * 0.68, 0, -r * 0.32, r * 0.95);
          ctx.quadraticCurveTo(r * 0.18, 0, -r * 0.32, -r * 0.95);
          ctx.closePath();
          ctx.fill();

          // 极锐利纯白金最前沿锋刃
          if (trail === 0) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(-r * 0.26, -r * 0.88);
            ctx.quadraticCurveTo(r * 0.64, 0, -r * 0.26, r * 0.88);
            ctx.stroke();

            // 斩波核心微缩太极光点
            ctx.fillStyle = '#fff9de';
            ctx.beginPath();
            ctx.arc(r * 0.22, 0, 5.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.restore();
      } else if (e.kind === 'cleave_line') {
        // 盘古遥斩路径：一侧混沌黑渊、一侧破晓金碧神光的「开天裂隙」
        const reach = Math.min(1, t * 2.6);
        const endX = p1.sx + (p2.sx - p1.sx) * reach;
        const endY = p1.sy + (p2.sy - p1.sy) * reach;
        const segs = 9;
        const pts: Array<[number, number]> = [];
        for (let i = 0; i <= segs; i++) {
          const f = i / segs;
          const jx = i === 0 || i === segs ? 0 : (((e.id * (i + 3)) % 11) - 5) * 1.3;
          const jy = i === 0 || i === segs ? 0 : (((e.id * (i + 7)) % 9) - 4) * 1.1;
          pts.push([p1.sx + (endX - p1.sx) * f + jx, p1.sy + (endY - p1.sy) * f + jy + 4]);
        }
        const alpha = t < 0.22 ? 1 : 1 - (t - 0.22) / 0.78;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha * 0.9);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        // 底层幽暗大地裂口
        ctx.strokeStyle = 'rgba(6, 12, 16, 0.88)';
        ctx.lineWidth = 11 * (1 - t * 0.45);
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
        // 中层青碧混沌辉光
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = 'rgba(104, 232, 206, 0.72)';
        ctx.lineWidth = 6.2 * (1 - t * 0.5);
        ctx.stroke();
        // 内层破晓金白神光缝
        ctx.strokeStyle = '#fff6d6';
        ctx.lineWidth = 2.0 * (1 - t * 0.35);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'pangu_impact_pillar') {
        // 盘古遥斩命中：垂直撕裂天地的青金神光柱
        const w = (26 + (e.star ?? 1) * 7) * (1 - t * 0.52);
        const h = 155 + (e.star ?? 1) * 20;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.max(0, (1 - t) * 0.92);
        const g = ctx.createLinearGradient(p1.sx - w, 0, p1.sx + w, 0);
        g.addColorStop(0, 'rgba(80, 224, 198, 0)');
        g.addColorStop(0.32, 'rgba(116, 240, 214, 0.65)');
        g.addColorStop(0.5, '#fffbe6');
        g.addColorStop(0.68, 'rgba(248, 216, 128, 0.65)');
        g.addColorStop(1, 'rgba(248, 216, 128, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(p1.sx - w, p1.sy - h, w * 2, h + 14);
        // 命中十字神芒
        const fl = ctx.createRadialGradient(p1.sx, p1.sy, 2, p1.sx, p1.sy, w * 1.9);
        fl.addColorStop(0, 'rgba(255, 252, 235, 0.95)');
        fl.addColorStop(0.45, 'rgba(126, 242, 218, 0.55)');
        fl.addColorStop(1, 'rgba(80, 200, 180, 0)');
        ctx.fillStyle = fl;
        ctx.beginPath();
        ctx.arc(p1.sx, p1.sy, w * 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (e.kind === 'immunity_ring') {
        // 盘古随身追踪的「太极霸体免控护环」（青玉光罩 + 逆转双层金刻弧）
        const rad = (e.radius ?? 0.92) * vp.avgCellH * 0.64;
        const fadeOut = e.duration - e.elapsed < 0.45 ? Math.max(0, (e.duration - e.elapsed) / 0.45) : 1;
        ctx.save();
        ctx.translate(p1.sx, p1.sy + 2);
        ctx.globalAlpha = fadeOut * 0.92;
        const pulse = 0.5 + 0.25 * Math.sin(e.elapsed * 6.5);
        const bg = ctx.createRadialGradient(0, 0, rad * 0.55, 0, 0, rad * 1.24);
        bg.addColorStop(0, 'rgba(126,242,218,0)');
        bg.addColorStop(0.82, `rgba(126,242,218,${0.12 + pulse * 0.08})`);
        bg.addColorStop(1, 'rgba(245,215,140,0.22)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, rad * 1.24, 0, Math.PI * 2);
        ctx.fill();

        // 外圈旋转阴阳双弧
        ctx.save();
        ctx.rotate(e.elapsed * 2.0);
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#8cf7e0';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0.15, Math.PI - 0.15);
        ctx.stroke();
        ctx.strokeStyle = '#ffe296';
        ctx.beginPath();
        ctx.arc(0, 0, rad, Math.PI + 0.15, Math.PI * 2 - 0.15);
        ctx.stroke();
        // 双鱼眼星点
        ctx.fillStyle = '#fff5d1';
        ctx.beginPath();
        ctx.arc(rad, 0, 2.6, 0, Math.PI * 2);
        ctx.arc(-rad, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();
      } else if (e.kind === 'seal_rune') {
        // 天师「同化印记」：精密道家八卦三爻封印阵 + 实时「可同化」金碧/暗紫状态切换
        const rr = (e.radius ?? 1.08) * p1.cellW * 0.52;
        const ry = (e.radius ?? 1.08) * p1.cellH * 0.52;
        const ready = !!e.canAssimilate;
        const mainCol = ready ? '#ffe38f' : '#c6a2ff';
        const subCol = ready ? '#7cf2c8' : '#f2d08a';
        const trigrams = [
          [1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0],
          [0, 1, 1], [0, 1, 0], [0, 0, 1], [0, 0, 0],
        ];

        ctx.save();
        ctx.translate(p1.sx, p1.sy + 5);
        ctx.scale(1, ry / Math.max(1, rr));

        // 阵底柔光
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, rr * 1.15);
        glow.addColorStop(0, ready ? 'rgba(255, 224, 128, 0.24)' : 'rgba(176, 130, 250, 0.2)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, rr * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // 旋转八卦外环与八组三爻线
        ctx.save();
        ctx.rotate(e.elapsed * 1.45);
        ctx.strokeStyle = mainCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = subCol;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, rr * 0.68, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          const tri = trigrams[i];
          ctx.strokeStyle = ready ? '#fff0ba' : '#e6d4ff';
          ctx.lineWidth = 1.35;
          for (let row = 0; row < 3; row++) {
            const y = -(rr * (0.76 + row * 0.08));
            const hw = rr * 0.13;
            if (tri[row] === 1) {
              ctx.beginPath();
              ctx.moveTo(-hw, y);
              ctx.lineTo(hw, y);
              ctx.stroke();
            } else {
              ctx.beginPath();
              ctx.moveTo(-hw, y);
              ctx.lineTo(-hw * 0.25, y);
              ctx.moveTo(hw * 0.25, y);
              ctx.lineTo(hw, y);
              ctx.stroke();
            }
          }
          ctx.restore();
        }
        ctx.restore();

        // 逆转中心双交叠八角印
        ctx.save();
        ctx.rotate(-e.elapsed * 2.4);
        ctx.strokeStyle = subCol;
        ctx.lineWidth = 1.25;
        ctx.globalAlpha = 0.72;
        ctx.strokeRect(-rr * 0.34, -rr * 0.34, rr * 0.68, rr * 0.68);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-rr * 0.34, -rr * 0.34, rr * 0.68, rr * 0.68);
        ctx.restore();
        ctx.restore();

        // 最外层高亮读条倒计时进度弧
        ctx.save();
        ctx.strokeStyle = 'rgba(10,12,18,0.65)';
        ctx.lineWidth = 4.6;
        ctx.beginPath();
        ctx.ellipse(p1.sx, p1.sy + 5, rr + 6, ry + 6, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = ready ? '#7cf2c8' : '#ffe08a';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.ellipse(p1.sx, p1.sy + 5, rr + 6, ry + 6, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, t));
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'assimilation_beam') {
        // 天师引导：双股螺旋交织的紫金灵脉丝带 + 飘飞竖长金色道符
        const alpha = t < 0.88 ? 0.94 : Math.max(0, 1 - (t - 0.88) / 0.12);
        const ready = !!e.canAssimilate;
        const dx = p2.sx - p1.sx;
        const dy = p2.sy - p1.sy;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'round';
        const steps = 24;
        for (const strand of [0, 1]) {
          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const f = s / steps;
            const arcLift = -Math.sin(f * Math.PI) * 24;
            const wave = Math.sin(f * Math.PI * 3.5 - e.elapsed * 8 + strand * Math.PI) * 6.5 * Math.sin(f * Math.PI);
            const x = p1.sx + dx * f + nx * wave;
            const y = p1.sy - 4 + dy * f + ny * wave + arcLift;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            strand === 0
              ? ready ? 'rgba(124, 242, 200, 0.82)' : 'rgba(198, 160, 255, 0.82)'
              : 'rgba(255, 224, 140, 0.82)';
          ctx.lineWidth = strand === 0 ? 2.6 : 1.8;
          ctx.stroke();
        }

        // 沿灵脉滑行的 3 张金色道符
        for (let k = 0; k < 3; k++) {
          const f = (e.elapsed * 0.95 + k / 3) % 1;
          const arcLift = -Math.sin(f * Math.PI) * 24;
          const bx = p1.sx + dx * f;
          const by = p1.sy - 4 + dy * f + arcLift;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(Math.sin(e.elapsed * 5 + k) * 0.35);
          ctx.fillStyle = '#ffe596';
          ctx.strokeStyle = '#6e4512';
          ctx.lineWidth = 0.9;
          ctx.fillRect(-3.2, -5.8, 6.4, 11.6);
          ctx.strokeRect(-3.2, -5.8, 6.4, 11.6);
          ctx.strokeStyle = '#c43e2d';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -3.5);
          ctx.lineTo(0, 3.5);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      } else if (e.kind === 'assim_pillar') {
        // 天师同化成功：冲天紫金归心光柱
        const w = 24 * (1 - t * 0.45);
        const h = 138;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.max(0, (1 - t) * 0.9);
        const g = ctx.createLinearGradient(p1.sx - w, 0, p1.sx + w, 0);
        g.addColorStop(0, 'rgba(180, 132, 255, 0)');
        g.addColorStop(0.35, 'rgba(198, 160, 255, 0.72)');
        g.addColorStop(0.5, '#fff6d6');
        g.addColorStop(0.65, 'rgba(124, 242, 200, 0.65)');
        g.addColorStop(1, 'rgba(124, 242, 200, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(p1.sx - w, p1.sy - h, w * 2, h + 10);
        ctx.restore();
      } else if (e.kind === 'mana_spark') {
        // 受击满蓝瞬闪十字星芒
        const r = 16 + t * 18;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.strokeStyle = '#9ee8ff';
        ctx.lineWidth = 2.0 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.arc(p1.sx, p1.sy - 2, r * 0.9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'assimilation_done') {
        // 同化成功/失败的紫金双层转化环
        const rad = (e.radius ?? 1.1) * (0.3 + t * 1.05);
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 4 * (1 - t * 0.5);
        ctx.beginPath();
        ctx.ellipse(p1.sx, p1.sy + 3, rad * p1.cellW, rad * p1.cellH, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = e.color2 ?? '#ffffff';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(p1.sx, p1.sy + 3, rad * 0.7 * p1.cellW, rad * 0.7 * p1.cellH, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private drawProjectiles(ctx: CanvasRenderingContext2D, vp: ArenaViewport, list: Projectile[]): void {
    for (const pr of list) {
      const t = Math.min(1, pr.elapsed / pr.duration);
      const p = boardToScreen(vp, pr.x, pr.y);
      const arcPx = Math.sin(t * Math.PI) * pr.arc * vp.avgCellH * 1.25;

      // 投射物地面小投影
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(p.sx, p.sy + 10, 6 * (1 - arcPx * 0.006), 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(p.sx, p.sy - 4 - arcPx);

      if (pr.kind === 'carrot') {
        ctx.rotate(pr.spin);
        ctx.fillStyle = '#47bd55';
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(-15, -5.5);
        ctx.lineTo(-11.5, 0);
        ctx.lineTo(-15, 5.5);
        ctx.closePath();
        ctx.fill();
        const cg = ctx.createLinearGradient(-8, -4.5, 13, 4.5);
        cg.addColorStop(0, '#ffa03d');
        cg.addColorStop(1, '#e85a16');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(13, 0);
        ctx.lineTo(-7, -4.8);
        ctx.quadraticCurveTo(-9.8, 0, -7, 4.8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#5c2408';
        ctx.lineWidth = 0.95;
        ctx.stroke();
      } else {
        const pEnd = boardToScreen(vp, pr.targetX, pr.targetY);
        const ang = Math.atan2(pEnd.sy - p.sy, pEnd.sx - p.sx);
        ctx.rotate(ang);
        ctx.fillStyle = '#6cf5eb';
        ctx.beginPath();
        ctx.moveTo(13, 0);
        ctx.quadraticCurveTo(0, -5.5, -12, 0);
        ctx.quadraticCurveTo(0, 5.5, 13, 0);
        ctx.fill();
        ctx.fillStyle = '#f0fffe';
        ctx.beginPath();
        ctx.arc(3.5, 0, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, vp: ArenaViewport, list: Particle[]): void {
    for (const pt of list) {
      const t = pt.elapsed / pt.life;
      const p = boardToScreen(vp, pt.x, pt.y);
      const py = p.sy - pt.z * vp.avgCellH * 0.95;
      ctx.save();
      ctx.globalAlpha = Math.max(0, (1 - t) * pt.alpha);
      ctx.translate(p.sx, py);
      ctx.rotate(pt.rotation);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'spark') {
        ctx.fillRect(-pt.size, -pt.size * 0.35, pt.size * 2, pt.size * 0.7);
      } else if (pt.shape === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size * 1.2, pt.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.shape === 'strand') {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(-pt.size, 0);
        ctx.quadraticCurveTo(0, -4.5, pt.size, 0);
        ctx.stroke();
      } else if (pt.shape === 'sprout') {
        // 天师「万分日进」嫩芽成长粒子
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 3.5);
        ctx.quadraticCurveTo(0.6, -1, 0, -4.5);
        ctx.stroke();
        ctx.fillStyle = '#8ff0b8';
        ctx.beginPath();
        ctx.ellipse(-2.5, -2.8, 2.7, 1.4, -0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(2.5, -3.6, 2.7, 1.4, 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.shape === 'talisman') {
        // 天师同化流转的微型符箓
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size * 0.55, -pt.size * 0.85, pt.size * 1.1, pt.size * 1.7);
        ctx.strokeStyle = 'rgba(86, 58, 12, 0.78)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -pt.size * 0.48);
        ctx.lineTo(0, pt.size * 0.48);
        ctx.stroke();
      } else if (pt.shape === 'rock') {
        // 重击飞溅玄武岩碎石块
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = 'rgba(255, 224, 160, 0.45)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(-pt.size, -pt.size * 0.4);
        ctx.lineTo(pt.size * 0.3, -pt.size * 0.9);
        ctx.lineTo(pt.size, pt.size * 0.2);
        ctx.lineTo(-pt.size * 0.2, pt.size * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size * (1 - t * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D, vp: ArenaViewport, list: FloatingText[]): void {
    for (const f of list) {
      const t = Math.min(1, f.elapsed / f.duration);
      const p = boardToScreen(vp, f.x + f.driftX * t, f.y);
      const rise = (1 - Math.pow(1 - t, 2.2)) * 40 + 22;
      const alpha = t < 0.72 ? 1 : 1 - (t - 0.72) / 0.28;
      const pop = t < 0.14 ? 0.8 + (t / 0.14) * 0.34 : 1.0;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(p.sx, p.sy - rise);
      ctx.scale(pop, pop);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      let size = 13;
      let color = '#f7efe0';
      if (f.kind === 'magic') {
        color = '#7ae4ff';
      } else if (f.kind === 'skill_phys') {
        size = 17;
        color = '#ffd46e';
      } else if (f.kind === 'skill_magic') {
        size = 17;
        color = '#74f7ee';
      } else if (f.kind === 'heal') {
        size = 14;
        color = '#6cf2b4';
      } else if (f.kind === 'status' || f.kind === 'merge') {
        size = 14;
        color = '#ffeba8';
      }

      ctx.font = `700 ${size}px "Noto Sans SC", system-ui, sans-serif`;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(10, 12, 16, 0.94)';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }

  private drawMergeFlash(
    ctx: CanvasRenderingContext2D,
    vp: ArenaViewport,
    bx: number,
    by: number,
    star: StarLevel,
    t: number,
  ): void {
    const p = boardToScreen(vp, bx, by);
    ctx.save();
    ctx.globalAlpha = 1 - t;
    const col = star === 3 ? '#ffdc70' : '#e6f0fb';
    const rx = (0.35 + t * 1.45) * p.cellW;
    const ry = (0.35 + t * 1.45) * p.cellH;
    ctx.strokeStyle = col;
    ctx.lineWidth = star === 3 ? 3.8 * (1 - t) : 2.6 * (1 - t);
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy + 3, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    const g = ctx.createLinearGradient(p.sx, p.sy - 120, p.sx, p.sy + 14);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, star === 3 ? 'rgba(255,218,110,0.6)' : 'rgba(220,234,250,0.48)');
    ctx.fillStyle = g;
    ctx.fillRect(p.sx - 26 * (1 - t * 0.4), p.sy - 120, 52 * (1 - t * 0.4), 134);
    ctx.restore();
  }

  private drawAmbientMotes(ctx: CanvasRenderingContext2D, vp: ArenaViewport, nowSec: number, rm: boolean): void {
    if (rm) return;
    ctx.save();
    for (const m of this.motes) {
      const u = (m.u + nowSec * m.vx + 10) % 1;
      const v = (m.v + nowSec * m.vy + 10) % 1;
      const x = vp.imgX + u * vp.imgW;
      const y = vp.imgY + v * vp.imgH;
      const alpha = (0.14 + 0.14 * Math.sin(nowSec * 1.6 + m.phase)) * (u < 0.22 || u > 0.78 ? 1.25 : 0.58);
      ctx.fillStyle = m.warm ? `rgba(255, 214, 140, ${alpha})` : `rgba(195, 224, 245, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private traceSquarePath(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    r: number,
    chamfer: boolean,
  ): void {
    if (chamfer) {
      const c = Math.min(8, size * 0.16);
      ctx.beginPath();
      ctx.moveTo(x + c, y);
      ctx.lineTo(x + size - c, y);
      ctx.lineTo(x + size, y + c);
      ctx.lineTo(x + size, y + size - c);
      ctx.lineTo(x + size - c, y + size);
      ctx.lineTo(x + c, y + size);
      ctx.lineTo(x, y + size - c);
      ctx.lineTo(x, y + c);
      ctx.closePath();
    } else {
      this.roundRect(ctx, x, y, size, size, r);
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
}
