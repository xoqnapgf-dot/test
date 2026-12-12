export type StarLevel = 1 | 2 | 3;
export type CostTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10;
export type TeamSide = 'ally' | 'enemy';
export type DamageType = 'physical' | 'magic' | 'true';
export type GameMode = 'campaign' | 'vs_ai' | 'endless';
export type AiDifficulty = 'casual' | 'smart' | 'master';
export type GamePhase = 'title' | 'prep' | 'combat' | 'round_end' | 'victory' | 'defeat';

export interface BaseStats {
  hp: number;
  atk: number;
  ap: number;
  armor: number;
  mr: number;
  mana: number;
  range: number;
  as: number;
  ms: number;
}

export interface ThroneAltTier {
  punchHpRatio: number;
  cannonHpRatio: number;
}

export interface CardTheme {
  accent: string;
  accentSoft: string;
  accentDeep: string;
  secondary: string;
  barColor: string;
  barGlow: string;
  motif:
    | 'cloud_staff'
    | 'imperial_mech'
    | 'shinto_tide'
    | 'plush_stitch'
    | 'primordial_axe'
    | 'celestial_seal';
  art: string;
  artAlt?: string;
  artAltLabel?: string;
  artPosition: string;
  shopArtPosition: string;
  artAltPosition?: string;
  roleTag: string;
  resourceLabel: string;
  manaSegments?: number;
  hasNoMana?: boolean;
  hasDualForm?: boolean;
  hasClone3Star?: boolean;
  healRadius?: number;
}

export type CardStatus = 'complete' | 'skill_ready' | 'stats_only';

export interface CharacterDef {
  id: string;
  name: string;
  origin: string;
  cost: CostTier;
  tier: string;
  weaponId: string | null;
  status: CardStatus;
  stats1: BaseStats;
  rangeNote?: string;
  passiveName?: string;
  passiveText?: string;
  skillName?: string;
  skillText?: string;
  skillTierLines?: [string, string, string];
  skillTiers?: Record<StarLevel, Record<string, number>>;
  altTiers?: Record<StarLevel, ThroneAltTier>;
  passive3Name?: string;
  passive3Text?: string;
  cardTheme?: CardTheme;
}

export interface WeaponRef {
  id: string;
  name: string;
  origin: string;
  note: string;
}

export interface RosterUnit {
  uid: number;
  charId: string;
  star: StarLevel;
  location: 'board' | 'bench';
  col: number; // 0..8 when on board
  row: number; // 5..9 for ally, 0..4 for AI opponent
  benchIndex: number; // 0..8 when on bench
  justMergedAt?: number;
  /** 天师「万分日进」永久成长层数（0..10，每经过 1 个战斗回合 +1，每层血/攻 +2.5%） */
  growthStacks?: number;
}

export interface ShopSlot {
  slotIndex: number;
  charId: string | null;
  purchased: boolean;
}

export interface WaveUnitSpec {
  charId: 'wukong' | 'throne' | 'izanagi' | 'yutu' | 'pangu' | 'tianshi';
  star: StarLevel;
  col: number; // 0..8
  row: number; // 0..4 (enemy half of 10-row board)
  /** 天师万分日进层数（AI/无尽波次透传） */
  growthStacks?: number;
}

export interface WaveDef {
  index: number;
  stageLabel: string;
  stageNum: number;
  title: string;
  subtitle: string;
  units: WaveUnitSpec[];
}

export interface AiOpponentState {
  name: string;
  title: string;
  difficulty: AiDifficulty;
  hp: number;
  maxHp: number;
  gold: number;
  level: number;
  xp: number;
  streak: number; // >0 连胜, <0 连败
  roster: RosterUnit[]; // 包含 board (row 0..4) 与 bench
  lastActionNote: string;
  wins: number;
  nextUid: number;
}

export interface DebuffState {
  type: 'slow_as' | 'blind' | 'shred' | 'burn';
  remaining: number;
  value: number;
}

export interface CombatUnit {
  uid: number;
  sourceUid: number;
  charId: string;
  name: string;
  cost: CostTier;
  star: StarLevel;
  side: TeamSide;
  isClone: boolean;
  alive: boolean;

  // 连续逻辑坐标 (col center: 0.5..8.5, row center: 0.5..9.5)
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // -1 left, 1 right

  // 刚性碰撞体积与质量（防止任何重叠，重装单位更难被推开）
  radius: number;
  mass: number;
  stuckTimer: number;
  flankSign: 1 | -1;
  lastDistToTarget: number;

  // Base (star-scaled) stats
  baseMaxHp: number;
  baseAtk: number;
  baseAp: number;
  baseArmor: number;
  baseMr: number;
  baseAs: number;
  baseMs: number;
  baseRange: number;
  bonusAsPct: number;

  // Current active stats
  maxHp: number;
  hp: number;
  displayHp: number;
  atk: number;
  ap: number;
  armor: number;
  mr: number;
  as: number;
  ms: number;
  manaMax: number;
  mana: number;
  range: number;

  // Combat timers & targeting
  targetUid: number | null;
  attackCooldown: number;
  actionLock: number;
  /** 法力锁定计时（施法后短暂禁回蓝，参考云顶 Mana Lock 防高频连发） */
  manaLockTimer: number;
  /** 演武场不死木桩标记 */
  isShowcaseDummy?: boolean;

