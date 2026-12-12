import {
  CHARACTER_MAP,
  calcMitigatedDamage,
  getIzanagiSkill,
  getThroneCannonRaw,
  getThronePunchRaw,
  getWukongCloneStats,
  getWukongSlamRaw,
  getYutuRageParams,
  scaleStats,
} from '../data/characters';
import {
  BOARD_COLS,
  BOARD_ROWS,
  CLONE_HALF,
  CombatLogEntry,
  CombatUnit,
  DamageType,
  EnemyPlacement,
  FloatingText,
  Particle,
  Projectile,
  RAGE_HALF,
  RosterUnit,
  StarLevel,
  Team,
  UNIT_HALF,
  UnitCombatStat,
  VfxEffect,
} from '../types/game';
import { sound } from './audio';

/** 「周围 1 格」判定：切比雪夫距离 ≤ 1.15（精确覆盖 8 邻格，与方形棋子一致） */
export const AOE_CHEB = 1.15;
/** 射程容差：射程 N 格 = 切比雪夫中心距 ≤ N + 0.15（射程 1 可打斜对角） */
export const RANGE_SLACK = 0.15;
export const OVERTIME_AT = 30;
export const HARD_CAP_AT = 60;
const OVERTIME_DMG = 1.5;
const OVERTIME_HEAL = 0.5;

let seq = 1;
const uid = (p: string) => `${p}_${seq++}`;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const cheb = (ax: number, ay: number, bx: number, by: number) =>
  Math.max(Math.abs(bx - ax), Math.abs(by - ay));
const eucl = (ax: number, ay: number, bx: number, by: number) => Math.hypot(bx - ax, by - ay);

export interface CombatSnapshot {
  elapsed: number;
  overtime: boolean;
  finished: boolean;
  winner: Team | null;
  draw: boolean;
  hitstop: number;
  shake: number;
  units: CombatUnit[];
  projectiles: Projectile[];
  vfx: VfxEffect[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  logs: CombatLogEntry[];
}

export interface CombatStartOptions {
  enemyBonus?: number; // 无尽模式层数加成（生命/攻击倍率增量）
}

export class CombatEngine {
  state: CombatSnapshot;
  private onFinish?: (winner: Team | null, s: CombatSnapshot) => void;
  private silent: boolean;
  private finishDelay = -1;
  private pendingWinner: Team | null = null;
  private pendingDraw = false;

  constructor(opts?: { silent?: boolean; onFinish?: (w: Team | null, s: CombatSnapshot) => void }) {
    this.silent = opts?.silent ?? false;
    this.onFinish = opts?.onFinish;
    this.state = this.empty();
  }

  private empty(): CombatSnapshot {
    return {
      elapsed: 0,
      overtime: false,
      finished: false,
      winner: null,
      draw: false,
      hitstop: 0,
      shake: 0,
      units: [],
      projectiles: [],
      vfx: [],
      particles: [],
      floatingTexts: [],
      logs: [],
    };
  }

  start(player: RosterUnit[], enemies: EnemyPlacement[], opts?: CombatStartOptions) {
    this.state = this.empty();
    this.finishDelay = -1;
    this.pendingWinner = null;
    this.pendingDraw = false;
    for (const r of player.filter((u) => u.location === 'board')) {
      this.state.units.push(this.spawn(r.charId, r.star, 'player', r.col + 0.5, r.row + 0.5, r.uid));
    }
    const bonus = Math.max(0, opts?.enemyBonus ?? 0);
    for (const e of enemies) {
      const u = this.spawn(e.charId, e.star, 'enemy', e.col + 0.5, e.row + 0.5);
      if (bonus > 0) {
        u.baseMaxHp = Math.round(u.baseMaxHp * (1 + bonus));
        u.maxHp = u.hp = u.trailHp = u.baseMaxHp;
        u.baseAtk = Math.round(u.baseAtk * (1 + bonus));
        u.atk = u.baseAtk;
      }
      this.state.units.push(u);
    }
    this.log('player', '战斗开始！', 'system');
    if (!this.silent) sound.battleStart();
  }

  spawn(charId: string, star: StarLevel, team: Team, x: number, y: number, rosterUid?: string): CombatUnit {
    const def = CHARACTER_MAP[charId];
    const s = scaleStats(def.stats1, star);
    return {
      id: uid(team === 'player' ? 'p' : 'e'),
      rosterUid,
      charId,
      name: def.name,
      team,
      star,
      isClone: false,
      x,
      y,
      z: 0,
      facing: team === 'player' ? 1 : -1,
      half: UNIT_HALF,
      homeX: x,
      homeY: y,
      baseMaxHp: s.hp,
      baseAtk: s.atk,
      baseAp: s.ap,
      baseArmor: s.armor,
      baseMr: s.mr,
      baseAs: s.as,
      baseMs: s.ms,
      baseRange: s.range,
      maxMana: s.mana,
      maxHp: s.hp,
      hp: s.hp,
      trailHp: s.hp,
      atk: s.atk,
      ap: s.ap,
      armor: s.armor,
      mr: s.mr,
      as: s.as,
      bonusAsPct: 0,
      ms: s.ms,
      range: charId === 'throne' ? 1 : s.range,
      mana: 0,
      alive: true,
      deathTimer: 0,
      spawnTimer: 0,
      attackCooldown: 0.18 + Math.random() * 0.14,
      attackAnimTimer: 0,
      attackAnimKind: null,
      retargetTimer: 0,
      stuckTimer: 0,
      targetId: null,
      hitFlash: 0,
      healFlash: 0,
      lungeOffsetX: 0,
      lungeOffsetY: 0,
      tiltAngle: 0,
      scalePulse: 0,
      squash: 0,
      walkPhase: Math.random() * 6,
      moving: false,
      debuffs: [],
      cloneTriggered: false,
      throneNextMode: 'punch',
      throneSwitchFlash: 0,
      yutuForm: 'normal',
      yutuRageTimer: 0,
      yutuRageMax: 0,
      yutuFlipProgress: 0,
      dash: null,
      cast: null,
      manaFullFlash: 0,
      damageDealt: 0,
      physicalDealt: 0,
      magicDealt: 0,
      healingDone: 0,
      damageTaken: 0,
      kills: 0,
      skillsCast: 0,
    };
  }

  // ───────────────────────────── 空间与碰撞 ─────────────────────────────
  private solid(u: CombatUnit) {
    return u.alive && !u.dash && u.spawnTimer <= 0.05;
  }

  private overlapsAt(u: CombatUnit, x: number, y: number, ignoreId?: string): CombatUnit | null {
    for (const o of this.state.units) {
      if (o.id === u.id || o.id === ignoreId || !this.solid(o)) continue;
      const lim = (u.half + o.half) * 0.97;
      if (Math.abs(o.x - x) < lim && Math.abs(o.y - y) < lim) return o;
    }
    return null;
  }

