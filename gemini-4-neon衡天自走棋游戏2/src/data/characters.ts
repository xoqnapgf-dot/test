import type { BaseStats, CharacterDef, CostTier, StarLevel, WaveDef, WeaponRef } from '../game/types';

/** 战场逻辑尺寸：高度严格 10 格（敌方 0..4，我方 5..9），宽度 9 格（0..8），视觉完全无格子 */
export const BOARD_COLS = 9;
export const BOARD_ROWS = 10;
export const ENEMY_MAX_ROW = 4; // rows 0,1,2,3,4
export const ALLY_MIN_ROW = 5;  // rows 5,6,7,8,9
export const BENCH_SIZE = 9;
export const SHOP_SIZE = 5;

/** 全局基础成长倍率（1★ 1.00× / 2★ 1.80× / 3★ 3.24×） */
export const STAR_MULTIPLIERS: Record<StarLevel, number> = {
  1: 1.0,
  2: 1.8,
  3: 3.24,
};

/** 云顶之弈风格经济参数（参考 S14 经济与卡池） */
export const ONE_COST_POOL_COPIES = 30; // 每种 1 费卡池数量（参考云顶 S14）
export const TWO_COST_POOL_COPIES = 25; // 每种 2 费卡池数量（参考云顶 S14）
export const REROLL_COST = 2;

/** 当前现役卡池仅含 1 费四将与 2 费盘古、天师；其余卡牌仅作档案保留 */
export function getPoolCopies(cost: CostTier): number {
  if (cost === 1) return ONE_COST_POOL_COPIES;
  if (cost === 2) return TWO_COST_POOL_COPIES;
  return 0;
}

/** 商店费用概率（当前仅开放 1/2 费，随棋手等级提升 2 费出货率，参考云顶节奏微调） */
export function getShopOdds(level: number): Array<{ cost: 1 | 2; weight: number }> {
  if (level <= 2) return [{ cost: 1, weight: 76 }, { cost: 2, weight: 24 }];
  if (level === 3) return [{ cost: 1, weight: 60 }, { cost: 2, weight: 40 }];
  if (level === 4) return [{ cost: 1, weight: 46 }, { cost: 2, weight: 54 }];
  if (level === 5) return [{ cost: 1, weight: 38 }, { cost: 2, weight: 62 }];
  return [{ cost: 1, weight: 30 }, { cost: 2, weight: 70 }];
}
export const BUY_XP_COST = 4;
export const BUY_XP_AMOUNT = 4;
export const AUTO_XP_PER_ROUND = 2;
export const MAX_LEVEL = 10;
export const STARTING_LEVEL = 2;
export const STARTING_HP = 100;
export const STARTING_GOLD = 5;

/** 升级所需经验（2→3 至 9→10，参考云顶 S14 节奏） */
export const XP_TO_NEXT_LEVEL: Record<number, number> = {
  2: 2,
  3: 6,
  4: 10,
  5: 14,
  6: 20,
  7: 36,
  8: 48,
  9: 84,
};

/** 1 费卡全额售出返还（1★ 1金 / 2★ 3金 / 3★ 9金） */
export function getSellValue(cost: CostTier, star: StarLevel): number {
  const copies = star === 1 ? 1 : star === 2 ? 3 : 9;
  if (cost === 1) return copies;
  return star === 1 ? cost : Math.max(1, cost * copies - 1);
}

/** 根据连胜/连败场数计算奖励金币（2~3:+1, 4:+2, 5+:+3） */
export function getStreakBonus(streakAbs: number): number {
  if (streakAbs >= 5) return 3;
  if (streakAbs === 4) return 2;
  if (streakAbs >= 2) return 1;
  return 0;
}

/** 根据回合索引计算基础回合收入（参考云顶前期递增，常规 5 金币） */
export function getBaseIncome(waveIndex: number): number {
  if (waveIndex <= 1) return 2; // 1-1, 1-2
  if (waveIndex === 2) return 3; // 1-3
  if (waveIndex === 3) return 4; // 2-1
  return 5; // 2-2+
}

/** 利息计算：每 10 金币 +1，上限 50 金币（+5） */
export function getInterestBonus(gold: number): number {
  return Math.min(5, Math.floor(Math.max(0, gold) / 10));
}

/** 按星级换算九维基础属性（仅 HP 与 ATK 按 1.00 / 1.80 / 3.24 四舍五入成长） */
export function scaleStats(base: BaseStats, star: StarLevel): BaseStats {
  const m = STAR_MULTIPLIERS[star];
  return {
    hp: Math.round(base.hp * m),
    atk: Math.round(base.atk * m),
    ap: base.ap,
    armor: base.armor,
    mr: base.mr,
    mana: base.mana,
    range: base.range,
    as: base.as,
    ms: base.ms,
  };
}

/** 抗性减伤公式：实际伤害 = 原始伤害 × 100 / (100 + 对应抗性) */
export function mitigateDamage(rawDamage: number, resistance: number): number {
  if (resistance <= -99) return rawDamage * 100;
  return (rawDamage * 100) / (100 + resistance);
}

/** 抗性减伤百分比（用于面板直观展示） */
export function getReductionPct(resistance: number): number {
  if (resistance <= 0) return 0;
  return (resistance / (100 + resistance)) * 100;
}

/** 费用层级边框配色（1 费采用用户建议的淡银色拉丝主框） */
export const COST_FRAME_PALETTE: Record<
  CostTier,
  {
    label: string;
    rimLight: string;
    rimMid: string;
    rimDark: string;
    badgeBg: string;
    badgeText: string;
    glow: string;
  }
