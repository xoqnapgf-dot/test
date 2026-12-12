import {
  ACTIVE_POOL_CHARS,
  AUTO_XP_PER_ROUND,
  BENCH_SIZE,
  BUY_XP_AMOUNT,
  BUY_XP_COST,
  CHARACTER_MAP,
  MAX_LEVEL,
  REROLL_COST,
  SHOP_SIZE,
  STARTING_GOLD,
  STARTING_HP,
  STARTING_LEVEL,
  XP_TO_NEXT_LEVEL,
  getBaseIncome,
  getInterestBonus,
  getPoolCopies,
  getSellValue,
  getShopOdds,
  getStreakBonus,
} from '../data/characters';
import type {
  AiDifficulty,
  AiOpponentState,
  RosterUnit,
  StarLevel,
  WaveDef,
  WaveUnitSpec,
} from './types';

export const AI_DIFFICULTY_META: Record<
  AiDifficulty,
  { label: string; name: string; title: string; desc: string }
> = {
  casual: {
    label: '见习',
    name: '初衡 · 弈童',
    title: '稳健试手',
    desc: '常规经济，偏保守搜牌与布阵',
  },
  smart: {
    label: '精锐',
    name: '天枢 · 弈灵',
    title: '对等镜像',
    desc: '完全相同经济与共享卡池，懂攒息与追三',
  },
  master: {
    label: '宗师',
    name: '浑天 · 棋圣',
    title: '高阶博弈',
    desc: '每轮额外 +1 金币，针对我方站位反制',
  },
};

function mergeAiRoster(units: RosterUnit[]): {
  units: RosterUnit[];
  merges: Array<{ name: string; star: 2 | 3 }>;
} {
  let list = [...units];
  const merges: Array<{ name: string; star: 2 | 3 }> = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const star of [1, 2] as const) {
      const groups = new Map<string, RosterUnit[]>();
      for (const u of list) {
        if (u.star !== star) continue;
        const arr = groups.get(u.charId) ?? [];
        arr.push(u);
        groups.set(u.charId, arr);
      }
      for (const [charId, arr] of groups.entries()) {
        if (arr.length >= 3) {
          const keeper = arr[0];
          const drop = new Set([arr[1].uid, arr[2].uid]);
          const nextStar = (star + 1) as 2 | 3;
          const bestStacks = Math.max(
            arr[0].growthStacks ?? 0,
            arr[1].growthStacks ?? 0,
            arr[2].growthStacks ?? 0,
          );
          list = list
            .filter((u) => !drop.has(u.uid))
            .map((u) =>
              u.uid === keeper.uid
                ? { ...u, star: nextStar, growthStacks: charId === 'tianshi' ? bestStacks : u.growthStacks }
                : u,
            );
          merges.push({ name: CHARACTER_MAP.get(charId)?.name ?? charId, star: nextStar });
          changed = true;
          break;
        }
      }
      if (changed) break;
    }
  }
  return { units: list, merges };
}

function getSharedPoolCounts(playerRoster: RosterUnit[], aiRoster: RosterUnit[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const c of ACTIVE_POOL_CHARS) counts[c.id] = getPoolCopies(c.cost);
  for (const u of [...playerRoster, ...aiRoster]) {
    if (counts[u.charId] !== undefined) {
      const copies = u.star === 1 ? 1 : u.star === 2 ? 3 : 9;
      counts[u.charId] = Math.max(0, counts[u.charId] - copies);
    }
  }
  return counts;
}

/** AI 商店：按 AI 等级费用概率 + 共享卡池剩余数量加权抽取 */
function drawAiShop(level: number, pool: Record<string, number>): string[] {
  const local = { ...pool };
  const odds = getShopOdds(level);
  const result: string[] = [];
  for (let i = 0; i < SHOP_SIZE; i++) {
    const availCosts = odds.filter((o) =>
      ACTIVE_POOL_CHARS.some((c) => c.cost === o.cost && (local[c.id] ?? 0) > 0),
    );
    if (availCosts.length === 0) break;
    const wSum = availCosts.reduce((s, o) => s + o.weight, 0);
    let cr = Math.random() * wSum;
    let cost: 1 | 2 = availCosts[0].cost;
    for (const o of availCosts) {
      cr -= o.weight;
      if (cr <= 0) {
        cost = o.cost;
        break;
      }
    }
    const chars = ACTIVE_POOL_CHARS.filter((c) => c.cost === cost && (local[c.id] ?? 0) > 0);
    const total = chars.reduce((s, c) => s + (local[c.id] ?? 0), 0);
    let r = Math.random() * total;
    let pick = chars[0].id;
    for (const c of chars) {
      r -= local[c.id] ?? 0;
      if (r <= 0) {
        pick = c.id;
        break;
      }
    }
    local[pick] = Math.max(0, local[pick] - 1);
    result.push(pick);
  }
  return result;
}

