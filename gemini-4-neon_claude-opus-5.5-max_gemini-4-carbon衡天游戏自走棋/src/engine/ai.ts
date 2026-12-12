import { CHARACTER_MAP } from '../data/characters';
import { BUY_XP_AMOUNT, BUY_XP_COST, MAX_LEVEL, ONE_COST_POOL_SIZE, REROLL_COST, calcSellValue, copiesForStar } from '../data/economy';
import { AiDifficulty, AiState, BENCH_SIZE, RosterUnit } from '../types/game';
import { addXpToLevel, findFreeBenchIndex, makeUid, resolveMerges, rollShopSlots } from './roster';

export const AI_NAMES: Record<AiDifficulty, string> = {
  easy: '云游弈童',
  normal: '观星棋师',
  hard: '衡天国手',
};

export function createAi(difficulty: AiDifficulty): AiState {
  return { name: AI_NAMES[difficulty], difficulty, hp: 100, gold: 8, level: 2, xp: 0, streak: 0, roster: [], lastActions: [] };
}

const ROLE_WEIGHT: Record<string, number> = { throne: 3.2, wukong: 3.0, izanagi: 2.6, yutu: 2.8 };

/** 各难度的目标等级曲线（回合 → 等级） */
function targetLevel(round: number, d: AiDifficulty): number {
  const curve = d === 'hard' ? [2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 8, 9] : d === 'normal' ? [2, 2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 8] : [2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7];
  return curve[Math.min(curve.length - 1, Math.max(0, round - 1))];
}

function ownedCount(roster: RosterUnit[], id: string) {
  return roster.filter((u) => u.charId === id).reduce((a, u) => a + copiesForStar(u.star), 0);
}

/**
 * 电脑对手的一整个备战回合：升级 → 买卡（优先凑对子/三连）→ 适度刷新 → 卖冗余 → 合成 → 按职业布阵
 * 与玩家共享卡池，所有消耗与归还都同步到 pool。
 */