> = {
  1: {
    label: '一费 · 霜银',
    rimLight: '#eef2f7',
    rimMid: '#c6cfd9',
    rimDark: '#7f8b9a',
    badgeBg: '#272d36',
    badgeText: '#eef2f7',
    glow: 'rgba(206, 216, 229, 0.36)',
  },
  2: {
    label: '二费 · 青玉',
    rimLight: '#9be2cc',
    rimMid: '#58ad94',
    rimDark: '#2c6353',
    badgeBg: '#193029',
    badgeText: '#b8f0de',
    glow: 'rgba(88, 173, 148, 0.30)',
  },
  3: {
    label: '三费 · 霁蓝',
    rimLight: '#a6ccff',
    rimMid: '#5a94dc',
    rimDark: '#2c4f82',
    badgeBg: '#192940',
    badgeText: '#c4deff',
    glow: 'rgba(90, 148, 220, 0.30)',
  },
  4: {
    label: '四费 · 紫晶',
    rimLight: '#d8b8ff',
    rimMid: '#9f6cd8',
    rimDark: '#55347d',
    badgeBg: '#2a1c3d',
    badgeText: '#e6d1ff',
    glow: 'rgba(159, 108, 216, 0.30)',
  },
  5: {
    label: '五费 · 流金',
    rimLight: '#fae19e',
    rimMid: '#d9a443',
    rimDark: '#78551a',
    badgeBg: '#36270f',
    badgeText: '#fce9b6',
    glow: 'rgba(217, 164, 67, 0.32)',
  },
  6: {
    label: '六费 · 绯曜',
    rimLight: '#ffb3be',
    rimMid: '#d95569',
    rimDark: '#782231',
    badgeBg: '#38151c',
    badgeText: '#ffd1d8',
    glow: 'rgba(217, 85, 105, 0.32)',
  },
  7: {
    label: '七费 · 极光',
    rimLight: '#f3f7ff',
    rimMid: '#b7c9e8',
    rimDark: '#677499',
    badgeBg: '#22283d',
    badgeText: '#f0f5ff',
    glow: 'rgba(195, 214, 248, 0.35)',
  },
  10: {
    label: '十费 · 天穹',
    rimLight: '#fff3c4',
    rimMid: '#e8bc58',
    rimDark: '#8c6118',
    badgeBg: '#2b200c',
    badgeText: '#fff3c4',
    glow: 'rgba(245, 210, 118, 0.42)',
  },
};

export const ALL_COSTS: CostTier[] = [1, 2, 3, 4, 5, 6, 7, 10];

/** 原典剥离器物档案（仅作数据留存，装备系统暂不实装） */
export const WEAPON_REFS: WeaponRef[] = [
  { id: 'w_jgb', name: '如意金箍棒', origin: '孙悟空（《西游记》）', note: '重一万三千五百斤（约 8 吨），可大可小' },
  { id: 'w_throne', name: '帝具「至高王座」', origin: '至高王座（《斩！赤红之瞳》）', note: '须由驾驶者搭乘的巨型帝具' },
  { id: 'w_axe_pangu', name: '开天斧凿 / 石斧铁椎', origin: '盘古（中国神话合集）', note: '明代以后小说与口传版本所持开辟工具' },
  { id: 'w_nuwa_items', name: '山河社稷图 / 伏妖索 / 招妖幡', origin: '女娲（《封神演义》）', note: '《封神演义》中女娲所持法宝' },
  { id: 'w_pashupata', name: '兽主法宝 / 弓箭', origin: '湿婆（印度神话合集）', note: '《摩诃婆罗多》中毁灭三连城与劫末相关兵器' },
  { id: 'w_thunder', name: '雷霆', origin: '宙斯（希腊神话合集）', note: '《神谱》写明为库克罗普斯所造、所赠' },
  { id: 'w_true_sword', name: '真实之剑', origin: '白之女王（《未踏召唤·鲜血印记》）', note: '第九卷中女王因心结生出的战装' },
  { id: 'w_gems', name: '无限宝石 / 无限手套', origin: '无限宝石（漫威漫画）', note: '六颗分掌心灵、灵魂、现实、时间、空间、力量' },
  { id: 'w_yuanshi', name: '赤书真文 / 三宝玉如意 / 黍米宝珠', origin: '元始天尊（道教经典合集）', note: '分见《赤书真文》《度人经》《封神演义》' },
  { id: 'w_seal', name: '金丹、大印、大旗、长剑', origin: '古尘沙（《龙符》）', note: '第1151章将挑战者炼化而成的法宝' },
  { id: 'w_asylum', name: '【教唆者】 / 诸神精神病院', origin: '林七夜（《我在精神病院学斩神》）', note: '原典中用于同化与收容的器物/场所' },
  { id: 'w_star_tower', name: '星辰塔 / 弑吴羽翼', origin: '罗峰（《吞噬星空》）', note: '第一部所用防御与空间类至宝' },
  { id: 'w_coffin', name: '三重铜棺与石罐', origin: '三世铜棺之主（《遮天》三部曲）', note: '盛放骨灰的遗物容器' },
  { id: 'w_blade', name: '斩仙飞刀 / 葫芦世界', origin: '陆压（《西游往生录》）', note: '第一百零五回斩灭五方混沌巨人的飞刀' },
  { id: 'w_lotus', name: '千叶莲花台', origin: '毘卢遮那佛（《梵网经》）', note: '一叶一世界之莲台' },
  { id: 'w_silver_key', name: '银之钥', origin: '犹格·索托斯（克苏鲁神话原作）', note: '《穿越银钥之门》相关器物' },
];

export const WEAPON_MAP = new Map<string, WeaponRef>(WEAPON_REFS.map((w) => [w.id, w]));

/** 孙悟空 3★ 毫毛分身精确数值（本体 1/10 基础数值） */
export const WUKONG_CLONE_STATS: BaseStats = {
  hp: 201,
  atk: 18,
  ap: 0,
  armor: 3,
  mr: 2,
  mana: 0,
  range: 2,
  as: 0.75,
  ms: 1.5,
};

