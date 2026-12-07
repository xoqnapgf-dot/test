import type { ChartId, DiffLevel, PlatformId } from '../data/chartsData';

export type JudgeType = 'PERFECT' | 'GREAT' | 'GOOD' | 'BAD' | 'MISS';

export interface OffsetSample {
  time: number;
  ms: number; // negative = FAST (early), positive = LATE (late)
  judge: JudgeType;
}

export interface PlayResult {
  chartId: ChartId;
  platform: PlatformId;
  level: DiffLevel;
  diffName: 'HARD' | 'EXPERT' | 'MASTER';
  isAuto: boolean;
  failed: boolean;
  score: number;
  accuracy: number;
  maxCombo: number;
  totalCombo: number;
  perfect: number;
  critPerfect: number;
  great: number;
  good: number;
  bad: number;
  miss: number;
  fastCount: number;
  lateCount: number;
  avgOffsetMs: number;
  stdOffsetMs: number;
  lifeLeft: number;
  rank: 'S' | 'A' | 'B' | 'C' | 'D';
  badge: 'AP' | 'FC' | 'CLEAR' | 'NONE';
  offsets: OffsetSample[];
}

// PJSK standard-inspired timing windows (in seconds)
export const WINDOWS = {
  PERFECT: 0.045,     // ~±2.7 frames @ 60fps (PJSK core 41.7ms, slightly generous for web audio jitter)
  GREAT: 0.085,       // ~±5.1 frames
  GOOD: 0.112,        // ~±6.7 frames
  BAD: 0.132,         // ~±7.9 frames
  MISS: 0.155,
  FLICK_PERFECT: 0.058,
  FLICK_GREAT: 0.098,
  SLIDE_END_PERFECT: 0.078,
  SLIDE_END_GREAT: 0.125,
} as const;

export function computeRank(accuracy: number, failed: boolean): 'S' | 'A' | 'B' | 'C' | 'D' {
  if (failed) return 'D';
  if (accuracy >= 95.0) return 'S';
  if (accuracy >= 88.0) return 'A';
  if (accuracy >= 78.0) return 'B';
  if (accuracy >= 65.0) return 'C';
  return 'D';
}

export function computeBadge(
  perfect: number,
  great: number,
  good: number,
  bad: number,
  miss: number,
  failed: boolean
): 'AP' | 'FC' | 'CLEAR' | 'NONE' {
  if (failed) return 'NONE';
  if (great === 0 && good === 0 && bad === 0 && miss === 0 && perfect > 0) return 'AP';
  if (good === 0 && bad === 0 && miss === 0 && perfect + great > 0) return 'FC';
  return 'CLEAR';
}
