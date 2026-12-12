import { EnemyPlacement, StarLevel, WaveDef } from '../types/game';

/**
 * 渐进式战术对手阵容（仅包含 4 张已实装的 1 费卡）
 * 棋盘高度 10 格（敌方半场 row 0..4，己方半场 row 5..9），宽度 12 格（col 0..11）。
 * 敌方前排通常在 row 3..4，中排 row 2，后排 row 0..1。
 */
export const STANDARD_WAVES: WaveDef[] = [
  // Stage 1: 入门试炼（熟悉四张1费卡）
  {
    stage: '1-1',
    stageNum: 1,
    roundInStage: 1,
    title: '初入衡天',
    subtitle: '单兵斥候 · 孙悟空（1★）',
    baseIncome: 3,
    enemies: [{ charId: 'wukong', star: 1, col: 5, row: 3 }],
  },
  {
    stage: '1-2',
    stageNum: 1,
    roundInStage: 2,
    title: '双态铁卫',
    subtitle: '重装与远程 · 王座 + 御兔',
    baseIncome: 4,
    enemies: [
      { charId: 'throne', star: 1, col: 5, row: 4 },
      { charId: 'yutu', star: 1, col: 8, row: 1 },
    ],
  },
  {
    stage: '1-3',
    stageNum: 1,
    roundInStage: 3,
    title: '潮生前哨',
    subtitle: '前排抗伤 + 神潮治疗',
    baseIncome: 4,
    enemies: [
      { charId: 'wukong', star: 1, col: 5, row: 4 },
      { charId: 'izanagi', star: 1, col: 5, row: 3 },
      { charId: 'yutu', star: 1, col: 9, row: 1 },
    ],
  },

  // Stage 2: 2★ 成型期
  {
    stage: '2-1',
    stageNum: 2,
    roundInStage: 1,
    title: '金棒破阵',
    subtitle: '2★ 孙悟空领衔冲锋',
    baseIncome: 5,
    enemies: [
      { charId: 'wukong', star: 2, col: 5, row: 4 },
      { charId: 'throne', star: 1, col: 7, row: 4 },
      { charId: 'izanagi', star: 1, col: 6, row: 3 },
    ],
  },
  {
    stage: '2-2',
    stageNum: 2,
    roundInStage: 2,
    title: '胡萝卜风暴',
    subtitle: '双御兔后排蓄怒突袭',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 2, col: 6, row: 4 },
      { charId: 'yutu', star: 1, col: 2, row: 1 },
      { charId: 'yutu', star: 1, col: 9, row: 1 },
      { charId: 'izanagi', star: 1, col: 6, row: 3 },
    ],
  },
  {
    stage: '2-3',
    stageNum: 2,
    roundInStage: 3,
    title: '禊祓双潮',
    subtitle: '双伊邪那岐紧凑互奶阵',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 2, col: 5, row: 4 },
      { charId: 'wukong', star: 1, col: 7, row: 4 },
      { charId: 'izanagi', star: 2, col: 5, row: 3 },
      { charId: 'izanagi', star: 1, col: 6, row: 3 },
    ],
  },

  // Stage 3: 多 2★ 战术博弈
  {
    stage: '3-1',
    stageNum: 3,
    roundInStage: 1,
    title: '帝国双壁',
    subtitle: '双 2★ 至高王座拳炮齐鸣',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 2, col: 4, row: 4 },
      { charId: 'throne', star: 2, col: 7, row: 4 },
      { charId: 'yutu', star: 2, col: 2, row: 1 },
      { charId: 'izanagi', star: 1, col: 6, row: 3 },
    ],
  },
  {
    stage: '3-2',
    stageNum: 3,
    roundInStage: 2,
    title: '四方齐鸣',
    subtitle: '全员 2★ 均衡标准阵',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 2, col: 5, row: 4 },
      { charId: 'wukong', star: 2, col: 7, row: 4 },
      { charId: 'izanagi', star: 2, col: 6, row: 3 },
      { charId: 'yutu', star: 2, col: 9, row: 1 },
      { charId: 'wukong', star: 1, col: 3, row: 3 },
    ],
  },
  {
    stage: '3-3',
    stageNum: 3,
    roundInStage: 3,
    title: '暴走玩偶团',
    subtitle: '双 2★ 御兔狂暴跳斩',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 2, col: 5, row: 4 },
      { charId: 'throne', star: 2, col: 6, row: 4 },
      { charId: 'izanagi', star: 2, col: 5, row: 3 },
      { charId: 'yutu', star: 2, col: 2, row: 1 },
      { charId: 'yutu', star: 2, col: 9, row: 1 },
    ],
  },

  // Stage 4: 3★ 强敌登台
  {
    stage: '4-1',
    stageNum: 4,
    roundInStage: 1,
    title: '齐天毫毛',
    subtitle: '3★ 孙悟空（解锁毫毛分身）',
    baseIncome: 5,
    enemies: [
      { charId: 'wukong', star: 3, col: 5, row: 4 },
      { charId: 'throne', star: 2, col: 7, row: 4 },
      { charId: 'izanagi', star: 2, col: 6, row: 3 },
      { charId: 'yutu', star: 2, col: 9, row: 1 },
    ],
  },
  {
    stage: '4-2',
    stageNum: 4,
    roundInStage: 2,
    title: '不朽王座',
    subtitle: '3★ 至高王座 + 双重神潮',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 3, col: 5, row: 4 },
      { charId: 'izanagi', star: 2, col: 4, row: 3 },
      { charId: 'izanagi', star: 2, col: 6, row: 3 },
      { charId: 'wukong', star: 2, col: 8, row: 4 },
      { charId: 'yutu', star: 2, col: 2, row: 1 },
    ],
  },
  {
    stage: '4-3',
    stageNum: 4,
    roundInStage: 3,
    title: '怒拳天降',
    subtitle: '3★ 御兔 7秒狂暴（×1.60）',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 2, col: 4, row: 4 },
      { charId: 'throne', star: 2, col: 7, row: 4 },
      { charId: 'wukong', star: 2, col: 5, row: 3 },
      { charId: 'izanagi', star: 2, col: 6, row: 3 },
      { charId: 'yutu', star: 3, col: 9, row: 1 },
    ],
  },

  // Stage 5: 终极问鼎
  {
    stage: '5-1',
    stageNum: 5,
    roundInStage: 1,
    title: '沧海定天',
    subtitle: '3★ 伊邪那岐 + 3★ 孙悟空',
    baseIncome: 5,
    enemies: [
      { charId: 'wukong', star: 3, col: 5, row: 4 },
      { charId: 'throne', star: 2, col: 7, row: 4 },
      { charId: 'izanagi', star: 3, col: 6, row: 3 },
      { charId: 'yutu', star: 2, col: 2, row: 1 },
      { charId: 'yutu', star: 2, col: 9, row: 1 },
    ],
  },
  {
    stage: '5-2',
    stageNum: 5,
    roundInStage: 2,
    title: '重装怒涛',
    subtitle: '三名 3★ 强敌镇守',
    baseIncome: 5,
    enemies: [
      { charId: 'throne', star: 3, col: 5, row: 4 },
      { charId: 'wukong', star: 3, col: 7, row: 4 },
      { charId: 'izanagi', star: 2, col: 6, row: 3 },
      { charId: 'yutu', star: 3, col: 9, row: 1 },
      { charId: 'wukong', star: 2, col: 3, row: 3 },
    ],
  },
  {
    stage: '5-3',
    stageNum: 5,
    roundInStage: 3,
    title: '衡天·银辉绝巅',
    subtitle: '终极试炼 · 全 3★ 一费四天王',
    baseIncome: 5,
    isBoss: true,
    enemies: [
      { charId: 'throne', star: 3, col: 5, row: 4 },
      { charId: 'wukong', star: 3, col: 7, row: 4 },
      { charId: 'izanagi', star: 3, col: 6, row: 3 },
      { charId: 'yutu', star: 3, col: 2, row: 1 },
      { charId: 'yutu', star: 2, col: 9, row: 1 },
    ],
  },
];

