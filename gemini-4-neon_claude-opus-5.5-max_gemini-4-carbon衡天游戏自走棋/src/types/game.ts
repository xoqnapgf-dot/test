export type StarLevel = 1 | 2 | 3;
export type CostTier = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10;
export type CardStatus = 'complete' | 'skill_ready' | 'stats_only';
export type Team = 'player' | 'enemy';
/** campaign 闯关 · versus 人机对战 · endless 无尽深渊 · sandbox 自由演武 */
export type GameMode = 'campaign' | 'versus' | 'endless' | 'sandbox';
export type AiDifficulty = 'easy' | 'normal' | 'hard';
export type GamePhase = 'title' | 'prep' | 'combat' | 'round_end' | 'victory' | 'defeat';
export type DamageType = 'physical' | 'magic' | 'true';

export interface BaseStats {
  hp: number;
  atk: number;
  ap: number;
  armor: number;
  mr: number;
  mana: number; // 0 = 无蓝条
  range: number; // 格
  as: number; // 次/秒
  ms: number; // 格/秒
}

/** 头像裁切：cx/cy 为脸部中心在原图中的比例坐标，size 为方形裁切边长占原图宽度的比例 */
export interface HeadCrop {
  cx: number;
  cy: number;
  size: number;
}

export interface CharacterTheme {
  accent: string;
  accentBright: string;
  accentDark: string;
  secondary: string;
  glow: string;
  innerBorder: string;
  manaFill: [string, string];
  motif: 'cloud' | 'mech' | 'tide' | 'plush' | 'default';
  portrait?: string;
  altPortrait?: string;
  head?: HeadCrop;
  altHead?: HeadCrop;
  portraitFocusY?: number;
  roleTag: string;
  resourceLabel: string;
  costFrameStyle?: 'silver';
}

export interface SkillTierRow {
  label: string;
  values: [string, string, string];
  note?: string;
}

export interface CharacterDef {
  id: string;
  name: string;
  origin: string;
  cost: CostTier;
  status: CardStatus;
  tier: string;
  weaponId: string | null;
  weaponNote?: string;
  stats1: BaseStats;
  rangeNote?: string;
  asLocked?: boolean;
  passiveName?: string;
  passiveText?: string;
  passive3Name?: string;
  passive3Text?: string;
  skillName?: string;
  skillText?: string;
  skillDamageType?: DamageType | 'hybrid';
  skillRows?: SkillTierRow[];
  skillTiers?: Record<StarLevel, Record<string, number>>;
  altTiers?: Record<StarLevel, { punchHpRatio: number; cannonHpRatio: number }>;
  theme: CharacterTheme;
}

export interface RosterUnit {
  uid: string;
  charId: string;
  star: StarLevel;
  location: 'board' | 'bench';
  col: number;
  row: number;
  benchIndex: number;
  justMergedAt?: number;
}

export interface ShopSlot {
  index: number;
  charId: string | null;
  purchased: boolean;
}

export interface EnemyPlacement {
  charId: string;
  star: StarLevel;
  col: number;
  row: number; // 0..4 敌方半场
}

export interface WaveDef {
  stage: string;
  stageNum: number;
  roundInStage: number;
  title: string;
  subtitle: string;
  baseIncome: number;
  enemies: EnemyPlacement[];
  isBoss?: boolean;
  /** 无尽模式的层数加成（模式规则，不改动卡牌数据），如 0.12 = 敌方生命/攻击 +12% */
  abyssBonus?: number;
}

/** 电脑对手（人机对战）的完整经济状态 */
export interface AiState {
  name: string;
  difficulty: AiDifficulty;
  hp: number;
  gold: number;
  level: number;
  xp: number;
  streak: number;
  roster: RosterUnit[]; // 使用己方坐标系（row 5..9），出战时镜像到敌方半场
  lastActions: string[];
}

export interface DebuffState {
  id: string;
  name: string;
  remaining: number;
}

export interface DashState {
  kind: 'yutu_lunge' | 'yutu_backflip';
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  elapsed: number;
  duration: number;
  arcHeight: number;
  targetId?: string;
  punchRawDamage?: number;
}

export interface CastState {
  kind: 'wukong_slam' | 'izanagi_tide';
  elapsed: number;
  duration: number;
  impactTime: number;
  impacted: boolean;
  targetId: string;
  targetX: number;
  targetY: number;
}

export interface CombatUnit {
  id: string;
  rosterUid?: string;
  charId: string;
  name: string;
  team: Team;
  star: StarLevel;
  isClone: boolean;
  parentId?: string;

  x: number;
  y: number;
  z: number;
  facing: number;
  /** 方形碰撞体积的半边长（格） */
  half: number;
  homeX: number;
  homeY: number;

  baseMaxHp: number;
  baseAtk: number;
  baseAp: number;
  baseArmor: number;
  baseMr: number;
  baseAs: number;
  baseMs: number;
  baseRange: number;
  maxMana: number;