export function aiTakeTurn(ai: AiState, pool: Record<string, number>, round: number): { ai: AiState; pool: Record<string, number> } {
  const d = ai.difficulty;
  const p = { ...pool };
  let gold = ai.gold;
  let level = ai.level;
  let xp = ai.xp;
  let roster = ai.roster.map((u) => ({ ...u }));
  const acts: string[] = [];
  const econFloor = d === 'hard' ? 20 : d === 'normal' ? 10 : 0;

  // 1) 升级
  const tl = targetLevel(round, d);
  while (level < MAX_LEVEL && level < tl && gold >= BUY_XP_COST && (gold - BUY_XP_COST >= Math.min(econFloor, 10) || d === 'easy')) {
    gold -= BUY_XP_COST;
    const r = addXpToLevel(level, xp, BUY_XP_AMOUNT);
    if (r.leveledUp) acts.push(`升至 Lv.${r.level}`);
    level = r.level;
    xp = r.xp;
  }

  const wantBuy = (id: string) => {
    const owned = ownedCount(roster, id);
    const onBoard = roster.filter((u) => u.location === 'board').length;
    const benchFree = findFreeBenchIndex(roster) >= 0;
    if (owned >= 9) return false;
    if (d === 'easy' && Math.random() < 0.35) return false;
    if (owned > 0 && owned % 3 === 2) return true; // 买了就能合成
    if (!benchFree) return false;
    if (onBoard + roster.filter((u) => u.location === 'bench').length < level + 1) return true;
    if (owned > 0) return gold - 1 >= econFloor * 0.5;
    return gold - 1 >= econFloor + 6;
  };

  const buyFromShop = () => {
    const shop = rollShopSlots(p);
    for (const slot of shop) {
      if (!slot.charId || gold < 1 || (p[slot.charId] ?? 0) <= 0) continue;
      if (!wantBuy(slot.charId)) continue;
      const free = findFreeBenchIndex(roster);
      const pairs = roster.filter((u) => u.charId === slot.charId && u.star === 1).length;
      if (free < 0 && pairs < 2) continue;
      gold -= 1;
      p[slot.charId] -= 1;
      roster.push({ uid: makeUid(), charId: slot.charId, star: 1, location: 'bench', col: -1, row: -1, benchIndex: free >= 0 ? free : 0 });
      const m = resolveMerges(roster, false);
      roster = m.next;
      for (const e of m.events) acts.push(`合成 ${e.star}★ ${CHARACTER_MAP[e.charId].name}`);
    }
  };

  // 2) 本回合免费商店
  buyFromShop();

  // 3) 刷新策略
  let rerolls = 0;
  const maxRerolls = d === 'hard' ? 8 : d === 'normal' ? 4 : 1;
  const rerollAbove = d === 'hard' ? 30 : d === 'normal' ? 50 : 60;
  while (rerolls < maxRerolls && gold >= REROLL_COST && gold - REROLL_COST >= rerollAbove) {
    gold -= REROLL_COST;
    rerolls++;
    buyFromShop();
  }
  if (rerolls) acts.push(`刷新商店 ${rerolls} 次`);

  // 4) 备战席溢出时卖掉价值最低、无法凑对的棋子
  while (roster.length > level + BENCH_SIZE - 2) {
    const sellable = [...roster].sort((a, b) => a.star - b.star || ownedCount(roster, a.charId) - ownedCount(roster, b.charId))[0];
    if (!sellable) break;
    gold += calcSellValue(1, sellable.star);
    p[sellable.charId] = Math.min(ONE_COST_POOL_SIZE, (p[sellable.charId] ?? 0) + copiesForStar(sellable.star));
    roster = roster.filter((u) => u.uid !== sellable.uid);
    acts.push(`出售 ${sellable.star}★ ${CHARACTER_MAP[sellable.charId].name}`);
  }

  // 5) 布阵：按星级与职业权重选出最强 level 名
  const ranked = [...roster].sort((a, b) => b.star * 10 + ROLE_WEIGHT[b.charId] - (a.star * 10 + ROLE_WEIGHT[a.charId]));
  const chosen = new Set(ranked.slice(0, level).map((u) => u.uid));
  const placed: RosterUnit[] = [];
  const used = new Set<string>();
  const slotFor = (charId: string, idx: number): { col: number; row: number } => {
    const plans: Record<string, Array<[number, number]>> = {
      throne: [[5, 5], [6, 5], [4, 5], [7, 5], [3, 5], [8, 5]],
      wukong: [[6, 5], [5, 5], [7, 5], [4, 5], [8, 5], [3, 5]],
      izanagi: [[5, 6], [6, 6], [4, 6], [7, 6], [3, 6], [8, 6]],
      yutu: d === 'easy' ? [[6, 7], [5, 7], [4, 7], [7, 7]] : [[1, 8], [10, 8], [2, 9], [9, 9], [0, 9], [11, 9]],
    };
    for (const [c, r] of plans[charId] ?? plans.throne) {
      if (!used.has(`${c},${r}`)) return { col: c, row: r };
    }
    for (let r = 5; r <= 9; r++) for (let c = 0; c < 12; c++) if (!used.has(`${c},${r}`)) return { col: c, row: r };
    return { col: idx % 12, row: 9 };
  };
  let benchIdx = 0;
  ranked.forEach((u, i) => {
    if (chosen.has(u.uid)) {
      const s = slotFor(u.charId, i);
      used.add(`${s.col},${s.row}`);
      placed.push({ ...u, location: 'board', col: s.col, row: s.row, benchIndex: -1 });
    } else {
      placed.push({ ...u, location: 'bench', col: -1, row: -1, benchIndex: benchIdx++ });
    }
  });

  return {
    ai: { ...ai, gold, level, xp, roster: placed, lastActions: acts.slice(-5) },
    pool: p,
  };
}