/** 全部 41 位角色原始数据（严格保留，未做任何数值或技能修改） */
export const CHARACTERS: CharacterDef[] = [
  // ===================== 1 费（4人 · 已完全完善并实装战场） =====================
  {
    id: 'wukong',
    name: '孙悟空',
    origin: '《西游记》',
    cost: 1,
    tier: '⊙弱化弱爆城〔推〕（保底屋级）',
    weaponId: 'w_jgb',
    status: 'complete',
    stats1: { hp: 620, atk: 54, ap: 0, armor: 28, mr: 20, mana: 80, range: 2, as: 0.75, ms: 1.5 },
    skillName: '定海重砸（主动）',
    skillText: '满蓝（0/80，每次普攻回蓝 +10）后，挥动如意金箍棒重重砸向当前目标，造成物理伤害。',
    skillTiers: {
      1: { dmgFlat: 60, atkRatio: 1.3 },
      2: { dmgFlat: 100, atkRatio: 1.45 },
      3: { dmgFlat: 165, atkRatio: 1.65 },
    },
    skillTierLines: [
      '60 + 130% 攻击力 = 130 物理伤害',
      '100 + 145% 攻击力 = 241 物理伤害',
      '165 + 165% 攻击力 = 454 物理伤害',
    ],
    passive3Name: '毫毛分身（3★解锁常驻被动）',
    passive3Text:
      '升至 3★ 后解锁：阵亡时拔下一根猴毛，在原地化作 3 个小悟空分身；每个分身拥有本体 1/10 的基础数值（生命 201 / 攻击 18 / 护甲 3 / 魔抗 2），且完整继承本体原有装备。',
    cardTheme: {
      accent: '#dfa550',
      accentSoft: 'rgba(223, 165, 80, 0.22)',
      accentDeep: '#9e3e2f',
      secondary: '#f2cb7e',
      barColor: '#4c96e8',
      barGlow: '#e8b35a',
      motif: 'cloud_staff',
      art: './images/card_wukong.jpg',
      artAlt: './images/card_wukong_clone.jpg',
      artAltLabel: '3★ 毫毛分身 · 小悟空',
      artPosition: '50% 18%',
      shopArtPosition: '50% 13%',
      artAltPosition: '50% 24%',
      roleTag: '近战破阵 · 2格',
      resourceLabel: '法力 0/80（8击满蓝）',
      manaSegments: 8,
      hasClone3Star: true,
    },
  },
  {
    id: 'throne',
    name: '至高王座',
    origin: '《斩！赤红之瞳》',
    cost: 1,
    tier: '⊙城▽〔实〕（弱爆城）',
    weaponId: 'w_throne',
    status: 'complete',
    stats1: { hp: 720, atk: 0, ap: 0, armor: 36, mr: 32, mana: 0, range: 3, as: 0.50, ms: 1.0 },
    rangeNote: '近战拳击 1 格 / 远程炮击 3 格（交替攻击）',
    skillName: '重装双态·血量转化（常驻被动 · 无主动技能）',
    skillText:
      '无主动技能（无蓝条），攻击速度恒定 0.50 次/秒，移速 1.0 格/秒。基础攻击力为 0，所有输出改为按最大生命值结算：普攻在「近战拳击（1格）」与「远程炮击（3格）」间交替。拳击造成 6% 最大生命值伤害，且所有额外攻速转化为拳击附加伤害（每 +1% 额外攻速 +1 伤害）；炮击造成 8% 最大生命值伤害 + 100% 法术强度。',
    altTiers: {
      1: { punchHpRatio: 0.06, cannonHpRatio: 0.08 },
      2: { punchHpRatio: 0.06, cannonHpRatio: 0.08 },
      3: { punchHpRatio: 0.06, cannonHpRatio: 0.08 },
    },
    skillTierLines: [
      '拳击 43（6%血·1格） / 炮击 58 + 100%法强（8%血·3格）',
      '拳击 78（6%血·1格） / 炮击 104 + 100%法强（8%血·3格）',
      '拳击 140（6%血·1格） / 炮击 187 + 100%法强（8%血·3格）',
    ],
    cardTheme: {
      accent: '#7c9ec9',
      accentSoft: 'rgba(124, 158, 201, 0.22)',
      accentDeep: '#2f4566',
      secondary: '#d8b464',
      barColor: '#d8b464',
      barGlow: '#ffe08a',
      motif: 'imperial_mech',
      art: './images/card_throne.jpg',
      artPosition: '50% 14%',
      shopArtPosition: '50% 10%',
      roleTag: '重装双态 · 1/3格',
      resourceLabel: '无蓝条 · 拳炮交替',
      hasNoMana: true,
    },
  },
  {
    id: 'izanagi',
    name: '伊邪那岐',
    origin: '日本神话合集',
    cost: 1,
    tier: '⊙国▽～国○〔实〕（保底城☆）',
    weaponId: null,
    status: 'complete',
    stats1: { hp: 560, atk: 45, ap: 0, armor: 22, mr: 28, mana: 90, range: 3, as: 0.65, ms: 1.5 },
    skillName: '天沼矛·禊祓潮汐（主动）',
    skillText:
      '取材自日本神话「国生み」与「禊祓」：满蓝（0/90，每次普攻 +10）后，引动神潮冲击目标及其周围 1 格内所有敌人，造成魔法伤害；同时净化并治疗自身与周围 1 格内生命值最低的 1 名友军。',
    skillTiers: {
      1: { magicDmg: 75, heal: 90 },
      2: { magicDmg: 135, heal: 160 },
      3: { magicDmg: 245, heal: 290 },
    },
    skillTierLines: [
      '神潮法伤 75（+100%法强） · 净化治疗 90（+100%法强）',
      '神潮法伤 135（+100%法强） · 净化治疗 160（+100%法强）',
      '神潮法伤 245（+100%法强） · 净化治疗 290（+100%法强）',
    ],
    cardTheme: {
      accent: '#49b5ac',
      accentSoft: 'rgba(73, 181, 172, 0.22)',
      accentDeep: '#1d565e',
      secondary: '#d4f0ec',
      barColor: '#3ec2be',
      barGlow: '#9ef5ee',
      motif: 'shinto_tide',
      art: './images/card_izanagi.jpg',
      artPosition: '50% 10%',
      shopArtPosition: '50% 5%',
      roleTag: '群伤净化 · 3格',
      resourceLabel: '法力 0/90（9击满蓝）',
      manaSegments: 9,
      healRadius: 1,
    },
  },
  {
    id: 'yutu',
    name: '御兔',
    origin: '《非人学园》',
    cost: 1,
    tier: '⊙国△〔实〕（强爆国）',
    weaponId: null,
    status: 'complete',
    stats1: { hp: 550, atk: 52, ap: 0, armor: 20, mr: 20, mana: 150, range: 4, as: 0.75, ms: 1.5 },
    rangeNote: '常态 4 格（变身近战 1 格，结束跳回 4 格）',
    skillName: '玩偶狂暴·怒拳冲击',
    skillText:
      '唯一技能·双形态切换：常态 4 格远程扔胡萝卜普攻（统一每次回蓝 +10，上限 150）；满蓝后朝距离自己最近的敌人打出一拳并进入近战怒气形态（基础数值按星级 ×1.15 / ×1.30 / ×1.60）；怒气耗尽后解除变身，向后跳回约 4 格后排。',
    skillTiers: {
      1: { dmgFlat: 40, atkRatio: 1.0, rageSec: 3, rageMult: 1.15 },
      2: { dmgFlat: 75, atkRatio: 1.1, rageSec: 5, rageMult: 1.3 },
      3: { dmgFlat: 120, atkRatio: 1.2, rageSec: 7, rageMult: 1.6 },
    },
    skillTierLines: [
      '怒气 ×1.15（3秒） · 怒拳 40 + 100%攻 = 100',
      '怒气 ×1.30（5秒） · 怒拳 75 + 110%攻 = 209',
      '怒气 ×1.60（7秒） · 怒拳 120 + 120%攻 = 443',
    ],
    cardTheme: {
      accent: '#e38446',
      accentSoft: 'rgba(227, 132, 70, 0.22)',
      accentDeep: '#a62f3b',
      secondary: '#f05a5b',
      barColor: '#e08945',
      barGlow: '#ff5959',
      motif: 'plush_stitch',
      art: './images/card_yutu.jpg',
      artAlt: './images/card_yutu_rage.jpg',
      artAltLabel: '怒气狂暴 · 1格近战',
      artPosition: '46% 36%',
      shopArtPosition: '46% 35%',
      artAltPosition: '56% 24%',
      roleTag: '双态变身 · 4/1格',
      resourceLabel: '法力 0/150（15击变身）',
      manaSegments: 15,
      hasDualForm: true,
    },
  },

  // ===================== 2 费（盘古 / 天师 已完全实装；其余 4 位保留技能档案） =====================
  {
    id: 'pangu',
    name: '盘古',
    origin: '中国神话合集',
    cost: 2,
    tier: '⊙星△（强爆行星·开辟演义）',
    weaponId: 'w_axe_pangu',
    status: 'complete',
    stats1: { hp: 760, atk: 64, ap: 0, armor: 36, mr: 25, mana: 90, range: 1, as: 0.65, ms: 1.5 },
    skillName: '开天辟地·遥斩（主动）',
    skillText:
      '满蓝（0/90，每次普攻 +10）后，暂时免疫所有控制与负面效果，同时向距离自己最远的敌人挥动开天斧，造成远程物理重击。',
    skillTiers: {
      1: { dmgFlat: 85, atkRatio: 1.40, immuneSec: 2.0 },
      2: { dmgFlat: 145, atkRatio: 1.55, immuneSec: 2.5 },
      3: { dmgFlat: 240, atkRatio: 1.75, immuneSec: 3.0 },
    },
    skillTierLines: [
      '免控 2.0 秒 · 85 + 140% 攻击力 = 175 物理伤害',
      '免控 2.5 秒 · 145 + 155% 攻击力 = 323 物理伤害',
      '免控 3.0 秒 · 240 + 175% 攻击力 = 602 物理伤害',
    ],
    cardTheme: {
      accent: '#7fd8c2',
      accentSoft: 'rgba(127, 216, 194, 0.22)',
      accentDeep: '#1f5c58',
      secondary: '#e8c27a',
      barColor: '#46c7b4',
      barGlow: '#9ff5e4',
      motif: 'primordial_axe',
      art: './images/card_pangu.jpg',
      artPosition: '52% 20%',
      shopArtPosition: '52% 15%',
      roleTag: '开天遥斩 · 1格',
      resourceLabel: '法力 0/90（9击满蓝）',
      manaSegments: 9,
    },
  },
  {
    id: 'tianshi',
    name: '天师',
    origin: '《每天只比昨天强万分之一》',
    cost: 2,
    tier: '⊙星☆〔推〕（打爆木星）',
    weaponId: null,
    status: 'complete',
    stats1: { hp: 700, atk: 65, ap: 0, armor: 32, mr: 24, mana: 70, range: 1, as: 0.75, ms: 1.5 },
    passiveName: '万分日进（常驻被动）',
    passiveText:
      '每经过 1 个战斗回合，自身基础生命值与攻击力永久上涨 2.5%（最多叠加 10 层即 +25%；满层 3★ 约 2,835 血 / 264 攻，上限控制在 3★ 三费水准）。',
    skillName: '同化印记（主动）',
    skillText:
      '满蓝（0/70，每次普攻 +10）后，向当前生命值最低的敌人发起同化并每秒造成持续伤害；倒计时结束时，若目标当前生命值低于天师自身，则将其同化为自己的分身并保留对方原有装备（分身不触发二次同化）；若未低于则改为造成额外冲击伤害。',
    skillTiers: {
      1: { sec: 3.0, dot: 25, failDmg: 50 },
      2: { sec: 2.5, dot: 45, failDmg: 90 },
      3: { sec: 2.0, dot: 80, failDmg: 160 },
    },
    skillTierLines: [
      '读条 3.0 秒 · 每秒 25 伤害 · 未同化额外 50 冲击',
      '读条 2.5 秒 · 每秒 45 伤害 · 未同化额外 90 冲击',
      '读条 2.0 秒 · 每秒 80 伤害 · 未同化额外 160 冲击',
    ],
    cardTheme: {
      accent: '#b79cf0',
      accentSoft: 'rgba(183, 156, 240, 0.22)',
      accentDeep: '#3d2a6e',
      secondary: '#f0d488',
      barColor: '#a986ec',
      barGlow: '#e6d8ff',
      motif: 'celestial_seal',
      art: './images/card_tianshi.jpg',
      artPosition: '50% 15%',
      shopArtPosition: '50% 10%',
      roleTag: '同化读条 · 1格',
      resourceLabel: '法力 0/70（7击满蓝）',
      manaSegments: 7,
    },
  },
  {
    id: 'starkiller',
    name: '弑星者基地',
    origin: '《星球大战》',
    cost: 2,
    tier: '⊙恒▽〔下〕（弱爆恒星）',
    weaponId: null,
    status: 'skill_ready',
    stats1: { hp: 780, atk: 52, ap: 0, armor: 38, mr: 25, mana: 120, range: 5, as: 0.60, ms: 1.5 },
    skillName: '恒星汲取·超空间齐射（主动）',
    skillText:
      '取材自定级档案「吸干恒星、一发分光束摧毁多颗行星并点燃核心」：满蓝（0/120，每次普攻 +10）后，向距离最远的 3 名敌人齐射超空间光束，造成魔法伤害并附加 4 秒「星核灼烧」（每秒造成 2% 最大生命值真实伤害并重伤减疗 33%）。',
    skillTiers: {
      1: { beamDmg: 90, targets: 3, burnSec: 4 },
      2: { beamDmg: 160, targets: 3, burnSec: 4 },
      3: { beamDmg: 290, targets: 3, burnSec: 4 },
    },
    skillTierLines: [
      '最远 3 目标各 90（+100%法强）法伤 + 4秒灼烧/重伤33%',
      '最远 3 目标各 160（+100%法强）法伤 + 4秒灼烧/重伤33%',
      '最远 3 目标各 290（+100%法强）法伤 + 4秒灼烧/重伤33%',
    ],
  },
  {
    id: 'ra',
    name: '拉',
    origin: '埃及神话合集',
    cost: 2,
    tier: '⊙恒▽以上〔实〕（保底星○）',
    weaponId: null,
    status: 'skill_ready',
    stats1: { hp: 660, atk: 55, ap: 0, armor: 24, mr: 34, mana: 80, range: 4, as: 0.70, ms: 1.5 },
    skillName: '日轮三相·拉之眼（主动）',
    skillText:
      '取材自定级档案「一日三态（晨凯布利/午拉/暮阿图姆）、睁眼为光闭眼为暗、拉之眼」：满蓝（0/80，每次普攻 +10）后对目标及周围 1 格降下日轮魔法伤害，并按晨→午→暮依次切换效果：晨获 4 秒护盾；午伤害 +30% 并致盲 1.5 秒；暮削减命中者 10% 双抗 3 秒。',
    skillTiers: {
      1: { sunDmg: 105, shield: 120 },
      2: { sunDmg: 190, shield: 215 },
      3: { sunDmg: 340, shield: 385 },
    },
    skillTierLines: [
      '1格法伤 105（+100%法强） · 晨护盾 120（4秒）',
      '1格法伤 190（+100%法强） · 晨护盾 215（4秒）',
      '1格法伤 340（+100%法强） · 晨护盾 385（4秒）',
    ],
  },
  {
    id: 'odin',
    name: '奥丁',
    origin: '北欧神话合集',
    cost: 2,
    tier: '⊙恒○以上〔下〕（造太阳）',
    weaponId: null,
    status: 'skill_ready',
    stats1: { hp: 690, atk: 60, ap: 0, armor: 28, mr: 32, mana: 90, range: 3, as: 0.70, ms: 1.5 },
    skillName: '诸神之父·星眸咒歌（主动）',
    skillText:
      '取材自定级档案「投掷夏基之眼化星、《至高者之言》咒歌」：满蓝（0/90，每次普攻 +10）后降下星辰冲击，对目标及周围 1 格造成魔法伤害并降低其 25% 攻速 1.5 秒；同时使自身与相邻友军攻速提升 15%，持续 4 秒。',
    skillTierLines: [
      '1格法伤 95（+100%法强） · 减敌25%攻速1.5秒 · 友军+15%攻速4秒',
      '1格法伤 170（+100%法强） · 减敌25%攻速1.5秒 · 友军+15%攻速4秒',
      '1格法伤 305（+100%法强） · 减敌25%攻速1.5秒 · 友军+15%攻速4秒',
    ],
  },
  {
    id: 'whitequeen',
    name: '白之女王',
    origin: '《未踏召唤·鲜血印记》',
    cost: 2,
    tier: '⊙超恒星过渡〔下〕（约10^44 J）',
    weaponId: 'w_true_sword',
    status: 'skill_ready',
    stats1: { hp: 670, atk: 66, ap: 0, armor: 24, mr: 30, mana: 75, range: 2, as: 0.80, ms: 1.5 },
    skillName: '真实之剑·纯白之茧（主动）',
    skillText:
      '取材自定级档案「战装真实之剑、极强防御之茧」：满蓝（0/75，每次普攻 +10）后展开「茧」护盾持续 3 秒，随后以真实之剑斩击当前目标，造成物理伤害。',
    skillTierLines: [
      '护盾 130（+100%法强） · 斩击 85 + 130%攻 = 171 物理伤害',
      '护盾 235（+100%法强） · 斩击 145 + 145%攻 = 317 物理伤害',
      '护盾 420（+100%法强） · 斩击 235 + 160%攻 = 577 物理伤害',
    ],
  },

  // ===================== 3 费（5人 · 半成品保留，暂不进入当前战场） =====================
  {
    id: 'nuwa',
    name: '女娲',
    origin: '中国神话合集',
    cost: 3,
    tier: '⊙弱化弱恒星系〔下〕（列子）',
    weaponId: 'w_nuwa_items',
    status: 'skill_ready',
    stats1: { hp: 830, atk: 62, ap: 0, armor: 32, mr: 38, mana: 100, range: 4, as: 0.68, ms: 1.5 },
    skillName: '五色补天·造人立极（主动）',
    skillText:
      '取材自定级档案「炼五色石补天、抟黄土造人」：满蓝（0/100，每次普攻 +10）后，为血量最低的 2 名友军施加 4 秒护盾并回复生命，同时在身前凝聚 1 个继承女娲 40% 生命与 100% 双抗的黄土傀儡协助抗伤。',
    skillTierLines: [
      '2名友军护盾 160 + 治疗 110（+100%法强） · 召唤黄土傀儡',
      '2名友军护盾 285 + 治疗 200（+100%法强） · 召唤黄土傀儡',
      '2名友军护盾 515 + 治疗 360（+100%法强） · 召唤黄土傀儡',
    ],
  },
  {
    id: 'ahuramazda',
    name: '奥尔马兹德',
    origin: '祆教经典合集',
    cost: 3,
    tier: '⊙弱化弱恒星系〔下〕（保底陆△）',
    weaponId: null,
    status: 'skill_ready',
    stats1: { hp: 880, atk: 64, ap: 0, armor: 36, mr: 40, mana: 100, range: 4, as: 0.68, ms: 1.5 },
    skillName: '无尽之光·真言镇厄（主动）',
    skillText:
      '取材自定级档案「诵《阿胡纳瓦尔》使恶灵昏沉、无尽之光与熔流清洗」：满蓝（0/100，每次普攻 +10）后降下光辉熔流，对目标及周围 1 格造成魔法伤害并眩晕 1.5 秒，同时使其 3 秒内输出降低 15%。',
    skillTierLines: [
      '1格法伤 125（+100%法强） · 眩晕 1.5 秒 · 降输出 15%',
      '1格法伤 225（+100%法强） · 眩晕 1.5 秒 · 降输出 15%',
      '1格法伤 405（+100%法强） · 眩晕 1.5 秒 · 降输出 15%',
    ],
  },
  {
    id: 'zeus',
    name: '宙斯',
    origin: '希腊神话合集',
    cost: 3,
    tier: '⊙弱化弱恒星系〔推〕（神谱）',
    weaponId: 'w_thunder',
    status: 'skill_ready',
    stats1: { hp: 800, atk: 70, ap: 0, armor: 30, mr: 36, mana: 90, range: 4, as: 0.75, ms: 1.5 },
    skillName: '库克罗普斯·万钧雷霆（主动）',
    skillText:
      '取材自定级档案「库克罗普斯所造雷霆、全地沸腾之雷火」：满蓝（0/90，每次普攻 +10）后轰击目标并弹射 3 次（重复命中伤害减半），造成魔法伤害并在落点留下 2 秒每秒造成持续法伤的沸腾焦土。',
    skillTierLines: [
      '单次雷击 115（+100%法强）× 弹射3次 · 焦土 25/秒',
      '单次雷击 205（+100%法强）× 弹射3次 · 焦土 45/秒',
      '单次雷击 370（+100%法强）× 弹射3次 · 焦土 80/秒',
    ],
  },
  {
    id: 'shiva',
    name: '湿婆',
    origin: '印度神话合集',
    cost: 3,
    tier: '⊙强化系△〔下〕（保底国○）',
    weaponId: 'w_pashupata',
    status: 'skill_ready',
    stats1: { hp: 920, atk: 76, ap: 0, armor: 42, mr: 38, mana: 85, range: 2, as: 0.78, ms: 1.5 },
    skillName: '第三只眼·焚世劫炎（主动）',
    skillText:
      '取材自定级档案「第三只眼瞬焚雪山、青颈吞毒毫发无伤」：满蓝（0/85，每次普攻 +10）后净化自身负面效果并睁开第三只眼，对目标及周围 1 格造成魔法伤害，附带 3 秒破甲 25% 与重伤减疗 33%。',
    skillTierLines: [
      '1格法伤 213（110 + 135%攻） · 破甲25% + 重伤33%（3秒）',
      '1格法伤 401（195 + 150%攻） · 破甲25% + 重伤33%（3秒）',
      '1格法伤 758（340 + 170%攻） · 破甲25% + 重伤33%（3秒）',
    ],
  },
  {
    id: 'vishnu',
    name: '毗湿奴',
    origin: '印度神话合集',
    cost: 3,
    tier: '⊙团▽〔下〕（弱爆星团）',
    weaponId: null,
    status: 'skill_ready',
    stats1: { hp: 960, atk: 72, ap: 0, armor: 44, mr: 42, mana: 100, range: 1, as: 0.70, ms: 1.5 },
    skillName: '托世护持·妙见金轮（主动）',
    skillText:
      '取材自定级档案「司护持、野猪与黑天托举大地、妙见轮」：满蓝（0/100，每次普攻 +10）后为自身与周围 1 格友军提供 4 秒护盾及双抗加成，同时妙见轮环绕自身 4 秒，每秒对周围 1 格敌人造成魔法伤害。',
    skillTierLines: [
      '1格友军护盾 180（+100%法强）+15双抗 · 金轮 45/秒',
      '1格友军护盾 320（+100%法强）+20双抗 · 金轮 80/秒',
      '1格友军护盾 575（+100%法强）+30双抗 · 金轮 145/秒',
    ],
  },

  // ===================== 4 费（8人 · 数值档案保留） =====================
  { id: 'god', name: '上帝', origin: '圣经与基督教教义', cost: 4, tier: '⊙宇○〔下〕（掌控式）', weaponId: null, status: 'stats_only', stats1: { hp: 1080, atk: 74, ap: 0, armor: 42, mr: 48, mana: 110, range: 4, as: 0.70, ms: 1.5 } },
  { id: 'downstreamers', name: '下游者', origin: '《流形》三部曲', cost: 4, tier: '⊙宇○〔下〕（需时·触发式）', weaponId: null, status: 'stats_only', stats1: { hp: 1000, atk: 75, ap: 0, armor: 38, mr: 45, mana: 100, range: 4, as: 0.72, ms: 1.5 } },
  { id: 'giantwisdom', name: '巨型智慧', origin: '《自指引擎》', cost: 4, tier: '⊙宇○〔下〕（掌控式）', weaponId: null, status: 'stats_only', stats1: { hp: 1040, atk: 72, ap: 0, armor: 40, mr: 46, mana: 100, range: 5, as: 0.68, ms: 1.5 } },
  { id: 'infinitygems', name: '无限宝石', origin: '漫威漫画', cost: 4, tier: '⊙宇○〔实〕（掌控式）', weaponId: 'w_gems', status: 'stats_only', stats1: { hp: 960, atk: 82, ap: 0, armor: 35, mr: 42, mana: 120, range: 4, as: 0.75, ms: 1.5 } },
  { id: 'yuanshi', name: '元始天尊', origin: '道教经典合集', cost: 4, tier: '不落档估算（开图天地成形）', weaponId: 'w_yuanshi', status: 'stats_only', stats1: { hp: 1100, atk: 78, ap: 0, armor: 45, mr: 48, mana: 110, range: 4, as: 0.70, ms: 1.5 } },
  { id: 'guchensha', name: '古尘沙', origin: '《龙符》', cost: 4, tier: '⊙宇△〔实〕· 元·多', weaponId: 'w_seal', status: 'stats_only', stats1: { hp: 1160, atk: 88, ap: 0, armor: 50, mr: 46, mana: 100, range: 2, as: 0.78, ms: 1.5 } },
  { id: 'futan', name: '弗坦', origin: '《诡秘地海》', cost: 4, tier: '⊙宇△〔下〕（元·多）', weaponId: null, status: 'stats_only', stats1: { hp: 1120, atk: 84, ap: 0, armor: 46, mr: 46, mana: 100, range: 3, as: 0.74, ms: 1.5 } },
  { id: 'linqiye', name: '林七夜', origin: '《我在精神病院学斩神》', cost: 4, tier: '⊙宇△下段〔实〕（保底宇○）', weaponId: 'w_asylum', status: 'stats_only', stats1: { hp: 980, atk: 88, ap: 0, armor: 36, mr: 40, mana: 80, range: 2, as: 0.82, ms: 1.5 } },

  // ===================== 5 费（6人 · 数值档案保留） =====================
  { id: 'luofeng', name: '罗峰', origin: '《吞噬星空》', cost: 5, tier: '⊙宇◆〔下〕（掌控式·创造）', weaponId: 'w_star_tower', status: 'stats_only', stats1: { hp: 1300, atk: 94, ap: 0, armor: 52, mr: 52, mana: 110, range: 3, as: 0.80, ms: 1.5 } },
  { id: 'zhangyan', name: '张衍', origin: '《大道争锋》', cost: 5, tier: '⊙宇◆〔下〕（执掌大道）', weaponId: null, status: 'stats_only', stats1: { hp: 1240, atk: 96, ap: 0, armor: 48, mr: 50, mana: 95, range: 2, as: 0.80, ms: 1.5 } },
  { id: 'xuqing', name: '许青', origin: '《光阴之外》', cost: 5, tier: '⊙宇◆〔推〕（保底宇△）', weaponId: null, status: 'stats_only', stats1: { hp: 1180, atk: 95, ap: 0, armor: 44, mr: 48, mana: 85, range: 2, as: 0.85, ms: 1.5 } },
  { id: 'coffinlord', name: '三世铜棺之主', origin: '《遮天》三部曲', cost: 5, tier: '⊙宇◆〔实〕（极宇宙）', weaponId: 'w_coffin', status: 'stats_only', stats1: { hp: 1380, atk: 86, ap: 0, armor: 56, mr: 56, mana: 120, range: 3, as: 0.68, ms: 1.5 } },
  { id: 'luya', name: '陆压', origin: '《西游往生录》', cost: 5, tier: '⊙宇☆〔实〕（超宇宙级）', weaponId: 'w_blade', status: 'stats_only', stats1: { hp: 1180, atk: 98, ap: 0, armor: 42, mr: 46, mana: 90, range: 5, as: 0.82, ms: 1.5 } },
  { id: 'vairocana', name: '毘卢遮那佛', origin: '《华严经》等', cost: 5, tier: '⊙广·塔〔推〕（幂塔段）', weaponId: 'w_lotus', status: 'stats_only', stats1: { hp: 1340, atk: 82, ap: 0, armor: 50, mr: 56, mana: 115, range: 6, as: 0.70, ms: 1.5 } },

  // ===================== 6 费（6人 · 数值档案保留） =====================
  { id: 'linfei', name: '林飞', origin: '《都市之我活了万万年》', cost: 6, tier: '⊙外·门（ℵ₀）〔实〕', weaponId: null, status: 'stats_only', stats1: { hp: 1480, atk: 108, ap: 0, armor: 54, mr: 54, mana: 100, range: 2, as: 0.82, ms: 1.5 } },
  { id: 'jiangwuye', name: '江无夜', origin: '《我就是要横练》', cost: 6, tier: '⊙外·门（ℵ₀）〔实〕', weaponId: null, status: 'stats_only', stats1: { hp: 1620, atk: 112, ap: 0, armor: 62, mr: 60, mana: 100, range: 1, as: 0.78, ms: 1.5 } },
  { id: 'snowgirl', name: '雪之少女', origin: '《绘之翼》', cost: 6, tier: '⊙外·门（ℵ₀）〔下〕', weaponId: null, status: 'stats_only', stats1: { hp: 1400, atk: 92, ap: 0, armor: 48, mr: 64, mana: 90, range: 4, as: 0.75, ms: 1.5 } },
  { id: 'lufasu', name: '露法斯·玛法尔', origin: '《野生的最终BOSS出现了》', cost: 6, tier: '⊙外·门（ℵ₀）〔下〕', weaponId: null, status: 'stats_only', stats1: { hp: 1520, atk: 110, ap: 0, armor: 58, mr: 58, mana: 95, range: 2, as: 0.85, ms: 1.5 } },
  { id: 'yogsothoth', name: '犹格·索托斯', origin: '克苏鲁神话原作', cost: 6, tier: '未定级（位格 外·门〔推〕）', weaponId: 'w_silver_key', status: 'stats_only', stats1: { hp: 1450, atk: 96, ap: 0, armor: 50, mr: 62, mana: 110, range: 6, as: 0.72, ms: 1.5 } },
  { id: 'iamthatiam', name: '我就是我·至高神性', origin: '《法师：飞升》', cost: 6, tier: '未定级（遍及造化·估算6费）', weaponId: null, status: 'stats_only', stats1: { hp: 1500, atk: 94, ap: 0, armor: 52, mr: 64, mana: 120, range: 5, as: 0.70, ms: 1.5 } },

  // ===================== 7 费（4人 · 数值档案保留） =====================
  { id: 'stardevil', name: '星神', origin: '《高天之上》', cost: 7, tier: '⊙外·三 起〔下〕（2^ℵ₀）', weaponId: null, status: 'stats_only', stats1: { hp: 1720, atk: 112, ap: 0, armor: 60, mr: 66, mana: 110, range: 4, as: 0.78, ms: 1.5 } },
  { id: 'suzhou', name: '苏昼', origin: '《怪物被杀就会死》', cost: 7, tier: '⊙外·三 起〔下〕（保底外·门）', weaponId: null, status: 'stats_only', stats1: { hp: 1840, atk: 124, ap: 0, armor: 66, mr: 64, mana: 90, range: 1, as: 0.85, ms: 1.5 } },
  { id: 'whitelight', name: '白光·绝对', origin: '《白光》', cost: 7, tier: '⊙外·三 起〔推〕（掌控式）', weaponId: null, status: 'stats_only', stats1: { hp: 1860, atk: 104, ap: 0, armor: 68, mr: 72, mana: 115, range: 4, as: 0.72, ms: 1.5 } },
  { id: 'aladia', name: '魔术王·阿拉迪亚', origin: '《自灯笼》', cost: 7, tier: '⊙外·三〔推〕（能力下限）', weaponId: null, status: 'stats_only', stats1: { hp: 1640, atk: 108, ap: 0, armor: 56, mr: 68, mana: 100, range: 5, as: 0.78, ms: 1.5 } },

  // ===================== 10 费（2人 · 数值档案保留） =====================
  { id: 'mozhe', name: '莫哲', origin: '《花园》系列', cost: 10, tier: '⊙天·下 起〔下〕（不可达基数）', weaponId: null, status: 'stats_only', stats1: { hp: 2080, atk: 138, ap: 0, armor: 72, mr: 76, mana: 120, range: 4, as: 0.82, ms: 1.5 } },
  { id: 'tianrendasheng', name: '天人大圣', origin: '《走进修仙》', cost: 10, tier: '⊙宇○〔实〕· 位格强不可达基数', weaponId: null, status: 'stats_only', stats1: { hp: 2200, atk: 146, ap: 0, armor: 76, mr: 74, mana: 120, range: 3, as: 0.85, ms: 1.5 } },
];