  /** 允许轻微重叠时向外滑步脱困，避免密集团战中单位瞬间僵直 */
  private canStepTo(u: CombatUnit, nx: number, ny: number): boolean {
    for (const o of this.state.units) {
      if (o.id === u.id || !this.solid(o)) continue;
      const lim = (u.half + o.half) * 0.97;
      const ndx = Math.abs(o.x - nx);
      const ndy = Math.abs(o.y - ny);
      if (ndx < lim && ndy < lim) {
        const cdx = Math.abs(o.x - u.x);
        const cdy = Math.abs(o.y - u.y);
        const wasOverlapping = cdx < lim && cdy < lim;
        if (!wasOverlapping) return false;
        const curDepth = Math.min(lim - cdx, lim - cdy);
        const nextDepth = Math.min(lim - ndx, lim - ndy);
        if (nextDepth >= curDepth - 0.0005) return false;
      }
    }
    return true;
  }

  private inBounds(half: number, x: number, y: number) {
    return x >= half && x <= BOARD_COLS - half && y >= half && y <= BOARD_ROWS - half;
  }

  /** 以 (x,y) 为中心螺旋搜索最近的无碰撞空位 */
  private findFreeSpot(u: CombatUnit, x: number, y: number): { x: number; y: number } {
    const h = u.half;
    const cx = clamp(x, h, BOARD_COLS - h);
    const cy = clamp(y, h, BOARD_ROWS - h);
    if (!this.overlapsAt(u, cx, cy)) return { x: cx, y: cy };
    for (let r = 0.45; r <= 4.5; r += 0.3) {
      const steps = Math.max(8, Math.round(r * 10));
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (this.inBounds(h, px, py) && !this.overlapsAt(u, px, py)) return { x: px, y: py };
      }
    }
    return { x: cx, y: cy };
  }

