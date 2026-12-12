import {
  BOARD_COLS,
  BOARD_ROWS,
  CHARACTER_MAP,
  WUKONG_CLONE_STATS,
  mitigateDamage,
  scaleStats,
} from '../data/characters';
import { sfx } from './audio';
import type {
  CombatUnit,
  DamageType,
  FloatingText,
  Particle,
  Projectile,
  RosterUnit,
  RoundLogEntry,
  StarLevel,
  TeamSide,
  UnitStatSnapshot,
  VfxEffect,
  WaveUnitSpec,
} from './types';

export const OVERTIME_START_SEC = 35;
export const HARD_END_SEC = 60;
/** 相邻 1 格判定半径（覆盖正交 1.0 与斜向 √2≈1.414，严格排除 2 格距离 2.0） */
const NEIGHBOR_1_TILE_RADIUS = 1.6;
/** 常规棋子刚性碰撞半径（两张常规棋子中心距严格 >= 0.96 格，绝不重叠） */
const HERO_COLLISION_RADIUS = 0.48;
const RAGE_COLLISION_RADIUS = 0.53;
const CLONE_COLLISION_RADIUS = 0.36;

/** 云顶之弈经典全员受击回蓝公式：min(42.5, 1% 减伤前原始伤害 + 7% 减伤后实际伤害) */
export const MAX_DAMAGE_MANA_GAIN = 42.5;
export function calcDamageManaGain(rawDamage: number, actualDamage: number): number {
  return Math.min(MAX_DAMAGE_MANA_GAIN, Math.max(0, rawDamage * 0.01 + actualDamage * 0.07));
}

export function getAttackReach(range: number): number {
  return range <= 1 ? 1.52 : range + 0.38;
}

export interface CombatResult {
  winner: TeamSide | 'draw';
  survivingEnemyCount: number;
  survivingEnemyStars: StarLevel[];
  survivingAllyCount: number;
  survivingAllyStars: StarLevel[];
  duration: number;
}

export class CombatEngine {
  public units: CombatUnit[] = [];
  public projectiles: Projectile[] = [];
  public vfx: VfxEffect[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];
  public logs: RoundLogEntry[] = [];

  public elapsed = 0;
  public hitstop = 0;
  public shakeAmount = 0;
  public shakeX = 0;
  public shakeY = 0;
  public overtime = false;
  public finished = false;
  public finishDelay = 0;
  public result: CombatResult | null = null;
  public playAudio = true;

  private nextId = 1000;
  private onFinish?: (res: CombatResult) => void;
  private finishNotified = false;

  constructor(onFinish?: (res: CombatResult) => void) {
    this.onFinish = onFinish;
  }

  public reset(): void {
    this.units = [];
    this.projectiles = [];
    this.vfx = [];
    this.particles = [];
    this.floatingTexts = [];
    this.logs = [];
    this.elapsed = 0;
    this.hitstop = 0;
    this.shakeAmount = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.overtime = false;
    this.finished = false;
    this.finishDelay = 0;
    this.result = null;
    this.finishNotified = false;
  }

  public startBattle(allyUnits: RosterUnit[], enemySpecs: WaveUnitSpec[], playAudio = true): void {
    this.reset();
    this.playAudio = playAudio;

    for (const r of allyUnits) {
      if (r.location !== 'board') continue;
      this.units.push(
        this.createCombatUnit(r.charId, r.star, 'ally', r.col + 0.5, r.row + 0.5, r.uid, false, r.growthStacks ?? 0),
      );
    }
    enemySpecs.forEach((e, idx) => {
      this.units.push(
        this.createCombatUnit(e.charId, e.star, 'enemy', e.col + 0.5, e.row + 0.5, -(idx + 1), false, e.growthStacks ?? 0),
      );
    });

    // 开战时确保初始无任何重叠
    this.resolveCollisions(4);

    // 中央镶铜中线战钟波纹
    this.spawnVfx({
      kind: 'gong_wave',
      x: BOARD_COLS * 0.5,
      y: 5.0,
      radius: 4.5,
      color: '#f2cf7e',
      duration: 0.72,
    });

    this.addLog('战钟鸣响 · 交战开始', 'system');
    if (this.playAudio) sfx.playBattleStart();
  }

  /** 卡牌预览弹窗内的实时招式特效演武 */
  public setupShowcase(
    charId: string,
    star: StarLevel,
    mode: 'idle' | 'attack' | 'skill' | 'alt',
  ): void {
    this.reset();
    this.playAudio = true;
    const hero = this.createCombatUnit(charId, star, 'ally', 3.3, 5.45, 1);
    const dummy = this.createCombatUnit('throne', 3, 'enemy', 5.35, 4.65, -1);
    dummy.maxHp = 9999;
    dummy.hp = 9999;
    dummy.displayHp = 9999;
    dummy.attackCooldown = 999;
    dummy.ms = 0;
    dummy.mass = 999;
    dummy.isShowcaseDummy = true;
    this.units.push(hero, dummy);

    if (charId === 'izanagi') {
      const dummy2 = this.createCombatUnit('wukong', 2, 'enemy', 6.38, 4.92, -2);
      dummy2.maxHp = 9999;
      dummy2.hp = 9999;
      dummy2.displayHp = 9999;
      dummy2.attackCooldown = 999;
      dummy2.ms = 0;
      dummy2.mass = 999;
      dummy2.isShowcaseDummy = true;
      const ally = this.createCombatUnit('wukong', 1, 'ally', 2.32, 5.28, 2);
      ally.hp = Math.round(ally.maxHp * 0.45);
      ally.displayHp = ally.hp;
      ally.attackCooldown = 999;
      ally.ms = 0;
      ally.mass = 999;
      this.units.push(dummy2, ally);
    }

    // 盘古遥斩演武：前排近敌 + 远端最远敌，直观展示越过近敌斩向最远目标
    if (charId === 'pangu' && mode === 'skill') {
      hero.x = 2.45;
      hero.y = 5.42;
      dummy.x = 6.35;
      dummy.y = 4.68;
      dummy.armor = 0;
      dummy.mr = 0;
      const nearDummy = this.createCombatUnit('wukong', 1, 'enemy', 3.72, 5.05, -2);
      nearDummy.maxHp = 9999;
      nearDummy.hp = 9999;
      nearDummy.displayHp = 9999;
      nearDummy.attackCooldown = 999;
      nearDummy.ms = 0;
      nearDummy.mass = 999;
      nearDummy.isShowcaseDummy = true;
      this.units.push(nearDummy);
    }

    // 天师同化演武：1 个低血可同化敌军 + 1 个高血不死木桩，同化后分身反过来协同作战
    if (charId === 'tianshi' && mode === 'skill') {
      hero.x = 2.95;
      hero.y = 5.38;
      hero.hp = hero.maxHp;
      hero.displayHp = hero.maxHp;
      dummy.x = 6.3;
      dummy.y = 4.7;
      const weak = this.createCombatUnit('wukong', 1, 'enemy', 4.95, 4.95, -2);
      weak.maxHp = 420;
      weak.hp = 340;
      weak.displayHp = 340;
      weak.armor = 0;
      weak.mr = 0;
      weak.attackCooldown = 999;
      weak.ms = 0;
      this.units.push(weak);
    }

    if (mode === 'attack') {
      if (charId === 'throne') {
        hero.x = 4.35;
        hero.y = 5.12;
        hero.throneNextMode = 'punch';
        hero.range = 1;
      } else if (charId === 'pangu' || charId === 'tianshi') {
        hero.x = 4.32;
        hero.y = 5.1;
      } else if (charId === 'wukong') {
        hero.x = 4.08;
        hero.y = 5.2;
      }
      hero.targetUid = dummy.uid;
      hero.attackCooldown = 0.06;
    } else if (mode === 'skill') {
      if (charId === 'throne') {
        hero.x = 3.15;
        hero.y = 5.36;
        hero.throneNextMode = 'cannon';
        hero.range = 3;
        hero.targetUid = dummy.uid;
        hero.attackCooldown = 0.06;
      } else {
        if (charId === 'wukong') {
          hero.x = 4.08;
          hero.y = 5.2;
        } else if (charId === 'yutu') {
          hero.x = 2.65;
          hero.y = 5.55;
        }
        hero.targetUid = dummy.uid;
        hero.mana = hero.manaMax;
        hero.attackCooldown = 0.04;
      }
    } else if (mode === 'alt') {
      if (charId === 'wukong') {
        hero.star = 3;
        const s3 = scaleStats(CHARACTER_MAP.get('wukong')!.stats1, 3);
        hero.baseMaxHp = s3.hp;
        hero.maxHp = s3.hp;
        hero.hp = 1;
        hero.x = 3.85;
        hero.y = 5.3;
        this.spawnWukongClones(hero);
        hero.alive = false;
        hero.deathAlpha = 0;
      } else if (charId === 'yutu') {
        hero.x = 2.65;
        hero.y = 5.55;
        hero.targetUid = dummy.uid;
        hero.mana = hero.manaMax;
      } else if (charId === 'throne') {
        hero.x = 3.15;
        hero.y = 5.36;
        hero.throneNextMode = 'cannon';
        hero.range = 3;
        hero.targetUid = dummy.uid;
        hero.attackCooldown = 0.06;
      }
    }
  }

