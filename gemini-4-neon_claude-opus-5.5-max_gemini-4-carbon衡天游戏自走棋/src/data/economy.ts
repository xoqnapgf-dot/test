import { CostTier, StarLevel } from '../types/game';

export const STARTING_HP = 100;
export const STARTING_GOLD = 8; // Plus 1 starter 1-cost card on board or 10 gold clean
export const STARTING_LEVEL = 2;
export const MAX_LEVEL = 9;
export const REROLL_COST = 2;
export const BUY_XP_COST = 4;
export const BUY_XP_AMOUNT = 4;
export const PASSIVE_XP_PER_ROUND = 2;
export const MAX_INTEREST = 5;
export const INTEREST_STEP = 10;
export const WIN_ROUND_BONUS = 1;
export const ONE_COST_POOL_SIZE = 30; // Standard TFT 1-cost bag size per champion
export const SHOP_SIZE = 5;
export const DEFAULT_PREP_SECONDS = 45;
export const OVERTIME_SECONDS = 30;

// Standard TFT XP required to advance FROM level L to L+1
export const XP_TO_NEXT_LEVEL: Record<number, number> = {
  1: 2,
  2: 2,
  3: 6,
  4: 10,
  5: 20,
  6: 36,
  7: 48,
  8: 72,
  9: 0,
};

// TFT interest: +1g per 10g saved, capped at +5g (50g)
export function calcInterest(gold: number): number {
  return Math.min(MAX_INTEREST, Math.floor(Math.max(0, gold) / INTEREST_STEP));
}

// TFT win/loss streak bonus (classic tiering: 2-3 => +1, 4 => +2, 5+ => +3)
export function calcStreakBonus(streakAbs: number): number {
  const n = Math.abs(streakAbs);
  if (n >= 5) return 3;
  if (n === 4) return 2;
  if (n >= 2) return 1;
  return 0;
}

// TFT sell refund: 1-cost units keep full value (1 / 3 / 9); higher cost lose 1g on 2★/3★
export function calcSellValue(cost: CostTier, star: StarLevel): number {
  if (star === 1) return cost;
  if (cost === 1) return star === 2 ? 3 : 9;
  return star === 2 ? cost * 3 - 1 : cost * 9 - 1;
}

export function copiesForStar(star: StarLevel): number {
  return star === 1 ? 1 : star === 2 ? 3 : 9;
}

// TFT-inspired player damage on round loss
export function calcRoundLossDamage(
  stageNum: number,
  survivingMainEnemies: Array<{ cost: CostTier; star: StarLevel }>
): number {
  const stageBase =
    stageNum <= 1 ? 2 : stageNum === 2 ? 3 : stageNum === 3 ? 5 : stageNum === 4 ? 8 : 12;
  let unitDmg = 0;
  for (const e of survivingMainEnemies) {
    if (e.star === 1) unitDmg += 2;
    else if (e.star === 2) unitDmg += 4;
    else unitDmg += 7;
  }
  return stageBase + unitDmg;
}

// Note: Currently only 1-cost cards enter the active shop pool per requirement ("目前战场只需要出现一费卡")
export function getActiveShopOddsText(): string {
  return '1费 100%（其余费用暂存图鉴）';
}
