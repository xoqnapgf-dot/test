import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ACTIVE_POOL_CHARS,
  AUTO_XP_PER_ROUND,
  BENCH_SIZE,
  BUY_XP_AMOUNT,
  BUY_XP_COST,
  CAMPAIGN_WAVES,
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
} from './data/characters';
import { CoinIcon, StarGems } from './components/CardArtFrame';
import { CardPreviewModal } from './components/CardPreviewModal';
import {
  CornerBrackets,
  DiamondDivider,
  IconBook,
  IconCrown,
  IconInfinity,
  IconSwords,
  IconVolume,
  SquarePortrait,
} from './components/OrnateFrame';
import { ShopDock } from './components/ShopDock';
import { type InspectedTarget, LeftHud, RightHud } from './components/SideHud';
import { TitleOverlay } from './components/TitleOverlay';
import {
  AI_DIFFICULTY_META,
  aiToWaveDef,
  buildEndlessWave,
  createAiOpponent,
  runAiPrepTurn,
  settleAiRound,
} from './game/aiOpponent';
import { BattleIntroBanner, type IntroBannerData } from './components/BattleIntroBanner';
import { ArenaRenderer } from './game/arenaRenderer';
import { sfx } from './game/audio';
import { CombatEngine, type CombatResult } from './game/combatEngine';
import { type ArenaViewport, screenToSlot } from './game/projection';
import type {
  AiDifficulty,
  AiOpponentState,
  DragState,
  GameMode,
  GamePhase,
  IncomeBreakdown,
  RosterUnit,
  RoundLogEntry,
  ShopSlot,
  StarLevel,
  UnitStatSnapshot,
  WaveDef,
} from './game/types';

let rosterUidSeq = 1;
let toastSeq = 1;
let goldDeltaSeq = 1;

const ENDLESS_RECORD_KEY = 'hengtian_best_endless_wave_v1';