  maxHp: number;
  hp: number;
  trailHp: number;
  atk: number;
  ap: number;
  armor: number;
  mr: number;
  as: number;
  bonusAsPct: number;
  ms: number;
  range: number;
  mana: number;

  alive: boolean;
  deathTimer: number;
  spawnTimer: number;
  attackCooldown: number;
  attackAnimTimer: number;
  attackAnimKind: 'staff' | 'punch' | 'cannon' | 'spear' | 'carrot' | 'rage_punch' | null;
  retargetTimer: number;
  stuckTimer: number;
  targetId: string | null;
  hitFlash: number;
  healFlash: number;
  lungeOffsetX: number;
  lungeOffsetY: number;
  tiltAngle: number;
  scalePulse: number;
  squash: number; // >0 纵压横拉(落地/重击受创), <0 纵拉横压(跃起/蓄势)
  walkPhase: number;
  moving: boolean;
  debuffs: DebuffState[];

  cloneTriggered: boolean;
  throneNextMode: 'punch' | 'cannon';
  throneSwitchFlash: number;
  yutuForm: 'normal' | 'rage';
  yutuRageTimer: number;
  yutuRageMax: number;
  yutuFlipProgress: number;
  dash: DashState | null;
  cast: CastState | null;
  manaFullFlash: number;

  damageDealt: number;
  physicalDealt: number;
  magicDealt: number;
  healingDone: number;
  damageTaken: number;
  kills: number;
  skillsCast: number;
}

export interface Projectile {
  id: string;
  kind: 'izanagi_spear' | 'yutu_carrot';
  team: Team;
  sourceId: string;
  targetId: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  lastTargetX: number;
  lastTargetY: number;
  elapsed: number;
  duration: number;
  arcHeight: number;
  rawDamage: number;
  damageType: DamageType;
  rotation: number;
  trail: Array<{ x: number; y: number }>;
}

export type VfxKind =
  | 'wukong_slash'
  | 'wukong_slam_pillar'
  | 'wukong_crack'
  | 'wukong_hair_burst'
  | 'wukong_hair_arc'
  | 'wukong_charge'
  | 'throne_fist'
  | 'throne_beam'
  | 'throne_blast'
  | 'throne_shift'
  | 'izanagi_splash'
  | 'izanagi_tide_ring'
  | 'izanagi_purify'
  | 'izanagi_heal_link'
  | 'izanagi_charge'
  | 'yutu_carrot_hit'
  | 'yutu_rage_burst'
  | 'yutu_rage_fist'
  | 'yutu_backflip_smoke'
  | 'yutu_trail'
  | 'death_shards'
  | 'merge_star';

export interface VfxEffect {
  id: string;
  kind: VfxKind;
  x: number;
  y: number;
  tx?: number;
  ty?: number;
  radius: number;
  angle?: number;
  elapsed: number;
  duration: number;
  color: string;
  secondary?: string;
  star?: StarLevel;
  label?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity?: number;
  shape: 'circle' | 'spark' | 'drop' | 'smoke' | 'hair' | 'shard';
  rotation?: number;
  vRot?: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  vy: number;
  vx: number;
  text: string;
  color: string;
  scale: number;
  elapsed: number;
  duration: number;
  kind: 'physical' | 'magic' | 'skill' | 'heal' | 'status';
}

export interface CombatLogEntry {
  id: string;
  time: number;
  team: Team;
  text: string;
  kind: 'skill' | 'passive' | 'kill' | 'heal' | 'system';
}

export interface UnitCombatStat {
  id: string;
  charId: string;
  name: string;
  team: Team;
  star: StarLevel;
  isClone: boolean;
  alive: boolean;
  damageDealt: number;
  physicalDealt: number;
  magicDealt: number;
  healingDone: number;
  damageTaken: number;
  kills: number;
}

export interface RoundSummary {
  won: boolean;
  draw?: boolean;
  stage: string;
  waveTitle: string;
  hpLost: number;
  aiHpLost?: number;
  baseIncome: number;
  interestIncome: number;
  streakIncome: number;
  winBonus: number;
  totalIncome: number;
  survivingEnemies: number;
  durationSec: number;
  mode: GameMode;
  stats: UnitCombatStat[];
}

export interface DragState {
  source: 'board' | 'bench' | 'sandbox_enemy';
  uid: string;
  charId: string;
  star: StarLevel;
  clientX: number;
  clientY: number;
  overSell: boolean;
  hoverCell: { col: number; row: number } | null;
  hoverBench: number | null;
}

export const BOARD_COLS = 12;
export const BOARD_ROWS = 10;
export const PLAYER_ROW_START = 5;
export const BENCH_SIZE = 9;

/** 方形棋子碰撞半边长（格）：本体 0.44（边长 0.88），分身 0.31，狂暴御兔 0.47 */
export const UNIT_HALF = 0.44;
export const CLONE_HALF = 0.31;
export const RAGE_HALF = 0.47;