/** 闯关模式：15 个手工关卡 */
export function getCampaignWave(index: number): WaveDef {
  return STANDARD_WAVES[Math.min(index, STANDARD_WAVES.length - 1)];
}

/** 人机对战回合编号：每阶段 4 回合（1-1…1-4、2-1…），基础收入参考云顶前期 */
export function getVersusRoundMeta(round: number): { stage: string; stageNum: number; baseIncome: number } {
  const stageNum = 1 + Math.floor((round - 1) / 4);
  const r = ((round - 1) % 4) + 1;
  const baseIncome = round <= 1 ? 3 : round === 2 ? 4 : 5;
  return { stage: `${stageNum}-${r}`, stageNum, baseIncome };
}

const ENDLESS_SLOTS: Array<{ col: number; row: number; role: 'front' | 'mid' | 'back' }> = [
  { col: 5, row: 4, role: 'front' },
  { col: 6, row: 4, role: 'front' },
  { col: 4, row: 4, role: 'front' },
  { col: 7, row: 4, role: 'front' },
  { col: 5, row: 3, role: 'mid' },
  { col: 6, row: 3, role: 'mid' },
  { col: 2, row: 1, role: 'back' },
  { col: 9, row: 1, role: 'back' },
  { col: 3, row: 4, role: 'front' },
  { col: 8, row: 4, role: 'front' },
  { col: 1, row: 0, role: 'back' },
  { col: 10, row: 0, role: 'back' },
];