  public createCombatUnit(
    charId: string,
    star: StarLevel,
    side: TeamSide,
    x: number,
    y: number,
    sourceUid: number,
    isClone = false,
    growthStacks = 0,
  ): CombatUnit {
    const def = CHARACTER_MAP.get(charId)!;
    const scaled = isClone && charId === 'wukong' ? { ...WUKONG_CLONE_STATS } : scaleStats(def.stats1, star);
    // 天师「万分日进」：每层基础生命与攻击 +2.5%（上限 10 层 / +25%），护甲魔抗等保持恒定
    const stacks = charId === 'tianshi' ? Math.max(0, Math.min(10, growthStacks)) : 0;
    const growthMult = charId === 'tianshi' ? 1 + 0.025 * stacks : 1;
    const s = {
      ...scaled,
      hp: Math.round(scaled.hp * growthMult),
      atk: Math.round(scaled.atk * growthMult),
    };
    const startRange = charId === 'throne' ? 1 : s.range;
    const uid = this.nextId++;
    const radius = isClone ? CLONE_COLLISION_RADIUS : charId === 'pangu' ? 0.52 : HERO_COLLISION_RADIUS;
    const mass = isClone ? 0.55 : charId === 'throne' ? 1.85 : charId === 'pangu' ? 1.5 : charId === 'tianshi' ? 1.05 : 1.0;

    return {
      uid,
      sourceUid,
      charId,
      name: isClone && charId === 'wukong' ? '小悟空' : def.name,
      cost: def.cost,
      star,
      side,
      isClone,
      alive: true,
      x,
      y,
      vx: 0,
      vy: 0,
      facing: side === 'ally' ? 1 : -1,
      radius,
      mass,
      stuckTimer: 0,
      flankSign: uid % 2 === 0 ? 1 : -1,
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
      range: startRange,
      targetUid: null,
      attackCooldown: 0.2 + Math.random() * 0.14,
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
      walkPhase: Math.random() * Math.PI * 2,
      deathAlpha: 1,
      castGlow: 0,
      spawnAnim: isClone ? 0 : 1,
      debuffs: [],
      dmgPhysical: 0,
      dmgMagic: 0,
      dmgTaken: 0,
      healingDone: 0,
      kills: 0,
      casts: 0,
    };
  }

  public step(rawDt: number): void {
    const dt = Math.min(0.05, Math.max(0, rawDt));
    if (dt <= 0) return;

    // 震屏衰减
    if (this.shakeAmount > 0.04) {
      this.shakeAmount *= Math.exp(-15 * dt);
      const a = Math.random() * Math.PI * 2;
      this.shakeX = Math.cos(a) * this.shakeAmount;
      this.shakeY = Math.sin(a) * this.shakeAmount * 0.72;
    } else {
      this.shakeAmount = 0;
      this.shakeX = 0;
      this.shakeY = 0;
    }

    // 视觉特效与漂浮字推进
    const fxScale = this.hitstop > 0 ? 0.22 : 1;
    this.updateVfx(dt * fxScale);
    this.updateParticles(dt * fxScale);
    this.updateFloatingTexts(dt * fxScale);

    // 单位视觉弹性阻尼
    for (const u of this.units) {
      const decay = Math.exp(-12.5 * dt);
      u.lungeX *= decay;
      u.lungeY *= decay;
      u.recoil *= Math.exp(-10.5 * dt);
      u.hitFlash = Math.max(0, u.hitFlash - dt * 5.2);
      u.healFlash = Math.max(0, u.healFlash - dt * 2.5);
      u.manaFlash = Math.max(0, u.manaFlash - dt * 3.8);
      u.assimilateFlip = Math.max(0, u.assimilateFlip - dt * 2.6);
      u.throneSwapFlash = Math.max(0, u.throneSwapFlash - dt * 3.4);
      u.scalePop *= Math.exp(-9.2 * dt);
      u.castGlow = Math.max(0, u.castGlow - dt * 2.2);
      u.spawnAnim = Math.min(1, u.spawnAnim + dt * 3.8);

      if (u.displayHp > u.hp) {
        u.displayHp = Math.max(
          u.hp,
          u.displayHp - (u.displayHp - u.hp) * Math.min(1, dt * 6.5) - u.maxHp * 0.08 * dt,
        );
      } else {
        u.displayHp = u.hp;
      }

      const targetFlip = u.yutuRaging ? 1 : 0;
      u.flipProgress += (targetFlip - u.flipProgress) * Math.min(1, dt * 11);

      if (!u.alive) {
        u.deathAlpha = Math.max(0, u.deathAlpha - dt * 2.8);
      }
    }

    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      return;
    }

    if (this.finished) {
      // 战斗结束后消散空中残留投射物，不冻结在半空
      if (this.projectiles.length > 0) {
        for (const p of this.projectiles) {
          this.spawnBurst(p.x, p.y, p.kind === 'carrot' ? '#ff9d42' : '#7ef5eb', 4, 0.9, 'circle');
        }
        this.projectiles = [];
      }
      if (!this.finishNotified) {
        this.finishDelay -= dt;
        if (this.finishDelay <= 0 && this.result) {
          this.finishNotified = true;
          this.onFinish?.(this.result);
        }
      }
      return;
    }

    this.elapsed += dt;

    // 35 秒加时赛防死局
    if (!this.overtime && this.elapsed >= OVERTIME_START_SEC) {
      this.overtime = true;
      for (const u of this.units) {
        if (!u.alive) continue;
        // 至高王座攻速恒定 0.50，额外 +100% 攻速严格转化为 +100 拳击附加伤害
        if (u.charId === 'throne') {
          u.bonusAsPct += 100;
        }
      }
      this.addFloatingText(BOARD_COLS * 0.5, 5.0, '加时赛 · 伤害与攻速提升', 'status');
      this.addLog('进入加时赛（+100%攻速 / +50%伤害 / -66%治疗）', 'system');
    }

    // 1. 投射物与已挥出的盘古开天斩波推进（即使施法者同归于尽也能落地）
    this.updateProjectiles(dt);
    for (const u of this.units) {
      if (!u.pendingCleave) continue;
      const pc = u.pendingCleave;
      const liveTgt = this.units.find((e) => e.uid === pc.targetUid && e.alive && e.side !== u.side);
      if (liveTgt) {
        pc.targetX = liveTgt.x;
        pc.targetY = liveTgt.y;
      }
      pc.remaining -= dt;
      if (pc.remaining <= 0) {
        u.pendingCleave = undefined;
        this.executePanguCleaveImpact(u, pc.targetUid, pc.targetX, pc.targetY, pc.rawDamage);
      }
    }

    // 2. 单位 AI 与动作推进
    const aliveSnapshot = this.units.filter((u) => u.alive);
    for (const u of aliveSnapshot) {
      if (!u.alive) continue;
      this.updateUnit(u, dt);
    }

    // 3. 多轮刚性碰撞体积求解（严格防止棋子重叠）
    this.resolveCollisions(4);

