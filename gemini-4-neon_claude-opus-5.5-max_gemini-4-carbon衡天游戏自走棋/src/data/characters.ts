import { BaseStats, CharacterDef, CostTier, StarLevel } from '../types/game';

export const STAR_MULTIPLIERS: Record<StarLevel, number> = {
  1: 1.0,
  2: 1.8,
  3: 3.24,
};

export const COST_META: Record<
  CostTier,
  {
    label: string;
    frameName: string;
    borderTop: string;
    borderMid: string;
    borderBottom: string;
    badgeBg: string;
    badgeText: string;
    glow: string;
  }
> = {
  1: {
    label: '1 费',
    frameName: '淡银',
    borderTop: '#eef3f8',
    borderMid: '#c4cdd8',
    borderBottom: '#7e8a99',
    badgeBg: '#27313d',
    badgeText: '#e6edf5',
    glow: 'rgba(205, 218, 232, 0.42)',
  },
  2: {
    label: '2 费',
    frameName: '青玉',
    borderTop: '#a6e3c8',
    borderMid: '#4c9c7d',
    borderBottom: '#265342',
    badgeBg: '#183329',
    badgeText: '#b5ebd2',
    glow: 'rgba(92, 184, 145, 0.35)',
  },
  3: {
    label: '3 费',
    frameName: '沧蓝',
    borderTop: '#a8d3ff',
    borderMid: '#4682c4',
    borderBottom: '#214268',
    badgeBg: '#16293f',
    badgeText: '#b8dcff',
    glow: 'rgba(84, 150, 224, 0.35)',
  },
  4: {
    label: '4 费',
    frameName: '紫晶',
    borderTop: '#e0b8ff',
    borderMid: '#8c56b8',
    borderBottom: '#43245e',
    badgeBg: '#291738',
    badgeText: '#e6c7ff',
    glow: 'rgba(155, 98, 204, 0.35)',
  },
  5: {
    label: '5 费',
    frameName: '流金',
    borderTop: '#ffe7a6',
    borderMid: '#d49a3a',
    borderBottom: '#6e4912',
    badgeBg: '#36240a',
    badgeText: '#ffecb8',
    glow: 'rgba(226, 168, 66, 0.38)',
  },
  6: {
    label: '6 费',
    frameName: '绯曜',
    borderTop: '#ffb8c2',
    borderMid: '#c24d60',
    borderBottom: '#5e1e29',
    badgeBg: '#341319',
    badgeText: '#ffc9d0',
    glow: 'rgba(208, 86, 108, 0.35)',
  },
  7: {
    label: '7 费',
    frameName: '虹极',
    borderTop: '#d7f4ff',
    borderMid: '#7cb5d6',
    borderBottom: '#4c5f8a',
    badgeBg: '#1c263b',
    badgeText: '#dcf6ff',
    glow: 'rgba(142, 204, 238, 0.4)',
  },
  10: {
    label: '10 费',
    frameName: '衡天·至极',
    borderTop: '#fff4d6',
    borderMid: '#e8b95c',
    borderBottom: '#8f4f2a',
    badgeBg: '#3a2214',
    badgeText: '#fff2cc',
    glow: 'rgba(245, 198, 104, 0.5)',
  },
};

const WIP_THEME = (cost: CostTier, roleTag: string) => {
  const m = COST_META[cost];
  return {
    accent: m.borderMid,
    accentBright: m.borderTop,
    accentDark: m.borderBottom,
    secondary: m.badgeText,
    glow: m.glow,
    innerBorder: m.borderMid,
    manaFill: ['#3a7bd5', '#68b2ff'] as [string, string],
    motif: 'default' as const,
    roleTag,
    resourceLabel: '法力值',
  };
};

export function scaleStats(stats1: BaseStats, star: StarLevel): BaseStats {
  const mult = STAR_MULTIPLIERS[star];
  return {
    hp: Math.round(stats1.hp * mult),
    atk: Math.round(stats1.atk * mult),
    ap: stats1.ap,
    armor: stats1.armor,
    mr: stats1.mr,
    mana: stats1.mana,
    range: stats1.range,
    as: stats1.as,
    ms: stats1.ms,
  };
}

export function calcMitigatedDamage(rawDamage: number, resist: number): number {
  const safeResist = Math.max(0, resist);
  return Math.max(1, Math.round((rawDamage * 100) / (100 + safeResist)));
}

export function calcDamageReductionPct(resist: number): number {
  const safeResist = Math.max(0, resist);
  return (safeResist / (100 + safeResist)) * 100;
}

// 1-cost exact skill calculations (strictly matching 1_2费角色数值与技能设定书.md)
export function getWukongSlamRaw(star: StarLevel, atk: number): number {
  const table = {
    1: { flat: 60, ratio: 1.3 },
    2: { flat: 100, ratio: 1.45 },
    3: { flat: 165, ratio: 1.65 },
  }[star];
  return Math.round(table.flat + atk * table.ratio);
}

