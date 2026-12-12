import { ONE_COST_CHARACTERS } from '../data/characters';
import { MAX_LEVEL, ONE_COST_POOL_SIZE, SHOP_SIZE, XP_TO_NEXT_LEVEL } from '../data/economy';
import { BENCH_SIZE, BOARD_COLS, BOARD_ROWS, EnemyPlacement, RosterUnit, ShopSlot } from '../types/game';

let rosterSeq = 1;
export const makeUid = () => `ru_${rosterSeq++}_${Math.floor(Math.random() * 1e4)}`;

export function createInitialPool(): Record<string, number> {
  const pool: Record<string, number> = {};
  for (const c of ONE_COST_CHARACTERS) pool[c.id] = ONE_COST_POOL_SIZE;
  return pool;
}

/** 从共享 1 费卡池按剩余张数加权抽取 5 个商店位 */
export function rollShopSlots(pool: Record<string, number>): ShopSlot[] {
  const temp = { ...pool };
  const slots: ShopSlot[] = [];
  for (let i = 0; i < SHOP_SIZE; i++) {
    const entries = ONE_COST_CHARACTERS.map((c) => ({ id: c.id, n: Math.max(0, temp[c.id] ?? 0) })).filter((e) => e.n > 0);
    if (!entries.length) {
      slots.push({ index: i, charId: null, purchased: true });
      continue;
    }
    let r = Math.random() * entries.reduce((a, e) => a + e.n, 0);
    let chosen = entries[0].id;
    for (const e of entries) {
      r -= e.n;
      if (r <= 0) {
        chosen = e.id;
        break;
      }
    }
    temp[chosen] -= 1;
    slots.push({ index: i, charId: chosen, purchased: false });
  }
  return slots;
}

export function findFreeBenchIndex(roster: RosterUnit[]): number {
  const used = new Set(roster.filter((u) => u.location === 'bench').map((u) => u.benchIndex));
  for (let i = 0; i < BENCH_SIZE; i++) if (!used.has(i)) return i;
  return -1;
}

const ROLE_ROWS: Record<string, number[]> = {
  throne: [5, 6, 7, 8, 9],
  wukong: [5, 6, 7, 8, 9],
  izanagi: [6, 7, 5, 8, 9],
  yutu: [8, 9, 7, 6, 5],
};
const ROLE_COLS: Record<string, number[]> = {
  throne: [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11],
  wukong: [6, 5, 7, 4, 8, 3, 9, 2, 10, 1, 11, 0],
  izanagi: [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11],
  yutu: [2, 9, 1, 10, 3, 8, 0, 11, 4, 7, 5, 6],
};

/** 按职业给出己方半场（row 5..9）最合理的空位 */
export function findSmartBoardCell(roster: RosterUnit[], charId: string): { col: number; row: number } | null {
  const used = new Set(roster.filter((u) => u.location === 'board').map((u) => `${u.col},${u.row}`));
  for (const row of ROLE_ROWS[charId] ?? [5, 6, 7, 8, 9]) {
    for (const col of ROLE_COLS[charId] ?? ROLE_COLS.throne) {
      if (!used.has(`${col},${row}`)) return { col, row };
    }
  }
  return null;
}

/** 敌方半场（row 0..4）合理空位（演武模式用） */
export function findSmartEnemyCell(enemies: EnemyPlacement[], charId: string): { col: number; row: number } | null {
  const used = new Set(enemies.map((e) => `${e.col},${e.row}`));
  for (const pr of ROLE_ROWS[charId] ?? [5, 6, 7, 8, 9]) {
    const row = BOARD_ROWS - 1 - pr;
    for (const col of ROLE_COLS[charId] ?? ROLE_COLS.throne) {
      if (!used.has(`${col},${row}`)) return { col, row };
    }
  }
  return null;
}

export type MergeEvent = { charId: string; star: 2 | 3; col?: number; row?: number };

/** 三合一升星（支持 1★→2★→3★ 连锁）；优先保留已上阵棋子的位置 */
export function resolveMerges(input: RosterUnit[], benchOnly: boolean): { next: RosterUnit[]; events: MergeEvent[] } {
  let list = input.map((u) => ({ ...u }));
  const events: MergeEvent[] = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of ONE_COST_CHARACTERS) {
      for (const st of [1, 2] as const) {
        const cand = list.filter((u) => u.charId === c.id && u.star === st && (!benchOnly || u.location === 'bench'));
        if (cand.length < 3) continue;
        cand.sort((a, b) => (a.location !== b.location ? (a.location === 'board' ? -1 : 1) : a.benchIndex - b.benchIndex));
        const keep = cand[0];
        const eat = new Set([cand[1].uid, cand[2].uid]);
        const ns = (st + 1) as 2 | 3;
        list = list.filter((u) => !eat.has(u.uid)).map((u) => (u.uid === keep.uid ? { ...u, star: ns, justMergedAt: performance.now() } : u));
        events.push({ charId: c.id, star: ns, col: keep.location === 'board' ? keep.col : undefined, row: keep.location === 'board' ? keep.row : undefined });
        changed = true;
        break;
      }
      if (changed) break;
    }
  }
  return { next: list, events };
}

export function addXpToLevel(level: number, xp: number, amount: number) {
  let l = level;
  let x = xp + amount;
  let leveledUp = false;
  while (l < MAX_LEVEL) {
    const need = XP_TO_NEXT_LEVEL[l] ?? 0;
    if (need > 0 && x >= need) {
      x -= need;
      l++;
      leveledUp = true;
    } else break;
  }
  if (l >= MAX_LEVEL) x = 0;
  return { level: l, xp: x, leveledUp };
}

/** 将己方坐标系的阵容中心对称镜像到敌方半场（前排仍朝向中线） */
export function mirrorToEnemy(roster: RosterUnit[]): EnemyPlacement[] {
  return roster
    .filter((u) => u.location === 'board')
    .map((u) => ({ charId: u.charId, star: u.star, col: BOARD_COLS - 1 - u.col, row: BOARD_ROWS - 1 - u.row }));
}