    // 4. 胜负判定（必须在所有死亡与 3★ 毫毛分身生成之后执行）
    this.checkBattleEnd();
  }

  private updateUnit(u: CombatUnit, dt: number): void {
    if (u.debuffs.length > 0) {
      for (let i = u.debuffs.length - 1; i >= 0; i--) {
        u.debuffs[i].remaining -= dt;
        if (u.debuffs[i].remaining <= 0) u.debuffs.splice(i, 1);
      }
    }

    // 处理跃起/突进/后跳动作
    if (u.leap) {
      const lp = u.leap;
      lp.elapsed += dt;
      const p = Math.min(1, lp.elapsed / lp.duration);
      const ease = 1 - Math.pow(1 - p, 2.2);

      // 孙悟空重砸：动态追踪目标最新位置更新金箍棒落点特效
      if (lp.kind === 'wukong_slam' && lp.targetUid !== null && !lp.triggered) {
        const tgt = this.units.find((e) => e.uid === lp.targetUid && e.alive);
        if (tgt) {
          for (const fx of this.vfx) {
            if (fx.trackUid === lp.targetUid && (fx.kind === 'wukong_slam_staff' || fx.kind === 'wukong_slam_ring')) {
              if (fx.kind === 'wukong_slam_staff') {
                fx.x2 = tgt.x;
                fx.y2 = tgt.y;
              } else {
                fx.x = tgt.x;
                fx.y = tgt.y;
              }
            }
          }
        }
      }

      u.x = lp.startX + (lp.endX - lp.startX) * ease;
      u.y = lp.startY + (lp.endY - lp.startY) * ease;
      u.tiltAngle =
        lp.kind === 'yutu_back'
          ? -0.28 * Math.sin(p * Math.PI)
          : 0.16 * Math.sin(p * Math.PI);

      if (lp.kind === 'wukong_slam' && !lp.triggered && p >= 0.68) {
        lp.triggered = true;
        this.executeWukongSlamImpact(u, lp.targetUid);
      }
      if (lp.kind === 'yutu_in' && !lp.triggered && p >= 0.88) {
        lp.triggered = true;
        this.executeYutuMegaPunch(u, lp.targetUid);
      }
      if (p >= 1) {
        const safe = this.findClearPosition(lp.endX, lp.endY, u.radius, u.uid);
        u.x = safe.x;
        u.y = safe.y;
        u.tiltAngle = 0;
        if (lp.kind === 'yutu_back') {
          this.spawnVfx({
            kind: 'yutu_revert_puff',
            x: u.x,
            y: u.y,
            radius: 0.72,
            color: '#f7f1e8',
            duration: 0.42,
          });
          this.spawnBurst(u.x, u.y, '#fff5eb', 6, 1.1, 'fluff');
        }
        u.leap = undefined;
      }
      return;
    }

    // 法力锁定倒计时
    if (u.manaLockTimer > 0) {
      u.manaLockTimer = Math.max(0, u.manaLockTimer - dt);
    }

    // 盘古免控/免负面计时：期间持续免疫并清除负面效果
    if (u.ccImmuneTimer > 0) {
      u.ccImmuneTimer = Math.max(0, u.ccImmuneTimer - dt);
      if (u.debuffs.length > 0) u.debuffs = [];
    }

    // 天师「同化印记」引导读条优先于普通行动
    if (u.assimilation?.active) {
      this.updateAssimilationChannel(u, dt);
      return;
    }

    // 御兔狂暴倒计时
    if (u.yutuRaging) {
      u.yutuRageTimer -= dt;
      if (u.yutuRageTimer <= 0) {
        this.revertYutuRage(u);
        return;
      }
    }

    // 冷却推进（动作后摇期间攻击冷却继续自然计时，保证攻速严格精确！）
    if (u.attackCooldown > 0) {
      u.attackCooldown = Math.max(0, u.attackCooldown - dt);
    }

    if (u.actionLock > 0) {
      u.actionLock = Math.max(0, u.actionLock - dt);
      u.vx *= 0.75;
      u.vy *= 0.75;
      u.tiltAngle *= Math.exp(-10 * dt);
      return;
    }

    if (u.charId === 'throne') {
      u.range = u.throneNextMode === 'punch' ? 1 : 3;
    }

    const target = this.acquireTarget(u);
    if (!target) {
      u.vx = 0;
      u.vy = 0;
      u.stuckTimer = 0;
      u.tiltAngle *= Math.exp(-8 * dt);
      return;
    }

    const dx = target.x - u.x;
    const dy = target.y - u.y;
    const dist = Math.hypot(dx, dy);
    if (Math.abs(dx) > 0.04) u.facing = dx >= 0 ? 1 : -1;

    // 满蓝释放主动技能
    if (u.manaMax > 0 && u.mana >= u.manaMax && !u.yutuRaging && !u.isClone) {
      if (u.charId === 'yutu') {
        this.castYutuRage(u);
        return;
      }
      if (u.charId === 'wukong' && dist <= getAttackReach(u.range) + 0.35) {
        this.castWukongSlam(u, target);
        return;
      }
      if (u.charId === 'izanagi' && dist <= getAttackReach(u.range) + 0.25) {
        this.castIzanagiTide(u, target);
        return;
      }
      if (u.charId === 'pangu') {
        // 盘古「开天辟地·遥斩」：无论距离，锁定距离自己最远的敌人
        const farthest = this.findFarthestEnemy(u);
        if (farthest) {
          this.castPanguCleave(u, farthest);
          return;
        }
      }
      if (u.charId === 'tianshi' && !u.assimilated) {
        // 天师「同化印记」：锁定当前生命值最低的敌人开始读条
        const lowest = this.findLowestHpEnemy(u);
        if (lowest) {
          this.castTianshiAssimilation(u, lowest);
          return;
        }
      }
    }

    const reach = getAttackReach(u.range);
    const effectiveAs = this.getEffectiveAs(u);

    if (dist <= reach) {
      u.vx = 0;
      u.vy = 0;
      u.stuckTimer = 0;
      u.lastDistToTarget = dist;
      u.tiltAngle *= Math.exp(-10 * dt);
      if (u.attackCooldown <= 0) {
        this.performBasicAttack(u, target);
        u.attackCooldown = 1 / Math.max(0.1, effectiveAs);
      }
    } else if (u.ms > 0) {
      // 检测是否被拥挤单位卡住，触发智能包抄或换目标
      if (u.lastDistToTarget - dist < u.ms * dt * 0.22) {
        u.stuckTimer += dt;
        if (u.stuckTimer > 0.7) {
          u.flankSign = u.flankSign === 1 ? -1 : 1;
          u.stuckTimer = 0.2;
          // 尝试切换至另一个未被围死的近距敌人
          const alt = this.findAlternativeTarget(u, target.uid);
          if (alt) {
            u.targetUid = alt.uid;
            return;
          }
        }
      } else {
        u.stuckTimer = Math.max(0, u.stuckTimer - dt * 1.5);
      }
      u.lastDistToTarget = dist;

      let dirX = dx / Math.max(0.0001, dist);
      let dirY = dy / Math.max(0.0001, dist);

      // 切向包抄避障：前方存在友军/其他棋子时流畅向左右空侧绕行
      let steerX = 0;
      let steerY = 0;
      for (const other of this.units) {
        if (!other.alive || other.uid === u.uid || other.uid === target.uid || other.leap) continue;
        const ox = other.x - u.x;
        const oy = other.y - u.y;
        const od = Math.hypot(ox, oy);
        const avoidDist = u.radius + other.radius + 0.72;
        if (od > 0.001 && od < avoidDist) {
          const nx = ox / od;
          const ny = oy / od;
          const dot = nx * dirX + ny * dirY;
          if (dot > 0.2) {
            // 根据障碍物偏左或偏右自动选择更短绕行侧
            const cross = dirX * ny - dirY * nx;
            const side = Math.abs(cross) > 0.12 ? (cross > 0 ? -1 : 1) : u.flankSign;
            const tx = -dirY * side;
            const ty = dirX * side;
            const boost = u.stuckTimer > 0.25 ? 2.4 : 1.7;
            const weight = ((avoidDist - od) / avoidDist) * (0.5 + dot) * boost;
            steerX += tx * weight;
            steerY += ty * weight;
          }
        }
      }

      dirX += steerX;
      dirY += steerY;
      const len = Math.hypot(dirX, dirY) || 1;
      dirX /= len;
      dirY /= len;

      const stepDist = Math.min(u.ms * dt, Math.max(0, dist - (reach - 0.16)));
      u.vx = dirX * u.ms;
      u.vy = dirY * u.ms;
      u.x = this.clampX(u.x + dirX * stepDist, u.radius);
      u.y = this.clampY(u.y + dirY * stepDist, u.radius);

      const walkFreq = u.charId === 'throne' ? 5.0 : u.yutuRaging ? 11.5 : 9.2;
      u.walkPhase += dt * walkFreq;
      const tiltAmp = u.charId === 'throne' ? 0.048 : 0.078;
      u.tiltAngle = dirX * tiltAmp + Math.sin(u.walkPhase) * (u.charId === 'throne' ? 0.028 : 0.022);
    }
  }

  private getEffectiveAs(u: CombatUnit): number {
    if (u.charId === 'throne') return 0.5;
    let as = u.as;
    if (this.overtime) as *= 2.0;
    for (const d of u.debuffs) {
      if (d.type === 'slow_as') as *= 1 - d.value;
    }
    return Math.max(0.15, as);
  }

  private acquireTarget(u: CombatUnit): CombatUnit | null {
    const enemies = this.units.filter((e) => e.alive && e.side !== u.side);
    if (enemies.length === 0) {
      u.targetUid = null;
      return null;
    }

    const reach = getAttackReach(u.range);
    if (u.targetUid !== null) {
      const current = enemies.find((e) => e.uid === u.targetUid);
      if (current && Math.hypot(current.x - u.x, current.y - u.y) <= reach) {
        return current;
      }
    }

    // 优先选择射程内或距离最近的敌人（若近战同时有多个等距敌人，轻微倾向拥挤度更低者）
    let best = enemies[0];
    let bestScore = Infinity;
    for (const e of enemies) {
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      let score = d;
      if (u.range <= 1 && d > reach) {
        const crowd = this.units.filter(
          (a) => a.alive && a.side === u.side && a.uid !== u.uid && Math.hypot(a.x - e.x, a.y - e.y) < 1.35,
        ).length;
        if (crowd >= 3) score += 0.9;
      }
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    u.targetUid = best.uid;
    return best;
  }

  private findAlternativeTarget(u: CombatUnit, excludeUid: number): CombatUnit | null {
    let best: CombatUnit | null = null;
    let bestD = 3.6;
    for (const e of this.units) {
      if (!e.alive || e.side === u.side || e.uid === excludeUid) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private findNearestEnemy(u: CombatUnit): CombatUnit | null {
    let best: CombatUnit | null = null;
    let bestD = Infinity;
    for (const e of this.units) {
      if (!e.alive || e.side === u.side) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private findFarthestEnemy(u: CombatUnit): CombatUnit | null {
    let best: CombatUnit | null = null;
    let bestD = -1;
    for (const e of this.units) {
      if (!e.alive || e.side === u.side) continue;
      const d = Math.hypot(e.x - u.x, e.y - u.y);
      if (d > bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private findLowestHpEnemy(u: CombatUnit): CombatUnit | null {
    let best: CombatUnit | null = null;
    for (const e of this.units) {
      if (!e.alive || e.side === u.side) continue;
      if (!best) {
        best = e;
        continue;
      }
      if (e.hp < best.hp - 0.5) {
        best = e;
      } else if (Math.abs(e.hp - best.hp) <= 0.5) {
        const rp = e.hp / e.maxHp;
        const rb = best.hp / best.maxHp;
        if (
          rp < rb - 0.001 ||
          (Math.abs(rp - rb) <= 0.001 &&
            Math.hypot(e.x - u.x, e.y - u.y) < Math.hypot(best.x - u.x, best.y - u.y))
        ) {
          best = e;
        }
      }
    }
    return best;
  }

  // ==================== ⑤ 盘古：开天辟地·遥斩（免控 + 最远敌物理重击） ====================
  private castPanguCleave(u: CombatUnit, target: CombatUnit): void {
    const def = CHARACTER_MAP.get('pangu')!;
    const tier = def.skillTiers![u.star];
    u.mana = 0;
    u.manaLockTimer = 0.85;
    u.casts += 1;
    u.castGlow = 1.0;
    u.scalePop = 0.16;
    u.actionLock = 0.46;
    u.attackCooldown = Math.max(u.attackCooldown, 0.42 / this.getEffectiveAs(u));
    u.debuffs = [];
    u.ccImmuneTimer = tier.immuneSec;
    u.facing = target.x >= u.x ? 1 : -1;

    const dx = target.x - u.x;
    const dy = target.y - u.y;
    const d = Math.hypot(dx, dy) || 1;
    u.lungeX = (dx / d) * 0.24;
    u.lungeY = (dy / d) * 0.18;

    const raw = Math.round(tier.dmgFlat + u.atk * tier.atkRatio);
    const flightSec = Math.max(0.16, Math.min(0.28, d * 0.045));

    // 移除旧的免控环（避免重复叠加），生成随身追踪的太极霸体环
    this.vfx = this.vfx.filter((fx) => !(fx.kind === 'immunity_ring' && fx.trackUid === u.uid));
    this.spawnVfx({
      kind: 'immunity_ring',
      x: u.x,
      y: u.y,
      radius: 0.92,
      color: '#7ef2da',
      color2: '#f5d78c',
      duration: tier.immuneSec,
      trackUid: u.uid,
    });
    this.spawnVfx({
      kind: 'cleave_line',
      x: u.x,
      y: u.y,
      x2: target.x,
      y2: target.y,
      color: '#9ef7e6',
      color2: '#ffebb0',
      duration: flightSec + 0.44,
      trackUid: target.uid,
    });
    this.spawnVfx({
      kind: 'axe_arc',
      x: u.x,
      y: u.y,
      x2: target.x,
      y2: target.y,
      angle: Math.atan2(dy, dx),
      color: '#76f0d8',
      color2: '#fff2c2',
      duration: flightSec + 0.14,
      star: u.star,
      trackUid: target.uid,
    });

    u.pendingCleave = {
      targetUid: target.uid,
      targetX: target.x,
      targetY: target.y,
      rawDamage: raw,
      remaining: flightSec,
    };
    if (this.playAudio) sfx.playPanguCleave();
  }

  private executePanguCleaveImpact(
    u: CombatUnit,
    targetUid: number,
    fallbackX: number,
    fallbackY: number,
    raw: number,
  ): void {
    const def = CHARACTER_MAP.get('pangu')!;
    const tier = def.skillTiers![u.star];
    let target = this.units.find((e) => e.uid === targetUid && e.alive && e.side !== u.side) ?? null;
    if (!target) {
      // 原目标若在斩波飞行瞬间阵亡，自动斩向落点 1.8 格内的最近敌军
      const near = this.units.find(
        (e) => e.alive && e.side !== u.side && Math.hypot(e.x - fallbackX, e.y - fallbackY) <= 1.8,
      );
      target = near ?? null;
    }
    const ix = target ? target.x : fallbackX;
    const iy = target ? target.y : fallbackY;

    this.spawnVfx({
      kind: 'pangu_impact_pillar',
      x: ix,
      y: iy,
      radius: 0.95 + u.star * 0.14,
      color: '#7ef2da',
      color2: '#fff4c8',
      duration: 0.48,
      star: u.star,
    });
    this.spawnVfx({
      kind: 'ground_crack',
      x: ix,
      y: iy,
      radius: 0.96 + u.star * 0.14,
      color: '#7fe6d0',
      duration: 1.18,
    });
    this.spawnVfx({
      kind: 'shockwave',
      x: ix,
      y: iy,
      radius: 1.32 + u.star * 0.18,
      color: '#ffe5a3',
      duration: 0.5,
    });
    this.spawnBurst(ix, iy, '#c2fff0', 18 + u.star * 4, 3.0, 'spark');
    this.spawnBurst(ix, iy, '#6e6a62', 7 + u.star * 2, 2.5, 'rock');
    this.hitstop = Math.max(this.hitstop, 0.054);
    this.addShake(4.6 + u.star * 1.5);

    if (target) {
      const dealt = this.dealDamage(u, target, raw, 'physical', true);
      this.addLog(
        `${u.name}(${u.star}★) 开天辟地·遥斩 → ${target.name} ${Math.round(dealt)} 物理（免控${tier.immuneSec}s）`,
        'skill',
      );
    }
  }

  private clearAssimilationVfx(sourceUid: number): void {
    this.vfx = this.vfx.filter(
      (fx) =>
        !(
          fx.sourceUid === sourceUid &&
          (fx.kind === 'seal_rune' || fx.kind === 'assimilation_beam')
        ),
    );
  }

  // ==================== ⑥ 天师：同化印记（读条 DoT + 生命判定转化分身） ====================
  private castTianshiAssimilation(u: CombatUnit, target: CombatUnit): void {
    const def = CHARACTER_MAP.get('tianshi')!;
    const tier = def.skillTiers![u.star];
    u.mana = 0;
    u.manaLockTimer = tier.sec + 0.6;
    u.casts += 1;
    u.castGlow = 1.0;
    u.scalePop = 0.12;
    u.actionLock = tier.sec + 0.22;
    u.assimilation = {
      active: true,
      targetUid: target.uid,
      elapsed: 0,
      duration: tier.sec,
      tickTimer: 0,
      dotAppliedSec: 0,
    };
    u.facing = target.x >= u.x ? 1 : -1;

    this.clearAssimilationVfx(u.uid);
    const canAssim = target.hp < u.hp && target.ccImmuneTimer <= 0;
    this.spawnVfx({
      kind: 'seal_rune',
      x: target.x,
      y: target.y,
      radius: 1.08,
      color: '#c9a8ff',
      color2: '#ffe39a',
      duration: tier.sec + 0.08,
      trackUid: target.uid,
      sourceUid: u.uid,
      canAssimilate: canAssim,
    });
    this.spawnVfx({
      kind: 'assimilation_beam',
      x: u.x,
      y: u.y,
      x2: target.x,
      y2: target.y,
      color: '#b79cf0',
      color2: '#ffe39a',
      duration: tier.sec + 0.08,
      trackUid: target.uid,
      sourceUid: u.uid,
      canAssimilate: canAssim,
    });
    if (this.playAudio) sfx.playTianshiSeal();
    this.addLog(`${u.name}(${u.star}★) 同化印记引导 → ${target.name}（${tier.sec}s）`, 'skill');
  }

  private updateAssimilationChannel(u: CombatUnit, dt: number): void {
    const ch = u.assimilation!;
    const prevElapsed = ch.elapsed;
    ch.elapsed = Math.min(ch.duration, ch.elapsed + dt);
    const stepSec = Math.max(0, ch.elapsed - prevElapsed);

    const target = this.units.find((e) => e.uid === ch.targetUid && e.side !== u.side);
    const def = CHARACTER_MAP.get('tianshi')!;
    const tier = def.skillTiers![u.star];

    if (target && target.alive) {
      u.facing = target.x >= u.x ? 1 : -1;
      u.castGlow = Math.max(u.castGlow, 0.58);
      ch.tickTimer += stepSec;

      if (ch.tickTimer >= 0.5) {
        const tick = Math.min(ch.tickTimer, Math.max(0, ch.duration - ch.dotAppliedSec));
        ch.tickTimer = 0;
        if (tick > 0.001) {
          ch.dotAppliedSec += tick;
          this.dealDamage(u, target, tier.dot * tick, 'magic', true);
          this.spawnBurst(target.x, target.y, '#e2ccff', 5, 1.3, 'talisman');
        }
      }

      // 实时同步封印阵「可同化 / 压血中」视觉状态
      const canNow = target.alive && target.hp < u.hp && target.ccImmuneTimer <= 0;
      for (const fx of this.vfx) {
        if (fx.sourceUid === u.uid && (fx.kind === 'seal_rune' || fx.kind === 'assimilation_beam')) {
          fx.canAssimilate = canNow;
        }
      }
    }

    if (ch.elapsed >= ch.duration - 1e-6 || !target || !target.alive) {
      // 补算引导结束时未满 0.5s 的尾部 DoT，保证总伤害严格 = dot × duration
      if (target && target.alive && ch.elapsed >= ch.duration - 1e-6) {
        const remSec = ch.duration - ch.dotAppliedSec;
        if (remSec > 0.005) {
          ch.dotAppliedSec = ch.duration;
          this.dealDamage(u, target, tier.dot * remSec, 'magic', true);
        }
      }

      u.assimilation = null;
      u.actionLock = 0.22;
      u.manaLockTimer = Math.max(u.manaLockTimer, 0.6);
      this.clearAssimilationVfx(u.uid);

      if (target && target.alive && target.side !== u.side) {
        if (target.ccImmuneTimer > 0) {
          // 盘古霸体免控期间抵抗同化控制，改为结算额外冲击伤害
          this.spawnVfx({
            kind: 'assimilation_done',
            x: target.x,
            y: target.y,
            radius: 1.0,
            color: '#7ef2da',
            color2: '#ffe39a',
            duration: 0.52,
          });
          this.addFloatingText(target.x, target.y - 0.28, '霸体免疫同化', 'status');
          this.dealDamage(u, target, tier.failDmg, 'magic', true);
          this.addLog(`${target.name} 免控抵抗同化，承受 ${tier.failDmg} 冲击`, 'skill');
        } else if (target.hp < u.hp) {
          this.assimilateTarget(u, target);
        } else {
          this.spawnVfx({
            kind: 'assimilation_done',
            x: target.x,
            y: target.y,
            radius: 1.05,
            color: '#ffcf7a',
            color2: '#c9a8ff',
            duration: 0.54,
          });
          this.spawnBurst(target.x, target.y, '#ffe39a', 14, 2.2, 'spark');
          this.dealDamage(u, target, tier.failDmg, 'magic', true);
          this.addLog(`${u.name} 同化未竟（目标血量不低于自身），追加 ${tier.failDmg} 冲击`, 'skill');
        }
      }
    }
  }

  private assimilateTarget(u: CombatUnit, target: CombatUnit): void {
    // 若被同化者正在引导同化或挂有待发斩波，先安全中断并清掉其旧特效
    if (target.assimilation?.active) {
      target.assimilation = null;
      this.clearAssimilationVfx(target.uid);
    }
    target.pendingCleave = undefined;
    target.side = u.side;
    target.assimilated = true;
    target.assimilatedBySourceUid = u.sourceUid;
    target.assimilateFlip = 1.0;
    target.scalePop = 0.22;
    target.targetUid = null;
    target.attackCooldown = 0.45;
    target.actionLock = 0.25;
    // 同化后的天师分身不再触发二次同化，移除其无用蓝条避免满蓝空闪
    if (target.charId === 'tianshi') {
      target.mana = 0;
      target.manaMax = 0;
    }
    // 重置伤害计数以便后续仅统计其作为己方分身的输出（并入施法天师）
    target.dmgPhysical = 0;
    target.dmgMagic = 0;
    target.healingDone = 0;
    target.kills = 0;

    // 立刻解除所有现己方单位对该目标的仇恨锁定，避免友军停滞
    for (const ally of this.units) {
      if (ally.alive && ally.side === u.side && ally.targetUid === target.uid) {
        ally.targetUid = null;
      }
    }

    this.spawnVfx({
      kind: 'assim_pillar',
      x: target.x,
      y: target.y,
      radius: 0.92,
      color: '#c49eff',
      color2: '#ffeba3',
      duration: 0.62,
    });
    this.spawnVfx({
      kind: 'assimilation_done',
      x: target.x,
      y: target.y,
      radius: 1.32,
      color: '#c9a8ff',
      color2: '#ffe39a',
      duration: 0.72,
    });
    this.spawnBurst(target.x, target.y, '#e6d8ff', 20, 2.5, 'talisman');
    this.spawnBurst(target.x, target.y, '#ffe9ad', 12, 1.9, 'spark');
    this.spawnBurst(target.x, target.y, '#8ff0b8', 6, 1.5, 'sprout');
    this.addFloatingText(target.x, target.y - 0.22, '同化归心', 'status');
    this.addLog(`${u.name} 同化成功：${target.name} 化为己方分身`, 'heal');
    if (this.playAudio) sfx.playAssimilate();
  }

  private performBasicAttack(u: CombatUnit, target: CombatUnit): void {
    const dx = target.x - u.x;
    const dy = target.y - u.y;
    const d = Math.hypot(dx, dy) || 1;
    const nx = dx / d;
    const ny = dy / d;

    // 统一每次普攻回蓝 +10（无蓝条、分身及御兔怒气形态期间不回蓝）
    if (u.manaMax > 0 && !u.yutuRaging && !u.isClone) {
      u.mana = Math.min(u.manaMax, u.mana + 10);
      if (u.mana >= u.manaMax) {
        // 满蓝短促衔接后摇，让普攻与技能动画层次分明（不影响冷却计时）
        u.actionLock = Math.max(u.actionLock, 0.16);
        u.castGlow = 0.65;
      }
    }

    if (u.charId === 'wukong') {
      u.lungeX = nx * 0.24;
      u.lungeY = ny * 0.2;
      u.scalePop = 0.08;
      this.spawnVfx({
        kind: 'staff_sweep',
        x: u.x,
        y: u.y,
        x2: target.x,
        y2: target.y,
        angle: Math.atan2(dy, dx),
        color: u.isClone ? '#f7dc92' : '#eba947',
        color2: '#fff4cc',
        duration: 0.26,
        star: u.star,
      });
      this.spawnBurst(target.x, target.y, '#f5c366', u.isClone ? 4 : 7, 1.45, 'spark');
      if (this.playAudio) sfx.playWukongAttack();
      this.dealDamage(u, target, u.atk, 'physical', false);
      return;
    }

    if (u.charId === 'throne') {
      if (u.throneNextMode === 'punch') {
        const raw = Math.round(u.maxHp * 0.06) + Math.round(u.bonusAsPct);
        u.lungeX = nx * 0.32;
        u.lungeY = ny * 0.26;
        u.scalePop = 0.11;
        this.spawnVfx({
          kind: 'throne_fist',
          x: u.x + nx * 0.24,
          y: u.y + ny * 0.2,
          x2: target.x,
          y2: target.y,
          angle: Math.atan2(dy, dx),
          color: '#c2d3e8',
          color2: '#e6be68',
          duration: 0.34,
          star: u.star,
        });
        this.spawnVfx({
          kind: 'shockwave',
          x: target.x,
          y: target.y,
          radius: 0.72,
          color: '#d9b76e',
          duration: 0.32,
        });
        this.spawnBurst(target.x, target.y, '#ffde94', 10, 1.9, 'spark');
        this.addShake(2.8 + u.star * 0.8);
        if (this.playAudio) sfx.playThronePunch();
        this.dealDamage(u, target, raw, 'physical', false);
        u.throneNextMode = 'cannon';
        u.throneSwapFlash = 1.0;
        u.range = 3;
      } else {
        const raw = Math.round(u.maxHp * 0.08 + u.ap);
        u.lungeX = -nx * 0.18;
        u.lungeY = -ny * 0.14;
        u.recoil = 0.22;
        u.castGlow = 0.9;
        this.spawnVfx({
          kind: 'throne_charge',
          x: u.x,
          y: u.y,
          radius: 0.58,
          color: '#ffe38a',
          duration: 0.24,
        });
        this.spawnVfx({
          kind: 'throne_beam',
          x: u.x,
          y: u.y,
          x2: target.x,
          y2: target.y,
          color: '#ffcf5c',
          color2: '#fff9de',
          duration: 0.4,
          star: u.star,
        });
        this.spawnVfx({
          kind: 'shockwave',
          x: target.x,
          y: target.y,
          radius: 0.92,
          color: '#ffd66b',
          duration: 0.38,
        });
        this.spawnBurst(target.x, target.y, '#ffe8a6', 14, 2.3, 'spark');
        this.addShake(3.2 + u.star * 0.9);
        if (this.playAudio) sfx.playThroneCannon();
        this.dealDamage(u, target, raw, 'magic', false);
        u.throneNextMode = 'punch';
        u.throneSwapFlash = 1.0;
        u.range = 1;
      }
      return;
    }

    if (u.charId === 'izanagi') {
      u.lungeX = nx * 0.12;
      u.lungeY = ny * 0.09;
      u.scalePop = 0.06;
      const flight = Math.max(0.14, Math.min(0.32, d * 0.082));
      this.projectiles.push({
        id: this.nextId++,
        kind: 'water_bolt',
        side: u.side,
        sourceUid: u.uid,
        targetUid: target.uid,
        x: u.x,
        y: u.y,
        startX: u.x,
        startY: u.y,
        targetX: target.x,
        targetY: target.y,
        elapsed: 0,
        duration: flight,
        arc: 0.16,
        spin: 0,
        rawDamage: u.atk,
        dmgType: 'physical',
        star: u.star,
      });
      if (this.playAudio) sfx.playIzanagiAttack();
      return;
    }

    if (u.charId === 'pangu') {
      // 盘古普攻：开天斧近身横劈
      u.lungeX = nx * 0.26;
      u.lungeY = ny * 0.2;
      u.scalePop = 0.08;
      this.spawnVfx({
        kind: 'staff_sweep',
        x: u.x,
        y: u.y,
        x2: target.x,
        y2: target.y,
        angle: Math.atan2(dy, dx),
        color: '#7fd8c2',
        color2: '#ffe9a8',
        duration: 0.25,
        star: u.star,
      });
      this.spawnBurst(target.x, target.y, '#b6f7e6', 6, 1.5, 'spark');
      if (this.playAudio) sfx.playWukongAttack();
      this.dealDamage(u, target, u.atk, 'physical', false);
      return;
    }

    if (u.charId === 'tianshi') {
      // 天师普攻：剑印符箓点击
      u.lungeX = nx * 0.14;
      u.lungeY = ny * 0.1;
      this.spawnVfx({
        kind: 'shockwave',
        x: target.x,
        y: target.y,
        radius: 0.42,
        color: '#c9a8ff',
        duration: 0.22,
      });
      this.spawnBurst(target.x, target.y, '#d9c2ff', 6, 1.4, 'talisman');
      if (this.playAudio) sfx.playIzanagiAttack();
      this.dealDamage(u, target, u.atk, 'physical', false);
      return;
    }

    if (u.charId === 'yutu') {
      if (u.yutuRaging) {
        u.yutuPunchHand = u.yutuPunchHand === 1 ? -1 : 1;
        u.lungeX = nx * 0.3;
        u.lungeY = ny * 0.24;
        u.scalePop = 0.11;
        this.spawnVfx({
          kind: 'yutu_combo_fist',
          x: u.x,
          y: u.y,
          x2: target.x,
          y2: target.y,
          angle: Math.atan2(dy, dx) + u.yutuPunchHand * 0.25,
          color: '#ff6450',
          color2: '#ffd97d',
          duration: 0.26,
          star: u.star,
        });
        this.spawnBurst(target.x, target.y, '#ff9c54', 9, 1.95, 'spark');
        this.addShake(1.8 + u.star * 0.5);
        if (this.playAudio) sfx.playYutuRagePunch();
        this.dealDamage(u, target, u.atk, 'physical', false);
      } else {
        u.lungeX = nx * 0.11;
        u.lungeY = ny * 0.08;
        const flight = Math.max(0.16, Math.min(0.38, d * 0.08));
        this.projectiles.push({
          id: this.nextId++,
          kind: 'carrot',
          side: u.side,
          sourceUid: u.uid,
          targetUid: target.uid,
          x: u.x,
          y: u.y,
          startX: u.x,
          startY: u.y,
          targetX: target.x,
          targetY: target.y,
          elapsed: 0,
          duration: flight,
          arc: 0.4,
          spin: Math.random() * Math.PI * 2,
          rawDamage: u.atk,
          dmgType: 'physical',
          star: u.star,
        });
        if (this.playAudio) sfx.playYutuCarrot();
      }
      return;
    }

    this.dealDamage(u, target, u.atk, 'physical', false);
  }

  // ==================== ① 孙悟空：定海重砸 & 3★ 毫毛分身 ====================
  private castWukongSlam(u: CombatUnit, target: CombatUnit): void {
    u.mana = 0;
    u.manaLockTimer = 0.75;
    u.casts += 1;
    u.castGlow = 1.0;
    u.actionLock = 0.4;
    u.attackCooldown = Math.max(u.attackCooldown, 0.35 / this.getEffectiveAs(u));

    const dx = target.x - u.x;
    const dy = target.y - u.y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.max(0, Math.min(0.38, d - (u.radius + target.radius + 0.08)));
    const safe = this.findClearPosition(u.x + (dx / d) * step, u.y + (dy / d) * step, u.radius, u.uid);

    u.leap = {
      kind: 'wukong_slam',
      startX: u.x,
      startY: u.y,
      endX: safe.x,
      endY: safe.y,
      elapsed: 0,
      duration: 0.36,
      arcHeight: 0.88,
      targetUid: target.uid,
      triggered: false,
    };

    // 地面蓄力落点金环 + 从天而降巨型如意金箍棒（均动态追踪目标）
    this.spawnVfx({
      kind: 'wukong_slam_ring',
      x: target.x,
      y: target.y,
      radius: 0.78 + u.star * 0.1,
      color: '#ffd26b',
      duration: 0.32,
      trackUid: target.uid,
    });
    this.spawnVfx({
      kind: 'wukong_slam_staff',
      x: u.x,
      y: u.y,
      x2: target.x,
      y2: target.y,
      color: '#f5be58',
      color2: '#fff4c8',
      duration: 0.56,
      star: u.star,
      trackUid: target.uid,
    });
  }

  private executeWukongSlamImpact(u: CombatUnit, targetUid: number | null): void {
    const def = CHARACTER_MAP.get('wukong')!;
    const tier = def.skillTiers![u.star];
    const raw = Math.round(tier.dmgFlat + u.atk * tier.atkRatio);

    let target = this.units.find((e) => e.uid === targetUid && e.alive && e.side !== u.side) ?? null;
    if (!target) {
      const nearest = this.findNearestEnemy(u);
      if (nearest && Math.hypot(nearest.x - u.x, nearest.y - u.y) <= 3.0) {
        target = nearest;
      }
    }

    const ix = target ? target.x : u.x + u.facing * 0.95;
    const iy = target ? target.y : u.y;

    this.spawnVfx({
      kind: 'ground_crack',
      x: ix,
      y: iy,
      radius: 0.88 + u.star * 0.14,
      color: '#f5c058',
      duration: 1.15,
    });
    this.spawnVfx({
      kind: 'shockwave',
      x: ix,
      y: iy,
      radius: 1.2 + u.star * 0.18,
      color: '#ffd470',
      duration: 0.46,
    });
    this.spawnBurst(ix, iy, '#ffd878', 18 + u.star * 4, 2.9, 'spark');
    this.spawnBurst(ix, iy, '#6a6359', 6 + u.star * 2, 2.3, 'rock');
    this.hitstop = Math.max(this.hitstop, 0.048);
    this.addShake(4.2 + u.star * 1.5);
    if (this.playAudio) sfx.playWukongSlam();

    if (target) {
      const dealt = this.dealDamage(u, target, raw, 'physical', true);
      this.addLog(`${u.name}(${u.star}★) 定海重砸 → ${target.name} ${Math.round(dealt)} 物理`, 'skill');
    }
  }

  private spawnWukongClones(u: CombatUnit): void {
    if (u.wukongCloneSpawned || u.isClone) return;
    u.wukongCloneSpawned = true;

    this.spawnVfx({
      kind: 'golden_hair_burst',
      x: u.x,
      y: u.y,
      radius: 1.35,
      color: '#ffe38a',
      color2: '#f5a942',
      duration: 0.72,
    });
    this.spawnBurst(u.x, u.y, '#ffe494', 24, 2.5, 'strand');
    this.addFloatingText(u.x, u.y - 0.25, '毫毛分身 ×3', 'status');
    this.addLog(`${u.name}(3★) 阵亡触发「毫毛分身」，化出 3 个小悟空`, 'skill');
    if (this.playAudio) sfx.playWukongClones();

    const offsets = [
      { dx: -0.78, dy: 0.3 },
      { dx: 0.78, dy: 0.3 },
      { dx: 0, dy: u.side === 'ally' ? -0.62 : 0.62 },
    ];
    for (const off of offsets) {
      const pos = this.findClearPosition(u.x + off.dx, u.y + off.dy, CLONE_COLLISION_RADIUS, u.uid);
      const clone = this.createCombatUnit('wukong', 1, u.side, pos.x, pos.y, u.sourceUid, true);
      clone.scalePop = 0.22;
      clone.attackCooldown = 0.32 + Math.random() * 0.18;
      this.units.push(clone);
    }
  }

  // ==================== ③ 伊邪那岐：天沼矛·禊祓潮汐 ====================
  private castIzanagiTide(u: CombatUnit, target: CombatUnit): void {
    const def = CHARACTER_MAP.get('izanagi')!;
    const tier = def.skillTiers![u.star];
    u.mana = 0;
    u.manaLockTimer = 0.75;
    u.casts += 1;
    u.actionLock = 0.4;
    u.castGlow = 1.0;
    u.scalePop = 0.12;
    u.attackCooldown = Math.max(u.attackCooldown, 0.3 / this.getEffectiveAs(u));

    const tx = target.x;
    const ty = target.y;
    const rawDmg = Math.round(tier.magicDmg + u.ap);
    const rawHeal = Math.round(tier.heal + u.ap);

    this.spawnVfx({
      kind: 'izanagi_spear',
      x: tx,
      y: ty,
      color: '#63f2e6',
      color2: '#ebfffd',
      duration: 0.56,
      star: u.star,
    });
    this.spawnVfx({
      kind: 'tide_vortex',
      x: tx,
      y: ty,
      radius: NEIGHBOR_1_TILE_RADIUS,
      color: '#2aa8ba',
      color2: '#c2fffa',
      duration: 0.74,
      star: u.star,
    });
    this.spawnBurst(tx, ty, '#80f7ed', 20, 2.55, 'drop');
    this.addShake(2.4 + u.star * 0.7);
    if (this.playAudio) sfx.playIzanagiTide();

    let hitCount = 0;
    const enemiesSnapshot = this.units.filter((e) => e.alive && e.side !== u.side);
    for (const e of enemiesSnapshot) {
      if (!e.alive) continue;
      if (e.uid === target.uid || Math.hypot(e.x - tx, e.y - ty) <= NEIGHBOR_1_TILE_RADIUS) {
        this.dealDamage(u, e, rawDmg, 'magic', true);
        hitCount++;
      }
    }

    // 净化并治疗自身与周围 1 格内生命值最低的 1 名友军
    this.cleanseAndHeal(u, u, rawHeal);

    const nearbyAllies = this.units.filter(
      (a) =>
        a.alive &&
        a.side === u.side &&
        a.uid !== u.uid &&
        Math.hypot(a.x - u.x, a.y - u.y) <= NEIGHBOR_1_TILE_RADIUS,
    );

    if (nearbyAllies.length > 0) {
      nearbyAllies.sort((a, b) => {
        if (a.hp !== b.hp) return a.hp - b.hp;
        const ra = a.hp / a.maxHp;
        const rb = b.hp / b.maxHp;
        if (Math.abs(ra - rb) > 0.001) return ra - rb;
        return Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y);
      });
      const ally = nearbyAllies[0];
      this.spawnVfx({
        kind: 'heal_ribbon',
        x: u.x,
        y: u.y,
        x2: ally.x,
        y2: ally.y,
        color: '#6cf5ca',
        color2: '#ecfff9',
        duration: 0.62,
      });
      this.cleanseAndHeal(u, ally, rawHeal);
      this.addLog(`${u.name}(${u.star}★) 禊祓潮汐命中 ${hitCount} 敌，治疗自身与 ${ally.name}`, 'heal');
    } else {
      this.addLog(`${u.name}(${u.star}★) 禊祓潮汐命中 ${hitCount} 敌，净化治疗自身`, 'heal');
    }
  }

  private cleanseAndHeal(source: CombatUnit, target: CombatUnit, rawAmount: number): void {
    if (!target.alive) return;
    target.debuffs = [];
    const amount = this.overtime ? Math.round(rawAmount * 0.34) : rawAmount;
    const before = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + amount);
    const effective = target.hp - before;
    source.healingDone += effective;
    target.healFlash = 1.0;

    this.spawnVfx({
      kind: 'heal_lotus',
      x: target.x,
      y: target.y,
      radius: 0.72,
      color: '#52e3b6',
      color2: '#e8fff7',
      duration: 0.58,
    });
    this.spawnBurst(target.x, target.y, '#99ffe0', 8, 1.4, 'circle');
    if (effective > 0) {
      this.addFloatingText(target.x, target.y - 0.12, `+${Math.round(effective)}`, 'heal');
    } else {
      this.addFloatingText(target.x, target.y - 0.12, '净化', 'heal');
    }
  }

  // ==================== ④ 御兔：玩偶狂暴·怒拳冲击 ====================
  private castYutuRage(u: CombatUnit): void {
    const nearest = this.findNearestEnemy(u);
    if (!nearest) return;

    const def = CHARACTER_MAP.get('yutu')!;
    const tier = def.skillTiers![u.star];
    const mult = tier.rageMult;

    u.mana = 0;
    u.casts += 1;
    u.yutuRaging = true;
    u.yutuRageMult = mult;
    u.yutuRageDuration = tier.rageSec;
    u.yutuRageTimer = tier.rageSec;
    u.radius = RAGE_COLLISION_RADIUS;
    u.mass = 1.45;
    u.range = 1;
    u.targetUid = nearest.uid;
    u.castGlow = 1.0;
    u.scalePop = 0.22;

    // 基础数值按星级倍率提升（生命按当前比例缩放）
    const hpRatio = Math.max(0.01, Math.min(1, u.hp / Math.max(1, u.maxHp)));
    u.maxHp = Math.round(u.baseMaxHp * mult);
    u.hp = Math.max(1, Math.round(u.maxHp * hpRatio));
    u.displayHp = u.hp;
    u.atk = Math.round(u.baseAtk * mult);
    u.armor = Math.round(u.baseArmor * mult);
    u.mr = Math.round(u.baseMr * mult);
    u.as = +(u.baseAs * mult).toFixed(4);
    u.ms = +(u.baseMs * mult).toFixed(4);

    // 选取目标周围无重叠的最近近战落点
    const land = this.findClearMeleeSpot(nearest, u.x, u.y, u.radius, u.uid);

    u.leap = {
      kind: 'yutu_in',
      startX: u.x,
      startY: u.y,
      endX: land.x,
      endY: land.y,
      elapsed: 0,
      duration: 0.3,
      arcHeight: 1.08,
      targetUid: nearest.uid,
      triggered: false,
    };

    this.spawnVfx({
      kind: 'yutu_rage_burst',
      x: u.x,
      y: u.y,
      radius: 1.05,
      color: '#ff5952',
      color2: '#ffd470',
      duration: 0.5,
    });
    this.spawnBurst(u.x, u.y, '#fff5eb', 10, 2.0, 'fluff');
    this.addFloatingText(u.x, u.y - 0.26, `狂暴 ×${mult.toFixed(2)}`, 'status');
    if (this.playAudio) sfx.playYutuRageTransform();
  }

  private executeYutuMegaPunch(u: CombatUnit, targetUid: number | null): void {
    const def = CHARACTER_MAP.get('yutu')!;
    const tier = def.skillTiers![u.star];
    const raw = Math.round(tier.dmgFlat + u.atk * tier.atkRatio);

    let target = this.units.find((e) => e.uid === targetUid && e.alive && e.side !== u.side) ?? null;
    if (!target) {
      const near = this.findNearestEnemy(u);
      // 仅在落点附近 2.4 格内自动转火，避免跨屏隔空挥拳
      if (near && Math.hypot(near.x - u.x, near.y - u.y) <= 2.4) {
        target = near;
      }
    }

    const tx = target ? target.x : u.x + u.facing * 0.85;
    const ty = target ? target.y : u.y;
    const ang = Math.atan2(ty - u.y, tx - u.x);

    this.spawnVfx({
      kind: 'yutu_mega_fist',
      x: u.x,
      y: u.y,
      x2: tx,
      y2: ty,
      angle: ang,
      color: '#ff4f45',
      color2: '#ffe282',
      duration: 0.46,
      star: u.star,
    });
    this.spawnVfx({
      kind: 'ground_crack',
      x: tx,
      y: ty,
      radius: 0.82 + u.star * 0.14,
      color: '#ff6e52',
      duration: 1.0,
    });
    this.spawnVfx({
      kind: 'shockwave',
      x: tx,
      y: ty,
      radius: 1.15 + u.star * 0.18,
      color: '#ff6f4d',
      duration: 0.44,
    });
    this.spawnBurst(tx, ty, '#ffb054', 20, 3.0, 'spark');
    this.spawnBurst(tx, ty, '#696259', 6 + u.star * 2, 2.4, 'rock');
    this.hitstop = Math.max(this.hitstop, 0.056);
    this.addShake(4.8 + u.star * 1.5);
    if (this.playAudio) sfx.playYutuMegaPunch();

    u.attackCooldown = 0.42;
    if (target) {
      const dealt = this.dealDamage(u, target, raw, 'physical', true);
      this.addLog(`${u.name}(${u.star}★) 玩偶狂暴·怒拳冲击 → ${target.name} ${Math.round(dealt)} 物理`, 'skill');
    }
  }

  private revertYutuRage(u: CombatUnit): void {
    const hpRatio = Math.max(0.01, Math.min(1, u.hp / Math.max(1, u.maxHp)));
    u.yutuRaging = false;
    u.yutuRageTimer = 0;
    u.yutuRageMult = 1;
    u.radius = HERO_COLLISION_RADIUS;
    u.mass = 1.0;
    u.maxHp = u.baseMaxHp;
    u.hp = Math.max(1, Math.round(u.maxHp * hpRatio));
    u.displayHp = u.hp;
    u.atk = u.baseAtk;
    u.armor = u.baseArmor;
    u.mr = u.baseMr;
    u.as = u.baseAs;
    u.ms = u.baseMs;
    u.range = 4;
    u.mana = 0;
    u.manaLockTimer = 0.5;

    const nearest = this.findNearestEnemy(u);
    const backSign = u.side === 'ally' ? 1 : -1;
    let bx = 0;
    let by = backSign;
    if (nearest) {
      const awayX = u.x - nearest.x;
      const awayY = u.y - nearest.y;
      const ad = Math.hypot(awayX, awayY) || 1;
      bx = (awayX / ad) * 0.32;
      by = backSign * 0.8 + (awayY / ad) * 0.2;
      const bl = Math.hypot(bx, by) || 1;
      bx /= bl;
      by /= bl;
    }

    const desiredX = this.clampX(u.x + bx * 4.0, u.radius);
    const desiredY = this.clampY(u.y + by * 4.0, u.radius);
    const safe = this.findClearPosition(desiredX, desiredY, u.radius, u.uid);

    this.spawnVfx({
      kind: 'yutu_revert_puff',
      x: u.x,
      y: u.y,
      radius: 0.88,
      color: '#fff4ea',
      duration: 0.45,
    });
    this.spawnBurst(u.x, u.y, '#fff5eb', 8, 1.5, 'fluff');
    if (this.playAudio) sfx.playYutuRevert();

    u.leap = {
      kind: 'yutu_back',
      startX: u.x,
      startY: u.y,
      endX: safe.x,
      endY: safe.y,
      elapsed: 0,
      duration: 0.34,
      arcHeight: 1.15,
      targetUid: null,
      triggered: true,
    };
    u.attackCooldown = 0.28;
    this.addLog(`${u.name}(${u.star}★) 怒气耗尽，后跳回归远程`, u.side);
  }

  // ==================== 刚性碰撞体积与空位搜索 ====================
  private isPositionClear(x: number, y: number, radius: number, ignoreUid: number): boolean {
    if (x < radius + 0.04 || x > BOARD_COLS - radius - 0.04) return false;
    if (y < radius + 0.04 || y > BOARD_ROWS - radius - 0.04) return false;
    for (const other of this.units) {
      if (!other.alive || other.uid === ignoreUid || other.leap) continue;
      const minD = radius + other.radius;
      if (Math.hypot(other.x - x, other.y - y) < minD - 0.02) return false;
    }
    return true;
  }

  private findClearPosition(
    desiredX: number,
    desiredY: number,
    radius: number,
    ignoreUid: number,
  ): { x: number; y: number } {
    const cx = this.clampX(desiredX, radius);
    const cy = this.clampY(desiredY, radius);
    if (this.isPositionClear(cx, cy, radius, ignoreUid)) return { x: cx, y: cy };

    for (let ring = 1; ring <= 5; ring++) {
      const dist = ring * 0.48;
      const steps = 8 + ring * 4;
      for (let i = 0; i < steps; i++) {
        const a = (i * Math.PI * 2) / steps;
        const tx = this.clampX(cx + Math.cos(a) * dist, radius);
        const ty = this.clampY(cy + Math.sin(a) * dist, radius);
        if (this.isPositionClear(tx, ty, radius, ignoreUid)) {
          return { x: tx, y: ty };
        }
      }
    }
    return { x: cx, y: cy };
  }

  private findClearMeleeSpot(
    target: CombatUnit,
    fromX: number,
    fromY: number,
    radius: number,
    ignoreUid: number,
  ): { x: number; y: number } {
    const baseAngle = Math.atan2(fromY - target.y, fromX - target.x);
    const standDist = target.radius + radius + 0.06;
    const offsets = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.85, -1.85, 2.4, -2.4, Math.PI];
    for (const da of offsets) {
      const tx = this.clampX(target.x + Math.cos(baseAngle + da) * standDist, radius);
      const ty = this.clampY(target.y + Math.sin(baseAngle + da) * standDist, radius);
      if (this.isPositionClear(tx, ty, radius, ignoreUid)) {
        return { x: tx, y: ty };
      }
    }
    return this.findClearPosition(
      target.x + Math.cos(baseAngle) * standDist,
      target.y + Math.sin(baseAngle) * standDist,
      radius,
      ignoreUid,
    );
  }

  /** 多轮质量加权刚性位置投影：彻底消除单位重合，且重装/静止单位更稳固 */
  private resolveCollisions(iterations: number): void {
    const active = this.units.filter((u) => u.alive && !u.leap);
    for (let iter = 0; iter < iterations; iter++) {
      let anyOverlap = false;
      for (let i = 0; i < active.length; i++) {
        for (let j = i + 1; j < active.length; j++) {
          const a = active[i];
          const b = active[j];
          const minD = a.radius + b.radius;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < minD * minD) {
            anyOverlap = true;
            const d = Math.sqrt(dSq);
            const nx = d > 0.0001 ? dx / d : Math.cos(i * 1.7 + j);
            const ny = d > 0.0001 ? dy / d : Math.sin(i * 1.7 + j);
            const overlap = minD - d + 0.004;

            const aMoving = Math.hypot(a.vx, a.vy) > 0.05;
            const bMoving = Math.hypot(b.vx, b.vy) > 0.05;
            const invMassA = a.ms <= 0 || a.mass >= 500 ? 0 : (1 / a.mass) * (aMoving ? 1.4 : 0.7);
            const invMassB = b.ms <= 0 || b.mass >= 500 ? 0 : (1 / b.mass) * (bMoving ? 1.4 : 0.7);
            const sumInv = invMassA + invMassB;
            if (sumInv <= 0) continue;

            const shareA = invMassA / sumInv;
            const shareB = invMassB / sumInv;

            a.x = this.clampX(a.x - nx * overlap * shareA, a.radius);
            a.y = this.clampY(a.y - ny * overlap * shareA, a.radius);
            b.x = this.clampX(b.x + nx * overlap * shareB, b.radius);
            b.y = this.clampY(b.y + ny * overlap * shareB, b.radius);
          }
        }
      }
      if (!anyOverlap) break;
    }
  }

  // ==================== 投射物与伤害结算 ====================
  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.elapsed += dt;
      p.spin += dt * 16;

      const target = this.units.find((u) => u.uid === p.targetUid && u.alive);
      if (target) {
        p.targetX = target.x;
        p.targetY = target.y;
      }

      const t = Math.min(1, p.elapsed / p.duration);
      p.x = p.startX + (p.targetX - p.startX) * t;
      p.y = p.startY + (p.targetY - p.startY) * t;

      if (Math.random() < dt * 32) {
        this.particles.push({
          x: p.x,
          y: p.y,
          z: Math.sin(t * Math.PI) * p.arc,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          vz: 0.1,
          size: p.kind === 'carrot' ? 3.0 : 3.5,
          color: p.kind === 'carrot' ? '#ffa147' : '#80f7ed',
          alpha: 0.78,
          elapsed: 0,
          life: 0.22,
          gravity: 0,
          shape: 'circle',
          rotation: 0,
          vRot: 0,
        });
      }

      if (t >= 1) {
        this.projectiles.splice(i, 1);
        const src = this.units.find((u) => u.uid === p.sourceUid) ?? null;
        if (target && target.alive) {
          if (p.kind === 'carrot') {
            this.spawnVfx({
              kind: 'carrot_splash',
              x: target.x,
              y: target.y,
              radius: 0.48,
              color: '#f5842f',
              color2: '#5cb85c',
              duration: 0.26,
            });
            this.spawnBurst(target.x, target.y, '#ff983d', 5, 1.35, 'spark');
            this.spawnBurst(target.x, target.y, '#59c964', 2, 1.2, 'leaf');
            if (this.playAudio) sfx.playYutuCarrotHit();
          } else if (p.kind === 'water_bolt') {
            this.spawnVfx({
              kind: 'water_ripple',
              x: target.x,
              y: target.y,
              radius: 0.52,
              color: '#73f5eb',
              duration: 0.3,
            });
            this.spawnBurst(target.x, target.y, '#7df2e9', 6, 1.35, 'drop');
          }
          // 防止目标在投射物飞行途中被天师同化后遭到现友军误伤
          if (src && src.side !== target.side) {
            this.dealDamage(src, target, p.rawDamage, p.dmgType, false);
          }
        }
      }
    }
  }

  private dealDamage(
    attacker: CombatUnit,
    target: CombatUnit,
    rawAmount: number,
    dmgType: DamageType,
    isSkill: boolean,
  ): number {
    if (!target.alive) return 0;
    const raw = this.overtime ? rawAmount * 1.5 : rawAmount;
    const res = dmgType === 'true' ? 0 : dmgType === 'magic' ? target.mr : target.armor;
    const actual = Math.max(1, mitigateDamage(raw, res));

    target.hp = Math.max(0, target.hp - actual);
    target.dmgTaken += actual;
    target.hitFlash = isSkill ? 1.0 : 0.68;
    target.recoil = isSkill ? 0.24 : 0.1;

    // 受击回蓝（参考云顶之弈经典公式：1% 减伤前 + 7% 减伤后，单次上限 42.5；锁蓝/引导/狂暴/无蓝条/分身不触发）
    if (
      target.hp > 0 &&
      target.manaMax > 0 &&
      !target.isClone &&
      !target.isShowcaseDummy &&
      target.manaLockTimer <= 0 &&
      !target.yutuRaging &&
      !target.assimilation?.active &&
      !target.leap
    ) {
      const prevMana = target.mana;
      const gain = calcDamageManaGain(raw, actual);
      target.mana = Math.min(target.manaMax, target.mana + gain);
      target.manaFlash = Math.min(1, Math.max(target.manaFlash, 0.72 + (gain / MAX_DAMAGE_MANA_GAIN) * 0.28));
      if (prevMana < target.manaMax && target.mana >= target.manaMax) {
        target.castGlow = Math.max(target.castGlow, 0.9);
        this.spawnVfx({
          kind: 'mana_spark',
          x: target.x,
          y: target.y,
          radius: 0.62,
          color: '#7edcff',
          duration: 0.36,
        });
      }
    }

    if (dmgType === 'magic') attacker.dmgMagic += actual;
    else attacker.dmgPhysical += actual;

    const kind: FloatingText['kind'] = isSkill
      ? dmgType === 'magic'
        ? 'skill_magic'
        : 'skill_phys'
      : dmgType === 'magic'
        ? 'magic'
        : 'physical';
    this.addFloatingText(target.x, target.y - 0.15, `${Math.round(actual)}`, kind);

    if (target.hp <= 0 && target.alive) {
      target.alive = false;
      target.leap = undefined;
      if (target.assimilation?.active) {
        target.assimilation = null;
        this.clearAssimilationVfx(target.uid);
      }
      this.vfx = this.vfx.filter((fx) => !(fx.kind === 'immunity_ring' && fx.trackUid === target.uid));
      attacker.kills += 1;

      this.spawnVfx({
        kind: 'death_smoke',
        x: target.x,
        y: target.y,
        radius: target.isClone ? 0.45 : 0.7,
        color: target.isClone ? '#f5d487' : '#d2d8e0',
        duration: 0.45,
      });

      if (target.charId === 'wukong' && target.star === 3 && !target.isClone) {
        this.spawnWukongClones(target);
      }
    }
    return actual;
  }

  private checkBattleEnd(): void {
    const aliveAllies = this.units.filter((u) => u.alive && u.side === 'ally');
    const aliveEnemies = this.units.filter((u) => u.alive && u.side === 'enemy');

    if (aliveAllies.length === 0 || aliveEnemies.length === 0 || this.elapsed >= HARD_END_SEC) {
      this.finished = true;
      this.finishDelay = 0.72;

      let winner: TeamSide | 'draw' = 'draw';
      if (aliveEnemies.length === 0 && aliveAllies.length > 0) {
        winner = 'ally';
      } else if (aliveAllies.length === 0 && aliveEnemies.length > 0) {
        winner = 'enemy';
      } else if (this.elapsed >= HARD_END_SEC) {
        const allyHp = aliveAllies.reduce((acc, u) => acc + u.hp, 0);
        const enemyHp = aliveEnemies.reduce((acc, u) => acc + u.hp, 0);
        if (Math.abs(allyHp - enemyHp) < 1) winner = 'draw';
        else winner = allyHp > enemyHp ? 'ally' : 'enemy';
      }

      // 分身与被天师同化的衍生分身按召唤物规则不额外计入玩家扣血
      const realEnemies = aliveEnemies.filter((e) => !e.isClone && !e.assimilated);
      const realAllies = aliveAllies.filter((a) => !a.isClone && !a.assimilated);
      this.result = {
        winner,
        survivingEnemyCount: realEnemies.length,
        survivingEnemyStars: realEnemies.map((e) => e.star),
        survivingAllyCount: realAllies.length,
        survivingAllyStars: realAllies.map((a) => a.star),
        duration: this.elapsed,
      };
    }
  }

  // ==================== 视觉与统计辅助 ====================
  public spawnVfx(partial: Omit<VfxEffect, 'id' | 'elapsed'>): number {
    const id = this.nextId++;
    this.vfx.push({
      id,
      elapsed: 0,
      ...partial,
    });
    return id;
  }

  public spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    speed: number,
    shape: Particle['shape'],
  ): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.75) * speed;
      this.particles.push({
        x,
        y,
        z: 0.12 + Math.random() * 0.25,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp * 0.78,
        vz: 0.55 + Math.random() * 1.35,
        size:
          shape === 'strand'
            ? 6 + Math.random() * 5
            : shape === 'fluff'
              ? 4.2 + Math.random() * 3.5
              : 2.5 + Math.random() * 3.2,
        color,
        alpha: 0.95,
        elapsed: 0,
        life: shape === 'fluff' ? 0.45 + Math.random() * 0.3 : 0.32 + Math.random() * 0.32,
        gravity: shape === 'strand' || shape === 'fluff' ? 1.0 : 3.5,
        shape,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  public addFloatingText(x: number, y: number, text: string, kind: FloatingText['kind']): void {
    const id = this.nextId++;
    const lane = ((id % 3) - 1) * 0.28;
    const isBanner = kind === 'status' || kind === 'merge';
    this.floatingTexts.push({
      id,
      x: x + (isBanner ? 0 : lane + (Math.random() - 0.5) * 0.08),
      y: y + (isBanner ? 0 : id % 2 === 0 ? -0.07 : 0.07),
      z: 0.42,
      text,
      kind,
      elapsed: 0,
      duration: isBanner ? 1.25 : kind.startsWith('skill') ? 1.02 : 0.78,
      driftX: isBanner ? 0 : lane * 0.72,
    });
  }

  private addShake(amount: number): void {
    this.shakeAmount = Math.min(10.5, Math.max(this.shakeAmount, amount));
  }

  private addLog(text: string, tone: RoundLogEntry['tone']): void {
    this.logs.unshift({ id: this.nextId++, time: this.elapsed, text, tone });
    if (this.logs.length > 36) this.logs.length = 36;
  }

  private updateVfx(dt: number): void {
    for (let i = this.vfx.length - 1; i >= 0; i--) {
      const e = this.vfx[i];
      e.elapsed += dt;
      // 引导/追踪类特效实时跟随施法者与目标最新位置
      if (e.sourceUid !== undefined && e.sourceUid !== null && e.kind === 'assimilation_beam') {
        const su = this.units.find((u) => u.uid === e.sourceUid);
        if (su) {
          e.x = su.x;
          e.y = su.y;
        }
      }
      if (e.trackUid !== undefined && e.trackUid !== null) {
        const tu = this.units.find((u) => u.uid === e.trackUid);
        if (tu) {
          if (e.kind === 'axe_arc' || e.kind === 'cleave_line' || e.kind === 'assimilation_beam') {
            e.x2 = tu.x;
            e.y2 = tu.y;
          } else {
            e.x = tu.x;
            e.y = tu.y;
          }
        }
      }
      if (e.elapsed >= e.duration) this.vfx.splice(i, 1);
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.elapsed += dt;
      if (p.elapsed >= p.life) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vz -= p.gravity * dt;
      p.z = Math.max(0, p.z + p.vz * dt);
      p.vx *= Math.exp(-3 * dt);
      p.vy *= Math.exp(-3 * dt);
      p.rotation += p.vRot * dt;
    }
  }

  private updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.elapsed += dt;
      if (f.elapsed >= f.duration) this.floatingTexts.splice(i, 1);
    }
  }

  public getStatSnapshots(side: TeamSide): UnitStatSnapshot[] {
    const map = new Map<number, UnitStatSnapshot>();
    for (const u of this.units) {
      if (u.side !== side || u.isClone || u.assimilated) continue;
      map.set(u.sourceUid, {
        uid: u.uid,
        sourceUid: u.sourceUid,
        charId: u.charId,
        name: u.name,
        star: u.star,
        side: u.side,
        isClone: false,
        alive: u.alive,
        dmgPhysical: u.dmgPhysical,
        dmgMagic: u.dmgMagic,
        dmgTotal: u.dmgPhysical + u.dmgMagic,
        dmgTaken: u.dmgTaken,
        healingDone: u.healingDone,
        kills: u.kills,
      });
    }
    for (const u of this.units) {
      if (u.side !== side || (!u.isClone && !u.assimilated)) continue;
      const parentKey = u.assimilated ? u.assimilatedBySourceUid : u.sourceUid;
      const parent = parentKey !== undefined ? map.get(parentKey) : undefined;
      if (parent) {
        parent.dmgPhysical += u.dmgPhysical;
        parent.dmgMagic += u.dmgMagic;
        parent.dmgTotal = parent.dmgPhysical + parent.dmgMagic;
        if (u.isClone) parent.dmgTaken += u.dmgTaken;
        parent.healingDone += u.healingDone;
        parent.kills += u.kills;
      }
    }
    return Array.from(map.values()).sort((a, b) => b.dmgTotal - a.dmgTotal);
  }

  private clampX(x: number, radius = HERO_COLLISION_RADIUS): number {
    return Math.max(radius + 0.04, Math.min(BOARD_COLS - radius - 0.04, x));
  }

  private clampY(y: number, radius = HERO_COLLISION_RADIUS): number {
    return Math.max(radius + 0.04, Math.min(BOARD_ROWS - radius - 0.04, y));
  }
}