  /** 方形 AABB 碰撞分离：沿最小穿透轴推开，施法/攻击中的单位更"重" */
  private resolveCollisions() {
    const list = this.state.units.filter((u) => this.solid(u));
    for (let iter = 0; iter < 4; iter++) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          const a = list[i];
          const b = list[j];
          const lim = a.half + b.half;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const px = lim - Math.abs(dx);
          const py = lim - Math.abs(dy);
          if (px <= 0 || py <= 0) continue;
          const ma = a.cast || a.attackAnimTimer > 0 || !a.moving ? 3 : 1;
          const mb = b.cast || b.attackAnimTimer > 0 || !b.moving ? 3 : 1;
          const wa = mb / (ma + mb);
          const wb = ma / (ma + mb);
          if (px < py) {
            const s = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
            a.x -= s * px * wa;
            b.x += s * px * wb;
          } else {
            const s = dy === 0 ? (j % 2 === 0 ? 1 : -1) : Math.sign(dy);
            a.y -= s * py * wa;
            b.y += s * py * wb;
          }
          a.x = clamp(a.x, a.half, BOARD_COLS - a.half);
          a.y = clamp(a.y, a.half, BOARD_ROWS - a.half);
          b.x = clamp(b.x, b.half, BOARD_COLS - b.half);
          b.y = clamp(b.y, b.half, BOARD_ROWS - b.half);
        }
      }
    }
  }

  // ───────────────────────────── 主循环 ─────────────────────────────
  step(rawDt: number) {
    const dt = clamp(rawDt, 0, 0.05);
    const s = this.state;
    s.shake = Math.max(0, s.shake - dt * 1.6);
    this.updateVisuals(dt);
    if (s.finished) return;
    if (s.hitstop > 0) {
      s.hitstop = Math.max(0, s.hitstop - dt);
      return;
    }
    s.elapsed += dt;

    if (!s.overtime && s.elapsed >= OVERTIME_AT) {
      s.overtime = true;
      this.float(BOARD_COLS / 2, BOARD_ROWS / 2, '加时狂热 · 伤害×1.5 治疗×0.5', '#ffbe55', 1.2, 'status');
      this.log('player', '进入加时狂热：所有伤害 ×1.5，治疗 ×0.5（模式规则，不改动角色数值）', 'system');
    }

    if (this.finishDelay >= 0) {
      this.finishDelay -= dt;
      if (this.finishDelay <= 0 && (this.pendingWinner || this.pendingDraw)) {
        s.finished = true;
        s.winner = this.pendingWinner;
        s.draw = this.pendingDraw;
        this.onFinish?.(this.pendingWinner, s);
      }
      return;
    }

    this.updateProjectiles(dt);
    for (const u of [...s.units]) this.updateUnit(u, dt);
    this.resolveCollisions();

    const pAlive = s.units.filter((u) => u.alive && u.team === 'player').length;
    const eAlive = s.units.filter((u) => u.alive && u.team === 'enemy').length;
    if (pAlive === 0 || eAlive === 0 || s.elapsed >= HARD_CAP_AT) {
      if (eAlive === 0 && pAlive > 0) {
        this.pendingWinner = 'player';
        this.pendingDraw = false;
      } else if (pAlive === 0 && eAlive > 0) {
        this.pendingWinner = 'enemy';
        this.pendingDraw = false;
      } else if (pAlive === 0 && eAlive === 0) {
        this.pendingWinner = null;
        this.pendingDraw = true;
        this.log('player', '双方同归于尽，本回合判定平局！', 'system');
      } else {
        const ratio = (t: Team) => {
          const aliveUnits = s.units.filter((u) => u.alive && u.team === t);
          return aliveUnits.reduce((a, u) => a + u.hp / u.maxHp, 0);
        };
        const pr = ratio('player');
        const er = ratio('enemy');
        if (Math.abs(pr - er) < 0.001) {
          this.pendingWinner = null;
          this.pendingDraw = true;
          this.log('player', '时间到！双方剩余生命比例持平，本回合平局', 'system');
        } else {
          this.pendingWinner = pr > er ? 'player' : 'enemy';
          this.pendingDraw = false;
          this.log('player', `时间到！按剩余生命比例判定${this.pendingWinner === 'player' ? '己方' : '敌方'}获胜`, 'system');
        }
      }
      this.finishDelay = 0.8;
    }
  }

  private updateUnit(u: CombatUnit, dt: number) {
    u.hitFlash = Math.max(0, u.hitFlash - dt * 5);
    u.healFlash = Math.max(0, u.healFlash - dt * 3);
    u.throneSwitchFlash = Math.max(0, u.throneSwitchFlash - dt * 2.6);
    u.yutuFlipProgress = Math.max(0, u.yutuFlipProgress - dt * 2.8);
    u.attackAnimTimer = Math.max(0, u.attackAnimTimer - dt);
    u.scalePulse = Math.max(0, u.scalePulse - dt * 2.8);
    u.squash *= Math.pow(0.0012, dt);
    u.manaFullFlash = Math.max(0, u.manaFullFlash - dt * 1.9);
    u.lungeOffsetX *= Math.pow(0.0015, dt);
    u.lungeOffsetY *= Math.pow(0.0015, dt);
    u.tiltAngle *= Math.pow(0.003, dt);
    if (u.trailHp > u.hp) u.trailHp = Math.max(u.hp, u.trailHp - Math.max(u.maxHp * 0.45, (u.trailHp - u.hp) * 3) * dt);
    else u.trailHp = u.hp;

    if (!u.alive) {
      u.deathTimer = Math.max(0, u.deathTimer - dt);
      return;
    }
    if (u.spawnTimer > 0) {
      u.spawnTimer = Math.max(0, u.spawnTimer - dt);
      u.z = (u.spawnTimer / 0.4) * 0.5;
      return;
    }
    if (u.debuffs.length) {
      for (const d of u.debuffs) d.remaining -= dt;
      u.debuffs = u.debuffs.filter((d) => d.remaining > 0);
    }

    // 御兔狂暴倒计时
    if (u.charId === 'yutu' && u.yutuForm === 'rage') {
      if (Math.random() < dt * 12) {
        this.state.particles.push({
          x: u.x + (Math.random() - 0.5) * 0.6,
          y: u.y - 0.3,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -0.9 - Math.random() * 0.6,
          size: 3 + Math.random() * 3,
          color: Math.random() < 0.5 ? '#ff7043' : '#ffca6b',
          alpha: 0.75,
          life: 0,
          maxLife: 0.42,
          shape: 'smoke',
        });
      }
      if (!u.dash) {
        u.yutuRageTimer -= dt;
        if (u.yutuRageTimer <= 0) {
          this.exitYutuRage(u);
          return;
        }
      }
    }

    if (u.dash) {
      this.updateDash(u, dt);
      return;
    }
    if (u.cast) {
      this.updateCast(u, dt);
      return;
    }
    u.z = 0;

    // 目标选择
    u.retargetTimer -= dt;
    let target = this.alive(u.targetId);
    if (!target || target.team === u.team) {
      target = this.pickTarget(u);
      u.targetId = target?.id ?? null;
      u.retargetTimer = 0.25;
    } else if (u.retargetTimer <= 0) {
      u.retargetTimer = 0.25;
      if (!this.inRange(u, target)) {
        const better = this.pickTarget(u, u.stuckTimer > 0.7 ? target.id : undefined);
        if (better && better.id !== target.id) {
          const curD = cheb(u.x, u.y, target.x, target.y);
          const newD = cheb(u.x, u.y, better.x, better.y);
          if (this.inRange(u, better) || newD < curD - 0.6 || u.stuckTimer > 0.7) {
            target = better;
            u.targetId = better.id;
            u.stuckTimer = 0;
          }
        }
      }
    }
    if (!target) {
      u.moving = false;
      return;
    }
    if (Math.abs(target.x - u.x) > 0.05) u.facing = target.x >= u.x ? 1 : -1;

    // 御兔满蓝：无视距离立即扑向最近敌人
    if (u.charId === 'yutu' && u.yutuForm === 'normal' && u.mana >= u.maxMana && u.maxMana > 0) {
      this.enterYutuRage(u);
      return;
    }

    u.attackCooldown = Math.max(0, u.attackCooldown - dt);
    if (this.inRange(u, target)) {
      u.moving = false;
      u.stuckTimer = 0;
      if (u.attackCooldown <= 0) {
        if (!u.isClone && u.maxMana > 0 && u.mana >= u.maxMana) {
          if (u.charId === 'wukong') return this.startWukongSlam(u, target);
          if (u.charId === 'izanagi') return this.startIzanagiTide(u, target);
        }
        this.basicAttack(u, target);
      }
      return;
    }
    this.moveToward(u, target, dt);
  }

  private inRange(u: CombatUnit, t: CombatUnit) {
    return cheb(u.x, u.y, t.x, t.y) <= u.range + RANGE_SLACK;
  }

  private pickTarget(u: CombatUnit, excludeId?: string): CombatUnit | null {
    let best: CombatUnit | null = null;
    let bestScore = Infinity;
    for (const o of this.state.units) {
      if (!o.alive || o.team === u.team || o.id === excludeId) continue;
      const score = cheb(u.x, u.y, o.x, o.y) * 10 + eucl(u.x, u.y, o.x, o.y);
      if (score < bestScore) {
        bestScore = score;
        best = o;
      }
    }
    return best ?? (excludeId ? this.pickTarget(u) : null);
  }

  /** 带碰撞滑步的寻路：直行受阻时依次尝试偏转角度，绕开挡路棋子 */
  private moveToward(u: CombatUnit, t: CombatUnit, dt: number) {
    const dx = t.x - u.x;
    const dy = t.y - u.y;
    const d = Math.hypot(dx, dy) || 1;
    const baseA = Math.atan2(dy, dx);
    const stepLen = u.ms * dt;
    const bias = (u.id.charCodeAt(u.id.length - 1) % 2 === 0 ? 1 : -1) as 1 | -1;
    const tries = [0, 0.48, -0.48, 0.96, -0.96, 1.45, -1.45, 2.0, -2.0];
    let moved = false;
    for (const off of tries) {
      const a = baseA + off * bias;
      const nx = clamp(u.x + Math.cos(a) * stepLen, u.half, BOARD_COLS - u.half);
      const ny = clamp(u.y + Math.sin(a) * stepLen, u.half, BOARD_ROWS - u.half);
      if (this.canStepTo(u, nx, ny)) {
        u.x = nx;
        u.y = ny;
        moved = true;
        break;
      }
    }
    u.moving = moved;
    if (!moved) u.stuckTimer += dt;
    else u.stuckTimer = Math.max(0, u.stuckTimer - dt * 0.5);
    if (moved) {
      u.walkPhase += dt * (u.charId === 'throne' ? 6 : 10);
      u.z = Math.abs(Math.sin(u.walkPhase)) * (u.charId === 'throne' ? 0.04 : 0.07);
      u.tiltAngle = Math.sin(u.walkPhase) * (u.charId === 'throne' ? 0.03 : 0.05);
    }
    void d;
  }

  // ───────────────────────────── 普攻 ─────────────────────────────
  private basicAttack(u: CombatUnit, t: CombatUnit) {
    const asNow = u.charId === 'throne' ? 0.5 : Math.max(0.15, u.as);
    u.attackCooldown = 1 / asNow;
    const dx = t.x - u.x;
    const dy = t.y - u.y;
    const d = Math.hypot(dx, dy) || 1;
    const nx = dx / d;
    const ny = dy / d;
    const ang = Math.atan2(dy, dx);

    if (u.charId === 'wukong') {
      u.lungeOffsetX = nx * (u.isClone ? 0.18 : 0.26);
      u.lungeOffsetY = ny * (u.isClone ? 0.18 : 0.26);
      u.tiltAngle = u.facing * 0.12;
      u.attackAnimTimer = 0.24;
      u.attackAnimKind = 'staff';
      this.vfx('wukong_slash', u.x + nx * 0.3, u.y + ny * 0.3, u.isClone ? 0.5 : 0.82, 0.26, u.isClone ? '#ffe49e' : '#f5b041', {
        tx: t.x,
        ty: t.y,
        angle: ang,
        secondary: '#c84b36',
      });
      this.sparks(t.x, t.y, u.isClone ? 4 : 7, '#ffd278', 2.4);
      if (!this.silent) sound.wukongAttack(u.isClone);
      this.damage(u, t, u.atk, 'physical', false);
      this.gainMana(u, 10);
      return;
    }

    if (u.charId === 'throne') {
      if (u.throneNextMode === 'punch') {
        u.lungeOffsetX = nx * 0.3;
        u.lungeOffsetY = ny * 0.3;
        u.scalePulse = 0.14;
        u.attackAnimTimer = 0.3;
        u.attackAnimKind = 'punch';
        this.vfx('throne_fist', t.x, t.y, 0.9, 0.36, '#f2c185', { angle: ang, secondary: '#c93c3c' });
        this.sparks(t.x, t.y, 10, '#ffae66', 3);
        this.state.shake = Math.max(this.state.shake, 0.12);
        if (!this.silent) sound.thronePunch();
        this.damage(u, t, getThronePunchRaw(u.maxHp, u.bonusAsPct), 'physical', false);
        u.throneNextMode = 'cannon';
        u.range = 3;
      } else {
        u.lungeOffsetX = -nx * 0.2;
        u.lungeOffsetY = -ny * 0.2;
        u.tiltAngle = -u.facing * 0.09;
        u.attackAnimTimer = 0.34;
        u.attackAnimKind = 'cannon';
        this.vfx('throne_beam', u.x + nx * 0.3, u.y + ny * 0.3 - 0.1, 0.48, 0.42, '#fff2e0', { tx: t.x, ty: t.y, secondary: '#e0483e' });
        this.vfx('throne_blast', t.x, t.y, 0.98, 0.4, '#ff9472', { secondary: '#c93c3c' });
        this.sparks(t.x, t.y, 12, '#ff775c', 3.4);
        this.state.shake = Math.max(this.state.shake, 0.15);
        if (!this.silent) sound.throneCannon();
        this.damage(u, t, getThroneCannonRaw(u.maxHp, u.ap), 'magic', false);
        u.throneNextMode = 'punch';
        u.range = 1;
      }
      u.throneSwitchFlash = 1;
      u.squash = u.throneNextMode === 'cannon' ? 0.16 : -0.14;
      this.vfx('throne_shift', u.x, u.y, 0.66, 0.68, u.throneNextMode === 'cannon' ? '#ff8a7a' : '#f2c185', {
        label: u.throneNextMode === 'cannon' ? '→ 炮' : '→ 拳',
      });
      if (!this.silent) sound.throneSwitch();
      return;
    }

    if (u.charId === 'izanagi') {
      u.lungeOffsetX = nx * 0.12;
      u.lungeOffsetY = ny * 0.12;
      u.attackAnimTimer = 0.22;
      u.attackAnimKind = 'spear';
      this.projectile('izanagi_spear', u, t, clamp(d / 9, 0.14, 0.46), 0.12, u.atk);
      if (!this.silent) sound.izanagiAttack();
      this.gainMana(u, 10);
      return;
    }

    if (u.charId === 'yutu') {
      if (u.yutuForm === 'normal') {
        u.lungeOffsetX = nx * 0.1;
        u.lungeOffsetY = ny * 0.1;
        u.tiltAngle = u.facing * 0.08;
        u.attackAnimTimer = 0.2;
        u.attackAnimKind = 'carrot';
        this.projectile('yutu_carrot', u, t, clamp(d / 8, 0.18, 0.56), 0.5 + d * 0.06, u.atk);
        if (!this.silent) sound.yutuCarrot();
        this.gainMana(u, 10);
      } else {
        u.lungeOffsetX = nx * 0.32;
        u.lungeOffsetY = ny * 0.32;
        u.scalePulse = 0.16;
        u.attackAnimTimer = 0.24;
        u.attackAnimKind = 'rage_punch';
        this.vfx('yutu_rage_fist', t.x, t.y, 0.78, 0.28, '#ff8a50', { angle: ang, secondary: '#e53935' });
        this.sparks(t.x, t.y, 8, '#ff9d5c', 2.8);
        this.state.shake = Math.max(this.state.shake, 0.08);
        if (!this.silent) sound.yutuRagePunch(false);
        this.damage(u, t, u.atk, 'physical', false);
      }
      return;
    }

    this.damage(u, t, u.atk, 'physical', false);
    this.gainMana(u, 10);
  }

  private projectile(kind: Projectile['kind'], u: CombatUnit, t: CombatUnit, dur: number, arc: number, raw: number) {
    const sx = u.x;
    const sy = u.y - 0.15;
    this.state.projectiles.push({
      id: uid('prj'),
      kind,
      team: u.team,
      sourceId: u.id,
      targetId: t.id,
      startX: sx,
      startY: sy,
      x: sx,
      y: sy,
      lastTargetX: t.x,
      lastTargetY: t.y,
      elapsed: 0,
      duration: dur,
      arcHeight: arc,
      rawDamage: raw,
      damageType: 'physical',
      rotation: Math.atan2(t.y - sy, t.x - sx),
      trail: [],
    });
  }

  // ───────────────────────────── 孙悟空 · 定海重砸 ─────────────────────────────
  private startWukongSlam(u: CombatUnit, t: CombatUnit) {
    u.mana = 0;
    u.moving = false;
    u.skillsCast++;
    u.scalePulse = 0.2;
    u.squash = -0.22;
    u.cast = { kind: 'wukong_slam', elapsed: 0, duration: 0.52, impactTime: 0.28, impacted: false, targetId: t.id, targetX: t.x, targetY: t.y };
    this.vfx('wukong_charge', u.x, u.y, 0.9, 0.32, '#ffd278');
    this.float(u.x, u.y - 0.62, '定海重砸', '#ffd278', 1, 'status');
  }

  private updateCast(u: CombatUnit, dt: number) {
    const c = u.cast!;
    c.elapsed += dt;
    if (c.kind === 'wukong_slam') {
      if (c.elapsed < c.impactTime) {
        const p = c.elapsed / c.impactTime;
        u.z = Math.sin(p * Math.PI * 0.5) * 0.7;
        u.tiltAngle = -0.18 * u.facing * p;
      } else {
        const p = (c.elapsed - c.impactTime) / (c.duration - c.impactTime);
        u.z = Math.max(0, (1 - p * 2.4) * 0.25);
        u.tiltAngle = 0.18 * u.facing * (1 - p);
      }
    } else {
      u.z = Math.sin((c.elapsed / c.duration) * Math.PI) * 0.22;
    }
    if (!c.impacted && c.elapsed >= c.impactTime) {
      c.impacted = true;
      if (c.kind === 'wukong_slam') this.resolveWukongSlam(u, c.targetId);
      else this.resolveIzanagiTide(u, c.targetId, c.targetX, c.targetY);
    }
    if (c.elapsed >= c.duration) {
      u.cast = null;
      u.z = 0;
      u.attackCooldown = Math.max(0.25, 0.6 / Math.max(0.2, u.as));
    }
  }

  private resolveWukongSlam(u: CombatUnit, targetId: string) {
    let t = this.alive(targetId);
    if (!t || t.team === u.team) {
      const near = this.pickTarget(u);
      t = near && cheb(u.x, u.y, near.x, near.y) <= u.range + 2.5 ? near : null;
    }
    u.squash = 0.28;
    if (!t) {
      // 目标在中途被队友提前击杀且周围无敌可转火时，返还 50% 法力避免空吞满蓝
      const refund = Math.round(u.maxMana * 0.5);
      u.mana = Math.min(u.maxMana, u.mana + refund);
      this.float(u.x, u.y - 0.5, `返还 ${refund} 蓝`, '#9fd0ff', 0.9, 'status');
      return;
    }
    const raw = getWukongSlamRaw(u.star, u.atk);
    this.vfx('wukong_slam_pillar', t.x, t.y, 1.32, 0.72, '#ffd278', { secondary: '#c84b36' });
    this.vfx('wukong_crack', t.x, t.y, 1.15, 2.1, '#e09b32');
    this.sparks(t.x, t.y, 22, '#ffd278', 4.6);
    // 崩裂飞石碎屑
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1.4 + Math.random() * 2.2;
      this.state.particles.push({
        x: t.x,
        y: t.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.5,
        size: 2.5 + Math.random() * 3,
        color: i % 2 === 0 ? '#9daaba' : '#f2b84b',
        alpha: 0.95,
        life: 0,
        maxLife: 0.48 + Math.random() * 0.22,
        gravity: 5.5,
        shape: 'shard',
        rotation: Math.random() * 6,
        vRot: (Math.random() - 0.5) * 14,
      });
    }
    this.state.hitstop = Math.max(this.state.hitstop, 0.048);
    this.state.shake = Math.max(this.state.shake, 0.28);
    if (!this.silent) sound.wukongSlam();
    const dealt = this.damage(u, t, raw, 'physical', true);
    this.log(u.team, `${u.star}★ 孙悟空「定海重砸」命中 ${t.name}，造成 ${dealt} 物理伤害`, 'skill');
  }

  // ───────────────────────────── 伊邪那岐 · 禊祓潮汐 ─────────────────────────────
  private startIzanagiTide(u: CombatUnit, t: CombatUnit) {
    u.mana = 0;
    u.skillsCast++;
    u.scalePulse = 0.16;
    u.cast = { kind: 'izanagi_tide', elapsed: 0, duration: 0.5, impactTime: 0.24, impacted: false, targetId: t.id, targetX: t.x, targetY: t.y };
    this.vfx('izanagi_charge', u.x, u.y, 0.8, 0.3, '#9be8e2');
    this.float(u.x, u.y - 0.6, '禊祓潮汐', '#9be8e2', 1, 'status');
  }

  private resolveIzanagiTide(u: CombatUnit, targetId: string, fx: number, fy: number) {
    const t = this.alive(targetId);
    let cx = fx;
    let cy = fy;
    if (t && t.team !== u.team) {
      cx = t.x;
      cy = t.y;
    } else {
      const nearFallback = this.state.units.some((e) => e.alive && e.team !== u.team && cheb(cx, cy, e.x, e.y) <= AOE_CHEB);
      if (!nearFallback) {
        const nextT = this.pickTarget(u);
        if (nextT && cheb(u.x, u.y, nextT.x, nextT.y) <= u.range + 1.5) {
          cx = nextT.x;
          cy = nextT.y;
        }
      }
    }
    const { magicDmg, heal } = getIzanagiSkill(u.star, u.ap);
    this.vfx('izanagi_tide_ring', cx, cy, AOE_CHEB, 0.98, '#5fe0d8', { secondary: '#e8f9f8' });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const sp = 1.2 + Math.random() * 2.4;
      this.state.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.35,
        size: 3 + Math.random() * 3.2,
        color: i % 3 === 0 ? '#eefcfa' : i % 3 === 1 ? '#9be8e2' : '#4bc8c0',
        alpha: 0.92,
        life: 0,
        maxLife: 0.52 + Math.random() * 0.26,
        shape: 'drop',
      });
    }
    this.state.shake = Math.max(this.state.shake, 0.13);
    if (!this.silent) sound.izanagiTide();

    const hits = this.state.units.filter(
      (e) => e.alive && e.team !== u.team && ((t && e.id === t.id) || cheb(cx, cy, e.x, e.y) <= AOE_CHEB)
    );
    for (const e of hits) this.damage(u, e, magicDmg, 'magic', true);

    const selfHealed = this.healCleanse(u, u, heal);
    // 优先净化治疗周围 1 格内已受伤（或带负面效果）且当前生命值最低的 1 名友军；若全员满血仍净化生命最低者
    const allies = this.state.units
      .filter((a) => a.alive && a.team === u.team && a.id !== u.id && cheb(u.x, u.y, a.x, a.y) <= AOE_CHEB)
      .sort((a, b) => {
        const aNeed = a.hp < a.maxHp || a.debuffs.length > 0 ? 0 : 1;
        const bNeed = b.hp < b.maxHp || b.debuffs.length > 0 ? 0 : 1;
        if (aNeed !== bNeed) return aNeed - bNeed;
        return a.hp - b.hp || a.hp / a.maxHp - b.hp / b.maxHp;
      });
    let note = '';
    if (allies.length) {
      const ally = allies[0];
      const healed = this.healCleanse(u, ally, heal);
      this.vfx('izanagi_heal_link', u.x, u.y, 0.5, 0.72, '#7ef2c8', { tx: ally.x, ty: ally.y, secondary: '#e8fff7' });
      note = ` 及 ${ally.isClone ? '小悟空' : ally.name}(+${healed})`;
    }
    this.log(u.team, `${u.star}★ 伊邪那岐「禊祓潮汐」冲击 ${hits.length} 名敌人，净化治疗自身(+${selfHealed})${note}`, 'heal');
  }

  // ───────────────────────────── 御兔 · 玩偶狂暴 ─────────────────────────────
  private enterYutuRage(u: CombatUnit) {
    const near = this.pickTarget(u);
    if (!near) return;
    const p = getYutuRageParams(u.star, u.baseAtk);
    u.mana = 0;
    u.skillsCast++;
    u.yutuForm = 'rage';
    u.yutuRageMax = p.rageSec;
    u.yutuRageTimer = p.rageSec;
    u.yutuFlipProgress = 1;
    u.scalePulse = 0.28;
    const ratio = clamp(u.hp / u.maxHp, 0.01, 1);
    u.maxHp = Math.round(u.baseMaxHp * p.rageMult);
    u.hp = Math.max(1, Math.round(u.maxHp * ratio));
    u.trailHp = u.hp;
    u.atk = Math.round(u.baseAtk * p.rageMult);
    u.armor = Math.round(u.baseArmor * p.rageMult);
    u.mr = Math.round(u.baseMr * p.rageMult);
    u.as = Number((u.baseAs * p.rageMult).toFixed(3));
    u.ms = Number((u.baseMs * p.rageMult).toFixed(3));
    u.range = 1;
    u.targetId = near.id;
    u.half = RAGE_HALF;

    // 选择目标身边距离御兔最近的空位作为落点
    const reach = near.half + u.half + 0.03;
    let best: { x: number; y: number } | null = null;
    let bestD = Infinity;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const px = near.x + Math.cos(a) * reach * (i % 2 ? 1.0 : 1.0);
      const py = near.y + Math.sin(a) * reach;
      if (!this.inBounds(u.half, px, py) || this.overlapsAt(u, px, py, near.id)) continue;
      const dd = eucl(u.x, u.y, px, py);
      if (dd < bestD) {
        bestD = dd;
        best = { x: px, y: py };
      }
    }
    const land = best ?? this.findFreeSpot(u, near.x + (u.x > near.x ? reach : -reach), near.y);
    u.dash = { kind: 'yutu_lunge', fromX: u.x, fromY: u.y, toX: land.x, toY: land.y, elapsed: 0, duration: 0.28, arcHeight: 0.75, targetId: near.id, punchRawDamage: p.punchRaw };
    this.vfx('yutu_rage_burst', u.x, u.y, 1.25, 0.52, '#ff7043', { secondary: '#ffd180' });
    this.sparks(u.x, u.y, 14, '#ff8a50', 3.4);
    this.float(u.x, u.y - 0.6, `玩偶狂暴 ×${p.rageMult.toFixed(2)}`, '#ff8a50', 1.1, 'status');
    if (!this.silent) sound.yutuRageTransform();
  }

  private updateDash(u: CombatUnit, dt: number) {
    const d = u.dash!;
    u.moving = false;
    const prevBucket = Math.floor(d.elapsed / 0.055);
    d.elapsed += dt;
    const nextBucket = Math.floor(d.elapsed / 0.055);
    if (nextBucket > prevBucket) {
      this.vfx('yutu_trail', u.x, u.y - u.z, u.half * 2, 0.28, d.kind === 'yutu_lunge' ? '#ff7b47' : '#ffd2de');
    }
    const t = Math.min(1, d.elapsed / d.duration);
    const e = d.kind === 'yutu_lunge' ? 1 - Math.pow(1 - t, 2.2) : t * (2 - t);
    u.x = d.fromX + (d.toX - d.fromX) * e;
    u.y = d.fromY + (d.toY - d.fromY) * e;
    u.z = Math.sin(t * Math.PI) * d.arcHeight;
    u.squash = -Math.sin(t * Math.PI) * 0.16;
    if (d.kind === 'yutu_backflip') u.tiltAngle = Math.sin(t * Math.PI * 2) * 0.3;
    if (t < 1) return;
    u.dash = null;
    u.z = 0;
    u.squash = 0.26;
    // 落地若被占位，自动挪到最近空位
    if (this.overlapsAt(u, u.x, u.y)) {
      const f = this.findFreeSpot(u, u.x, u.y);
      u.x = f.x;
      u.y = f.y;
    }
    if (d.kind === 'yutu_lunge') {
      this.resolveYutuPunch(u, d.targetId, d.punchRawDamage ?? 100);
    } else {
      this.vfx('yutu_backflip_smoke', u.x, u.y, 0.78, 0.45, '#f7d9e0');
      u.attackCooldown = Math.min(u.attackCooldown, 0.25);
    }
  }

  private resolveYutuPunch(u: CombatUnit, targetId: string | undefined, raw: number) {
    let t = this.alive(targetId ?? null);
    if (!t || t.team === u.team) {
      t = this.pickTarget(u);
      if (!t) return;
      // 原目标在突进中途阵亡且新目标较远时，顺势二段短跃近身，不隔空出拳
      if (cheb(u.x, u.y, t.x, t.y) > 2.2) {
        const reach = t.half + u.half + 0.04;
        const dx = u.x - t.x;
        const dy = u.y - t.y;
        const len = Math.hypot(dx, dy) || 1;
        const land = this.findFreeSpot(u, t.x + (dx / len) * reach, t.y + (dy / len) * reach);
        u.dash = { kind: 'yutu_lunge', fromX: u.x, fromY: u.y, toX: land.x, toY: land.y, elapsed: 0, duration: 0.18, arcHeight: 0.48, targetId: t.id, punchRawDamage: raw };
        return;
      }
    }
    const ang = Math.atan2(t.y - u.y, t.x - u.x);
    u.facing = t.x >= u.x ? 1 : -1;
    u.lungeOffsetX = Math.cos(ang) * 0.34;
    u.lungeOffsetY = Math.sin(ang) * 0.34;
    u.scalePulse = 0.25;
    this.vfx('yutu_rage_fist', t.x, t.y, 1.32, 0.46, '#ffab40', { angle: ang, secondary: '#e53935' });
    this.sparks(t.x, t.y, 18, '#ff7043', 4.1);
    this.state.hitstop = Math.max(this.state.hitstop, 0.045);
    this.state.shake = Math.max(this.state.shake, 0.26);
    if (!this.silent) sound.yutuRagePunch(true);
    const dealt = this.damage(u, t, raw, 'physical', true);
    u.attackCooldown = 0.65 / Math.max(0.2, u.as);
    this.log(u.team, `${u.star}★ 御兔「玩偶狂暴·怒拳冲击」轰击 ${t.name}，造成 ${dealt} 物理伤害！`, 'skill');
  }

  private exitYutuRage(u: CombatUnit) {
    u.yutuForm = 'normal';
    u.yutuRageTimer = 0;
    u.yutuFlipProgress = 1;
    const ratio = clamp(u.hp / u.maxHp, 0.01, 1);
    u.maxHp = u.baseMaxHp;
    u.hp = Math.max(1, Math.round(u.baseMaxHp * ratio));
    u.trailHp = u.hp;
    u.atk = u.baseAtk;
    u.armor = u.baseArmor;
    u.mr = u.baseMr;
    u.as = u.baseAs;
    u.ms = u.baseMs;
    u.range = 4;
    u.mana = 0;
    u.half = UNIT_HALF;

    const backY = u.team === 'player' ? 1 : -1;
    const near = this.pickTarget(u);
    let ax = 0;
    let ay = backY;
    if (near) {
      const dx = u.x - near.x;
      const dy = u.y - near.y;
      const l = Math.hypot(dx, dy) || 1;
      ax = (dx / l) * 0.3;
      ay = backY * 0.9 + (dy / l) * 0.15;
    }
    const l2 = Math.hypot(ax, ay) || 1;
    const goal = this.findFreeSpot(u, u.x + (ax / l2) * 4, u.y + (ay / l2) * 4);
    this.vfx('yutu_backflip_smoke', u.x, u.y, 0.9, 0.42, '#ffe4ec');
    u.dash = { kind: 'yutu_backflip', fromX: u.x, fromY: u.y, toX: goal.x, toY: goal.y, elapsed: 0, duration: 0.44, arcHeight: 1.3 };
    this.float(u.x, u.y - 0.5, '解除狂暴 · 后跳', '#ffc2d1', 0.95, 'status');
    this.log(u.team, `${u.star}★ 御兔怒气耗尽，解除变身并后跳回后排`, 'skill');
    if (!this.silent) sound.yutuBackflip();
  }

  // ───────────────────────────── 孙悟空 3★ · 毫毛分身 ─────────────────────────────
  private spawnClones(parent: CombatUnit) {
    const cs = getWukongCloneStats();
    this.vfx('wukong_hair_burst', parent.x, parent.y, 1.5, 0.7, '#ffd278', { secondary: '#e09b32' });
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.8 + Math.random() * 2.4;
      this.state.particles.push({
        x: parent.x,
        y: parent.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.3,
        size: i < 9 ? 7 + Math.random() * 6 : 3 + Math.random() * 3,
        color: ['#fff2c2', '#f5b942', '#e07a32'][i % 3],
        alpha: 0.95,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        shape: i < 9 ? 'smoke' : 'hair',
        rotation: Math.random() * 6,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
    this.float(parent.x, parent.y - 0.5, '毫毛分身 ×3', '#ffe08a', 1.2, 'status');
    this.log(parent.team, '3★ 孙悟空阵亡触发「毫毛分身」，化作 3 个小悟空（201血/18攻）！', 'passive');
    if (!this.silent) sound.wukongCloneSpawn();
    const base = parent.team === 'player' ? -Math.PI / 2 : Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const c = this.spawn('wukong', 1, parent.team, parent.x, parent.y);
      c.id = uid('wkc');
      c.name = '小悟空';
      c.isClone = true;
      c.parentId = parent.id;
      c.half = CLONE_HALF;
      c.baseMaxHp = c.maxHp = c.hp = c.trailHp = cs.hp;
      c.baseAtk = c.atk = cs.atk;
      c.baseArmor = c.armor = cs.armor;
      c.baseMr = c.mr = cs.mr;
      c.maxMana = 0;
      c.cloneTriggered = true;
      c.spawnTimer = 0.4;
      c.scalePulse = 0.35;
      c.attackCooldown = 0.35 + i * 0.08;
      const a = base + (i * Math.PI * 2) / 3;
      const spot = this.findFreeSpot(c, parent.x + Math.cos(a) * 0.72, parent.y + Math.sin(a) * 0.72);
      c.x = spot.x;
      c.y = spot.y;
      this.vfx('wukong_hair_arc', parent.x, parent.y, 0.4, 0.56, '#ffe082', { tx: spot.x, ty: spot.y, secondary: '#f59e0b' });
      this.state.units.push(c);
    }
  }

  // ───────────────────────────── 弹道 ─────────────────────────────
  private updateProjectiles(dt: number) {
    const keep: Projectile[] = [];
    for (const p of this.state.projectiles) {
      p.elapsed += dt;
      const t = this.alive(p.targetId);
      if (t) {
        p.lastTargetX = t.x;
        p.lastTargetY = t.y;
      }
      const k = Math.min(1, p.elapsed / p.duration);
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 9) p.trail.shift();
      p.x = p.startX + (p.lastTargetX - p.startX) * k;
      p.y = p.startY + (p.lastTargetY - p.startY) * k - Math.sin(k * Math.PI) * p.arcHeight;
      if (p.kind === 'yutu_carrot') p.rotation += dt * 16;
      else p.rotation = Math.atan2(p.lastTargetY - p.startY, p.lastTargetX - p.startX);
      if (k < 1) {
        keep.push(p);
        continue;
      }
      if (t && t.alive) {
        const src = this.state.units.find((u) => u.id === p.sourceId);
        if (p.kind === 'izanagi_spear') {
          this.vfx('izanagi_splash', t.x, t.y, 0.62, 0.3, '#6ce8e0', { secondary: '#ffffff' });
          this.sparks(t.x, t.y, 6, '#9be8e2', 2.1);
        } else {
          this.vfx('yutu_carrot_hit', t.x, t.y, 0.56, 0.26, '#ff9642', { secondary: '#69c964' });
          this.sparks(t.x, t.y, 6, '#ff9c42', 2.2);
          if (!this.silent) sound.yutuCarrotHit();
        }
        if (src) this.damage(src, t, p.rawDamage, p.damageType, false);
      }
    }
    this.state.projectiles = keep;
  }

  // ───────────────────────────── 伤害 / 治疗 ─────────────────────────────
  private gainMana(u: CombatUnit, amt: number) {
    if (!u.alive || u.maxMana <= 0 || u.isClone) return;
    if (u.charId === 'yutu' && u.yutuForm === 'rage') return;
    const before = u.mana;
    u.mana = Math.min(u.maxMana, u.mana + amt);
    if (before < u.maxMana && u.mana >= u.maxMana) u.manaFullFlash = 1;
  }

  private damage(src: CombatUnit, t: CombatUnit, raw: number, type: DamageType, isSkill: boolean): number {
    if (!t.alive) return 0;
    const r = this.state.overtime ? raw * OVERTIME_DMG : raw;
    const dmg =
      type === 'true'
        ? Math.max(1, Math.round(r))
        : calcMitigatedDamage(r, type === 'magic' ? t.mr : t.armor);
    t.hp = Math.max(0, t.hp - dmg);
    t.hitFlash = isSkill ? 1 : 0.7;
    t.squash = Math.max(t.squash, isSkill ? 0.24 : 0.11);
    t.damageTaken += dmg;
    src.damageDealt += dmg;
    if (type === 'magic') src.magicDealt += dmg;
    else src.physicalDealt += dmg;
    const color = isSkill ? (type === 'magic' ? '#7cf2ec' : '#ffe082') : type === 'magic' ? '#8fd6ff' : '#f4f6f9';
    this.float(t.x + (Math.random() - 0.5) * 0.3, t.y - 0.45, `${dmg}`, color, isSkill ? 1.25 : 0.92, isSkill ? 'skill' : type === 'magic' ? 'magic' : 'physical');

    if (t.hp <= 0) {
      t.alive = false;
      t.deathTimer = 0.45;
      t.dash = null;
      t.cast = null;
      src.kills++;
      this.vfx('death_shards', t.x, t.y, 0.7, 0.5, t.team === 'player' ? '#9fe8c8' : '#f2a0a0');
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 0.8 + Math.random() * 1.8;
        this.state.particles.push({
          x: t.x,
          y: t.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 0.6,
          size: 3 + Math.random() * 4,
          color: i % 2 ? '#dfe7ef' : '#9aa8b8',
          alpha: 0.9,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.2,
          gravity: 3.5,
          shape: 'shard',
          rotation: Math.random() * 6,
          vRot: (Math.random() - 0.5) * 12,
        });
      }
      if (!t.isClone) this.log(src.team, `${src.isClone ? '小悟空' : src.name} 击退了 ${t.star}★ ${t.name}`, 'kill');
      if (t.charId === 'wukong' && t.star === 3 && !t.isClone && !t.cloneTriggered) {
        t.cloneTriggered = true;
        this.spawnClones(t);
      }
    }
    return dmg;
  }

  private healCleanse(src: CombatUnit, t: CombatUnit, raw: number): number {
    if (!t.alive) return 0;
    const had = t.debuffs.length > 0;
    t.debuffs = [];
    const eff = Math.round(this.state.overtime ? raw * OVERTIME_HEAL : raw);
    const before = t.hp;
    t.hp = Math.min(t.maxHp, t.hp + eff);
    const actual = t.hp - before;
    t.healFlash = 1;
    src.healingDone += actual;
    this.vfx('izanagi_purify', t.x, t.y, 0.76, 0.7, '#7ef2c8', { secondary: '#ffffff' });
    this.float(t.x, t.y - 0.55, actual > 0 ? `+${actual}` : had ? '净化' : '满血', '#7ef2c8', 1.02, 'heal');
    return actual;
  }

  // ───────────────────────────── 视觉辅助 ─────────────────────────────
  addMergeVfx(x: number, y: number, star: StarLevel) {
    this.vfx('merge_star', x, y, star === 3 ? 1.8 : 1.3, star === 3 ? 1.05 : 0.75, star === 3 ? '#ffe285' : '#e6eef7', { star });
  }

  private vfx(kind: VfxEffect['kind'], x: number, y: number, radius: number, duration: number, color: string, extra?: Partial<VfxEffect>) {
    this.state.vfx.push({ id: uid('vfx'), kind, x, y, radius, elapsed: 0, duration, color, ...extra });
  }

  private sparks(x: number, y: number, n: number, color: string, speed: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.4 + Math.random() * 0.8) * speed;
      this.state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, size: 2.2 + Math.random() * 2.4, color, alpha: 1, life: 0, maxLife: 0.24 + Math.random() * 0.22, shape: 'spark' });
    }
  }

  private float(x: number, y: number, text: string, color: string, scale: number, kind: FloatingText['kind']) {
    let ax = x;
    let ay = kind === 'status' ? y - 0.2 : y;
    for (const e of this.state.floatingTexts) {
      if (e.elapsed < 0.5 && Math.abs(e.x - ax) < 0.6 && Math.abs(e.y - ay) < 0.34) {
        ay -= 0.34;
        if (kind !== 'status') ax += (ax >= e.x ? 1 : -1) * 0.2;
      }
    }
    this.state.floatingTexts.push({
      id: uid('ft'),
      x: ax,
      y: ay,
      vx: kind === 'status' ? 0 : (Math.random() - 0.5) * 0.5,
      vy: kind === 'status' ? -0.8 : -1.3,
      text,
      color,
      scale,
      elapsed: 0,
      duration: kind === 'status' ? 1.2 : kind === 'skill' ? 1.0 : 0.75,
      kind,
    });
  }

  private updateVisuals(dt: number) {
    const s = this.state;
    for (const v of s.vfx) v.elapsed += dt;
    s.vfx = s.vfx.filter((v) => v.elapsed < v.duration);
    for (const p of s.particles) {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      const damp = Math.pow(p.shape === 'shard' ? 0.5 : 0.18, dt);
      p.vx *= damp;
      if (!p.gravity) p.vy *= damp;
      if (p.vRot !== undefined && p.rotation !== undefined) p.rotation += p.vRot * dt;
    }
    s.particles = s.particles.filter((p) => p.life < p.maxLife);
    if (s.particles.length > 280) s.particles = s.particles.slice(-280);
    for (const f of s.floatingTexts) {
      f.elapsed += dt;
      f.y += f.vy * dt;
      f.x += f.vx * dt;
      f.vy *= Math.pow(0.22, dt);
      f.vx *= Math.pow(0.1, dt);
    }
    s.floatingTexts = s.floatingTexts.filter((f) => f.elapsed < f.duration);
  }

  private log(team: Team, text: string, kind: CombatLogEntry['kind']) {
    this.state.logs.unshift({ id: uid('log'), time: this.state.elapsed, team, text, kind });
    if (this.state.logs.length > 80) this.state.logs.pop();
  }

  private alive(id: string | null): CombatUnit | null {
    if (!id) return null;
    for (const u of this.state.units) if (u.id === id && u.alive) return u;
    return null;
  }

  getStats(): UnitCombatStat[] {
    return this.state.units.map((u) => ({
      id: u.id,
      charId: u.charId,
      name: u.name,
      team: u.team,
      star: u.star,
      isClone: u.isClone,
      alive: u.alive,
      damageDealt: u.damageDealt,
      physicalDealt: u.physicalDealt,
      magicDealt: u.magicDealt,
      healingDone: u.healingDone,
      damageTaken: u.damageTaken,
      kills: u.kills,
    }));
  }
}