export function getWukongCloneStats() {
  // 3★ Wukong: HP 2009 / ATK 175 / Armor 28 / MR 20 -> 1/10 = 201 / 18 / 3 / 2
  return {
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
}

export function getThronePunchRaw(maxHp: number, bonusAsPct = 0): number {
  return Math.round(maxHp * 0.06 + Math.max(0, bonusAsPct));
}

export function getThroneCannonRaw(maxHp: number, ap = 0): number {
  return Math.round(maxHp * 0.08 + ap);
}

export function getIzanagiSkill(star: StarLevel, ap = 0): { magicDmg: number; heal: number } {
  const table = {
    1: { magicDmg: 75, heal: 90 },
    2: { magicDmg: 135, heal: 160 },
    3: { magicDmg: 245, heal: 290 },
  }[star];
  return {
    magicDmg: Math.round(table.magicDmg + ap),
    heal: Math.round(table.heal + ap),
  };
}

export function getYutuRageParams(star: StarLevel, baseAtk: number) {
  const table = {
    1: { flat: 40, ratio: 1.0, rageSec: 3, rageMult: 1.15 },
    2: { flat: 75, ratio: 1.1, rageSec: 5, rageMult: 1.3 },
    3: { flat: 120, ratio: 1.2, rageSec: 7, rageMult: 1.6 },
  }[star];
  const ragedAtk = Math.round(baseAtk * table.rageMult);
  const punchRaw = Math.round(table.flat + ragedAtk * table.ratio);
  return { ...table, ragedAtk, punchRaw };
}

export const CHARACTERS: CharacterDef[] = [
  // =========================================================================
  // 1 费 (4人 · 完全实装并投入商店与战场)
  // =========================================================================
  {
    id: 'wukong',
    name: '孙悟空',
    origin: '《西游记》',
    cost: 1,
    status: 'complete',
    tier: '⊙弱化弱爆城〔推〕（保底屋级）',
    weaponId: 'w_jgb',
    weaponNote: '如意金箍棒（已剥离待做装备）',
    stats1: { hp: 620, atk: 54, ap: 0, armor: 28, mr: 20, mana: 80, range: 2, as: 0.75, ms: 1.5 },
    skillName: '定海重砸（主动）',
    skillText: '满蓝（0/80，每次普攻回蓝 +10）后，挥动如意金箍棒重重砸向当前目标，造成物理伤害。',
    skillDamageType: 'physical',
    skillTiers: {
      1: { dmgFlat: 60, atkRatio: 1.3 },
      2: { dmgFlat: 100, atkRatio: 1.45 },
      3: { dmgFlat: 165, atkRatio: 1.65 },
    },
    skillRows: [
      { label: '伤害公式', values: ['60 + 130% 攻', '100 + 145% 攻', '165 + 165% 攻'] },
      { label: '原始物理伤害', values: ['130', '241', '454'], note: '按对应星级攻击力结算' },
      { label: '法力消耗', values: ['80', '80', '80'], note: '每次普攻回蓝 +10' },
    ],
    passive3Name: '毫毛分身（3★解锁常驻被动）',
    passive3Text:
      '升至 3★ 后解锁：阵亡时拔下一根猴毛，在原地化作 3 个小悟空分身；每个分身拥有本体 1/10 的基础数值（生命 201 / 攻击 18 / 护甲 3 / 魔抗 2），且完整继承本体原有装备。',
    theme: {
      accent: '#e09b32',
      accentBright: '#ffd278',
      accentDark: '#784612',
      secondary: '#c84b36',
      glow: 'rgba(232, 165, 58, 0.45)',
      innerBorder: '#d99a38',
      manaFill: ['#2f77c9', '#6ab7ff'],
      motif: 'cloud',
      portrait: './images/card_wukong.jpg',
      altPortrait: './images/card_wukong_clone.jpg',
      head: { cx: 0.5, cy: 0.33, size: 0.5 },
      altHead: { cx: 0.555, cy: 0.42, size: 0.5 },
      portraitFocusY: 0.34,
      roleTag: '中距战士 · 物理爆发',
      resourceLabel: '法力值',
      costFrameStyle: 'silver',
    },
  },
  {
    id: 'throne',
    name: '至高王座',
    origin: '《斩！赤红之瞳》',
    cost: 1,
    status: 'complete',
    tier: '⊙城▽〔实〕（弱爆城）',
    weaponId: 'w_throne',
    weaponNote: '帝具「至高王座」（已剥离待做装备）',
    stats1: { hp: 720, atk: 0, ap: 0, armor: 36, mr: 32, mana: 0, range: 3, as: 0.5, ms: 1.0 },
    asLocked: true,
    rangeNote: '近战拳击 1 格 / 远程炮击 3 格（交替攻击）',
    skillName: '重装双态·血量转化（常驻被动 · 无主动技能）',
    skillText:
      '无主动技能（无蓝条），攻击速度恒定 0.50 次/秒，移速 1.0 格/秒。基础攻击力为 0，所有输出改为按最大生命值结算：普攻在「近战拳击（1格）」与「远程炮击（3格）」间交替。拳击造成 6% 最大生命值伤害，且所有额外攻速转化为拳击附加伤害（每 +1% 额外攻速 +1 伤害）；炮击造成 8% 最大生命值伤害 + 100% 法术强度。',
    skillDamageType: 'hybrid',
    altTiers: {
      1: { punchHpRatio: 0.06, cannonHpRatio: 0.08 },
      2: { punchHpRatio: 0.06, cannonHpRatio: 0.08 },
      3: { punchHpRatio: 0.06, cannonHpRatio: 0.08 },
    },
    skillRows: [
      { label: '近战拳击（1格）', values: ['43', '78', '140'], note: '6% 最大生命值 · 物理（+1/1%额外攻速）' },
      { label: '远程炮击（3格）', values: ['58', '104', '187'], note: '8% 最大生命值 + 100% 法强 · 魔法' },
      { label: '攻击间隔', values: ['2.0 秒', '2.0 秒', '2.0 秒'], note: '攻速恒定 0.50 次/秒' },
    ],
    theme: {
      accent: '#c78748',
      accentBright: '#f2c185',
      accentDark: '#5e371a',
      secondary: '#c93c3c',
      glow: 'rgba(209, 98, 70, 0.42)',
      innerBorder: '#b87f47',
      manaFill: ['#9e6530', '#d9483b'],
      motif: 'mech',
      portrait: './images/card_throne.jpg',
      head: { cx: 0.565, cy: 0.245, size: 0.46 },
      portraitFocusY: 0.32,
      roleTag: '重装坦克 · 无蓝双态',
      resourceLabel: '无蓝条 · 双态切换',
      costFrameStyle: 'silver',
    },
  },
  {
    id: 'izanagi',
    name: '伊邪那岐',
    origin: '日本神话合集',
    cost: 1,
    status: 'complete',
    tier: '⊙国▽～国○〔实〕（保底城☆）',
    weaponId: null,
    stats1: { hp: 560, atk: 45, ap: 0, armor: 22, mr: 28, mana: 90, range: 3, as: 0.65, ms: 1.5 },
    skillName: '天沼矛·禊祓潮汐（主动）',
    skillText:
      '取材自日本神话「国生み」与「禊祓」：满蓝（0/90，每次普攻 +10）后，引动神潮冲击目标及其周围 1 格内所有敌人，造成魔法伤害；同时净化并治疗自身与周围 1 格内生命值最低的 1 名友军。',
    skillDamageType: 'magic',
    skillTiers: {
      1: { magicDmg: 75, heal: 90 },
      2: { magicDmg: 135, heal: 160 },
      3: { magicDmg: 245, heal: 290 },
    },
    skillRows: [
      { label: '神潮法伤（1格AOE）', values: ['75', '135', '245'], note: '+100% 法术强度' },
      { label: '禊祓治疗（自身+友）', values: ['90', '160', '290'], note: '+100% 法强 · 同步净化负面效果' },
      { label: '法力消耗', values: ['90', '90', '90'], note: '每次普攻回蓝 +10' },
    ],
    theme: {
      accent: '#3faea8',
      accentBright: '#9be8e2',
      accentDark: '#1b5755',
      secondary: '#e3f4f2',
      glow: 'rgba(72, 194, 188, 0.42)',
      innerBorder: '#4ab5af',
      manaFill: ['#237a8c', '#5fe0d8'],
      motif: 'tide',
      portrait: './images/card_izanagi.jpg',
      head: { cx: 0.6, cy: 0.3, size: 0.46 },
      portraitFocusY: 0.28,
      roleTag: '远程神术 · 群伤治疗',
      resourceLabel: '法力值',
      costFrameStyle: 'silver',
    },
  },
  {
    id: 'yutu',
    name: '御兔',
    origin: '《非人学园》',
    cost: 1,
    status: 'complete',
    tier: '⊙国△〔实〕（强爆国）',
    weaponId: null,
    stats1: { hp: 550, atk: 52, ap: 0, armor: 20, mr: 20, mana: 150, range: 4, as: 0.75, ms: 1.5 },
    rangeNote: '常态 4 格（变身近战 1 格，结束跳回 4 格）',
    skillName: '玩偶狂暴·怒拳冲击',
    skillText:
      '唯一技能·双形态切换：常态 4 格远程扔胡萝卜普攻（统一每次回蓝 +10，上限 150）；满蓝后朝距离自己最近的敌人打出一拳并进入近战怒气形态（基础数值按星级 ×1.15 / ×1.30 / ×1.60）；怒气耗尽后解除变身，向后跳回约 4 格后排。',
    skillDamageType: 'physical',
    skillTiers: {
      1: { dmgFlat: 40, atkRatio: 1.0, rageSec: 3, rageMult: 1.15 },
      2: { dmgFlat: 75, atkRatio: 1.1, rageSec: 5, rageMult: 1.3 },
      3: { dmgFlat: 120, atkRatio: 1.2, rageSec: 7, rageMult: 1.6 },
    },
    skillRows: [
      { label: '怒气数值倍率', values: ['×1.15', '×1.30', '×1.60'], note: '变身期间基础数值全面提升' },
      { label: '怒拳公式', values: ['40 + 100% 攻', '75 + 110% 攻', '120 + 120% 攻'], note: '按怒气后攻击力折算' },
      { label: '怒拳物理伤害', values: ['100', '209', '443'], note: '突进至最近敌人轰击' },
      { label: '怒气持续时间', values: ['3 秒', '5 秒', '7 秒'], note: '结束后后跳约 4 格回后排' },
    ],
    theme: {
      accent: '#ed853b',
      accentBright: '#ffc288',
      accentDark: '#7d3710',
      secondary: '#e87990',
      glow: 'rgba(242, 136, 68, 0.44)',
      innerBorder: '#e28852',
      manaFill: ['#3b75c9', '#f28c38'],
      motif: 'plush',
      portrait: './images/card_yutu.jpg',
      altPortrait: './images/card_yutu_rage.jpg',
      head: { cx: 0.565, cy: 0.42, size: 0.5 },
      altHead: { cx: 0.52, cy: 0.31, size: 0.52 },
      portraitFocusY: 0.35,
      roleTag: '双形态 · 远程转狂暴',
      resourceLabel: '法力值 / 怒气槽',
      costFrameStyle: 'silver',
    },
  },

  // =========================================================================
  // 2 费 (6人 · 半成品保留，含完整技能数据，暂不上战场)
  // =========================================================================
  {
    id: 'pangu',
    name: '盘古',
    origin: '中国神话合集',
    cost: 2,
    status: 'skill_ready',
    tier: '⊙星△（强爆行星·开辟演义）',
    weaponId: 'w_axe_pangu',
    weaponNote: '开天斧凿 / 石斧铁椎（已剥离）',
    stats1: { hp: 760, atk: 64, ap: 0, armor: 36, mr: 25, mana: 90, range: 1, as: 0.65, ms: 1.5 },
    skillName: '开天辟地·遥斩（主动）',
    skillText:
      '满蓝（0/90，每次普攻 +10）后，暂时免疫所有控制与负面效果，同时向距离自己最远的敌人挥动开天斧，造成远程物理重击。',
    skillDamageType: 'physical',
    skillTiers: {
      1: { dmgFlat: 85, atkRatio: 1.4, immuneSec: 2.0 },
      2: { dmgFlat: 145, atkRatio: 1.55, immuneSec: 2.5 },
      3: { dmgFlat: 240, atkRatio: 1.75, immuneSec: 3.0 },
    },
    skillRows: [
      { label: '物理伤害', values: ['175 (85+140%)', '323 (145+155%)', '602 (240+175%)'] },
      { label: '免控时长', values: ['2.0 秒', '2.5 秒', '3.0 秒'] },
    ],
    theme: WIP_THEME(2, '近战重装 · 暂未实装'),
  },
  {
    id: 'tianshi',
    name: '天师',
    origin: '《每天只比昨天强万分之一》',
    cost: 2,
    status: 'skill_ready',
    tier: '⊙星☆〔推〕（打爆木星）',
    weaponId: null,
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
    skillRows: [
      { label: '同化读条', values: ['3.0 秒', '2.5 秒', '2.0 秒'] },
      { label: '每秒伤害', values: ['25', '45', '80'] },
      { label: '未同化额外伤害', values: ['50', '90', '160'] },
    ],
    theme: WIP_THEME(2, '成长战士 · 暂未实装'),
  },
  {
    id: 'starkiller',
    name: '弑星者基地',
    origin: '《星球大战》',
    cost: 2,
    status: 'skill_ready',
    tier: '⊙恒▽〔下〕（弱爆恒星）',
    weaponId: null,
    stats1: { hp: 780, atk: 52, ap: 0, armor: 38, mr: 25, mana: 120, range: 5, as: 0.6, ms: 1.5 },
    skillName: '恒星汲取·超空间齐射（主动）',
    skillText:
      '取材自定级档案「吸干恒星、一发分光束摧毁多颗行星并点燃核心」：满蓝（0/120，每次普攻 +10）后，向距离最远的 3 名敌人齐射超空间光束，造成魔法伤害并附加 4 秒「星核灼烧」（每秒造成 2% 最大生命值真实伤害并重伤减疗 33%）。',
    skillDamageType: 'magic',
    skillTiers: {
      1: { beamDmg: 90, targets: 3, burnSec: 4 },
      2: { beamDmg: 160, targets: 3, burnSec: 4 },
      3: { beamDmg: 290, targets: 3, burnSec: 4 },
    },
    skillRows: [
      { label: '光束法伤 (×3目标)', values: ['90', '160', '290'], note: '+100% 法术强度' },
      { label: '星核灼烧', values: ['4 秒', '4 秒', '4 秒'], note: '2%最大HP真伤/秒 + 重伤33%' },
    ],
    theme: WIP_THEME(2, '超远炮台 · 暂未实装'),
  },
  {
    id: 'ra',
    name: '拉',
    origin: '埃及神话合集',
    cost: 2,
    status: 'skill_ready',
    tier: '⊙恒▽以上〔实〕（保底星○）',
    weaponId: null,
    stats1: { hp: 660, atk: 55, ap: 0, armor: 24, mr: 34, mana: 80, range: 4, as: 0.7, ms: 1.5 },
    skillName: '日轮三相·拉之眼（主动）',
    skillText:
      '取材自定级档案「一日三态（晨凯布利/午拉/暮阿图姆）、睁眼为光闭眼为暗、拉之眼」：满蓝（0/80，每次普攻 +10）后对目标及周围 1 格降下日轮魔法伤害，并按晨→午→暮依次切换效果：晨获 4 秒护盾；午伤害 +30% 并致盲 1.5 秒；暮削减命中者 10% 双抗 3 秒。',
    skillDamageType: 'magic',
    skillTiers: {
      1: { sunDmg: 105, shield: 120 },
      2: { sunDmg: 190, shield: 215 },
      3: { sunDmg: 340, shield: 385 },
    },
    skillRows: [
      { label: '日轮法伤 (1格)', values: ['105', '190', '340'], note: '+100% 法强' },
      { label: '晨态护盾 (4秒)', values: ['120', '215', '385'] },
    ],
    theme: WIP_THEME(2, '远程法师 · 暂未实装'),
  },
  {
    id: 'odin',
    name: '奥丁',
    origin: '北欧神话合集',
    cost: 2,
    status: 'skill_ready',
    tier: '⊙恒○以上〔下〕（造太阳）',
    weaponId: null,
    stats1: { hp: 690, atk: 60, ap: 0, armor: 28, mr: 32, mana: 90, range: 3, as: 0.7, ms: 1.5 },
    skillName: '诸神之父·星眸咒歌（主动）',
    skillText:
      '取材自定级档案「投掷夏基之眼化星、《至高者之言》咒歌」：满蓝（0/90，每次普攻 +10）后降下星辰冲击，对目标及周围 1 格造成魔法伤害并降低其 25% 攻速 1.5 秒；同时使自身与相邻友军攻速提升 15%，持续 4 秒。',
    skillDamageType: 'magic',
    skillRows: [
      { label: '星辰法伤 (1格)', values: ['95', '170', '305'], note: '+100% 法强' },
      { label: '攻速影响', values: ['敌-25% / 友+15%', '敌-25% / 友+15%', '敌-25% / 友+15%'], note: '减敌1.5秒 · 增友4秒' },
    ],
    theme: WIP_THEME(2, '中远辅助 · 暂未实装'),
  },
  {
    id: 'whitequeen',
    name: '白之女王',
    origin: '《未踏召唤·鲜血印记》',
    cost: 2,
    status: 'skill_ready',
    tier: '⊙超恒星过渡〔下〕（约10^44 J）',
    weaponId: 'w_true_sword',
    weaponNote: '真实之剑（已剥离）',
    stats1: { hp: 670, atk: 66, ap: 0, armor: 24, mr: 30, mana: 75, range: 2, as: 0.8, ms: 1.5 },
    skillName: '真实之剑·纯白之茧（主动）',
    skillText:
      '取材自定级档案「战装真实之剑、极强防御之茧」：满蓝（0/75，每次普攻 +10）后展开「茧」护盾持续 3 秒，随后以真实之剑斩击当前目标，造成物理伤害。',
    skillDamageType: 'physical',
    skillRows: [
      { label: '纯白之茧护盾', values: ['130', '235', '420'], note: '+100% 法强 · 持续3秒' },
      { label: '斩击物理伤害', values: ['171 (85+130%)', '317 (145+145%)', '577 (235+160%)'] },
    ],
    theme: WIP_THEME(2, '中距剑士 · 暂未实装'),
  },

  // =========================================================================
  // 3 费 (5人 · 半成品保留，含技能文本，暂不上战场)
  // =========================================================================
  {
    id: 'nuwa',
    name: '女娲',
    origin: '中国神话合集',
    cost: 3,
    status: 'skill_ready',
    tier: '⊙弱化弱恒星系〔下〕（列子）',
    weaponId: 'w_nuwa_items',
    stats1: { hp: 830, atk: 62, ap: 0, armor: 32, mr: 38, mana: 100, range: 4, as: 0.68, ms: 1.5 },
    skillName: '五色补天·造人立极（主动）',
    skillText:
      '取材自定级档案「炼五色石补天、抟黄土造人」：满蓝（0/100，每次普攻 +10）后，为血量最低的 2 名友军施加 4 秒护盾并回复生命，同时在身前凝聚 1 个继承女娲 40% 生命与 100% 双抗的黄土傀儡协助抗伤。',
    skillRows: [
      { label: '护盾 (2名友军)', values: ['160', '285', '515'], note: '持续 4 秒' },
      { label: '治疗 (2名友军)', values: ['110', '200', '360'], note: '+100% 法强 · 召唤黄土傀儡' },
    ],
    theme: WIP_THEME(3, '召唤辅助 · 暂未实装'),
  },
  {
    id: 'ahuramazda',
    name: '奥尔马兹德',
    origin: '祆教经典合集',
    cost: 3,
    status: 'skill_ready',
    tier: '⊙弱化弱恒星系〔下〕（保底陆△）',
    weaponId: null,
    stats1: { hp: 880, atk: 64, ap: 0, armor: 36, mr: 40, mana: 100, range: 4, as: 0.68, ms: 1.5 },
    skillName: '无尽之光·真言镇厄（主动）',
    skillText:
      '取材自定级档案「诵《阿胡纳瓦尔》使恶灵昏沉、无尽之光与熔流清洗」：满蓝（0/100，每次普攻 +10）后降下光辉熔流，对目标及周围 1 格造成魔法伤害并眩晕 1.5 秒，同时使其 3 秒内输出降低 15%。',
    skillDamageType: 'magic',
    skillRows: [
      { label: '熔流法伤 (1格)', values: ['125', '225', '405'], note: '+100% 法强 · 眩晕1.5秒 · 减输出15%' },
    ],
    theme: WIP_THEME(3, '控制法师 · 暂未实装'),
  },
  {
    id: 'zeus',
    name: '宙斯',
    origin: '希腊神话合集',
    cost: 3,
    status: 'skill_ready',
    tier: '⊙弱化弱恒星系〔推〕（神谱）',
    weaponId: 'w_thunder',
    stats1: { hp: 800, atk: 70, ap: 0, armor: 30, mr: 36, mana: 90, range: 4, as: 0.75, ms: 1.5 },
    skillName: '库克罗普斯·万钧雷霆（主动）',
    skillText:
      '取材自定级档案「库克罗普斯所造雷霆、全地沸腾之雷火」：满蓝（0/90，每次普攻 +10）后轰击目标并弹射 3 次（重复命中伤害减半），造成魔法伤害并在落点留下 2 秒每秒造成持续法伤的沸腾焦土。',
    skillDamageType: 'magic',
    skillRows: [
      { label: '单次雷击法伤', values: ['115', '205', '370'], note: '+100% 法强 · 弹射 3 次' },
      { label: '沸腾焦土/秒', values: ['25', '45', '80'], note: '持续 2 秒' },
    ],
    theme: WIP_THEME(3, '雷电法师 · 暂未实装'),
  },
  {
    id: 'shiva',
    name: '湿婆',
    origin: '印度神话合集',
    cost: 3,
    status: 'skill_ready',
    tier: '⊙强化系△〔下〕（保底国○）',
    weaponId: 'w_pashupata',
    stats1: { hp: 920, atk: 76, ap: 0, armor: 42, mr: 38, mana: 85, range: 2, as: 0.78, ms: 1.5 },
    skillName: '第三只眼·焚世劫炎（主动）',
    skillText:
      '取材自定级档案「第三只眼瞬焚雪山、青颈吞毒毫发无伤」：满蓝（0/85，每次普攻 +10）后净化自身负面效果并睁开第三只眼，对目标及周围 1 格造成魔法伤害，附带 3 秒破甲 25% 与重伤减疗 33%。',
    skillDamageType: 'magic',
    skillRows: [
      { label: '劫炎法伤 (1格)', values: ['213 (110+135%)', '401 (195+150%)', '758 (340+170%)'], note: '破甲25% + 重伤33% (3秒)' },
    ],
    theme: WIP_THEME(3, '中距破甲 · 暂未实装'),
  },
  {
    id: 'vishnu',
    name: '毗湿奴',
    origin: '印度神话合集',
    cost: 3,
    status: 'skill_ready',
    tier: '⊙团▽〔下〕（弱爆星团）',
    weaponId: null,
    stats1: { hp: 960, atk: 72, ap: 0, armor: 44, mr: 42, mana: 100, range: 1, as: 0.7, ms: 1.5 },
    skillName: '托世护持·妙见金轮（主动）',
    skillText:
      '取材自定级档案「司护持、野猪与黑天托举大地、妙见轮」：满蓝（0/100，每次普攻 +10）后为自身与周围 1 格友军提供 4 秒护盾及双抗加成，同时妙见轮环绕自身 4 秒，每秒对周围 1 格敌人造成魔法伤害。',
    skillDamageType: 'magic',
    skillRows: [
      { label: '友军护盾 (4秒)', values: ['180', '320', '575'], note: '+100% 法强' },
      { label: '双抗加成', values: ['+15', '+20', '+30'], note: '持续 4 秒' },
      { label: '金轮法伤/秒', values: ['45', '80', '145'], note: '周围 1 格 · 4 秒' },
    ],
    theme: WIP_THEME(3, '近战守护 · 暂未实装'),
  },

  // =========================================================================
  // 4 费 (8人 · 仅基础数值半成品)
  // =========================================================================
  {
    id: 'god',
    name: '上帝',
    origin: '圣经与基督教教义',
    cost: 4,
    status: 'stats_only',
    tier: '⊙宇○〔下〕（掌控式）',
    weaponId: null,
    stats1: { hp: 1080, atk: 74, ap: 0, armor: 42, mr: 48, mana: 110, range: 4, as: 0.7, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },
  {
    id: 'downstreamers',
    name: '下游者',
    origin: '《流形》三部曲',
    cost: 4,
    status: 'stats_only',
    tier: '⊙宇○〔下〕（需时·触发式）',
    weaponId: null,
    stats1: { hp: 1000, atk: 75, ap: 0, armor: 38, mr: 45, mana: 100, range: 4, as: 0.72, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },
  {
    id: 'giantwisdom',
    name: '巨型智慧',
    origin: '《自指引擎》',
    cost: 4,
    status: 'stats_only',
    tier: '⊙宇○〔下〕（掌控式）',
    weaponId: null,
    stats1: { hp: 1040, atk: 72, ap: 0, armor: 40, mr: 46, mana: 100, range: 5, as: 0.68, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },
  {
    id: 'infinitygems',
    name: '无限宝石',
    origin: '漫威漫画',
    cost: 4,
    status: 'stats_only',
    tier: '⊙宇○〔实〕（掌控式）',
    weaponId: 'w_gems',
    stats1: { hp: 960, atk: 82, ap: 0, armor: 35, mr: 42, mana: 120, range: 4, as: 0.75, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },
  {
    id: 'yuanshi',
    name: '元始天尊',
    origin: '道教经典合集',
    cost: 4,
    status: 'stats_only',
    tier: '不落档估算（开图天地成形）',
    weaponId: 'w_yuanshi',
    stats1: { hp: 1100, atk: 78, ap: 0, armor: 45, mr: 48, mana: 110, range: 4, as: 0.7, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },
  {
    id: 'guchensha',
    name: '古尘沙',
    origin: '《龙符》',
    cost: 4,
    status: 'stats_only',
    tier: '⊙宇△〔实〕· 元·多',
    weaponId: 'w_seal',
    stats1: { hp: 1160, atk: 88, ap: 0, armor: 50, mr: 46, mana: 100, range: 2, as: 0.78, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },
  {
    id: 'futan',
    name: '弗坦',
    origin: '《诡秘地海》',
    cost: 4,
    status: 'stats_only',
    tier: '⊙宇△〔下〕（元·多）',
    weaponId: null,
    stats1: { hp: 1120, atk: 84, ap: 0, armor: 46, mr: 46, mana: 100, range: 3, as: 0.74, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },
  {
    id: 'linqiye',
    name: '林七夜',
    origin: '《我在精神病院学斩神》',
    cost: 4,
    status: 'stats_only',
    tier: '⊙宇△下段〔实〕（保底宇○）',
    weaponId: 'w_asylum',
    stats1: { hp: 980, atk: 88, ap: 0, armor: 36, mr: 40, mana: 80, range: 2, as: 0.82, ms: 1.5 },
    theme: WIP_THEME(4, '半成品 · 技能待补全'),
  },

  // =========================================================================
  // 5 费 (6人 · 仅基础数值半成品)
  // =========================================================================
  {
    id: 'luofeng',
    name: '罗峰',
    origin: '《吞噬星空》',
    cost: 5,
    status: 'stats_only',
    tier: '⊙宇◆〔下〕（掌控式·创造）',
    weaponId: 'w_star_tower',
    stats1: { hp: 1300, atk: 94, ap: 0, armor: 52, mr: 52, mana: 110, range: 3, as: 0.8, ms: 1.5 },
    theme: WIP_THEME(5, '半成品 · 技能待补全'),
  },
  {
    id: 'zhangyan',
    name: '张衍',
    origin: '《大道争锋》',
    cost: 5,
    status: 'stats_only',
    tier: '⊙宇◆〔下〕（执掌大道）',
    weaponId: null,
    stats1: { hp: 1240, atk: 96, ap: 0, armor: 48, mr: 50, mana: 95, range: 2, as: 0.8, ms: 1.5 },
    theme: WIP_THEME(5, '半成品 · 技能待补全'),
  },
  {
    id: 'xuqing',
    name: '许青',
    origin: '《光阴之外》',
    cost: 5,
    status: 'stats_only',
    tier: '⊙宇◆〔推〕（保底宇△）',
    weaponId: null,
    stats1: { hp: 1180, atk: 95, ap: 0, armor: 44, mr: 48, mana: 85, range: 2, as: 0.85, ms: 1.5 },
    theme: WIP_THEME(5, '半成品 · 技能待补全'),
  },
  {
    id: 'coffinlord',
    name: '三世铜棺之主',
    origin: '《遮天》三部曲',
    cost: 5,
    status: 'stats_only',
    tier: '⊙宇◆〔实〕（极宇宙）',
    weaponId: 'w_coffin',
    stats1: { hp: 1380, atk: 86, ap: 0, armor: 56, mr: 56, mana: 120, range: 3, as: 0.68, ms: 1.5 },
    theme: WIP_THEME(5, '半成品 · 技能待补全'),
  },
  {
    id: 'luya',
    name: '陆压',
    origin: '《西游往生录》',
    cost: 5,
    status: 'stats_only',
    tier: '⊙宇☆〔实〕（超宇宙级）',
    weaponId: 'w_blade',
    stats1: { hp: 1180, atk: 98, ap: 0, armor: 42, mr: 46, mana: 90, range: 5, as: 0.82, ms: 1.5 },
    theme: WIP_THEME(5, '半成品 · 技能待补全'),
  },
  {
    id: 'vairocana',
    name: '毘卢遮那佛',
    origin: '《华严经》等',
    cost: 5,
    status: 'stats_only',
    tier: '⊙广·塔〔推〕（幂塔段）',
    weaponId: 'w_lotus',
    stats1: { hp: 1340, atk: 82, ap: 0, armor: 50, mr: 56, mana: 115, range: 6, as: 0.7, ms: 1.5 },
    theme: WIP_THEME(5, '半成品 · 技能待补全'),
  },

  // =========================================================================
  // 6 费 (6人 · 仅基础数值半成品)
  // =========================================================================
  {
    id: 'linfei',
    name: '林飞',
    origin: '《都市之我活了万万年》',
    cost: 6,
    status: 'stats_only',
    tier: '⊙外·门（ℵ₀）〔实〕',
    weaponId: null,
    stats1: { hp: 1480, atk: 108, ap: 0, armor: 54, mr: 54, mana: 100, range: 2, as: 0.82, ms: 1.5 },
    theme: WIP_THEME(6, '半成品 · 技能待补全'),
  },
  {
    id: 'jiangwuye',
    name: '江无夜',
    origin: '《我就是要横练》',
    cost: 6,
    status: 'stats_only',
    tier: '⊙外·门（ℵ₀）〔实〕',
    weaponId: null,
    stats1: { hp: 1620, atk: 112, ap: 0, armor: 62, mr: 60, mana: 100, range: 1, as: 0.78, ms: 1.5 },
    theme: WIP_THEME(6, '半成品 · 技能待补全'),
  },
  {
    id: 'snowgirl',
    name: '雪之少女',
    origin: '《绘之翼》',
    cost: 6,
    status: 'stats_only',
    tier: '⊙外·门（ℵ₀）〔下〕',
    weaponId: null,
    stats1: { hp: 1400, atk: 92, ap: 0, armor: 48, mr: 64, mana: 90, range: 4, as: 0.75, ms: 1.5 },
    theme: WIP_THEME(6, '半成品 · 技能待补全'),
  },
  {
    id: 'lufasu',
    name: '露法斯·玛法尔',
    origin: '《野生的最终BOSS出现了》',
    cost: 6,
    status: 'stats_only',
    tier: '⊙外·门（ℵ₀）〔下〕',
    weaponId: null,
    stats1: { hp: 1520, atk: 110, ap: 0, armor: 58, mr: 58, mana: 95, range: 2, as: 0.85, ms: 1.5 },
    theme: WIP_THEME(6, '半成品 · 技能待补全'),
  },
  {
    id: 'yogsothoth',
    name: '犹格·索托斯',
    origin: '克苏鲁神话原作',
    cost: 6,
    status: 'stats_only',
    tier: '未定级（位格 外·门〔推〕）',
    weaponId: 'w_silver_key',
    stats1: { hp: 1450, atk: 96, ap: 0, armor: 50, mr: 62, mana: 110, range: 6, as: 0.72, ms: 1.5 },
    theme: WIP_THEME(6, '半成品 · 技能待补全'),
  },
  {
    id: 'iamthatiam',
    name: '我就是我·至高神性',
    origin: '《法师：飞升》',
    cost: 6,
    status: 'stats_only',
    tier: '未定级（遍及造化·估算6费）',
    weaponId: null,
    stats1: { hp: 1500, atk: 94, ap: 0, armor: 52, mr: 64, mana: 120, range: 5, as: 0.7, ms: 1.5 },
    theme: WIP_THEME(6, '半成品 · 技能待补全'),
  },

  // =========================================================================
  // 7 费 (4人 · 仅基础数值半成品)
  // =========================================================================
  {
    id: 'stardevil',
    name: '星神',
    origin: '《高天之上》',
    cost: 7,
    status: 'stats_only',
    tier: '⊙外·三 起〔下〕（2^ℵ₀）',
    weaponId: null,
    stats1: { hp: 1720, atk: 112, ap: 0, armor: 60, mr: 66, mana: 110, range: 4, as: 0.78, ms: 1.5 },
    theme: WIP_THEME(7, '半成品 · 技能待补全'),
  },
  {
    id: 'suzhou',
    name: '苏昼',
    origin: '《怪物被杀就会死》',
    cost: 7,
    status: 'stats_only',
    tier: '⊙外·三 起〔下〕（保底外·门）',
    weaponId: null,
    stats1: { hp: 1840, atk: 124, ap: 0, armor: 66, mr: 64, mana: 90, range: 1, as: 0.85, ms: 1.5 },
    theme: WIP_THEME(7, '半成品 · 技能待补全'),
  },
  {
    id: 'whitelight',
    name: '白光·绝对',
    origin: '《白光》',
    cost: 7,
    status: 'stats_only',
    tier: '⊙外·三 起〔推〕（掌控式）',
    weaponId: null,
    stats1: { hp: 1860, atk: 104, ap: 0, armor: 68, mr: 72, mana: 115, range: 4, as: 0.72, ms: 1.5 },
    theme: WIP_THEME(7, '半成品 · 技能待补全'),
  },
  {
    id: 'aladia',
    name: '魔术王·阿拉迪亚',
    origin: '《自灯笼》',
    cost: 7,
    status: 'stats_only',
    tier: '⊙外·三〔推〕（能力下限）',
    weaponId: null,
    stats1: { hp: 1640, atk: 108, ap: 0, armor: 56, mr: 68, mana: 100, range: 5, as: 0.78, ms: 1.5 },
    theme: WIP_THEME(7, '半成品 · 技能待补全'),
  },

  // =========================================================================
  // 10 费 (2人 · 仅基础数值半成品)
  // =========================================================================
  {
    id: 'mozhe',
    name: '莫哲',
    origin: '《花园》系列',
    cost: 10,
    status: 'stats_only',
    tier: '⊙天·下 起〔下〕（不可达基数）',
    weaponId: null,
    stats1: { hp: 2080, atk: 138, ap: 0, armor: 72, mr: 76, mana: 120, range: 4, as: 0.82, ms: 1.5 },
    theme: WIP_THEME(10, '半成品 · 技能待补全'),
  },
  {
    id: 'tianrendasheng',
    name: '天人大圣',
    origin: '《走进修仙》',
    cost: 10,
    status: 'stats_only',
    tier: '⊙宇○〔实〕· 位格强不可达基数',
    weaponId: null,
    stats1: { hp: 2200, atk: 146, ap: 0, armor: 76, mr: 74, mana: 120, range: 3, as: 0.85, ms: 1.5 },
    theme: WIP_THEME(10, '半成品 · 技能待补全'),
  },
];

export const CHARACTER_MAP: Record<string, CharacterDef> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c])
);

export const ONE_COST_CHARACTERS: CharacterDef[] = CHARACTERS.filter((c) => c.cost === 1);
export const ALL_COST_TIERS: CostTier[] = [1, 2, 3, 4, 5, 6, 7, 10];