function loadBestEndlessWave(): number {
  try {
    const raw = window.localStorage.getItem(ENDLESS_RECORD_KEY);
    const n = raw ? parseInt(raw, 10) : 0;
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

function saveBestEndlessWave(waveNo: number): void {
  try {
    window.localStorage.setItem(ENDLESS_RECORD_KEY, String(waveNo));
  } catch {
    // file:// 或隐私模式静默忽略
  }
}

function resolveWaveDef(
  mode: GameMode,
  index: number,
  ai: AiOpponentState | null,
  campaignEndless: boolean,
): WaveDef {
  if (mode === 'vs_ai' && ai) {
    return aiToWaveDef(ai, index);
  }
  if (mode === 'endless' || (campaignEndless && index >= CAMPAIGN_WAVES.length)) {
    return buildEndlessWave(index);
  }
  return CAMPAIGN_WAVES[Math.min(index, CAMPAIGN_WAVES.length - 1)];
}

/** 计算当前各 1 费卡剩余卡池（人机对弈模式下双方共享 30 张/种卡池） */
function computePoolRemaining(
  owned: RosterUnit[],
  shop?: ShopSlot[],
  aiRoster?: RosterUnit[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const c of ACTIVE_POOL_CHARS) counts[c.id] = getPoolCopies(c.cost);

  for (const u of owned) {
    if (counts[u.charId] !== undefined) {
      const copies = u.star === 1 ? 1 : u.star === 2 ? 3 : 9;
      counts[u.charId] = Math.max(0, counts[u.charId] - copies);
    }
  }
  if (aiRoster) {
    for (const u of aiRoster) {
      if (counts[u.charId] !== undefined) {
        const copies = u.star === 1 ? 1 : u.star === 2 ? 3 : 9;
        counts[u.charId] = Math.max(0, counts[u.charId] - copies);
      }
    }
  }
  if (shop) {
    for (const s of shop) {
      if (s.charId && !s.purchased && counts[s.charId] !== undefined) {
        counts[s.charId] = Math.max(0, counts[s.charId] - 1);
      }
    }
  }
  return counts;
}

/** 按棋手等级费用概率 + 剩余卡池加权抽取 5 张现役卡（1 费四将 / 2 费盘古·天师） */
function rollShopSlots(owned: RosterUnit[], level: number, aiRoster?: RosterUnit[]): ShopSlot[] {
  const pool = computePoolRemaining(owned, undefined, aiRoster);
  const odds = getShopOdds(level);
  const slots: ShopSlot[] = [];
  for (let i = 0; i < SHOP_SIZE; i++) {
    const availCosts = odds.filter((o) =>
      ACTIVE_POOL_CHARS.some((c) => c.cost === o.cost && (pool[c.id] ?? 0) > 0),
    );
    if (availCosts.length === 0) {
      slots.push({ slotIndex: i, charId: null, purchased: false });
      continue;
    }
    const wSum = availCosts.reduce((acc, o) => acc + o.weight, 0);
    let cr = Math.random() * wSum;
    let cost: 1 | 2 = availCosts[0].cost;
    for (const o of availCosts) {
      cr -= o.weight;
      if (cr <= 0) {
        cost = o.cost;
        break;
      }
    }
    const chars = ACTIVE_POOL_CHARS.filter((c) => c.cost === cost && (pool[c.id] ?? 0) > 0);
    const total = chars.reduce((acc, c) => acc + (pool[c.id] ?? 0), 0);
    let r = Math.random() * total;
    let picked = chars[0].id;
    for (const c of chars) {
      r -= pool[c.id] ?? 0;
      if (r <= 0) {
        picked = c.id;
        break;
      }
    }
    pool[picked] = Math.max(0, pool[picked] - 1);
    slots.push({ slotIndex: i, charId: picked, purchased: false });
  }
  return slots;
}

function findFirstEmptyBench(units: RosterUnit[]): number {
  const used = new Set(units.filter((u) => u.location === 'bench').map((u) => u.benchIndex));
  for (let i = 0; i < BENCH_SIZE; i++) {
    if (!used.has(i)) return i;
  }
  return -1;
}

function findAutoDeploySlot(charId: string, units: RosterUnit[]): { col: number; row: number } {
  const occupied = new Set(units.filter((u) => u.location === 'board').map((u) => `${u.col},${u.row}`));
  const rowOrder =
    charId === 'throne' || charId === 'wukong' || charId === 'pangu' || charId === 'tianshi'
      ? [5, 6, 7, 8, 9]
      : charId === 'izanagi'
        ? [6, 7, 8, 5, 9]
        : [8, 9, 7, 6, 5];
  const colOrder = [4, 3, 5, 2, 6, 1, 7, 0, 8];
  for (const row of rowOrder) {
    for (const col of colOrder) {
      if (!occupied.has(`${col},${row}`)) return { col, row };
    }
  }
  return { col: 4, row: 7 };
}

function resolveAutoMerges(
  initial: RosterUnit[],
  allowBoardMerge: boolean,
): {
  units: RosterUnit[];
  mergedEvents: Array<{ charId: string; star: 2 | 3; location: 'board' | 'bench'; col: number; row: number }>;
} {
  let list = [...initial];
  const mergedEvents: Array<{ charId: string; star: 2 | 3; location: 'board' | 'bench'; col: number; row: number }> = [];

  let changed = true;
  while (changed) {
    changed = false;
    for (const star of [1, 2] as const) {
      const byChar = new Map<string, RosterUnit[]>();
      for (const u of list) {
        if (u.star !== star) continue;
        if (!allowBoardMerge && u.location === 'board') continue;
        const arr = byChar.get(u.charId) ?? [];
        arr.push(u);
        byChar.set(u.charId, arr);
      }
      for (const [charId, group] of byChar.entries()) {
        if (group.length >= 3) {
          group.sort((a, b) => {
            if (a.location !== b.location) return a.location === 'board' ? -1 : 1;
            if (a.location === 'bench') return a.benchIndex - b.benchIndex;
            return a.uid - b.uid;
          });
          const keeper = group[0];
          const removeIds = new Set([group[1].uid, group[2].uid]);
          const nextStar = (star + 1) as 2 | 3;
          const bestStacks = Math.max(
            group[0].growthStacks ?? 0,
            group[1].growthStacks ?? 0,
            group[2].growthStacks ?? 0,
          );
          list = list
            .filter((u) => !removeIds.has(u.uid))
            .map((u) =>
              u.uid === keeper.uid
                ? {
                    ...u,
                    star: nextStar,
                    justMergedAt: performance.now(),
                    growthStacks: charId === 'tianshi' ? bestStacks : u.growthStacks,
                  }
                : u,
            );
          mergedEvents.push({
            charId,
            star: nextStar,
            location: keeper.location,
            col: keeper.col,
            row: keeper.row,
          });
          changed = true;
          break;
        }
      }
      if (changed) break;
    }
  }
  return { units: list, mergedEvents };
}

export function App() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [mode, setMode] = useState<GameMode>('vs_ai');
  const [aiDifficulty, setAiDifficulty] = useState<AiDifficulty>('smart');
  const [aiState, setAiState] = useState<AiOpponentState | null>(null);
  const [campaignEndless, setCampaignEndless] = useState(false);
  const [bestEndlessWave, setBestEndlessWave] = useState<number>(() => loadBestEndlessWave());

  const [waveIndex, setWaveIndex] = useState(0);
  const [hp, setHp] = useState(STARTING_HP);
  const [gold, setGold] = useState(STARTING_GOLD);
  const [goldDelta, setGoldDelta] = useState<{ value: number; id: number } | null>(null);
  const [level, setLevel] = useState(STARTING_LEVEL);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [wins, setWins] = useState(0);

  const [roster, setRoster] = useState<RosterUnit[]>([]);
  const [shop, setShop] = useState<ShopSlot[]>([]);
  const [shopLocked, setShopLocked] = useState(false);
  const [shopCollapsed, setShopCollapsed] = useState(false);

  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [introBanner, setIntroBanner] = useState<IntroBannerData | null>(null);

  const [hoveredUnitUid, setHoveredUnitUid] = useState<number | null>(null);
  const [selectedUnitUid, setSelectedUnitUid] = useState<number | null>(null);
  const [hoveredShopCharId, setHoveredShopCharId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewCharId, setPreviewCharId] = useState<string | null>(null);
  const [previewStar, setPreviewStar] = useState<StarLevel>(1);

  const [roundSummary, setRoundSummary] = useState<IncomeBreakdown | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [combatTime, setCombatTime] = useState(0);
  const [isOvertime, setIsOvertime] = useState(false);
  const [allyStats, setAllyStats] = useState<UnitStatSnapshot[]>([]);
  const [enemyStats, setEnemyStats] = useState<UnitStatSnapshot[]>([]);
  const [logs, setLogs] = useState<RoundLogEntry[]>([]);
  const [liveInspectedTick, setLiveInspectedTick] = useState(0);
  const [isPortraitNarrow, setIsPortraitNarrow] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const benchContainerRef = useRef<HTMLDivElement | null>(null);
  const sellZoneRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<ArenaRenderer | null>(null);
  const engineRef = useRef<CombatEngine | null>(null);
  const viewportRef = useRef<ArenaViewport | null>(null);
  const mergeFlashesRef = useRef<Array<{ col: number; row: number; star: StarLevel; startTime: number }>>([]);

  // 最新状态 refs
  const phaseRef = useRef(phase);
  const modeRef = useRef(mode);
  const aiRef = useRef(aiState);
  const campaignEndlessRef = useRef(campaignEndless);
  const speedRef = useRef(speed);
  const pausedRef = useRef(paused);
  const previewOpenRef = useRef(previewOpen);
  const rosterRef = useRef(roster);
  const waveIndexRef = useRef(waveIndex);
  const hoveredUidRef = useRef(hoveredUnitUid);
  const selectedUidRef = useRef(selectedUnitUid);
  const dragRef = useRef(drag);
  const goldRef = useRef(gold);
  const hpRef = useRef(hp);
  const levelRef = useRef(level);
  const xpRef = useRef(xp);
  const streakRef = useRef(streak);
  const shopLockedRef = useRef(shopLocked);
  const reducedMotionRef = useRef(reducedMotion);

  phaseRef.current = phase;
  modeRef.current = mode;
  aiRef.current = aiState;
  campaignEndlessRef.current = campaignEndless;
  speedRef.current = speed;
  pausedRef.current = paused;
  previewOpenRef.current = previewOpen;
  rosterRef.current = roster;
  waveIndexRef.current = waveIndex;
  hoveredUidRef.current = hoveredUnitUid;
  selectedUidRef.current = selectedUnitUid;
  dragRef.current = drag;
  goldRef.current = gold;
  hpRef.current = hp;
  levelRef.current = level;
  xpRef.current = xp;
  streakRef.current = streak;
  shopLockedRef.current = shopLocked;
  reducedMotionRef.current = reducedMotion;

  const wave = useMemo(
    () => resolveWaveDef(mode, waveIndex, aiState, campaignEndless),
    [mode, waveIndex, aiState, campaignEndless],
  );
  const boardUnits = useMemo(() => roster.filter((u) => u.location === 'board'), [roster]);
  const benchUnits = useMemo(() => roster.filter((u) => u.location === 'bench'), [roster]);
  const poolRemaining = useMemo(
    () => computePoolRemaining(roster, shop, mode === 'vs_ai' && aiState ? aiState.roster : undefined),
    [roster, shop, mode, aiState],
  );

  const showToast = useCallback((text: string) => {
    setToast({ id: toastSeq++, text });
  }, []);

  const flashGold = useCallback((delta: number) => {
    if (delta === 0) return;
    setGoldDelta({ value: delta, id: goldDeltaSeq++ });
  }, []);

  const openPreview = useCallback((charId: string | null, star: StarLevel = 1) => {
    sfx.unlock();
    sfx.playClick();
    setShowHelp(false);
    setPreviewCharId(charId);
    setPreviewStar(star);
    setPreviewOpen(true);
  }, []);

  const addXp = useCallback((amount: number) => {
    let lv = levelRef.current;
    if (lv >= MAX_LEVEL) return;
    let nextXp = xpRef.current + amount;
    let leveled = false;
    while (lv < MAX_LEVEL && nextXp >= (XP_TO_NEXT_LEVEL[lv] ?? 999)) {
      nextXp -= XP_TO_NEXT_LEVEL[lv];
      lv += 1;
      leveled = true;
    }
    if (lv >= MAX_LEVEL) nextXp = 0;
    levelRef.current = lv;
    xpRef.current = nextXp;
    setLevel(lv);
    setXp(nextXp);
    if (leveled) {
      sfx.playLevelUp();
      showToast(`等级提升至 Lv.${lv}（可上阵 ${lv} 张棋子）`);
    }
  }, [showToast]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) {
      setReducedMotion(mq.matches);
      const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener?.('change', handler);
      return () => mq.removeEventListener?.('change', handler);
    }
  }, []);

  useEffect(() => {
    const check = () =>
      setIsPortraitNarrow(window.innerWidth < 860 || window.innerHeight > window.innerWidth * 1.1);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // 开启新棋局（支持指定模式与人机难度）
  const startNewGame = useCallback(
    (targetMode?: GameMode, targetDiff?: AiDifficulty) => {
      sfx.unlock();
      sfx.playCardPlace();
      const useMode = targetMode ?? modeRef.current;
      const useDiff = targetDiff ?? aiDifficulty;
      rosterUidSeq = 1;

      const starterPool = ['wukong', 'throne', 'izanagi', 'yutu'] as const;
      const starterId = starterPool[Math.floor(Math.random() * starterPool.length)];
      const starterRow = starterId === 'yutu' ? 8 : starterId === 'izanagi' ? 6 : 5;
      const initialUnits: RosterUnit[] = [
        {
          uid: rosterUidSeq++,
          charId: starterId,
          star: 1,
          location: 'board',
          col: 4,
          row: starterRow,
          benchIndex: -1,
        },
      ];

      const initAi = useMode === 'vs_ai' ? createAiOpponent(useDiff, initialUnits) : null;
      const startGold = useMode === 'endless' ? 8 : STARTING_GOLD;

      setMode(useMode);
      setAiDifficulty(useDiff);
      setAiState(initAi);
      setCampaignEndless(false);
      setWaveIndex(0);
      setHp(STARTING_HP);
      setGold(startGold);
      setGoldDelta(null);
      levelRef.current = STARTING_LEVEL;
      xpRef.current = 0;
      setLevel(STARTING_LEVEL);
      setXp(0);
      setStreak(0);
      setBestStreak(0);
      setWins(0);
      setRoster(initialUnits);
      setShop(rollShopSlots(initialUnits, STARTING_LEVEL, initAi?.roster));
      setShopLocked(false);
      setShopCollapsed(false);
      setPaused(false);
      setShowHelp(false);
      setRoundSummary(null);
      setAllyStats([]);
      setEnemyStats([]);
      setLogs([]);
      setSelectedUnitUid(initialUnits[0].uid);
      setHoveredUnitUid(null);
      setHoveredShopCharId(null);
      setDrag(null);
      setCombatTime(0);
      setIsOvertime(false);
      engineRef.current?.reset();
      setPhase('prep');

      const starterName = CHARACTER_MAP.get(starterId)!.name;
      if (useMode === 'vs_ai' && initAi) {
        showToast(`对弈「${initAi.name}」 · 开局获得「${starterName}」`);
      } else if (useMode === 'endless') {
        showToast(`无尽试炼启幕 · 开局 8 金币与「${starterName}」`);
      } else {
        showToast(`十阶闯关启幕 · 开局获得「${starterName}」`);
      }
    },
    [aiDifficulty, showToast],
  );

  // 返回标题页切换模式
  const returnToTitle = useCallback(() => {
    sfx.unlock();
    sfx.playClick();
    engineRef.current?.reset();
    setDrag(null);
    setPaused(false);
    setShowHelp(false);
    setRoundSummary(null);
    setHoveredUnitUid(null);
    setHoveredShopCharId(null);
    setPhase('title');
  }, []);

  // 回合战斗结算
  const handleCombatFinish = useCallback(
    (res: CombatResult) => {
      const curMode = modeRef.current;
      const curWaveIdx = waveIndexRef.current;
      const curAi = aiRef.current;
      const curWave = resolveWaveDef(curMode, curWaveIdx, curAi, campaignEndlessRef.current);

      const won = res.winner === 'ally';
      const isDraw = res.winner === 'draw';
      const outcome: 'win' | 'loss' | 'draw' = won ? 'win' : isDraw ? 'draw' : 'loss';

      sfx.playRoundEnd(won);

      let mvp: IncomeBreakdown['mvp'];
      if (engineRef.current) {
        const aSnap = engineRef.current.getStatSnapshots('ally');
        setAllyStats(aSnap);
        setEnemyStats(engineRef.current.getStatSnapshots('enemy'));
        setLogs([...engineRef.current.logs]);
        if (aSnap.length > 0) {
          const top = aSnap[0];
          mvp = {
            charId: top.charId,
            name: top.name,
            star: top.star,
            dmgTotal: Math.round(top.dmgTotal),
            healingDone: Math.round(top.healingDone),
          };
        }
      }

      // 玩家扣血（云顶规则：阶段基础伤害 + 存活敌方非分身棋子星级伤害）
      let hpLost = 0;
      if (res.winner === 'enemy') {
        const stageBase = curWave.stageNum * 2;
        const unitDmg = res.survivingEnemyStars.reduce((acc, st) => acc + (2 + (st - 1) * 2), 0);
        hpLost = stageBase + unitDmg;
      }
      const nextHp = Math.max(0, hpRef.current - hpLost);
      setHp(nextHp);

      // 人机对弈：结算电脑对手扣血与经济
      let enemyHpLost = 0;
      let nextAiHp = 999;
      if (curMode === 'vs_ai' && curAi) {
        if (won) {
          const stageBase = curWave.stageNum * 2;
          const allyDmg = res.survivingAllyStars.reduce((acc, st) => acc + (2 + (st - 1) * 2), 0);
          enemyHpLost = stageBase + allyDmg;
        }
        const updatedAi = settleAiRound(curAi, curWaveIdx, res.winner === 'enemy', isDraw, enemyHpLost);
        nextAiHp = updatedAi.hp;
        aiRef.current = updatedAi;
        setAiState(updatedAi);
      }

      // 更新无尽试炼最高波次记录
      if ((curMode === 'endless' || campaignEndlessRef.current) && won) {
        const clearedWave = curWaveIdx + 1;
        setBestEndlessWave((prev) => {
          if (clearedWave > prev) {
            saveBestEndlessWave(clearedWave);
            return clearedWave;
          }
          return prev;
        });
      }

      // 玩家连胜/连败
      const prevStreak = streakRef.current;
      const nextStreak = isDraw
        ? 0
        : won
          ? prevStreak > 0 ? prevStreak + 1 : 1
          : prevStreak < 0 ? prevStreak - 1 : -1;
      setStreak(nextStreak);
      if (won) {
        setWins((w) => w + 1);
        setBestStreak((b) => Math.max(b, nextStreak));
      }

      // 玩家回合经济（胜场 +1 计入利息门槛）
      const base = getBaseIncome(curWaveIdx);
      const winBonus = won ? 1 : 0;
      const interest = getInterestBonus(goldRef.current + winBonus);
      const streakBonus = getStreakBonus(Math.abs(nextStreak));
      const total = base + interest + streakBonus + winBonus;

      setRoundSummary({
        base,
        interest,
        streak: streakBonus,
        winBonus,
        total,
        hpLost,
        enemyHpLost,
        result: outcome,
        stageLabel: curWave.stageLabel,
        mvp,
      });

      if (nextHp <= 0) {
        setPhase('defeat');
        return;
      }

      if (curMode === 'vs_ai' && nextAiHp <= 0) {
        setPhase('victory');
        return;
      }

      setGold((g) => g + total);
      flashGold(total);

      if (
        curMode === 'campaign' &&
        !campaignEndlessRef.current &&
        won &&
        curWaveIdx === CAMPAIGN_WAVES.length - 1
      ) {
        setPhase('victory');
        return;
      }

      setPhase('round_end');
    },
    [flashGold],
  );

  // 初始化渲染器、战斗引擎与主 rAF 循环
  useEffect(() => {
    const renderer = new ArenaRenderer();
    const engine = new CombatEngine((res) => handleCombatFinish(res));
    rendererRef.current = renderer;
    engineRef.current = engine;

    let raf = 0;
    let last = performance.now();
    let hudAccum = 0;

    const tick = (now: number) => {
      const rawDt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const curPhase = phaseRef.current;
      if ((curPhase === 'combat' || curPhase === 'round_end') && !pausedRef.current && !previewOpenRef.current) {
        engine.step(rawDt * speedRef.current);
        hudAccum += rawDt;
        if (hudAccum >= 0.14) {
          hudAccum = 0;
          setCombatTime(engine.elapsed);
          setIsOvertime(engine.overtime);
          setAllyStats(engine.getStatSnapshots('ally'));
          setEnemyStats(engine.getStatSnapshots('enemy'));
          setLogs(engine.logs.slice(0, 6));
          setLiveInspectedTick((n) => n + 1);
        }
      }

      if (mergeFlashesRef.current.length > 0) {
        mergeFlashesRef.current = mergeFlashesRef.current.filter((m) => now - m.startTime < 1200);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w > 0 && h > 0) {
          if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
          }
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            const curWave = resolveWaveDef(
              modeRef.current,
              waveIndexRef.current,
              aiRef.current,
              campaignEndlessRef.current,
            );
            const vp = renderer.render(ctx, w, h, now / 1000, engine, {
              phase: curPhase,
              allyBoard: rosterRef.current.filter((u) => u.location === 'board'),
              enemyWave: curWave.units,
              hoveredUnitUid: hoveredUidRef.current,
              selectedUnitUid: selectedUidRef.current,
              drag: dragRef.current,
              mergeFlashes: mergeFlashesRef.current,
              reducedMotion: reducedMotionRef.current,
            });
            viewportRef.current = vp;
            ctx.restore();
          }
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [handleCombatFinish]);

  const applyMergeResult = useCallback(
    (nextRaw: RosterUnit[], allowBoard: boolean) => {
      const { units: merged, mergedEvents } = resolveAutoMerges(nextRaw, allowBoard);
      setRoster(merged);
      if (mergedEvents.length > 0) {
        const highest = mergedEvents.reduce((acc, e) => (e.star > acc ? e.star : acc), 2 as 2 | 3);
        sfx.playMerge(highest);
        for (const ev of mergedEvents) {
          const def = CHARACTER_MAP.get(ev.charId);
          if (ev.location === 'board') {
            mergeFlashesRef.current.push({
              col: ev.col,
              row: ev.row,
              star: ev.star,
              startTime: performance.now(),
            });
          }
          if (def) {
            showToast(
              ev.star === 3 && ev.charId === 'wukong'
                ? `「${def.name}」晋升 3★！解锁被动「毫毛分身」`
                : `「${def.name}」三合一升至 ${ev.star}★！`,
            );
          }
        }
      }
      return merged;
    },
    [showToast],
  );

  const proceedNextRound = useCallback(() => {
    if (phaseRef.current !== 'round_end' && phaseRef.current !== 'victory') return;
    sfx.unlock();
    sfx.playClick();

    // 立即切回 prep 防止连按 Space 触发两次
    phaseRef.current = 'prep';
    setPhase('prep');

    const nextIdx = waveIndexRef.current + 1;
    waveIndexRef.current = nextIdx;
    setWaveIndex(nextIdx);
    setRoundSummary(null);
    setCombatTime(0);
    setIsOvertime(false);
    setPaused(false);
    setHoveredUnitUid(null);
    setHoveredShopCharId(null);
    engineRef.current?.reset();

    addXp(AUTO_XP_PER_ROUND);
    // 天师「万分日进」：仅上阵参战的天师每经过 1 个战斗回合永久 +1 成长层（上限 10）
    let tianshiGrew = 0;
    const grownRoster = rosterRef.current.map((u) => {
      if (u.charId === 'tianshi' && u.location === 'board' && (u.growthStacks ?? 0) < 10) {
        tianshiGrew++;
        return { ...u, growthStacks: Math.min(10, (u.growthStacks ?? 0) + 1) };
      }
      return u;
    });
    if (tianshiGrew > 0) {
      showToast(`「天师」万分日进 +1 层（血/攻永久 +2.5%）`);
    }
    const mergedRoster = applyMergeResult(grownRoster, true);

    // 人机对弈模式：AI 执行本轮自动经验 + 搜牌升星 + 战术布阵
    let nextAiRoster: RosterUnit[] | undefined;
    if (modeRef.current === 'vs_ai' && aiRef.current) {
      const nextAi = runAiPrepTurn(aiRef.current, nextIdx, mergedRoster, true);
      aiRef.current = nextAi;
      setAiState(nextAi);
      nextAiRoster = nextAi.roster;
    }

    if (!shopLockedRef.current) {
      setShop(rollShopSlots(mergedRoster, levelRef.current, nextAiRoster));
    } else {
      setShopLocked(false);
    }
  }, [addXp, applyMergeResult, showToast]);

  const handleBuySlot = useCallback(
    (slotIndex: number) => {
      sfx.unlock();
      const slot = shop[slotIndex];
      if (!slot || !slot.charId || slot.purchased) return;
      const def = CHARACTER_MAP.get(slot.charId);
      if (!def) return;
      if (gold < def.cost) {
        showToast('金币不足');
        return;
      }

      const emptyBench = findFirstEmptyBench(roster);
      const allowBoardMerge = phase === 'prep';
      const matching1Star = roster.filter(
        (u) => u.charId === def.id && u.star === 1 && (allowBoardMerge || u.location === 'bench'),
      );

      if (emptyBench === -1 && matching1Star.length < 2) {
        showToast('备战席已满（凑齐三张可满席直合）');
        return;
      }

      setGold((g) => g - def.cost);
      flashGold(-def.cost);
      setHoveredShopCharId(null);
      setShop((prev) => prev.map((s) => (s.slotIndex === slotIndex ? { ...s, purchased: true } : s)));
      sfx.playBuy();

      const newUnit: RosterUnit = {
        uid: rosterUidSeq++,
        charId: def.id,
        star: 1,
        location: 'bench',
        col: -1,
        row: -1,
        benchIndex: emptyBench === -1 ? 0 : emptyBench,
      };

      const nextList = [...roster, newUnit];
      applyMergeResult(nextList, allowBoardMerge);

      if (!allowBoardMerge) {
        const total1 = nextList.filter((u) => u.charId === def.id && u.star === 1).length;
        if (total1 >= 3 && matching1Star.length < 2) {
          showToast(`已购入「${def.name}」，本回合结束后自动升星`);
        }
      }
    },
    [shop, gold, roster, phase, flashGold, applyMergeResult, showToast],
  );

  const handleReroll = useCallback(() => {
    sfx.unlock();
    if (gold < REROLL_COST) {
      showToast('金币不足（刷新需要 2 金币）');
      return;
    }
    setGold((g) => g - REROLL_COST);
    flashGold(-REROLL_COST);
    setHoveredShopCharId(null);
    setShopLocked(false);
    setShop(rollShopSlots(roster, level, mode === 'vs_ai' && aiState ? aiState.roster : undefined));
    sfx.playReroll();
  }, [gold, roster, mode, aiState, flashGold, showToast]);

  const handleBuyXp = useCallback(() => {
    sfx.unlock();
    if (level >= MAX_LEVEL) {
      showToast('已达到最高等级 Lv.10');
      return;
    }
    if (gold < BUY_XP_COST) {
      showToast('金币不足（购买经验需要 4 金币）');
      return;
    }
    setGold((g) => g - BUY_XP_COST);
    flashGold(-BUY_XP_COST);
    sfx.playXp();
    addXp(BUY_XP_AMOUNT);
  }, [level, gold, flashGold, addXp, showToast]);

  const sellUnit = useCallback(
    (uid: number) => {
      const u = roster.find((x) => x.uid === uid);
      if (!u) return;
      if (phase !== 'prep' && u.location === 'board') {
        showToast('战斗中无法出售正在参战的棋子');
        return;
      }
      const def = CHARACTER_MAP.get(u.charId);
      if (!def) return;
      const refund = getSellValue(def.cost, u.star);
      setRoster((prev) => prev.filter((x) => x.uid !== uid));
      setGold((g) => g + refund);
      flashGold(refund);
      if (selectedUnitUid === uid) setSelectedUnitUid(null);
      if (hoveredUnitUid === uid) setHoveredUnitUid(null);
      sfx.playSell();
      showToast(`出售「${def.name} ${u.star}★」 · +${refund} 金币`);
    },
    [roster, phase, selectedUnitUid, hoveredUnitUid, flashGold, showToast],
  );

  const quickToggleDeploy = useCallback(
    (uid: number) => {
      if (phase !== 'prep') return;
      const u = roster.find((x) => x.uid === uid);
      if (!u) return;
      if (u.location === 'bench') {
        const curBoard = roster.filter((x) => x.location === 'board').length;
        if (curBoard >= level) {
          showToast(`上阵人数已达上限（${curBoard}/${level}），可拖拽换位或购买经验升级`);
          return;
        }
        const slot = findAutoDeploySlot(u.charId, roster);
        setRoster((prev) =>
          prev.map((x) =>
            x.uid === uid ? { ...x, location: 'board', col: slot.col, row: slot.row, benchIndex: -1 } : x,
          ),
        );
        setHoveredUnitUid(null);
        setSelectedUnitUid(uid);
        sfx.playCardPlace();
      } else {
        const empty = findFirstEmptyBench(roster);
        if (empty === -1) {
          showToast('备战席已满');
          return;
        }
        setRoster((prev) =>
          prev.map((x) =>
            x.uid === uid ? { ...x, location: 'bench', benchIndex: empty, col: -1, row: -1 } : x,
          ),
        );
        setHoveredUnitUid(null);
        setSelectedUnitUid(uid);
        sfx.playCardPlace();
      }
    },
    [phase, roster, level, showToast],
  );

  const handleStartCombat = useCallback(() => {
    if (phase !== 'prep') return;
    sfx.unlock();
    let working = [...roster];
    let curBoard = working.filter((u) => u.location === 'board').length;
    if (curBoard < level) {
      const benchSorted = working
        .filter((u) => u.location === 'bench')
        .sort((a, b) => b.star - a.star || a.benchIndex - b.benchIndex);
      let deployed = 0;
      for (const bu of benchSorted) {
        if (curBoard >= level) break;
        const slot = findAutoDeploySlot(bu.charId, working);
        working = working.map((x) =>
          x.uid === bu.uid ? { ...x, location: 'board', col: slot.col, row: slot.row, benchIndex: -1 } : x,
        );
        curBoard++;
        deployed++;
      }
      if (deployed > 0) {
        setRoster(working);
        showToast(`已自动补位上阵 ${deployed} 张棋子`);
      }
    }

    if (curBoard === 0) {
      showToast('请先从下方商店购买并上阵至少 1 张棋子');
      return;
    }

    setDrag(null);
    setPaused(false);
    setShowHelp(false);
    setRoundSummary(null);
    setHoveredUnitUid(null);
    setHoveredShopCharId(null);
    setSelectedUnitUid(null);
    setCombatTime(0);
    setIsOvertime(false);
    setPhase('combat');
    engineRef.current?.startBattle(working, wave.units, !muted);

    // 开战书法战幕（1.9s 自动消散）
    const bannerTitle = mode === 'vs_ai' && aiState ? aiState.name : wave.title;
    const bannerSub =
      mode === 'vs_ai'
        ? `人机对弈 · ${AI_DIFFICULTY_META[aiDifficulty].label}棋力 · ${wave.stageLabel}`
        : mode === 'endless' || campaignEndless
          ? `无尽试炼 · ${wave.stageLabel} · ${wave.subtitle}`
          : `十阶闯关 · ${wave.stageLabel} · ${wave.subtitle}`;
    setIntroBanner({ title: bannerTitle, sub: bannerSub, key: Date.now() });
    window.setTimeout(() => setIntroBanner((cur) => (cur && Date.now() - cur.key > 1800 ? null : cur)), 1950);
  }, [phase, roster, level, wave, muted, mode, aiState, aiDifficulty, campaignEndless, showToast]);

  // 全局拖拽移动与释放
  useEffect(() => {
    if (!drag) return;

    const computeHover = (clientX: number, clientY: number) => {
      let hoverSellZone = false;
      const sellEl = sellZoneRef.current;
      if (sellEl) {
        const sr = sellEl.getBoundingClientRect();
        if (clientX >= sr.left && clientX <= sr.right && clientY >= sr.top && clientY <= sr.bottom) {
          hoverSellZone = true;
        }
      }

      let hoverBenchIndex: number | null = null;
      if (!hoverSellZone && benchContainerRef.current) {
        const slots = benchContainerRef.current.querySelectorAll<HTMLElement>('[data-bench-index]');
        for (const el of slots) {
          const r = el.getBoundingClientRect();
          if (clientX >= r.left - 4 && clientX <= r.right + 4 && clientY >= r.top - 6 && clientY <= r.bottom + 6) {
            hoverBenchIndex = Number(el.dataset.benchIndex);
            break;
          }
        }
      }

      let hoverBoardSlot: { col: number; row: number } | null = null;
      if (
        !hoverSellZone &&
        hoverBenchIndex === null &&
        phaseRef.current === 'prep' &&
        canvasRef.current &&
        viewportRef.current
      ) {
        const cr = canvasRef.current.getBoundingClientRect();
        if (clientX >= cr.left && clientX <= cr.right && clientY >= cr.top && clientY <= cr.bottom) {
          hoverBoardSlot = screenToSlot(viewportRef.current, clientX - cr.left, clientY - cr.top, true);
        }
      }

      return { hoverSellZone, hoverBenchIndex, hoverBoardSlot };
    };

    const onMove = (e: PointerEvent) => {
      const h = computeHover(e.clientX, e.clientY);
      setDrag((prev) =>
        prev
          ? {
              ...prev,
              pointerX: e.clientX,
              pointerY: e.clientY,
              ...h,
            }
          : null,
      );
    };

    const onUp = (e: PointerEvent) => {
      const curDrag = dragRef.current;
      if (!curDrag) return;
      const h = computeHover(e.clientX, e.clientY);

      if (h.hoverSellZone) {
        sellUnit(curDrag.unitUid);
      } else if (h.hoverBenchIndex !== null) {
        const targetIdx = h.hoverBenchIndex;
        setRoster((prev) => {
          const moving = prev.find((u) => u.uid === curDrag.unitUid);
          if (!moving) return prev;
          if (moving.location === 'board' && phaseRef.current !== 'prep') return prev;
          const occupant = prev.find(
            (u) => u.location === 'bench' && u.benchIndex === targetIdx && u.uid !== moving.uid,
          );
          if (!occupant) {
            return prev.map((u) =>
              u.uid === moving.uid ? { ...u, location: 'bench', benchIndex: targetIdx, col: -1, row: -1 } : u,
            );
          }
          return prev.map((u) => {
            if (u.uid === moving.uid) {
              return { ...u, location: 'bench', benchIndex: targetIdx, col: -1, row: -1 };
            }
            if (u.uid === occupant.uid) {
              return {
                ...u,
                location: moving.location,
                benchIndex: moving.benchIndex,
                col: moving.col,
                row: moving.row,
              };
            }
            return u;
          });
        });
        sfx.playCardPlace();
      } else if (h.hoverBoardSlot && phaseRef.current === 'prep') {
        const { col, row } = h.hoverBoardSlot;
        setRoster((prev) => {
          const moving = prev.find((u) => u.uid === curDrag.unitUid);
          if (!moving) return prev;
          const occupant = prev.find(
            (u) => u.location === 'board' && u.col === col && u.row === row && u.uid !== moving.uid,
          );
          if (occupant) {
            sfx.playCardPlace();
            return prev.map((u) => {
              if (u.uid === moving.uid) return { ...u, location: 'board', col, row, benchIndex: -1 };
              if (u.uid === occupant.uid) {
                return {
                  ...u,
                  location: moving.location,
                  col: moving.col,
                  row: moving.row,
                  benchIndex: moving.benchIndex,
                };
              }
              return u;
            });
          }
          if (moving.location === 'bench') {
            const boardCount = prev.filter((u) => u.location === 'board').length;
            if (boardCount >= level) {
              showToast(`人口已满（${boardCount}/${level}），可拖至已有棋子换位或升级`);
              return prev;
            }
          }
          sfx.playCardPlace();
          return prev.map((u) =>
            u.uid === moving.uid ? { ...u, location: 'board', col, row, benchIndex: -1 } : u,
          );
        });
      }

      setDrag(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [drag !== null, level, sellUnit, showToast]);

  // 键盘快捷键
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        if (previewOpen) setPreviewOpen(false);
        else if (showHelp) setShowHelp(false);
        else setSelectedUnitUid(null);
        return;
      }
      if (e.key === 'Tab' || e.key.toLowerCase() === 'c') {
        e.preventDefault();
        setShowHelp(false);
        setPreviewOpen((v) => {
          if (!v) setPreviewCharId(null);
          return !v;
        });
        return;
      }
      if (previewOpen || phase === 'title') return;

      const k = e.key.toLowerCase();
      if (k === 'd') {
        e.preventDefault();
        handleReroll();
      } else if (k === 'f') {
        e.preventDefault();
        handleBuyXp();
      } else if (k === 'e') {
        const target =
          hoveredUnitUid && hoveredUnitUid > 0
            ? hoveredUnitUid
            : selectedUnitUid && selectedUnitUid > 0
              ? selectedUnitUid
              : null;
        if (target) {
          e.preventDefault();
          sellUnit(target);
        }
      } else if (k === 'w') {
        const target =
          hoveredUnitUid && hoveredUnitUid > 0
            ? hoveredUnitUid
            : selectedUnitUid && selectedUnitUid > 0
              ? selectedUnitUid
              : null;
        if (target) {
          e.preventDefault();
          quickToggleDeploy(target);
        }
      } else if (k === 'm') {
        setMuted(sfx.toggleMute());
      } else if (k === 'p' && phase === 'combat') {
        setPaused((p) => !p);
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'prep') handleStartCombat();
        else if (phase === 'combat') setPaused((p) => !p);
        else if (phase === 'round_end') proceedNextRound();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    previewOpen,
    showHelp,
    phase,
    handleReroll,
    handleBuyXp,
    hoveredUnitUid,
    selectedUnitUid,
    sellUnit,
    quickToggleDeploy,
    handleStartCombat,
    proceedNextRound,
  ]);

  const getCanvasHitUnits = useCallback(() => {
    if (phase === 'combat' || phase === 'round_end') {
      return (engineRef.current?.units ?? []).map((u) => ({
        uid: u.uid,
        x: u.x,
        y: u.y,
        isClone: u.isClone,
        yutuRaging: u.yutuRaging,
        alive: u.alive,
      }));
    }
    const items: Array<{ uid: number; x: number; y: number }> = [];
    wave.units.forEach((e, idx) => items.push({ uid: -(idx + 1), x: e.col + 0.5, y: e.row + 0.5 }));
    for (const u of boardUnits) items.push({ uid: u.uid, x: u.col + 0.5, y: u.row + 0.5 });
    return items;
  }, [phase, wave, boardUnits]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drag || !canvasRef.current || !rendererRef.current || !viewportRef.current || phase === 'title') return;
    const r = canvasRef.current.getBoundingClientRect();
    const hit = rendererRef.current.hitTestUnit(
      viewportRef.current,
      e.clientX - r.left,
      e.clientY - r.top,
      getCanvasHitUnits(),
    );
    setHoveredUnitUid(hit);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 || !canvasRef.current || !rendererRef.current || !viewportRef.current || phase === 'title') return;
    sfx.unlock();
    setShowHelp(false);
    const r = canvasRef.current.getBoundingClientRect();
    const hit = rendererRef.current.hitTestUnit(
      viewportRef.current,
      e.clientX - r.left,
      e.clientY - r.top,
      getCanvasHitUnits(),
    );

    if (hit === null) {
      setSelectedUnitUid(null);
      return;
    }

    setSelectedUnitUid(hit);
    if (phase === 'prep' && hit > 0) {
      const unit = boardUnits.find((u) => u.uid === hit);
      if (unit) {
        sfx.playCardPickup();
        setDrag({
          source: 'board',
          unitUid: unit.uid,
          charId: unit.charId,
          star: unit.star,
          pointerX: e.clientX,
          pointerY: e.clientY,
          hoverBoardSlot: { col: unit.col, row: unit.row },
          hoverBenchIndex: null,
          hoverSellZone: false,
        });
      }
    }
  };

  const handleCanvasContextMenu = (e: React.MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!canvasRef.current || !rendererRef.current || !viewportRef.current || phase === 'title') return;
    const r = canvasRef.current.getBoundingClientRect();
    const hit = rendererRef.current.hitTestUnit(
      viewportRef.current,
      e.clientX - r.left,
      e.clientY - r.top,
      getCanvasHitUnits(),
    );
    if (hit === null) return;
    if (phase === 'combat' || phase === 'round_end') {
      const cu = engineRef.current?.units.find((u) => u.uid === hit);
      if (cu) openPreview(cu.charId, cu.isClone ? 3 : cu.star);
    } else if (hit > 0) {
      const ru = boardUnits.find((u) => u.uid === hit);
      if (ru) openPreview(ru.charId, ru.star);
    } else {
      const eu = wave.units[-hit - 1];
      if (eu) openPreview(eu.charId, eu.star);
    }
  };

  const handleBenchPointerDown = (e: React.PointerEvent, unit: RosterUnit) => {
    sfx.unlock();
    sfx.playCardPickup();
    setSelectedUnitUid(unit.uid);
    setDrag({
      source: 'bench',
      unitUid: unit.uid,
      charId: unit.charId,
      star: unit.star,
      pointerX: e.clientX,
      pointerY: e.clientY,
      hoverBoardSlot: null,
      hoverBenchIndex: unit.benchIndex,
      hoverSellZone: false,
    });
  };

  const inspectedTarget = useMemo<InspectedTarget | null>(() => {
    void liveInspectedTick;
    if (hoveredShopCharId) {
      return { charId: hoveredShopCharId, star: 1, side: 'ally' };
    }
    const uid = hoveredUnitUid ?? selectedUnitUid;
    if (uid === null) return null;

    if (phase === 'combat' || phase === 'round_end') {
      const cu = engineRef.current?.units.find((u) => u.uid === uid);
      if (cu) return { charId: cu.charId, star: cu.star, side: cu.side, liveUnit: cu, growthStacks: cu.tianshiStacks };
      const bu = roster.find((u) => u.uid === uid && u.location === 'bench');
      if (bu) {
        return {
          charId: bu.charId,
          star: bu.star,
          side: 'ally',
          ownedUid: bu.uid,
          ownedLocation: 'bench',
          growthStacks: bu.growthStacks,
        };
      }
      return null;
    }

    if (uid > 0) {
      const ru = roster.find((u) => u.uid === uid);
      if (ru) {
        return {
          charId: ru.charId,
          star: ru.star,
          side: 'ally',
          ownedUid: ru.uid,
          ownedLocation: ru.location,
          growthStacks: ru.growthStacks,
        };
      }
    } else {
      const eu = wave.units[-uid - 1];
      if (eu) return { charId: eu.charId, star: eu.star, side: 'enemy', growthStacks: eu.growthStacks };
    }
    return null;
  }, [hoveredShopCharId, hoveredUnitUid, selectedUnitUid, phase, roster, wave, liveInspectedTick]);

  const dragDef = drag ? CHARACTER_MAP.get(drag.charId) : null;
  const threeStarCount = roster.filter((u) => u.star === 3).length;

  const modeBadgeLabel =
    mode === 'vs_ai' ? '人机对弈' : mode === 'endless' || campaignEndless ? '无尽试炼' : '十阶闯关';

  return (
    <div className="relative w-screen h-screen overflow-hidden flex flex-col bg-[#0d1015] text-[#f3efe6]">
      {/* ==================== 悬浮器物化顶栏（取消全宽死板黑条） ==================== */}
      {phase !== 'title' && (
        <header className="pointer-events-none absolute top-0 inset-x-0 z-30 h-[44px] px-4 grid grid-cols-[1fr_auto_1fr] items-start gap-3 select-none">
          {/* 左：轻盈悬浮品牌星徽与圆弧模式玉签 */}
          <div className="pointer-events-auto flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={returnToTitle}
              className="group inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0d1016]/72 border border-[#d6b26a]/30 hover:border-[#f0cf82]/70 backdrop-blur-md transition-all cursor-pointer shadow-md"
              title="返回主界面切换游戏模式"
            >
              <svg width="14" height="14" viewBox="0 0 20 20" className="text-[#f0cc78] group-hover:rotate-45 transition-transform duration-300">
                <polygon points="10,1 12.5,7.5 19,10 12.5,12.5 10,19 7.5,12.5 1,10 7.5,7.5" fill="currentColor" />
              </svg>
              <span className="font-serif-display text-sm font-bold tracking-wider text-[#f7e2ab]">
                衡天 · 弈册
              </span>
            </button>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs bg-[#0d1016]/72 border border-white/14 backdrop-blur-md text-[#e6d7b8] shadow-md">
              {mode === 'vs_ai' ? (
                <IconSwords size={12} className="text-[#f0cb78]" />
              ) : mode === 'endless' || campaignEndless ? (
                <IconInfinity size={13} className="text-[#f0cb78]" />
              ) : (
                <IconCrown size={12} className="text-[#f0cb78]" />
              )}
              <span>{modeBadgeLabel}</span>
            </span>
          </div>

          {/* 中：倒挂梯形「青铜星盘阶段盾牌」 */}
          <div className="pointer-events-auto flex items-center">
            <span className="hidden lg:block w-12 h-px bg-gradient-to-r from-transparent to-[#e5c070]/65 -mr-1" />
            <div
              className="stage-crest px-[1.5px] pb-[1.5px]"
              style={{
                background: 'linear-gradient(180deg, rgba(242,208,132,0.72) 0%, rgba(180,136,58,0.62) 100%)',
              }}
            >
              <div className="stage-crest px-8 py-1.5 flex items-center gap-2.5 bg-gradient-to-b from-[#171b24]/95 to-[#0c0f15]/95">
                <span className="font-num text-xs font-bold text-[#ffe6a0] tracking-wide">
                  {mode === 'endless' ? `第 ${waveIndex + 1} 波` : `阶段 ${wave.stageLabel}`}
                </span>
                <span className="w-1.5 h-1.5 rotate-45 bg-[#e8c26e]" />
                <span className={`text-xs font-medium ${isOvertime && phase === 'combat' ? 'text-[#ff9c8a]' : 'text-[#eeeae0]'}`}>
                  {phase === 'prep'
                    ? '备战布阵'
                    : phase === 'combat'
                      ? isOvertime
                        ? `加时赛 · ${combatTime.toFixed(1)}s`
                        : paused
                          ? `已暂停 · ${combatTime.toFixed(1)}s`
                          : `交战中 · ${combatTime.toFixed(1)}s`
                      : phase === 'round_end'
                        ? '回合结算'
                        : phase === 'victory'
                          ? '弈局大捷'
                          : '弈局落幕'}
                </span>
                {mode === 'campaign' && !campaignEndless && (
                  <span className="text-xs text-[#a59f94] font-num">
                    {waveIndex + 1}/{CAMPAIGN_WAVES.length}
                  </span>
                )}
              </div>
            </div>
            <span className="hidden lg:block w-12 h-px bg-gradient-to-l from-transparent to-[#e5c070]/65 -ml-1" />
          </div>

          {/* 右：圆铸金属功能钮组 */}
          <div className="pointer-events-auto flex items-center justify-end gap-1.5 pt-2">
            <div className="inline-flex items-center rounded-full bg-[#0d1016]/82 border border-[#d4b67a]/34 p-0.5 text-xs backdrop-blur-md shadow-md">
              {([1, 1.5, 2] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => {
                    sfx.unlock();
                    setSpeed(sp);
                  }}
                  className={`px-2 py-0.5 rounded-full font-num cursor-pointer transition-colors ${
                    speed === sp
                      ? 'bg-[#d9b262]/36 text-[#fff4d1] font-bold'
                      : 'text-[#a5a096] hover:text-white'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMuted(sfx.toggleMute())}
              className="orb-btn w-8 h-8 text-[#e0dbd0]"
              title="切换音效 [M]"
            >
              <IconVolume muted={muted} size={13} />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowHelp((v) => !v)}
                className={`orb-btn w-8 h-8 text-xs font-num font-bold ${
                  showHelp ? '!border-[#f2d080] text-[#fff3d1]' : 'text-[#e0dbd0]'
                }`}
                title="操作与规则说明"
              >
                ?
              </button>
              {showHelp && (
                <div className="plate-obsidian absolute right-8 top-full mt-2 w-[278px] z-50 p-3.5 text-xs space-y-2 !border-[#e0be72]/60">
                  <CornerBrackets tone="gold" size={6} />
                  <div className="font-serif-display font-bold text-[#f5dda2]">快捷操作与核心规则</div>
                  <DiamondDivider />
                  <div className="space-y-1 text-[#dcd7ce]">
                    <div className="flex justify-between"><span>刷新商店 / 买经验</span><span className="font-num text-[#ffe396]">D / F</span></div>
                    <div className="flex justify-between"><span>快捷上下阵 / 出售</span><span className="font-num text-[#ffe396]">W / E</span></div>
                    <div className="flex justify-between"><span>开战 / 暂停 / 下轮</span><span className="font-num text-[#ffe396]">Space</span></div>
                    <div className="flex justify-between"><span>打开全卡图鉴</span><span className="font-num text-[#ffe396]">Tab / C</span></div>
                    <div className="flex justify-between"><span>预览任意卡牌</span><span className="text-[#dce4ee]">鼠标右键</span></div>
                  </div>
                  <DiamondDivider />
                  <p className="text-[#b5b0a5] leading-relaxed">
                    三合一自动升星（血/攻 1.0× / 1.8× / 3.24×）；普攻回蓝 +10，<span className="text-[#92dbff]">受击回蓝 = 1% 减伤前 + 7% 减伤后伤害（单次上限 42.5，施法/引导/狂暴期锁蓝）</span>；减伤 = 100 / (100 + 抗性)；35 秒加时。
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => openPreview(null, 1)}
              className="sheen-btn orb-btn px-3 h-8 text-xs font-semibold !border-[#c6d2e0]/58 text-[#f0f4f9] gap-1.5"
              title="打开全卡图鉴 [Tab / C]"
            >
              <IconBook size={13} />
              <span>牌库 (41)</span>
            </button>

            <button
              type="button"
              onClick={() => startNewGame()}
              className="orb-btn px-2.5 h-8 text-xs text-[#e0dbd0] hover:!border-[#e87b86]/80 hover:text-[#ffd8dc]"
            >
              重开
            </button>

            <button
              type="button"
              onClick={returnToTitle}
              className="orb-btn px-2.5 h-8 text-xs text-[#ebd8ae]"
            >
              模式
            </button>
          </div>
        </header>
      )}

      {/* ==================== 中央无格子 10 格高主战场画布 ==================== */}
      <main className="relative flex-1 min-h-0 w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={handleCanvasPointerMove}
          onPointerDown={handleCanvasPointerDown}
          onPointerLeave={() => {
            if (!drag) setHoveredUnitUid(null);
          }}
          onContextMenu={handleCanvasContextMenu}
          className={`w-full h-full block ${
            drag
              ? 'cursor-grabbing'
              : hoveredUnitUid !== null && hoveredUnitUid > 0 && phase === 'prep'
                ? 'cursor-grab'
                : 'cursor-default'
          }`}
        />

        {/* 左右悬浮器物化 HUD（避开顶部悬浮徽章） */}
        {phase !== 'title' && (
          <div className="pointer-events-none absolute inset-0 flex items-start justify-between px-3.5 pt-[52px] pb-2">
            <LeftHud
              mode={mode === 'endless' || campaignEndless ? 'endless' : mode}
              hp={hp}
              maxHp={STARTING_HP}
              gold={gold}
              streak={streak}
              wave={wave}
              ai={aiState}
              poolRemaining={poolRemaining}
              boardCount={boardUnits.length}
              level={level}
              bestEndlessWave={bestEndlessWave}
              onInspectChar={(id, st) => openPreview(id, st ?? 1)}
            />
            <RightHud
              phase={phase}
              inspected={inspectedTarget}
              allyStats={allyStats}
              enemyStats={enemyStats}
              logs={logs}
              onOpenFullPreview={(id, st) => openPreview(id, st)}
              onQuickToggleDeploy={quickToggleDeploy}
              onQuickSell={sellUnit}
            />
          </div>
        )}

        {/* 轻量提示条 */}
        {toast && phase !== 'title' && (
        <div
          key={toast.id}
          className="toast-pop pointer-events-none fixed top-[44px] left-1/2 z-40 px-4 py-1 rounded-full bg-[#0e1118]/90 border border-[#e5c272]/60 text-xs font-medium text-[#faf5ea] backdrop-blur-md shadow-[0_8px_22px_rgba(0,0,0,0.65)] whitespace-nowrap"
        >
          {toast.text}
        </div>
        )}

        {/* 暂停牌匾 */}
        {phase === 'combat' && paused && !previewOpen && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-20">
            <div className="plate-silver px-7 py-3 font-serif-display text-lg font-bold tracking-widest text-[#f5f8fc]">
              <CornerBrackets tone="silver" size={7} />
              战斗已暂停 · 按 Space 继续
            </div>
          </div>
        )}

        {/* 回合结算浮雕战报卷（星芒冠饰 + MVP + 横向金印收入徽章） */}
        {phase === 'round_end' && roundSummary && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center z-25">
            <div
              className="pointer-events-auto relative w-[392px] rounded-2xl px-6 pt-5 pb-5 border backdrop-blur-md shadow-[0_28px_72px_rgba(0,0,0,0.88)]"
              style={{
                borderColor: roundSummary.result === 'loss' ? 'rgba(232,126,136,0.58)' : 'rgba(232,196,118,0.65)',
                background:
                  roundSummary.result === 'loss'
                    ? 'radial-gradient(120% 55% at 50% 0%, rgba(168,48,62,0.28) 0%, rgba(14,16,22,0.96) 68%)'
                    : 'radial-gradient(120% 55% at 50% 0%, rgba(224,180,88,0.24) 0%, rgba(14,16,22,0.96) 68%)',
              }}
            >
              {/* 顶部星芒冠印 */}
              <div className="flex flex-col items-center text-center mb-3">
                <div className="flex items-center gap-2 text-xs text-[#d4c8ae] tracking-widest mb-1">
                  <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#e5c274]/70" />
                  <span className="font-num">
                    {mode === 'endless' ? `第 ${waveIndex + 1} 波` : `阶段 ${roundSummary.stageLabel}`}
                  </span>
                  <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#e5c274]/70" />
                </div>
                <div
                  className={`font-serif-display text-[26px] leading-tight font-bold tracking-[0.14em] ${
                    roundSummary.result === 'win'
                      ? 'text-[#ffe69c]'
                      : roundSummary.result === 'draw'
                        ? 'text-[#dce4ee]'
                        : 'text-[#f7949f]'
                  }`}
                >
                  {roundSummary.result === 'win'
                    ? mode === 'vs_ai' && roundSummary.enemyHpLost > 0
                      ? `胜出 · 敌血 -${roundSummary.enemyHpLost}`
                      : '回合胜利'
                    : roundSummary.result === 'draw'
                      ? '势均力敌 · 平局'
                      : `惜败 · 生命 -${roundSummary.hpLost}`}
                </div>
              </div>

              {/* 本轮最佳输出棋子 */}
              {roundSummary.mvp && (() => {
                const mvpCost = CHARACTER_MAP.get(roundSummary.mvp.charId)?.cost ?? 1;
                const mvpRim =
                  mvpCost === 2
                    ? 'linear-gradient(140deg, #b8f0de, #58b096, #275c4d)'
                    : 'linear-gradient(140deg, #f2f6fb, #c4cdd8, #7e8999)';
                return (
                  <div className="mb-3.5 px-3.5 py-2 rounded-full bg-black/42 border border-[#d6b26a]/28 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 p-[1.5px] rounded-[6px] shrink-0" style={{ background: mvpRim }}>
                        <SquarePortrait artKey={roundSummary.mvp.charId} alt={roundSummary.mvp.name} className="w-full h-full rounded-[4.5px]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-[#e8c980] leading-none">本轮首功</div>
                        <div className="font-serif-display text-sm font-bold text-[#faf6ec] truncate mt-0.5">
                          {roundSummary.mvp.name} <span className="font-num text-xs text-[#e6c882]">{roundSummary.mvp.star}★</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-num shrink-0 pr-1">
                      <div className="text-sm font-bold text-[#f7cc80] leading-none">{roundSummary.mvp.dmgTotal}</div>
                      {roundSummary.mvp.healingDone > 0 && (
                        <div className="text-xs text-[#7ef2c4] mt-0.5">+{roundSummary.mvp.healingDone} 疗</div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* 横向紧凑金印收入徽章 */}
              <div className="grid grid-cols-4 gap-1.5 mb-3 text-center text-xs">
                {[
                  { label: '基础', val: `+${roundSummary.base}`, tone: 'text-[#ece8de]' },
                  { label: '利息', val: `+${roundSummary.interest}`, tone: 'text-[#ffe08a]' },
                  { label: '连势', val: `+${roundSummary.streak}`, tone: 'text-[#f2c882]' },
                  { label: '胜场', val: `+${roundSummary.winBonus}`, tone: roundSummary.winBonus > 0 ? 'text-[#8cf2c8]' : 'text-[#7c786e]' },
                ].map((it) => (
                  <div key={it.label} className="rounded-lg bg-black/38 border border-white/8 py-1.5 px-1">
                    <div className="text-[#a5a096] leading-none mb-1">{it.label}</div>
                    <div className={`font-num font-bold text-sm leading-none ${it.tone}`}>{it.val}</div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[#ffebb0] mb-3.5">
                <span>本轮合计</span>
                <span className="inline-flex items-center gap-1 font-num text-base font-bold">
                  +{roundSummary.total} <CoinIcon size={15} />
                </span>
              </div>

              <button
                type="button"
                onClick={proceedNextRound}
                className="sheen-btn w-full py-2.5 rounded-full font-serif-display text-sm font-bold tracking-[0.18em] text-[#1a1205] bg-gradient-to-b from-[#f7e0a2] via-[#d9ab50] to-[#ad7922] border border-[#fff2c9]/90 hover:brightness-108 cursor-pointer shadow-[0_8px_20px_rgba(0,0,0,0.5)]"
              >
                进入下一回合 · Space
              </button>
            </div>
          </div>
        )}

        {/* 通关 / 对弈胜出 / 落败结算层 */}
        {(phase === 'victory' || phase === 'defeat') && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/72 backdrop-blur-xs">
            <div className="plate-obsidian w-[460px] p-6 !border-[#e2be72]/70 text-center shadow-[0_32px_90px_rgba(0,0,0,0.9)]">
              <CornerBrackets tone={phase === 'victory' ? 'gold' : 'crimson'} size={11} />
              <div className="text-xs tracking-[0.28em] text-[#d6be86] mb-1">
                {phase === 'victory'
                  ? mode === 'vs_ai'
                    ? `击败 ${aiState?.name ?? '电脑对手'}`
                    : '十五阶试炼全破'
                  : '弈手生命归零'}
              </div>
              <h2
                className={`font-serif-display text-3xl font-bold tracking-[0.14em] mb-4 ${
                  phase === 'victory' ? 'text-[#ffe69c]' : 'text-[#f5909b]'
                }`}
              >
                {phase === 'victory' ? '衡天 · 登顶大捷' : '棋局终了'}
              </h2>

              <DiamondDivider className="mb-4" />

              <div className="grid grid-cols-3 gap-2.5 mb-5 text-xs">
                <div className="bg-black/45 border border-white/10 p-2.5">
                  <div className="text-[#a09b91]">{mode === 'endless' ? '抵达波次' : '抵达阶段'}</div>
                  <div className="font-num text-base font-bold text-[#faf6ec] mt-0.5">
                    {mode === 'endless' ? `第 ${waveIndex + 1} 波` : wave.stageLabel}
                  </div>
                </div>
                <div className="bg-black/45 border border-white/10 p-2.5">
                  <div className="text-[#a09b91]">胜场 / 最高连胜</div>
                  <div className="font-num text-base font-bold text-[#ffe28f] mt-0.5">
                    {wins} / {bestStreak}
                  </div>
                </div>
                <div className="bg-black/45 border border-white/10 p-2.5">
                  <div className="text-[#a09b91]">三星棋子</div>
                  <div className="font-num text-base font-bold text-[#94e8c0] mt-0.5">{threeStarCount}</div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 flex-wrap">
                {phase === 'victory' && mode === 'campaign' && (
                  <button
                    type="button"
                    onClick={() => {
                      setCampaignEndless(true);
                      campaignEndlessRef.current = true;
                      proceedNextRound();
                    }}
                    className="sheen-btn px-5 py-2.5 text-sm font-semibold bg-[#22344a] hover:bg-[#2c435e] border border-[#9bc2eb]/65 text-[#eef5fc] cursor-pointer"
                  >
                    转入无尽试炼
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => startNewGame()}
                  className="sheen-btn px-7 py-2.5 font-serif-display text-sm font-bold tracking-wider text-[#1a1205] bg-gradient-to-b from-[#f5dc9b] to-[#c49238] border border-[#fff2c9]/85 hover:brightness-108 cursor-pointer"
                >
                  再开一局
                </button>
                <button
                  type="button"
                  onClick={returnToTitle}
                  className="px-4 py-2.5 text-sm border border-[#c9b282]/40 bg-white/5 hover:bg-white/12 text-[#e6dfd1] cursor-pointer"
                >
                  切换模式
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 开战书法战幕 */}
        {phase === 'combat' && <BattleIntroBanner data={introBanner} />}

        {/* 战场边缘电影暗角 */}
        <div className="vignette-overlay pointer-events-none absolute inset-0 z-[6]" />

        {/* 标题启动层 */}
        {phase === 'title' && (
          <TitleOverlay
            bestEndlessWave={bestEndlessWave}
            onStart={(m, d) => startNewGame(m, d)}
            onOpenCodex={(id) => openPreview(id, 1)}
          />
        )}
      </main>

      {/* 全局胶片颗粒（极轻，统一画面质感，不拦截任何交互） */}
      <div className="grain-overlay pointer-events-none fixed inset-0 z-[95]" />

      {/* ==================== 底部正方备战席与商店牌匣 ==================== */}
      {phase !== 'title' && (
        <ShopDock
          phase={phase}
          paused={paused}
          gold={gold}
          goldDelta={goldDelta}
          level={level}
          xp={xp}
          boardCount={boardUnits.length}
          benchUnits={benchUnits}
          shop={shop}
          shopLocked={shopLocked}
          shopCollapsed={shopCollapsed}
          allOwnedUnits={roster}
          drag={drag}
          selectedUnitUid={selectedUnitUid}
          hoveredUnitUid={hoveredUnitUid}
          onToggleCollapse={() => setShopCollapsed((v) => !v)}
          onToggleLock={() => {
            sfx.unlock();
            sfx.playClick();
            setShopLocked((v) => !v);
          }}
          onBuyXp={handleBuyXp}
          onReroll={handleReroll}
          onBuySlot={handleBuySlot}
          onStartCombat={handleStartCombat}
          onTogglePause={() => setPaused((p) => !p)}
          onNextRound={proceedNextRound}
          onBenchPointerDown={handleBenchPointerDown}
          onHoverBenchUnit={(u) => setHoveredUnitUid(u ? u.uid : null)}
          onHoverShopChar={(id) => setHoveredShopCharId(id)}
          onInspectChar={(id, st) => openPreview(id, st)}
          benchContainerRef={benchContainerRef}
          sellZoneRef={sellZoneRef}
        />
      )}

      {/* 跟随鼠标的方形悬浮拖拽棋子 */}
      {drag && dragDef?.cardTheme && (
        <div
          className="pointer-events-none fixed z-50 w-[56px] h-[56px] rounded-[5px] p-[2.5px] shadow-[0_18px_34px_rgba(0,0,0,0.78)]"
          style={{
            left: drag.pointerX - 28,
            top: drag.pointerY - 30,
            transform: drag.hoverSellZone ? 'scale(0.92) rotate(-6deg)' : 'scale(1.08) rotate(3deg)',
            background:
              dragDef.cost === 2
                ? 'linear-gradient(140deg, #b8f0de, #58b096, #275c4d)'
                : 'linear-gradient(140deg, #f4f8fc, #c6cfd9, #7c8898)',
          }}
        >
          <div className="relative w-full h-full rounded-[3px] overflow-hidden bg-[#151820]">
            <SquarePortrait artKey={drag.charId} alt={dragDef.name} className="w-full h-full" />
            <div className="absolute top-[1px] inset-x-0 flex justify-center">
              <span className="px-1 rounded-xs bg-black/78 py-[1px]">
                <StarGems star={drag.star} size={8} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 全卡图鉴与单卡典藏预览弹窗 */}
      <CardPreviewModal
        open={previewOpen}
        initialCharId={previewCharId}
        initialStar={previewStar}
        onClose={() => setPreviewOpen(false)}
      />

      {/* 极窄竖屏友好提示（电脑横屏专用） */}
      {isPortraitNarrow && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0d1015]/96 p-8 text-center">
          <div className="plate-obsidian max-w-sm space-y-2 p-6">
            <CornerBrackets tone="gold" size={8} />
            <div className="font-serif-display text-xl font-bold text-[#f5dda2]">电脑横屏专用</div>
            <p className="text-sm text-[#d2ccc0] leading-relaxed">
              请使用桌面端横屏窗口（推荐 1280×720 及以上分辨率）以获得完整的十阶无格战场与卡牌体验。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