/**
 * 无尽深渊：第 n 层（从 1 开始）敌人数量与星级逐层上升；
 * 第 16 层起追加「深渊加成」（模式规则：敌方生命/攻击每层 +6%，不改动任何卡牌数据）。
 */
export function getEndlessWave(layer: number): WaveDef {
  const n = Math.max(1, layer);
  const count = Math.min(12, 1 + Math.ceil(n / 1.6));
  const roleChar = { front: ['throne', 'wukong'], mid: ['izanagi'], back: ['yutu'] } as const;
  const enemies: EnemyPlacement[] = [];
  for (let i = 0; i < count; i++) {
    const s = ENDLESS_SLOTS[i];
    const opts = roleChar[s.role];
    const charId = opts[(i + n) % opts.length];
    const p3 = Math.max(0, Math.min(1, (n - 8) / 10));
    const p2 = Math.max(0, Math.min(1, (n - 2) / 6));
    const roll = ((i * 37 + n * 17) % 100) / 100;
    const star: StarLevel = roll < p3 ? 3 : roll < p2 ? 2 : 1;
    enemies.push({ charId, star, col: s.col, row: s.row });
  }
  const abyss = n > 15 ? Number(((n - 15) * 0.06).toFixed(2)) : 0;
  return {
    stage: `深渊 ${n}`,
    stageNum: Math.min(6, 1 + Math.floor(n / 4)),
    roundInStage: n,
    title: `深渊第 ${n} 层`,
    subtitle: abyss > 0 ? `${count} 名敌人 · 深渊加成 +${Math.round(abyss * 100)}%` : `${count} 名一费敌人`,
    baseIncome: n <= 1 ? 3 : n === 2 ? 4 : 5,
    enemies,
    isBoss: n % 5 === 0,
    abyssBonus: abyss,
  };
}

export function getWaveByIndex(index: number): WaveDef {
  if (index < STANDARD_WAVES.length) {
    return STANDARD_WAVES[index];
  }
  // Endless waves beyond 5-3 (still strictly 1-cost units)
  const extra = index - STANDARD_WAVES.length + 1;
  const stageNum = 6 + Math.floor((extra - 1) / 3);
  const roundInStage = ((extra - 1) % 3) + 1;
  const count = Math.min(9, 5 + Math.floor((extra + 1) / 2));
  const pool = ['throne', 'wukong', 'izanagi', 'yutu'] as const;
  const slots: Array<{ col: number; row: number }> = [
    { col: 5, row: 4 },
    { col: 7, row: 4 },
    { col: 6, row: 3 },
    { col: 2, row: 1 },
    { col: 9, row: 1 },
    { col: 3, row: 4 },
    { col: 8, row: 3 },
    { col: 4, row: 1 },
    { col: 7, row: 1 },
  ];
  const enemies: EnemyPlacement[] = [];
  for (let i = 0; i < count; i++) {
    const charId = pool[(i + extra) % pool.length];
    const star: StarLevel = i < 4 + Math.floor(extra / 2) ? 3 : 2;
    enemies.push({ charId, star, col: slots[i].col, row: slots[i].row });
  }
  return {
    stage: `${stageNum}-${roundInStage}`,
    stageNum,
    roundInStage,
    title: `无尽演武 · 第 ${extra} 层`,
    subtitle: `${count} 名高星一费强敌`,
    baseIncome: 5,
    enemies,
    isBoss: roundInStage === 3,
  };
}