export const CHARACTER_MAP = new Map<string, CharacterDef>(CHARACTERS.map((c) => [c.id, c]));

/** 当前战场与商店开放卡池：1 费四将 + 2 费盘古 / 天师（其余卡牌仅档案保留） */
export const ACTIVE_POOL_CHARS: CharacterDef[] = CHARACTERS.filter((c) => c.status === 'complete');

/** 15 回合战术敌阵（严格仅出现 1 费卡，部署于上半场 row 0..4） */
export const CAMPAIGN_WAVES: WaveDef[] = [
  {
    index: 0,
    stageLabel: '1-1',
    stageNum: 1,
    title: '初探 · 独影',
    subtitle: '单兵试锋',
    units: [{ charId: 'wukong', star: 1, col: 4, row: 3 }],
  },
  {
    index: 1,
    stageLabel: '1-2',
    stageNum: 1,
    title: '试锋 · 铁卫',
    subtitle: '前排抗伤 + 远程输出',
    units: [
      { charId: 'throne', star: 1, col: 4, row: 4 },
      { charId: 'yutu', star: 1, col: 2, row: 1 },
    ],
  },
  {
    index: 2,
    stageLabel: '1-3',
    stageNum: 1,
    title: '潮起 · 护佑',
    subtitle: '邻格禊祓治疗阵',
    units: [
      { charId: 'throne', star: 1, col: 4, row: 3 },
      { charId: 'izanagi', star: 1, col: 5, row: 2 },
    ],
  },
  {
    index: 3,
    stageLabel: '2-1',
    stageNum: 2,
    title: '跃兔 · 长射',
    subtitle: '三卡标准梯阵',
    units: [
      { charId: 'wukong', star: 1, col: 3, row: 4 },
      { charId: 'throne', star: 1, col: 5, row: 4 },
      { charId: 'yutu', star: 1, col: 4, row: 0 },
    ],
  },
  {
    index: 4,
    stageLabel: '2-2',
    stageNum: 2,
    title: '银星 · 破阵',
    subtitle: '二星孙悟空领衔',
    units: [
      { charId: 'wukong', star: 2, col: 4, row: 4 },
      { charId: 'izanagi', star: 1, col: 3, row: 3 },
      { charId: 'yutu', star: 1, col: 6, row: 1 },
    ],
  },
  {
    index: 5,
    stageLabel: '2-3',
    stageNum: 2,
    title: '四象 · 齐鸣',
    subtitle: '四位一费卡全员联动',
    units: [
      { charId: 'throne', star: 2, col: 4, row: 4 },
      { charId: 'wukong', star: 1, col: 2, row: 3 },
      { charId: 'izanagi', star: 1, col: 5, row: 3 },
      { charId: 'yutu', star: 1, col: 6, row: 0 },
    ],
  },
  {
    index: 6,
    stageLabel: '3-1',
    stageNum: 3,
    title: '双星 · 潮汐',
    subtitle: '高续航双潮阵 · 天师坐镇',
    units: [
      { charId: 'throne', star: 2, col: 3, row: 4 },
      { charId: 'izanagi', star: 2, col: 4, row: 3 },
      { charId: 'wukong', star: 1, col: 5, row: 4 },
      { charId: 'tianshi', star: 1, col: 6, row: 3 },
      { charId: 'yutu', star: 1, col: 2, row: 1 },
    ],
  },
  {
    index: 7,
    stageLabel: '3-2',
    stageNum: 3,
    title: '机神 · 铁壁',
    subtitle: '双王座拳炮压制',
    units: [
      { charId: 'throne', star: 2, col: 3, row: 4 },
      { charId: 'throne', star: 2, col: 5, row: 4 },
      { charId: 'izanagi', star: 2, col: 4, row: 3 },
      { charId: 'yutu', star: 1, col: 7, row: 1 },
    ],
  },
  {
    index: 8,
    stageLabel: '3-3',
    stageNum: 3,
    title: '怒兔 · 狂袭',
    subtitle: '双兔蓄怒 · 盘古开天压阵',
    units: [
      { charId: 'throne', star: 2, col: 4, row: 4 },
      { charId: 'wukong', star: 2, col: 2, row: 3 },
      { charId: 'izanagi', star: 1, col: 5, row: 3 },
      { charId: 'pangu', star: 1, col: 6, row: 4 },
      { charId: 'yutu', star: 2, col: 2, row: 0 },
      { charId: 'yutu', star: 1, col: 6, row: 0 },
    ],
  },
  {
    index: 9,
    stageLabel: '4-1',
    stageNum: 4,
    title: '定海 · 连棍',
    subtitle: '双二星悟空强切前排',
    units: [
      { charId: 'wukong', star: 2, col: 3, row: 4 },
      { charId: 'wukong', star: 2, col: 5, row: 4 },
      { charId: 'throne', star: 2, col: 4, row: 3 },
      { charId: 'izanagi', star: 2, col: 4, row: 2 },
      { charId: 'yutu', star: 1, col: 1, row: 0 },
    ],
  },
  {
    index: 10,
    stageLabel: '4-2',
    stageNum: 4,
    title: '沧海 · 圣潮',
    subtitle: '双潮互奶 · 二星天师同化',
    units: [
      { charId: 'throne', star: 2, col: 3, row: 4 },
      { charId: 'wukong', star: 2, col: 5, row: 4 },
      { charId: 'izanagi', star: 2, col: 3, row: 3 },
      { charId: 'izanagi', star: 2, col: 5, row: 3 },
      { charId: 'tianshi', star: 2, col: 1, row: 3 },
      { charId: 'yutu', star: 2, col: 4, row: 0 },
    ],
  },
  {
    index: 11,
    stageLabel: '4-3',
    stageNum: 4,
    title: '暴走 · 玩偶',
    subtitle: '三星御兔坐镇后排',
    units: [
      { charId: 'throne', star: 2, col: 3, row: 4 },
      { charId: 'throne', star: 2, col: 5, row: 4 },
      { charId: 'izanagi', star: 2, col: 4, row: 3 },
      { charId: 'wukong', star: 2, col: 6, row: 3 },
      { charId: 'yutu', star: 3, col: 4, row: 0 },
    ],
  },
  {
    index: 12,
    stageLabel: '5-1',
    stageNum: 5,
    title: '金毫 · 齐天',
    subtitle: '三星悟空毫毛 · 二星盘古开天',
    units: [
      { charId: 'wukong', star: 3, col: 4, row: 4 },
      { charId: 'throne', star: 2, col: 2, row: 4 },
      { charId: 'throne', star: 2, col: 6, row: 4 },
      { charId: 'pangu', star: 2, col: 1, row: 4 },
      { charId: 'izanagi', star: 2, col: 4, row: 3 },
      { charId: 'yutu', star: 2, col: 2, row: 0 },
      { charId: 'yutu', star: 2, col: 6, row: 0 },
    ],
  },
  {
    index: 13,
    stageLabel: '5-2',
    stageNum: 5,
    title: '终焉 · 王座',
    subtitle: '三星王座 + 满层三星天师',
    units: [
      { charId: 'throne', star: 3, col: 4, row: 4 },
      { charId: 'izanagi', star: 3, col: 4, row: 3 },
      { charId: 'tianshi', star: 3, col: 4, row: 2, growthStacks: 10 },
      { charId: 'wukong', star: 2, col: 2, row: 3 },
      { charId: 'wukong', star: 2, col: 6, row: 3 },
      { charId: 'yutu', star: 2, col: 1, row: 0 },
      { charId: 'yutu', star: 2, col: 7, row: 0 },
    ],
  },
  {
    index: 14,
    stageLabel: '5-3',
    stageNum: 5,
    title: '衡天 · 四极',
    subtitle: '一费四将与盘古天师全三星决战',
    units: [
      { charId: 'throne', star: 3, col: 3, row: 4 },
      { charId: 'wukong', star: 3, col: 5, row: 4 },
      { charId: 'pangu', star: 3, col: 4, row: 2 },
      { charId: 'izanagi', star: 3, col: 4, row: 3 },
      { charId: 'tianshi', star: 3, col: 2, row: 2, growthStacks: 10 },
      { charId: 'yutu', star: 3, col: 4, row: 0 },
      { charId: 'izanagi', star: 2, col: 2, row: 3 },
    ],
  },
];