/** 战术布阵：为 AI 挑选最强前 N 张棋子，并合理布置在上半场 row 0..4 */
function deployAiFormation(
  roster: RosterUnit[],
  maxBoard: number,
  playerBoard: RosterUnit[],
  difficulty: AiDifficulty,
): RosterUnit[] {
  const copy = roster.map((u) => ({ ...u, location: 'bench' as const, col: -1, row: -1, benchIndex: 0 }));

  // 评分选出最强阵容（优先高星，其次兼顾前排+治疗+后排平衡）
  const selected: RosterUnit[] = [];
  const remaining = [...copy];
  const roleCount: Record<string, number> = {
    throne: 0,
    wukong: 0,
    izanagi: 0,
    yutu: 0,
    pangu: 0,
    tianshi: 0,
  };

  while (selected.length < maxBoard && remaining.length > 0) {
    let bestIdx = 0;
    let bestScore = -999;
    for (let i = 0; i < remaining.length; i++) {
      const u = remaining[i];
      const cost = CHARACTER_MAP.get(u.charId)?.cost ?? 1;
      let score = u.star * 100 + (cost === 2 ? 26 : 0) + (u.growthStacks ?? 0) * 3;
      const c = roleCount[u.charId] ?? 0;
      // 鼓励均衡阵容：首张 2 费强将 / 前排 / 奶 / 后排 C 加分
      if (c === 0) {
        if (u.charId === 'pangu') score += 34;
        else if (u.charId === 'tianshi') score += 32;
        else if (u.charId === 'throne') score += 28;
        else if (u.charId === 'wukong') score += 24;
        else if (u.charId === 'izanagi') score += selected.length >= 1 ? 22 : 10;
        else if (u.charId === 'yutu') score += selected.length >= 1 ? 20 : 12;
      } else if (c >= 2) {
        score -= 18;
      }
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    const picked = remaining.splice(bestIdx, 1)[0];
    selected.push(picked);
    roleCount[picked.charId] = (roleCount[picked.charId] ?? 0) + 1;
  }

  // 计算玩家主阵重心列（宗师难度会做针对性对位）
  let focusCol = 4;
  if (difficulty === 'master' && playerBoard.length > 0) {
    const avg = playerBoard.reduce((s, u) => s + u.col, 0) / playerBoard.length;
    focusCol = Math.max(2, Math.min(6, Math.round(avg)));
  }

  const used = new Set<string>();
  const takeSlot = (candidates: Array<[number, number]>): [number, number] => {
    for (const [c, r] of candidates) {
      if (c >= 0 && c <= 8 && r >= 0 && r <= 4 && !used.has(`${c},${r}`)) {
        used.add(`${c},${r}`);
        return [c, r];
      }
    }
    for (let r = 4; r >= 0; r--) {
      for (let c = 0; c <= 8; c++) {
        if (!used.has(`${c},${r}`)) {
          used.add(`${c},${r}`);
          return [c, r];
        }
      }
    }
    return [4, 2];
  };

  const frontCoords: Array<[number, number]> = [];
  // 1. 先放至高王座（前排 row 4，顶住中线）
  for (const u of selected.filter((x) => x.charId === 'throne').sort((a, b) => b.star - a.star)) {
    const [c, r] = takeSlot([
      [focusCol, 4],
      [focusCol - 1, 4],
      [focusCol + 1, 4],
      [focusCol - 2, 4],
      [focusCol + 2, 4],
      [focusCol, 3],
    ]);
    u.location = 'board';
    u.col = c;
    u.row = r;
    u.benchIndex = -1;
    frontCoords.push([c, r]);
  }

  // 2. 放孙悟空与盘古（前排或侧翼 2 格/1 格重坐位 row 4/3）
  for (const u of selected
    .filter((x) => x.charId === 'wukong' || x.charId === 'pangu')
    .sort((a, b) => b.star - a.star)) {
    const [c, r] = takeSlot([
      [focusCol + 1, 4],
      [focusCol - 1, 4],
      [focusCol, 4],
      [focusCol + 2, 3],
      [focusCol - 2, 3],
      [focusCol, 3],
    ]);
    u.location = 'board';
    u.col = c;
    u.row = r;
    u.benchIndex = -1;
    frontCoords.push([c, r]);
  }

  // 2b. 放天师（中排 row 2/3，安全引导同化印记，成长层数随回合累积）
  for (const u of selected.filter((x) => x.charId === 'tianshi').sort((a, b) => b.star - a.star)) {
    const [c, r] = takeSlot([
      [focusCol, 2],
      [focusCol - 1, 2],
      [focusCol + 1, 2],
      [focusCol, 3],
      [focusCol - 2, 2],
      [focusCol + 2, 2],
    ]);
    u.location = 'board';
    u.col = c;
    u.row = r;
    u.benchIndex = -1;
  }

  // 3. 放伊邪那岐（紧贴前排身后相邻 1 格，确保「禊祓潮汐」稳定奶到前排！）
  for (const u of selected.filter((x) => x.charId === 'izanagi').sort((a, b) => b.star - a.star)) {
    const adj: Array<[number, number]> = [];
    for (const [fc, fr] of frontCoords) {
      adj.push([fc, Math.max(0, fr - 1)], [fc - 1, Math.max(0, fr - 1)], [fc + 1, Math.max(0, fr - 1)]);
    }
    adj.push([focusCol, 3], [focusCol - 1, 2], [focusCol + 1, 2]);
    const [c, r] = takeSlot(adj);
    u.location = 'board';
    u.col = c;
    u.row = r;
    u.benchIndex = -1;
  }

  // 4. 放御兔（安全后排 row 0/1，拉开距离安全蓄怒 150 蓝）
  const yutuSide = focusCol <= 4 ? 6 : 2;
  for (const u of selected.filter((x) => x.charId === 'yutu').sort((a, b) => b.star - a.star)) {
    const [c, r] = takeSlot([
      [yutuSide, 0],
      [8 - yutuSide, 0],
      [4, 0],
      [1, 0],
      [7, 0],
      [3, 1],
      [5, 1],
    ]);
    u.location = 'board';
    u.col = c;
    u.row = r;
    u.benchIndex = -1;
  }

  // 5. 其余放回备战席（最多 9 格，保留高星与对子）
  remaining.sort((a, b) => b.star - a.star || a.uid - b.uid);
  const keptBench = remaining.slice(0, BENCH_SIZE).map((u, i) => ({
    ...u,
    location: 'bench' as const,
    col: -1,
    row: -1,
    benchIndex: i,
  }));

  return [...selected, ...keptBench];
}

/** 创建全新 1v1 电脑对手并执行首回合购牌布阵 */
export function createAiOpponent(
  difficulty: AiDifficulty,
  playerRoster: RosterUnit[],
): AiOpponentState {
  const meta = AI_DIFFICULTY_META[difficulty];
  const ids = ['wukong', 'throne', 'izanagi', 'yutu'] as const;
  const starter = ids[Math.floor(Math.random() * ids.length)];
  const base: AiOpponentState = {
    name: meta.name,
    title: meta.title,
    difficulty,
    hp: STARTING_HP,
    maxHp: STARTING_HP,
    gold: STARTING_GOLD,
    level: STARTING_LEVEL,
    xp: 0,
    streak: 0,
    roster: [
      {
        uid: 50001,
        charId: starter,
        star: 1,
        location: 'board',
        col: 4,
        row: starter === 'yutu' ? 1 : 4,
        benchIndex: -1,
      },
    ],
    lastActionNote: '已入席布阵',
    wins: 0,
    nextUid: 50002,
  };
  return runAiPrepTurn(base, 0, playerRoster, false);
}

/** 执行 AI 备战期决策（自动经验 + 购买经验 + 免费刷新/D牌 + 升星 + 战术布阵） */
export function runAiPrepTurn(
  prev: AiOpponentState,
  roundIndex: number,
  playerRoster: RosterUnit[],
  grantAutoXp: boolean,
): AiOpponentState {
  let gold = prev.gold;
  let level = prev.level;
  let xp = prev.xp;
  let nextUid = prev.nextUid;
  let roster = [...prev.roster];
  const notes: string[] = [];

  // 天师「万分日进」：仅上阵参战的天师每经过 1 个战斗回合 +1 永久成长层（上限 10）
  if (grantAutoXp) {
    roster = roster.map((u) =>
      u.charId === 'tianshi' && u.location === 'board'
        ? { ...u, growthStacks: Math.min(10, (u.growthStacks ?? 0) + 1) }
        : u,
    );
  }

  const gainXp = (amt: number) => {
    if (level >= MAX_LEVEL) return;
    xp += amt;
    while (level < MAX_LEVEL && xp >= (XP_TO_NEXT_LEVEL[level] ?? 999)) {
      xp -= XP_TO_NEXT_LEVEL[level];
      level += 1;
      notes.push(`升至 Lv.${level}`);
    }
    if (level >= MAX_LEVEL) xp = 0;
  };

  if (grantAutoXp) {
    gainXp(AUTO_XP_PER_ROUND);
  }

  // 决定本回合经济留存线（攒利息策略）
  const lowHp = prev.hp <= 42;
  const econFloor =
    prev.difficulty === 'casual'
      ? roundIndex < 2 ? 2 : 10
      : lowHp
        ? 0
        : roundIndex <= 1
          ? 0
          : roundIndex <= 4
            ? 10
            : roundIndex <= 7
              ? 20
              : 30;

  // 升级节奏：若距下一级很近或金币充裕则买经验
  const maxBuyXp = prev.difficulty === 'casual' ? 1 : 2;
  for (let k = 0; k < maxBuyXp; k++) {
    if (level >= 7 && prev.difficulty === 'casual') break;
    if (level >= 8) break;
    const need = XP_TO_NEXT_LEVEL[level] ?? 999;
    const rem = need - xp;
    const shouldLevel =
      roundIndex >= 1 &&
      ((rem <= 4 && roster.length >= level + 1 && gold >= BUY_XP_COST + (roundIndex >= 3 ? 2 : 0)) ||
        (level < 5 && roundIndex >= 4 && gold >= econFloor + BUY_XP_COST) ||
        (gold >= 50 + BUY_XP_COST));
    if (shouldLevel && gold >= BUY_XP_COST) {
      gold -= BUY_XP_COST;
      gainXp(BUY_XP_AMOUNT);
    } else {
      break;
    }
  }

  // 购买商店卡牌函数
  const buyFromShop = (cards: string[], reserveGold: number) => {
    const scored = cards.map((cid, idx) => {
      const c1 = roster.filter((u) => u.charId === cid && u.star === 1).length;
      const c2 = roster.filter((u) => u.charId === cid && u.star === 2).length;
      const c3 = roster.filter((u) => u.charId === cid && u.star === 3).length;
      let prio = 10;
      if (c1 >= 2 && c2 >= 2) prio = 200; // 直升 3★
      else if (c1 >= 2) prio = 120; // 直升 2★
      else if (c1 === 1 && c2 >= 1) prio = 75;
      else if (c1 === 1) prio = 55;
      else if (c2 === 0 && c3 === 0) prio = 38;
      if (c3 >= 1 && level <= 5) prio = 5;
      return { cid, idx, prio, canInstantMerge: c1 >= 2 };
    });
    scored.sort((a, b) => b.prio - a.prio);

    for (const item of scored) {
      const cardCost = CHARACTER_MAP.get(item.cid)?.cost ?? 1;
      if (gold < cardCost) continue;
      const benchCount = Math.max(0, roster.length - Math.min(roster.length, level));
      if (benchCount >= BENCH_SIZE && !item.canInstantMerge) continue;
      // 听牌升星或前 2 轮凑满人口时允许破利息购买
      const needBoard = roster.length < level;
      if (!item.canInstantMerge && !needBoard && gold - cardCost < reserveGold && item.prio < 55) continue;
      if (prev.difficulty === 'casual' && !item.canInstantMerge && !needBoard && Math.random() < 0.35) continue;

      gold -= cardCost;
      roster.push({
        uid: nextUid++,
        charId: item.cid,
        star: 1,
        location: 'bench',
        col: -1,
        row: -1,
        benchIndex: 0,
      });
      const res = mergeAiRoster(roster);
      roster = res.units;
      for (const m of res.merges) {
        notes.push(`合成 ${m.star}★${m.name}`);
      }
    }
  };

  // 每回合免费商店（按 AI 等级概率产出 1/2 费卡）
  const pool0 = getSharedPoolCounts(playerRoster, roster);
  buyFromShop(drawAiShop(level, pool0), roundIndex === 0 ? 1 : econFloor);

  // 根据经济余量与听牌情况进行 D 牌
  const maxRolls =
    prev.difficulty === 'casual'
      ? roundIndex >= 3 ? 1 : 0
      : lowHp
        ? 6
        : roundIndex >= 2
          ? prev.difficulty === 'master' ? 4 : 3
          : 0;

  let rollsDone = 0;
  for (let r = 0; r < maxRolls; r++) {
    const hasPair = ACTIVE_POOL_CHARS.some(
      (c) => roster.filter((u) => u.charId === c.id && u.star === 1).length >= 2,
    );
    const floor = lowHp ? 2 : hasPair ? Math.max(0, econFloor - 2) : econFloor + 4;
    if (gold >= floor + REROLL_COST) {
      gold -= REROLL_COST;
      rollsDone++;
      const poolR = getSharedPoolCounts(playerRoster, roster);
      buyFromShop(drawAiShop(level, poolR), lowHp ? 0 : econFloor);
    } else {
      break;
    }
  }

  // 合理出售多余低星散卡以防超席或凑整 10 金利息
  if (roster.length > level + BENCH_SIZE) {
    const excess = roster.length - (level + BENCH_SIZE);
    roster.sort((a, b) => a.star - b.star);
    const sold = roster.splice(0, excess);
    for (const s of sold) {
      const c = CHARACTER_MAP.get(s.charId)?.cost ?? 1;
      gold += getSellValue(c, s.star);
    }
  }

  const playerBoard = playerRoster.filter((u) => u.location === 'board');
  roster = deployAiFormation(roster, level, playerBoard, prev.difficulty);

  if (notes.length === 0) {
    if (rollsDone > 0) notes.push(`搜牌 ${rollsDone} 次 · 调整阵型`);
    else if (gold >= 10) notes.push(`存息蓄势（${gold} 金）`);
    else notes.push(`已就绪 · 上阵 ${roster.filter((u) => u.location === 'board').length}/${level}`);
  }

  return {
    ...prev,
    gold,
    level,
    xp,
    nextUid,
    roster,
    lastActionNote: notes.slice(0, 2).join(' · '),
  };
}

/** 回合结束结算 AI 血量、连胜/连败与收入 */
export function settleAiRound(
  prev: AiOpponentState,
  roundIndex: number,
  aiWon: boolean,
  isDraw: boolean,
  hpLostByAi: number,
): AiOpponentState {
  const nextHp = Math.max(0, prev.hp - hpLostByAi);
  const nextStreak = isDraw
    ? 0
    : aiWon
      ? prev.streak > 0 ? prev.streak + 1 : 1
      : prev.streak < 0 ? prev.streak - 1 : -1;
  const base = getBaseIncome(roundIndex) + (prev.difficulty === 'master' ? 1 : 0);
  const winBonus = aiWon ? 1 : 0;
  const interest = getInterestBonus(prev.gold + winBonus);
  const streakBonus = getStreakBonus(Math.abs(nextStreak));
  const total = base + winBonus + interest + streakBonus;

  return {
    ...prev,
    hp: nextHp,
    streak: nextStreak,
    wins: aiWon ? prev.wins + 1 : prev.wins,
    gold: prev.gold + total,
  };
}

/** 将 AI 当前上阵棋子转为 WaveDef 供渲染器与战斗引擎统一使用 */
export function aiToWaveDef(ai: AiOpponentState, roundIndex: number): WaveDef {
  const stageNum = 1 + Math.floor(roundIndex / 3);
  const sub = (roundIndex % 3) + 1;
  const boardUnits: WaveUnitSpec[] = ai.roster
    .filter((u) => u.location === 'board')
    .map((u) => ({
      charId: u.charId as WaveUnitSpec['charId'],
      star: u.star,
      col: u.col,
      row: u.row,
      growthStacks: u.growthStacks,
    }));

  return {
    index: roundIndex,
    stageLabel: `${stageNum}-${sub}`,
    stageNum,
    title: `${ai.name}`,
    subtitle: ai.lastActionNote,
    units: boardUnits,
  };
}

/** 生成「无尽试炼」模式波次（从第 1 波起平滑攀升，支持无限波数与多流派阵型） */
export function buildEndlessWave(index: number): WaveDef {
  const waveNo = index + 1;
  const stageNum = 1 + Math.floor(index / 3);
  const archetypes: Array<{
    title: string;
    subtitle: string;
    order: Array<'throne' | 'wukong' | 'izanagi' | 'yutu' | 'pangu' | 'tianshi'>;
  }> = [
    { title: '重甲潮阵', subtitle: '前排王座盘古 + 邻格禊祓', order: ['throne', 'pangu', 'izanagi', 'wukong', 'yutu', 'tianshi', 'throne', 'izanagi', 'pangu'] },
    { title: '定海开天', subtitle: '悟空盘古双斧破阵 + 天师同化', order: ['pangu', 'wukong', 'tianshi', 'yutu', 'throne', 'wukong', 'izanagi', 'pangu', 'tianshi'] },
    { title: '怒兔突袭', subtitle: '双兔远射 · 狂暴切入', order: ['throne', 'yutu', 'yutu', 'tianshi', 'wukong', 'pangu', 'yutu', 'izanagi', 'wukong'] },
    { title: '沧海衡天', subtitle: '神潮净化 · 同化持久消耗', order: ['throne', 'pangu', 'izanagi', 'tianshi', 'izanagi', 'yutu', 'tianshi', 'wukong', 'yutu'] },
  ];

  const arch = archetypes[index % archetypes.length];
  const count = Math.min(9, waveNo === 1 ? 1 : waveNo === 2 ? 2 : 2 + Math.floor((waveNo + 1) / 2.2));
  const slotsByRole: Record<WaveUnitSpec['charId'], Array<[number, number]>> = {
    throne: [[4, 4], [3, 4], [5, 4], [2, 4], [6, 4]],
    wukong: [[3, 4], [5, 4], [4, 4], [2, 3], [6, 3], [4, 3]],
    pangu: [[4, 4], [3, 4], [5, 4], [2, 4], [6, 4], [4, 3]],
    tianshi: [[4, 2], [3, 2], [5, 2], [4, 3], [2, 2], [6, 2]],
    izanagi: [[4, 3], [3, 3], [5, 3], [2, 2], [6, 2]],
    yutu: [[4, 0], [2, 0], [6, 0], [1, 1], [7, 1]],
  };

  const used = new Set<string>();
  const units: WaveUnitSpec[] = [];
  for (let i = 0; i < count; i++) {
    const charId = arch.order[i % arch.order.length];
    let star: StarLevel = 1;
    if (waveNo >= 10 && i < Math.floor((waveNo - 8) / 1.8)) star = 3;
    else if (waveNo >= 4 && i < Math.floor((waveNo - 2) / 1.4)) star = 2;

    const cands = slotsByRole[charId];
    let picked: [number, number] = [4, 2];
    let found = false;
    for (const [c, r] of cands) {
      if (!used.has(`${c},${r}`)) {
        picked = [c, r];
        found = true;
        break;
      }
    }
    if (!found) {
      outer: for (let r = 4; r >= 0; r--) {
        for (let c = 1; c <= 7; c++) {
          if (!used.has(`${c},${r}`)) {
            picked = [c, r];
            break outer;
          }
        }
      }
    }
    used.add(`${picked[0]},${picked[1]}`);
    units.push({ charId, star, col: picked[0], row: picked[1] });
  }

  return {
    index,
    stageLabel: `W${waveNo}`,
    stageNum,
    title: `第 ${waveNo} 波 · ${arch.title}`,
    subtitle: arch.subtitle,
    units,
  };
}