  // Character-specific state
  throneNextMode: 'punch' | 'cannon';
  throneSwapFlash: number;
  /** 盘古「开天辟地·遥斩」施法后免控/免负面剩余秒数（2.0/2.5/3.0） */
  ccImmuneTimer: number;
  /** 盘古遥斩斩波飞行延迟结算（使视觉命中与伤害跳字严丝合缝） */
  pendingCleave?: {
    targetUid: number;
    targetX: number;
    targetY: number;
    rawDamage: number;
    remaining: number;
  };
  /** 天师「万分日进」当前战斗已生效的成长层数 */
  tianshiStacks: number;
  /** 天师「同化印记」引导读条状态 */
  assimilation: {
    active: boolean;
    targetUid: number;
    elapsed: number;
    duration: number;
    tickTimer: number;
    dotAppliedSec: number;
  } | null;
  /** 被天师同化为己方分身的单位（保留原卡面，不触发二次同化） */
  assimilated: boolean;
  /** 被同化后归属的施法天师 sourceUid（用于统计） */
  assimilatedBySourceUid?: number;
  yutuRaging: boolean;
  yutuRageTimer: number;
  yutuRageDuration: number;
  yutuRageMult: number;
  yutuPunchHand: 1 | -1;
  wukongCloneSpawned: boolean;

  // Leap / dash animation state
  leap?: {
    kind: 'yutu_in' | 'yutu_back' | 'wukong_slam';
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    elapsed: number;
    duration: number;
    arcHeight: number;
    targetUid: number | null;
    triggered: boolean;
    vfxId?: number;
  };

  // Visual motion juice
  lungeX: number;
  lungeY: number;
  recoil: number;
  hitFlash: number;
  healFlash: number;
  manaFlash: number;
  scalePop: number;
  tiltAngle: number;
  flipProgress: number; // 0 = normal, 1 = alt art (Yutu rage)
  assimilateFlip: number; // 1..0 同化倒戈瞬间 3D 翻面动画
  walkPhase: number;
  deathAlpha: number;
  castGlow: number;
  spawnAnim: number;
  debuffs: DebuffState[];

  // Round combat statistics
  dmgPhysical: number;
  dmgMagic: number;
  dmgTaken: number;
  healingDone: number;
  kills: number;
  casts: number;
}

export interface Projectile {
  id: number;
  kind: 'carrot' | 'water_bolt';
  side: TeamSide;
  sourceUid: number;
  targetUid: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  arc: number;
  spin: number;
  rawDamage: number;
  dmgType: DamageType;
  star: StarLevel;
}

export interface VfxEffect {
  id: number;
  kind:
    | 'staff_sweep'
    | 'wukong_slam_staff'
    | 'wukong_slam_ring'
    | 'shockwave'
    | 'ground_crack'
    | 'golden_hair_burst'
    | 'throne_fist'
    | 'throne_beam'
    | 'throne_charge'
    | 'izanagi_spear'
    | 'tide_vortex'
    | 'water_ripple'
    | 'heal_ribbon'
    | 'heal_lotus'
    | 'carrot_splash'
    | 'yutu_rage_burst'
    | 'yutu_mega_fist'
    | 'yutu_combo_fist'
    | 'yutu_revert_puff'
    | 'gong_wave'
    | 'death_smoke'
    | 'axe_arc'
    | 'cleave_line'
    | 'pangu_impact_pillar'
    | 'immunity_ring'
    | 'seal_rune'
    | 'assimilation_beam'
    | 'assimilation_done'
    | 'assim_pillar'
    | 'mana_spark'
    | 'growth_sprout';
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  radius?: number;
  angle?: number;
  color: string;
  color2?: string;
  elapsed: number;
  duration: number;
  star?: StarLevel;
  side?: TeamSide;
  trackUid?: number | null;
  sourceUid?: number | null;
  /** 天师封印阵实时状态：当前是否满足目标血量 < 天师血量且未免控 */
  canAssimilate?: boolean;
}

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  alpha: number;
  elapsed: number;
  life: number;
  gravity: number;
  shape: 'circle' | 'spark' | 'drop' | 'leaf' | 'strand' | 'fluff' | 'sprout' | 'talisman' | 'rock';
  rotation: number;
  vRot: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  z: number;
  text: string;
  kind: 'physical' | 'magic' | 'skill_phys' | 'skill_magic' | 'heal' | 'status' | 'merge';
  elapsed: number;
  duration: number;
  driftX: number;
}

export interface IncomeBreakdown {
  base: number;
  interest: number;
  streak: number;
  winBonus: number;
  total: number;
  hpLost: number;
  enemyHpLost: number;
  result: 'win' | 'loss' | 'draw';
  stageLabel: string;
  mvp?: {
    charId: string;
    name: string;
    star: StarLevel;
    dmgTotal: number;
    healingDone: number;
  };
}

export interface UnitStatSnapshot {
  uid: number;
  sourceUid: number;
  charId: string;
  name: string;
  star: StarLevel;
  side: TeamSide;
  isClone: boolean;
  alive: boolean;
  dmgPhysical: number;
  dmgMagic: number;
  dmgTotal: number;
  dmgTaken: number;
  healingDone: number;
  kills: number;
}

export interface RoundLogEntry {
  id: number;
  time: number;
  text: string;
  tone: 'ally' | 'enemy' | 'skill' | 'heal' | 'system';
}

export interface DragState {
  source: 'board' | 'bench';
  unitUid: number;
  charId: string;
  star: StarLevel;
  pointerX: number;
  pointerY: number;
  hoverBoardSlot: { col: number; row: number } | null;
  hoverBenchIndex: number | null;
  hoverSellZone: boolean;
}
