import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CHARACTERS, CHARACTER_MAP, ONE_COST_CHARACTERS } from './data/characters';
import {
  BUY_XP_AMOUNT,
  BUY_XP_COST,
  DEFAULT_PREP_SECONDS,
  MAX_LEVEL,
  ONE_COST_POOL_SIZE,
  PASSIVE_XP_PER_ROUND,
  REROLL_COST,
  STARTING_GOLD,
  STARTING_HP,
  STARTING_LEVEL,
  WIN_ROUND_BONUS,
  calcInterest,
  calcRoundLossDamage,
  calcSellValue,
  calcStreakBonus,
  copiesForStar,
} from './data/economy';
import { STANDARD_WAVES, getCampaignWave, getEndlessWave, getVersusRoundMeta } from './data/waves';
import { aiTakeTurn, createAi } from './engine/ai';
import { assets } from './engine/assets';
import { sound } from './engine/audio';
import { CombatEngine, CombatSnapshot } from './engine/combat';
import { BoardLayout, cellToScreen, computeBoardLayout, renderBattlefield, screenToCell } from './engine/renderer';
import { MergeEvent, addXpToLevel, createInitialPool, findFreeBenchIndex, findSmartBoardCell, findSmartEnemyCell, makeUid, mirrorToEnemy, resolveMerges, rollShopSlots } from './engine/roster';
import {
  AiDifficulty,
  AiState,
  BENCH_SIZE,
  BOARD_ROWS,
  CharacterDef,
  CombatLogEntry,
  CombatUnit,
  DragState,
  EnemyPlacement,
  GameMode,
  GamePhase,
  PLAYER_ROW_START,
  RosterUnit,
  RoundSummary,
  ShopSlot,
  StarLevel,
  UNIT_HALF,
  UnitCombatStat,
  VfxEffect,
} from './types/game';
import { BenchAndShop, SilverToken } from './components/BenchAndShop';
import { CardPreviewModal } from './components/CardPreviewModal';
import { CodexModal } from './components/CodexModal';
import { GameMenuModal } from './components/GameMenuModal';
import { GameOverOverlay, RoundEndBanner } from './components/ResultOverlay';
import { LeftPanel, RightPanel } from './components/SidePanels';
import { TitleScreen } from './components/TitleScreen';
import { TopBar } from './components/TopBar';

const readRecord = (k: string) => {
  try {
    return Number(window.localStorage.getItem(k) ?? '0') || 0;
  } catch {
    return 0;
  }
};
const writeRecord = (k: string, v: number) => {
  try {
    window.localStorage.setItem(k, String(v));
  } catch {
    /* 忽略隐私模式 */
  }
};

function starterUnit(pool: Record<string, number>): RosterUnit {
  const c = ONE_COST_CHARACTERS[Math.floor(Math.random() * ONE_COST_CHARACTERS.length)];
  pool[c.id] -= 1;
  const cell = findSmartBoardCell([], c.id)!;
  return { uid: makeUid(), charId: c.id, star: 1, location: 'board', col: cell.col, row: cell.row, benchIndex: -1 };
}

export function App() {
  const [phase, setPhase] = useState<GamePhase>('title');
  const [mode, setMode] = useState<GameMode>('campaign');
  const [round, setRound] = useState(1);
  const [playerHp, setPlayerHp] = useState(STARTING_HP);
  const [gold, setGold] = useState(STARTING_GOLD);
  const [level, setLevel] = useState(STARTING_LEVEL);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [roundsWon, setRoundsWon] = useState(0);
  const [totalGold, setTotalGold] = useState(STARTING_GOLD);
  const [pool, setPool] = useState<Record<string, number>>(() => createInitialPool());
  const [shop, setShop] = useState<ShopSlot[]>([]);
  const [shopLocked, setShopLocked] = useState(false);
  const [roster, setRoster] = useState<RosterUnit[]>([]);
  const [sandboxEnemies, setSandboxEnemies] = useState<EnemyPlacement[]>([]);
  const [ai, setAi] = useState<AiState | null>(null);
  const [prepTimer, setPrepTimer] = useState(DEFAULT_PREP_SECONDS);
  const [prepAuto, setPrepAuto] = useState(true);
  const [speed, setSpeed] = useState<1 | 2 | 3>(1);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [summary, setSummary] = useState<RoundSummary | null>(null);
  const [hudElapsed, setHudElapsed] = useState(0);
  const [hudOvertime, setHudOvertime] = useState(false);
  const [hudStats, setHudStats] = useState<UnitCombatStat[]>([]);
  const [hudLogs, setHudLogs] = useState<CombatLogEntry[]>([]);
  const [hudSel, setHudSel] = useState<CombatUnit | null>(null);
  const [codexOpen, setCodexOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastAiDiff, setLastAiDiff] = useState<AiDifficulty>('normal');
  const [goldDelta, setGoldDelta] = useState<{ id: number; amount: number } | null>(null);
  const prevGoldRef = useRef<number>(STARTING_GOLD);
  const goldDeltaTimer = useRef(0);
  const [preview, setPreview] = useState<{ char: CharacterDef; star: StarLevel; list?: CharacterDef[] } | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string; tone: 'info' | 'gold' | 'warn' } | null>(null);
  const [endlessBest, setEndlessBest] = useState(() => readRecord('hengtian_endless_best'));
  const [campaignBest, setCampaignBest] = useState(() => readRecord('hengtian_campaign_best'));
  const [newRecord, setNewRecord] = useState(false);

  const toastTimer = useRef(0);
  const showToast = useCallback((text: string, tone: 'info' | 'gold' | 'warn' = 'info') => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const layoutRef = useRef<BoardLayout>(computeBoardLayout(960, 600));
  const benchSlotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sellZoneRef = useRef<HTMLDivElement | null>(null);
  const prepVfxRef = useRef<VfxEffect[]>([]);
  const combatRef = useRef<CombatEngine | null>(null);
  const aiIncomeRef = useRef(0);

  // —— 当前回合的关卡信息与敌阵 ——
  const roundInfo = useMemo(() => {
    if (mode === 'campaign') {
      const w = getCampaignWave(round - 1);
      return { stage: w.stage, stageNum: w.stageNum, title: w.title, subtitle: w.subtitle, baseIncome: w.baseIncome, enemies: w.enemies, bonus: 0 };
    }
    if (mode === 'endless') {
      const w = getEndlessWave(round);
      return { stage: w.stage, stageNum: w.stageNum, title: w.isBoss ? `${w.title} · 首领` : w.title, subtitle: w.subtitle, baseIncome: w.baseIncome, enemies: w.enemies, bonus: w.abyssBonus ?? 0 };
    }
    if (mode === 'versus') {
      const m = getVersusRoundMeta(round);
      return { stage: m.stage, stageNum: m.stageNum, title: `第 ${round} 回合`, subtitle: `对手 ${ai?.name ?? ''}`, baseIncome: m.baseIncome, enemies: ai ? mirrorToEnemy(ai.roster) : [], bonus: 0 };
    }
    return { stage: '演武', stageNum: 1, title: '自由演武', subtitle: '任意部署', baseIncome: 0, enemies: sandboxEnemies, bonus: 0 };
  }, [mode, round, ai, sandboxEnemies]);

  const boardCount = useMemo(() => roster.filter((u) => u.location === 'board').length, [roster]);

  const S = useRef({ phase, mode, round, playerHp, gold, level, xp, streak, roster, sandboxEnemies, pool, shopLocked, speed, paused, menuOpen, selectedId, hoveredId, drag, ai, roundInfo });
  S.current = { phase, mode, round, playerHp, gold, level, xp, streak, roster, sandboxEnemies, pool, shopLocked, speed, paused, menuOpen, selectedId, hoveredId, drag, ai, roundInfo };

  useEffect(() => {
    assets.preload();
  }, []);

  useEffect(() => {
    const diff = gold - prevGoldRef.current;
    prevGoldRef.current = gold;
    if (diff === 0 || phase === 'title') return;
    window.clearTimeout(goldDeltaTimer.current);
    setGoldDelta({ id: Date.now() + Math.random(), amount: diff });
    goldDeltaTimer.current = window.setTimeout(() => setGoldDelta(null), 980);
  }, [gold, phase]);

  const mergeFeedback = useCallback(
    (events: MergeEvent[]) => {
      if (!events.length) return;
      const top = events.reduce((m, e) => (e.star > m.star ? e : m), events[0]);
      sound.starUp(top.star);
      showToast(top.star === 3 ? `璀璨升星！${CHARACTER_MAP[top.charId].name} 晋升 3★` : `三合一！${CHARACTER_MAP[top.charId].name} 升至 2★`, 'gold');
      for (const e of events) {
        if (e.col === undefined || e.row === undefined) continue;
        prepVfxRef.current.push({ id: `mv${Math.random()}`, kind: 'merge_star', x: e.col + 0.5, y: e.row + 0.5, radius: e.star === 3 ? 1.8 : 1.3, elapsed: 0, duration: e.star === 3 ? 1.1 : 0.8, color: '#fff', star: e.star });
      }
    },
    [showToast]
  );

  const resetCommon = useCallback(() => {
    combatRef.current = null;
    prepVfxRef.current = [];
    setRound(1);
    setPlayerHp(STARTING_HP);
    setStreak(0);
    setMaxStreak(0);
    setRoundsWon(0);
    setSummary(null);
    setPaused(false);
    setPrepTimer(DEFAULT_PREP_SECONDS);
    setHudStats([]);
    setHudLogs([]);
    setHudElapsed(0);
    setHudOvertime(false);
    setHudSel(null);
    setShopLocked(false);
    setNewRecord(false);
  }, []);

  const startRun = useCallback(
    (m: Exclude<GameMode, 'sandbox'>, difficulty?: AiDifficulty) => {
      resetCommon();
      setMenuOpen(false);
      setCodexOpen(false);
      const p = createInitialPool();
      const st = starterUnit(p);
      let nextAi: AiState | null = null;
      if (m === 'versus') {
        const chosenDiff = difficulty ?? lastAiDiff;
        setLastAiDiff(chosenDiff);
        const base = createAi(chosenDiff);
        const aiStarter = starterUnit(p);
        base.roster = [aiStarter];
        const res = aiTakeTurn(base, p, 1);
        nextAi = res.ai;
        Object.assign(p, res.pool);
      }
      prevGoldRef.current = STARTING_GOLD;
      setGoldDelta(null);
      setMode(m);
      setAi(nextAi);
      setGold(STARTING_GOLD);
      setTotalGold(STARTING_GOLD);
      setLevel(STARTING_LEVEL);
      setXp(0);
      setPool(p);
      setShop(rollShopSlots(p));
      setRoster([st]);
      setSelectedId(st.uid);
      setPhase('prep');
      sound.coin(1);
    },
    [lastAiDiff, resetCommon]
  );

  const startSandbox = useCallback(() => {
    resetCommon();
    const p = createInitialPool();
    const r: RosterUnit[] = [
      { uid: makeUid(), charId: 'throne', star: 2, location: 'board', col: 5, row: 5, benchIndex: -1 },
      { uid: makeUid(), charId: 'wukong', star: 2, location: 'board', col: 6, row: 5, benchIndex: -1 },
      { uid: makeUid(), charId: 'izanagi', star: 2, location: 'board', col: 5, row: 6, benchIndex: -1 },
      { uid: makeUid(), charId: 'yutu', star: 2, location: 'board', col: 2, row: 8, benchIndex: -1 },
    ];
    setMenuOpen(false);
    setCodexOpen(false);
    prevGoldRef.current = 50;
    setGoldDelta(null);
    setMode('sandbox');
    setAi(null);
    setGold(50);
    setLevel(MAX_LEVEL);
    setXp(0);
    setPool(p);
    setShop(rollShopSlots(p));
    setRoster(r);
    setSandboxEnemies([
      { charId: 'throne', star: 2, col: 6, row: 4 },
      { charId: 'wukong', star: 2, col: 5, row: 4 },
      { charId: 'izanagi', star: 2, col: 6, row: 3 },
      { charId: 'yutu', star: 2, col: 9, row: 1 },
    ]);
    setSelectedId(r[1].uid);
    setPhase('prep');
  }, [resetCommon]);

  // —— 战斗结算（支持真正平局：双方无损并保留连胜/连败） ——
  const onCombatFinished = useCallback((winner: 'player' | 'enemy' | null, snap: CombatSnapshot) => {
    const st = S.current;
    const draw = snap.draw || winner === null;
    const won = winner === 'player';
    const stats = snap.units.map((u) => ({ id: u.id, charId: u.charId, name: u.name, team: u.team, star: u.star, isClone: u.isClone, alive: u.alive, damageDealt: u.damageDealt, physicalDealt: u.physicalDealt, magicDealt: u.magicDealt, healingDone: u.healingDone, damageTaken: u.damageTaken, kills: u.kills }));
    setHudStats(stats);
    setHudLogs([...snap.logs]);
    if (won) sound.roundWin();
    else if (!draw) sound.roundLose();
    const survE = snap.units.filter((u) => u.alive && u.team === 'enemy' && !u.isClone).map((u) => ({ cost: 1 as const, star: u.star }));
    const survP = snap.units.filter((u) => u.alive && u.team === 'player' && !u.isClone).map((u) => ({ cost: 1 as const, star: u.star }));
    const info = st.roundInfo;

    if (st.mode === 'sandbox') {
      setSummary({ won, draw, stage: '演武', waveTitle: '自由演武', hpLost: 0, baseIncome: 0, interestIncome: 0, streakIncome: 0, winBonus: 0, totalIncome: 0, survivingEnemies: survE.length, durationSec: snap.elapsed, mode: 'sandbox', stats });
      setPhase('round_end');
      return;
    }
    const hpLost = won || draw ? 0 : calcRoundLossDamage(info.stageNum, survE);
    const nextHp = Math.max(0, st.playerHp - hpLost);
    const ns = draw ? st.streak : won ? (st.streak > 0 ? st.streak + 1 : 1) : st.streak < 0 ? st.streak - 1 : -1;
    const winBonus = won ? WIN_ROUND_BONUS : 0;
    const interest = calcInterest(st.gold + winBonus);
    const sIncome = calcStreakBonus(ns);
    const total = info.baseIncome + interest + sIncome + winBonus;
    setPlayerHp(nextHp);
    setStreak(ns);
    if (won) {
      setRoundsWon((w) => w + 1);
      setMaxStreak((m) => Math.max(m, ns));
    }

    let aiHpLost = 0;
    let aiDead = false;
    if (st.mode === 'versus' && st.ai) {
      const aiWon = winner === 'enemy';
      aiHpLost = won ? calcRoundLossDamage(info.stageNum, survP) : 0;
      const aiStreak = draw ? st.ai.streak : aiWon ? (st.ai.streak > 0 ? st.ai.streak + 1 : 1) : st.ai.streak < 0 ? st.ai.streak - 1 : -1;
      const aiWin = aiWon ? WIN_ROUND_BONUS : 0;
      aiIncomeRef.current = info.baseIncome + calcInterest(st.ai.gold + aiWin) + calcStreakBonus(aiStreak) + aiWin;
      const aiHp = Math.max(0, st.ai.hp - aiHpLost);
      aiDead = aiHp <= 0;
      setAi({ ...st.ai, hp: aiHp, streak: aiStreak });
    }

    setSummary({ won, draw, stage: info.stage, waveTitle: info.title, hpLost, aiHpLost, baseIncome: info.baseIncome, interestIncome: interest, streakIncome: sIncome, winBonus, totalIncome: total, survivingEnemies: survE.length, durationSec: snap.elapsed, mode: st.mode, stats });

    if (nextHp <= 0) {
      if (st.mode === 'endless') {
        const reached = st.round - 1;
        if (reached > readRecord('hengtian_endless_best')) {
          writeRecord('hengtian_endless_best', reached);
          setEndlessBest(reached);
          setNewRecord(true);
        }
      }
      if (st.mode === 'campaign' && st.round > readRecord('hengtian_campaign_best')) {
        writeRecord('hengtian_campaign_best', st.round);
        setCampaignBest(st.round);
      }
      setPhase('defeat');
    } else if (aiDead) {
      setPhase('victory');
    } else if (st.mode === 'campaign' && won && st.round >= STANDARD_WAVES.length) {
      writeRecord('hengtian_campaign_best', STANDARD_WAVES.length);
      setCampaignBest(STANDARD_WAVES.length);
      setPhase('victory');
    } else {
      if (st.mode === 'endless' && won && st.round > readRecord('hengtian_endless_best')) {
        writeRecord('hengtian_endless_best', st.round);
        setEndlessBest(st.round);
      }
      setPhase('round_end');
    }
  }, []);

  const proceed = useCallback(() => {
    const st = S.current;
    const sm = summary;
    setSummary(null);
    setPaused(false);
    setHudSel(null);
    combatRef.current = null;
    const merged = resolveMerges(st.roster, false);
    setRoster(merged.next);
    mergeFeedback(merged.events);
    if (st.mode === 'sandbox') {
      setPhase('prep');
      return;
    }
    const inc = sm?.totalIncome ?? 5;
    setGold((g) => g + inc);
    setTotalGold((t) => t + inc);
    sound.coin(1.1);
    const xr = addXpToLevel(st.level, st.xp, PASSIVE_XP_PER_ROUND);
    setLevel(xr.level);
    setXp(xr.xp);
    if (xr.leveledUp) {
      sound.levelUp();
      showToast(`升级！Lv.${xr.level} · 可上阵 ${xr.level} 人`, 'gold');
    }
    let p = st.pool;
    if (st.mode === 'versus' && st.ai) {
      const aiXp = addXpToLevel(st.ai.level, st.ai.xp, PASSIVE_XP_PER_ROUND);
      const aiMerged = resolveMerges(st.ai.roster, false).next;
      const res = aiTakeTurn({ ...st.ai, gold: st.ai.gold + aiIncomeRef.current, level: aiXp.level, xp: aiXp.xp, roster: aiMerged }, p, st.round + 1);
      setAi(res.ai);
      p = res.pool;
      setPool(p);
    }
    setRound((r) => r + 1);
    setPrepTimer(DEFAULT_PREP_SECONDS);
    if (!st.shopLocked) setShop(rollShopSlots(p));
    setPhase('prep');
  }, [summary, mergeFeedback, showToast]);

  const startCombat = useCallback(() => {
    const st = S.current;
    if (st.phase !== 'prep') return;
    const enemies = st.roundInfo.enemies;
    if (!enemies.length) {
      showToast(st.mode === 'sandbox' ? '请先在右侧放置敌方棋子' : '敌方暂无棋子', 'warn');
      return;
    }
    let next = st.roster.map((u) => ({ ...u }));
    let n = next.filter((u) => u.location === 'board').length;
    if (n < st.level) {
      for (const b of next.filter((u) => u.location === 'bench').sort((a, c) => c.star - a.star)) {
        if (n >= st.level) break;
        const cell = findSmartBoardCell(next, b.charId);
        if (!cell) continue;
        Object.assign(b, { location: 'board', col: cell.col, row: cell.row, benchIndex: -1 });
        n++;
      }
      setRoster(next);
    }
    if (n > st.level) {
      showToast(`上阵人数超出（${n}/${st.level}），请先撤回`, 'warn');
      return;
    }
    if (!n) {
      showToast('请先购买并上阵至少 1 名棋子', 'warn');
      return;
    }
    setDrag(null);
    setPaused(false);
    setHudElapsed(0);
    setHudOvertime(false);
    setHudLogs([]);
    const eng = new CombatEngine({ onFinish: onCombatFinished });
    eng.start(next, enemies, { enemyBonus: st.roundInfo.bonus });
    combatRef.current = eng;
    setHudStats(eng.getStats());
    setPhase('combat');
  }, [onCombatFinished, showToast]);

  useEffect(() => {
    if (phase !== 'prep' || mode === 'sandbox' || !prepAuto || codexOpen || menuOpen || preview) return;
    const id = window.setInterval(() => {
      setPrepTimer((t) => {
        if (t <= 1) {
          if (S.current.roster.length === 0) {
            showToast('请先购买棋子，已顺延备战 15 秒', 'warn');
            return 15;
          }
          window.setTimeout(() => startCombat(), 0);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, mode, prepAuto, codexOpen, menuOpen, preview, showToast, startCombat]);

  const getMergeHint = useCallback(
    (id: string): 0 | 1 | 2 | 3 => {
      const o = roster.filter((u) => u.charId === id);
      const c1 = o.filter((u) => u.star === 1).length;
      const c2 = o.filter((u) => u.star === 2).length;
      if (c1 >= 2 && c2 >= 2) return 3;
      if (c1 >= 2) return 2;
      return o.length ? 1 : 0;
    },
    [roster]
  );

  const buySlot = useCallback(
    (i: number) => {
      const slot = shop[i];
      if (!slot || slot.purchased || !slot.charId) return;
      const def = CHARACTER_MAP[slot.charId];
      if (gold < def.cost) return showToast('金币不足', 'warn');
      if ((pool[def.id] ?? 0) <= 0) return showToast('该棋子卡池已空', 'warn');
      const benchOnly = phase !== 'prep';
      const free = findFreeBenchIndex(roster);
      const pairs = roster.filter((u) => u.charId === def.id && u.star === 1 && (!benchOnly || u.location === 'bench')).length;
      if (free < 0 && pairs < 2) return showToast('备战席已满（凑成三连时仍可直接购买）', 'warn');
      const nu: RosterUnit = { uid: makeUid(), charId: def.id, star: 1, location: 'bench', col: -1, row: -1, benchIndex: free >= 0 ? free : BENCH_SIZE };
      const { next, events } = resolveMerges([...roster, nu], benchOnly);
      setRoster(next);
      setGold((g) => g - def.cost);
      setPool((p) => ({ ...p, [def.id]: Math.max(0, (p[def.id] ?? 0) - 1) }));
      setShop((s) => s.map((x) => (x.index === i ? { ...x, purchased: true } : x)));
      if (events.length) mergeFeedback(events);
      else {
        sound.coin(1.05);
        setSelectedId(nu.uid);
      }
    },
    [gold, phase, pool, roster, shop, showToast, mergeFeedback]
  );

  const reroll = useCallback(() => {
    if (phase === 'title' || phase === 'victory' || phase === 'defeat') return;
    if (gold < REROLL_COST) return showToast('金币不足（刷新需 2 金）', 'warn');
    setGold((g) => g - REROLL_COST);
    setShop(rollShopSlots(pool));
    setShopLocked(false);
    sound.reroll();
  }, [gold, phase, pool, showToast]);

  const buyXp = useCallback(() => {
    if (phase === 'title' || phase === 'victory' || phase === 'defeat') return;
    if (level >= MAX_LEVEL) return showToast('已达最高等级', 'info');
    if (gold < BUY_XP_COST) return showToast('金币不足（购买经验需 4 金）', 'warn');
    setGold((g) => g - BUY_XP_COST);
    const r = addXpToLevel(level, xp, BUY_XP_AMOUNT);
    setLevel(r.level);
    setXp(r.xp);
    if (r.leveledUp) {
      sound.levelUp();
      showToast(`升级！Lv.${r.level} · 可上阵 ${r.level} 人`, 'gold');
    } else sound.coin(0.95);
  }, [gold, level, phase, showToast, xp]);

  const sellUnit = useCallback(
    (uid: string) => {
      const u = roster.find((x) => x.uid === uid);
      if (!u) return;
      if (phase === 'combat' && u.location === 'board') return showToast('战斗中无法出售场上棋子', 'warn');
      const refund = calcSellValue(CHARACTER_MAP[u.charId].cost, u.star);
      setRoster((r) => r.filter((x) => x.uid !== uid));
      setGold((g) => g + refund);
      setPool((p) => ({ ...p, [u.charId]: Math.min(ONE_COST_POOL_SIZE, (p[u.charId] ?? 0) + copiesForStar(u.star)) }));
      if (selectedId === uid) setSelectedId(null);
      sound.coin(1.22);
      showToast(`出售 ${u.star}★ ${CHARACTER_MAP[u.charId].name} +${refund} 金`, 'gold');
    },
    [phase, roster, selectedId, showToast]
  );

  const toggleDeploy = useCallback(
    (uid: string) => {
      if (phase !== 'prep') return;
      const u = roster.find((x) => x.uid === uid);
      if (!u) return;
      if (u.location === 'board') {
        const free = findFreeBenchIndex(roster);
        if (free < 0) return showToast('备战席已满', 'warn');
        setRoster((p) => p.map((x) => (x.uid === uid ? { ...x, location: 'bench', col: -1, row: -1, benchIndex: free } : x)));
      } else {
        if (boardCount >= level) return showToast(`上阵人口已满（${boardCount}/${level}）`, 'warn');
        const cell = findSmartBoardCell(roster, u.charId);
        if (!cell) return;
        setRoster((p) => p.map((x) => (x.uid === uid ? { ...x, location: 'board', col: cell.col, row: cell.row, benchIndex: -1 } : x)));
      }
      sound.cardPlace();
    },
    [boardCount, level, phase, roster, showToast]
  );

  // —— 拖拽 ——
  useEffect(() => {
    if (!drag) return;
    const move = (e: PointerEvent) => {
      const cx = e.clientX;
      const cy = e.clientY;
      const sr = sellZoneRef.current?.getBoundingClientRect();
      const overSell = !!sr && cx >= sr.left && cx <= sr.right && cy >= sr.top && cy <= sr.bottom;
      let hoverBench: number | null = null;
      if (!overSell && drag.source !== 'sandbox_enemy') {
        for (let i = 0; i < BENCH_SIZE; i++) {
          const r = benchSlotRefs.current[i]?.getBoundingClientRect();
          if (r && cx >= r.left - 4 && cx <= r.right + 4 && cy >= r.top - 6 && cy <= r.bottom + 6) {
            hoverBench = i;
            break;
          }
        }
      }
      let hoverCell: { col: number; row: number } | null = null;
      const cr = canvasRef.current?.getBoundingClientRect();
      if (!overSell && hoverBench === null && cr) {
        const res = screenToCell(layoutRef.current, cx - cr.left, cy - cr.top);
        if (res.inside) hoverCell = { col: res.col, row: res.row };
      }
      setDrag((d) => (d ? { ...d, clientX: cx, clientY: cy, overSell, hoverBench, hoverCell } : null));
    };
    const up = () => {
      const d = S.current.drag;
      setDrag(null);
      if (!d) return;
      const st = S.current;
      if (d.source === 'sandbox_enemy') {
        const idx = Number(d.uid.slice(6));
        if (d.overSell) {
          setSandboxEnemies((p) => p.filter((_, i) => i !== idx));
          setSelectedId(null);
        } else if (d.hoverCell && d.hoverCell.row < PLAYER_ROW_START) {
          const { col, row } = d.hoverCell;
          setSandboxEnemies((p) => {
            const c = p.map((x) => ({ ...x }));
            const me = c[idx];
            if (!me) return p;
            const o = c.findIndex((x, i) => i !== idx && x.col === col && x.row === row);
            if (o >= 0) Object.assign(c[o], { col: me.col, row: me.row });
            Object.assign(me, { col, row });
            return c;
          });
        }
        sound.cardPlace();
        return;
      }
      const me0 = st.roster.find((x) => x.uid === d.uid);
      if (!me0) return;
      if (d.overSell) {
        if (st.phase === 'combat' && me0.location === 'board') return showToast('战斗中无法出售场上棋子', 'warn');
        const refund = calcSellValue(1, me0.star);
        setRoster((r) => r.filter((x) => x.uid !== me0.uid));
        setGold((g) => g + refund);
        setPool((p) => ({ ...p, [me0.charId]: Math.min(ONE_COST_POOL_SIZE, (p[me0.charId] ?? 0) + copiesForStar(me0.star)) }));
        setSelectedId(null);
        sound.coin(1.22);
        showToast(`出售 ${me0.star}★ ${CHARACTER_MAP[me0.charId].name} +${refund} 金`, 'gold');
        return;
      }
      if (d.hoverBench !== null) {
        if (st.phase !== 'prep' && me0.location === 'board') return showToast('战斗中无法撤回场上棋子', 'warn');
        const t = d.hoverBench;
        setRoster((prev) => {
          const n = prev.map((x) => ({ ...x }));
          const me = n.find((x) => x.uid === d.uid)!;
          const occ = n.find((x) => x.uid !== me.uid && x.location === 'bench' && x.benchIndex === t);
          if (occ) Object.assign(occ, { location: me.location, col: me.col, row: me.row, benchIndex: me.benchIndex });
          Object.assign(me, { location: 'bench', col: -1, row: -1, benchIndex: t });
          return n;
        });
        sound.cardPlace();
        return;
      }
      if (d.hoverCell && st.phase === 'prep') {
        const { col, row } = d.hoverCell;
        if (row < PLAYER_ROW_START || row >= BOARD_ROWS) return showToast('只能部署在己方下半场', 'warn');
        const occ = st.roster.find((x) => x.uid !== me0.uid && x.location === 'board' && x.col === col && x.row === row);
        const cnt = st.roster.filter((x) => x.location === 'board').length;
        if (me0.location === 'bench' && !occ && cnt >= st.level) return showToast(`人口已满（${cnt}/${st.level}），可拖到棋子上替换`, 'warn');
        setRoster((prev) => {
          const n = prev.map((x) => ({ ...x }));
          const me = n.find((x) => x.uid === d.uid)!;
          const o = n.find((x) => x.uid !== me.uid && x.location === 'board' && x.col === col && x.row === row);
          if (o) Object.assign(o, { location: me.location, col: me.col, row: me.row, benchIndex: me.benchIndex });
          Object.assign(me, { location: 'board', col, row, benchIndex: -1 });
          return n;
        });
        sound.cardPlace();
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [drag, showToast]);

  // —— 快捷键 ——
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (preview) return;
      if (e.key === 'Tab') {
        e.preventDefault();
        setCodexOpen((o) => !o);
        return;
      }
      if (codexOpen) {
        if (e.key === 'Escape') setCodexOpen(false);
        return;
      }
      if (menuOpen) return; // GameMenuModal 内部处理 Esc 关闭
      if (phase === 'title' || phase === 'victory' || phase === 'defeat') return;
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenuOpen(true);
        return;
      }
      const k = e.key.toLowerCase();
      const target = hoveredId && roster.some((u) => u.uid === hoveredId) ? hoveredId : selectedId;
      if (k === 'd') reroll();
      else if (k === 'f') buyXp();
      else if (k === 'e' && target && roster.some((u) => u.uid === target)) sellUnit(target);
      else if (k === 'w' && target && roster.some((u) => u.uid === target)) toggleDeploy(target);
      else if (e.key === ' ') {
        e.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur?.();
        if (phase === 'prep') startCombat();
        else if (phase === 'combat') setPaused((v) => !v);
        else if (phase === 'round_end') proceed();
      } else if (k === '1' || k === '2' || k === '3') setSpeed(Number(k) as 1 | 2 | 3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [buyXp, codexOpen, hoveredId, menuOpen, phase, preview, proceed, reroll, roster, selectedId, sellUnit, startCombat, toggleDeploy]);

  // —— 渲染 / 模拟主循环 ——
  useEffect(() => {
    if (phase === 'title') return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const st = S.current;
      if (prepVfxRef.current.length) {
        for (const v of prepVfxRef.current) v.elapsed += dt;
        prepVfxRef.current = prepVfxRef.current.filter((v) => v.elapsed < v.duration);
      }
      const eng = combatRef.current;
      if (eng && st.phase === 'combat' && !st.paused && !st.menuOpen) {
        for (let i = 0; i < st.speed; i++) if (!eng.state.finished) eng.step(dt);
        acc += dt;
        if (acc >= 0.09) {
          acc = 0;
          setHudElapsed(eng.state.elapsed);
          setHudOvertime(eng.state.overtime);
          setHudStats(eng.getStats());
          setHudLogs([...eng.state.logs]);
          const sel = st.selectedId ? eng.state.units.find((u) => u.id === st.selectedId || u.rosterUid === st.selectedId) : null;
          setHudSel(sel ? { ...sel } : null);
        }
      }
      const box = arenaRef.current;
      const cv = canvasRef.current;
      if (box && cv) {
        const r = box.getBoundingClientRect();
        const w = Math.max(300, Math.floor(r.width));
        const h = Math.max(200, Math.floor(r.height));
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        if (cv.width !== Math.floor(w * dpr) || cv.height !== Math.floor(h * dpr)) {
          cv.width = Math.floor(w * dpr);
          cv.height = Math.floor(h * dpr);
        }
        const ctx = cv.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const L = computeBoardLayout(w, h);
          layoutRef.current = L;
          renderBattlefield({
            ctx,
            layout: L,
            time: now / 1000,
            phase: st.phase,
            combat: eng ? eng.state : null,
            roster: st.roster,
            enemies: st.roundInfo.enemies,
            prepVfx: prepVfxRef.current,
            selectedId: st.selectedId,
            hoveredId: st.hoveredId,
            drag: st.drag,
            boardCount: st.roster.filter((u) => u.location === 'board').length,
            boardCap: st.level,
            canEditEnemies: st.mode === 'sandbox',
            enemyLabel: st.mode === 'versus' ? `${st.ai?.name ?? '电脑'} 的阵容` : st.mode === 'sandbox' ? '演武敌阵（可拖动）' : `敌阵 · ${st.roundInfo.subtitle}`,
          });
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // —— 方形命中检测 ——
  const hitTest = useCallback(
    (clientX: number, clientY: number) => {
      const cv = canvasRef.current;
      if (!cv) return null;
      const r = cv.getBoundingClientRect();
      const sx = clientX - r.left;
      const sy = clientY - r.top;
      const L = layoutRef.current;
      if ((phase === 'combat' || phase === 'round_end') && combatRef.current) {
        for (const u of [...combatRef.current.state.units].filter((x) => x.alive).sort((a, b) => b.y - a.y)) {
          const c = cellToScreen(L, u.x, u.y);
          const h = L.cell * u.half;
          if (Math.abs(sx - c.x) <= h && Math.abs(sy - (c.y - u.z * L.cell)) <= h) return { type: 'combat' as const, unit: u };
        }
        return null;
      }
      const h = L.cell * UNIT_HALF;
      for (const u of roster.filter((x) => x.location === 'board')) {
        const c = cellToScreen(L, u.col + 0.5, u.row + 0.5);
        if (Math.abs(sx - c.x) <= h && Math.abs(sy - c.y) <= h) return { type: 'player' as const, unit: u };
      }
      const en = roundInfo.enemies;
      for (let i = en.length - 1; i >= 0; i--) {
        const c = cellToScreen(L, en[i].col + 0.5, en[i].row + 0.5);
        if (Math.abs(sx - c.x) <= h && Math.abs(sy - c.y) <= h) return { type: 'enemy' as const, index: i, unit: en[i] };
      }
      return null;
    },
    [phase, roster, roundInfo.enemies]
  );

  const onCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drag) return;
    const h = hitTest(e.clientX, e.clientY);
    const key = !h ? null : h.type === 'combat' ? h.unit.id : h.type === 'player' ? h.unit.uid : `enemy_${h.index}`;
    if (key !== hoveredId) setHoveredId(key);
  };
  const onCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return;
    const h = hitTest(e.clientX, e.clientY);
    if (!h) {
      setSelectedId(null);
      setHudSel(null);
      return;
    }
    sound.cardPick();
    if (h.type === 'combat') {
      setSelectedId(h.unit.id);
      setHudSel({ ...h.unit });
    } else if (h.type === 'player') {
      setSelectedId(h.unit.uid);
      if (phase === 'prep') setDrag({ source: 'board', uid: h.unit.uid, charId: h.unit.charId, star: h.unit.star, clientX: e.clientX, clientY: e.clientY, overSell: false, hoverCell: { col: h.unit.col, row: h.unit.row }, hoverBench: null });
    } else {
      const key = `enemy_${h.index}`;
      setSelectedId(key);
      if (mode === 'sandbox' && phase === 'prep') setDrag({ source: 'sandbox_enemy', uid: key, charId: h.unit.charId, star: h.unit.star, clientX: e.clientX, clientY: e.clientY, overSell: false, hoverCell: { col: h.unit.col, row: h.unit.row }, hoverBench: null });
    }
  };
  const onCanvasContext = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const h = hitTest(e.clientX, e.clientY);
    if (!h) return;
    e.preventDefault();
    setPreview({ char: CHARACTER_MAP[h.unit.charId], star: h.unit.star, list: ONE_COST_CHARACTERS });
  };

  const sandboxSpawn = (team: 'player' | 'enemy', charId: string, star: StarLevel) => {
    if (phase !== 'prep') return;
    if (team === 'enemy') {
      if (sandboxEnemies.length >= 12) return showToast('敌方最多 12 名', 'warn');
      const c = findSmartEnemyCell(sandboxEnemies, charId);
      if (c) setSandboxEnemies((p) => [...p, { charId, star, ...c }]);
    } else {
      const onB = roster.filter((u) => u.location === 'board').length;
      const cell = onB < level ? findSmartBoardCell(roster, charId) : null;
      const free = findFreeBenchIndex(roster);
      if (!cell && free < 0) return showToast('场上与备战席均已满', 'warn');
      const nu: RosterUnit = cell ? { uid: makeUid(), charId, star, location: 'board', col: cell.col, row: cell.row, benchIndex: -1 } : { uid: makeUid(), charId, star, location: 'bench', col: -1, row: -1, benchIndex: free };
      setRoster((p) => [...p, nu]);
      setSelectedId(nu.uid);
    }
    sound.cardPlace();
  };

  const sandboxPreset = (k: 'wukong3' | 'yutu3' | 'all4') => {
    if (phase !== 'prep') return;
    const U = (charId: string, star: StarLevel, col: number, row: number): RosterUnit => ({ uid: makeUid(), charId, star, location: 'board', col, row, benchIndex: -1 });
    if (k === 'wukong3') {
      const r = [U('wukong', 3, 5, 5), U('izanagi', 2, 2, 8)];
      setRoster(r);
      setSandboxEnemies([
        { charId: 'throne', star: 3, col: 5, row: 4 },
        { charId: 'wukong', star: 2, col: 6, row: 4 },
        { charId: 'yutu', star: 2, col: 4, row: 1 },
      ]);
      setSelectedId(r[0].uid);
      showToast('已载入：3★ 孙悟空毫毛分身测试', 'info');
    } else if (k === 'yutu3') {
      const r = [U('throne', 3, 5, 5), U('izanagi', 3, 5, 6), U('yutu', 3, 6, 8)];
      setRoster(r);
      setSandboxEnemies([
        { charId: 'throne', star: 3, col: 5, row: 4 },
        { charId: 'throne', star: 3, col: 6, row: 4 },
        { charId: 'izanagi', star: 3, col: 6, row: 3 },
      ]);
      setSelectedId(r[2].uid);
      showToast('已载入：3★ 御兔狂暴与后跳测试', 'info');
    } else {
      const r = [U('throne', 2, 5, 5), U('wukong', 2, 6, 5), U('izanagi', 2, 5, 6), U('yutu', 2, 2, 8)];
      setRoster(r);
      setSandboxEnemies([
        { charId: 'throne', star: 2, col: 6, row: 4 },
        { charId: 'wukong', star: 2, col: 5, row: 4 },
        { charId: 'izanagi', star: 2, col: 6, row: 3 },
        { charId: 'yutu', star: 2, col: 9, row: 1 },
      ]);
      setSelectedId(r[0].uid);
      showToast('已载入：2★ 四将团战', 'info');
    }
    sound.cardPlace();
  };

  const selRoster = selectedId ? roster.find((u) => u.uid === selectedId) ?? null : null;
  const selEnemy = selectedId?.startsWith('enemy_') && roundInfo.enemies[Number(selectedId.slice(6))] ? { index: Number(selectedId.slice(6)), unit: roundInfo.enemies[Number(selectedId.slice(6))] } : null;
  const pList = preview?.list ?? CHARACTERS;
  const pIdx = preview ? pList.findIndex((c) => c.id === preview.char.id) : -1;
  const switchMode = useCallback(
    (nextMode: GameMode, difficulty?: AiDifficulty) => {
      sound.cardPick();
      if (nextMode === 'sandbox') startSandbox();
      else startRun(nextMode, difficulty);
    },
    [startRun, startSandbox]
  );

  const returnToTitle = useCallback(() => {
    sound.cardPick();
    combatRef.current = null;
    setMenuOpen(false);
    setCodexOpen(false);
    setDrag(null);
    setPhase('title');
  }, []);

  const restart = () => (mode === 'sandbox' ? startSandbox() : startRun(mode, ai?.difficulty ?? lastAiDiff));

  return (
    <div className="w-screen h-screen min-w-[1100px] overflow-hidden bg-[#080c12] text-[#eef3f8] flex flex-col font-sans relative">
      {phase === 'title' && (
        <TitleScreen
          endlessBest={endlessBest}
          campaignBest={campaignBest}
          onStartCampaign={() => startRun('campaign')}
          onStartVersus={(d) => startRun('versus', d)}
          onStartEndless={() => startRun('endless')}
          onStartSandbox={startSandbox}
          onOpenCodex={() => setCodexOpen(true)}
          onPreviewCard={(c) => setPreview({ char: c, star: 1, list: ONE_COST_CHARACTERS })}
        />
      )}
      {phase !== 'title' && (
        <>
          <TopBar
            mode={mode}
            aiDifficulty={ai?.difficulty ?? lastAiDiff}
            phase={phase}
            stageLabel={roundInfo.stage}
            title={roundInfo.title}
            playerHp={playerHp}
            aiHp={ai?.hp}
            aiName={ai?.name}
            streak={streak}
            campaignIndex={round - 1}
            campaignTotal={STANDARD_WAVES.length}
            endlessBest={endlessBest}
            prepTimer={prepTimer}
            prepAutoTimer={prepAuto}
            onTogglePrepTimer={() => setPrepAuto((v) => !v)}
            combatElapsed={hudElapsed}
            overtime={hudOvertime}
            speed={speed}
            onChangeSpeed={setSpeed}
            paused={paused}
            onTogglePause={() => setPaused((v) => !v)}
            muted={muted}
            onToggleMute={() => {
              sound.setMuted(!muted);
              setMuted(!muted);
            }}
            onStartCombat={startCombat}
            onOpenCodex={() => setCodexOpen(true)}
            onOpenMenu={() => setMenuOpen(true)}
            onSwitchMode={switchMode}
            onRestart={restart}
            onReturnTitle={returnToTitle}
            canStartCombat={roster.length > 0 && roundInfo.enemies.length > 0}
          />
          <div className="flex-1 min-h-0 flex overflow-hidden relative">
            <LeftPanel mode={mode} gold={gold} baseIncome={roundInfo.baseIncome} streak={streak} roster={roster} ai={ai} onPreviewChar={(c, s = 1) => setPreview({ char: c, star: s, list: ONE_COST_CHARACTERS })} />
            <div ref={arenaRef} className="flex-1 min-w-0 relative overflow-hidden">
              <canvas ref={canvasRef} onPointerMove={onCanvasMove} onPointerDown={onCanvasDown} onContextMenu={onCanvasContext} onPointerLeave={() => setHoveredId(null)} className={`w-full h-full block ${drag ? 'cursor-grabbing' : hoveredId ? 'cursor-pointer' : ''}`} />
              {phase === 'combat' && paused && <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded bg-[#2b2010]/92 shadow-[inset_0_0_0_1px_rgba(240,192,102,0.7)] text-xs font-bold text-[#ffe29c] tracking-widest">已暂停 · Space 继续</div>}
              {toast && (
                <div key={toast.id} className={`hx-rise pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded text-xs font-bold ${toast.tone === 'gold' ? 'bg-[#2c2110]/95 text-[#ffe6a8] shadow-[inset_0_0_0_1px_rgba(240,199,117,0.7)]' : toast.tone === 'warn' ? 'bg-[#2f1618]/95 text-[#ffc4c4] shadow-[inset_0_0_0_1px_rgba(232,107,107,0.7)]' : 'bg-[#121c28]/95 text-[#eef4fa] shadow-[inset_0_0_0_1px_rgba(196,205,216,0.45)]'}`}>
                  {toast.text}
                </div>
              )}
              {phase === 'round_end' && summary && <RoundEndBanner summary={summary} aiName={ai?.name} onContinue={proceed} />}
            </div>
            <RightPanel
              mode={mode}
              phase={phase}
              stats={hudStats}
              logs={hudLogs}
              selectedCombatUnit={phase === 'combat' || phase === 'round_end' ? hudSel : null}
              selectedRosterUnit={selRoster}
              selectedEnemy={selEnemy}
              onOpenPreview={(c, s) => setPreview({ char: c, star: s, list: ONE_COST_CHARACTERS })}
              onSellUnit={sellUnit}
              onToggleDeploy={toggleDeploy}
              onSandboxSpawn={sandboxSpawn}
              onSandboxClearEnemies={() => setSandboxEnemies([])}
              onSandboxAddGold={() => {
                setGold((g) => g + 20);
                sound.coin(1.15);
              }}
              onSandboxMaxLevel={() => {
                setLevel(MAX_LEVEL);
                setXp(0);
                sound.levelUp();
              }}
              onSandboxPreset={sandboxPreset}
            />
          </div>
          <BenchAndShop
            roster={roster}
            shop={shop}
            pool={pool}
            gold={gold}
            goldDelta={goldDelta}
            level={level}
            xp={xp}
            shopLocked={shopLocked}
            selectedUid={selectedId}
            drag={drag}
            onBuySlot={buySlot}
            onReroll={reroll}
            onBuyXp={buyXp}
            onToggleLock={() => {
              setShopLocked((v) => !v);
              sound.cardPick();
            }}
            onSelectBenchUnit={setSelectedId}
            onStartBenchDrag={(u, e) => {
              sound.cardPick();
              setDrag({ source: 'bench', uid: u.uid, charId: u.charId, star: u.star, clientX: e.clientX, clientY: e.clientY, overSell: false, hoverCell: null, hoverBench: u.benchIndex });
            }}
            onPreviewChar={(c, s = 1) => setPreview({ char: c, star: s, list: ONE_COST_CHARACTERS })}
            getMergeHint={getMergeHint}
            benchSlotRefs={benchSlotRefs}
            sellZoneRef={sellZoneRef}
          />
        </>
      )}
      {drag && (
        <div className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rotate-3" style={{ left: drag.clientX, top: drag.clientY }}>
          <SilverToken charId={drag.charId} star={drag.star} px={58} />
        </div>
      )}
      {(phase === 'victory' || phase === 'defeat') && (
        <GameOverOverlay
          mode={mode}
          victory={phase === 'victory'}
          stage={roundInfo.stage}
          roundsWon={roundsWon}
          maxStreak={maxStreak}
          totalGoldEarned={totalGold}
          playerHp={playerHp}
          aiName={ai?.name}
          endlessLayer={round}
          newRecord={newRecord}
          onRestart={restart}
          onContinueEndless={
            phase === 'victory' && mode === 'campaign'
              ? () => {
                  setMode('endless');
                  setRound(STANDARD_WAVES.length + 1);
                  setSummary(null);
                  setPaused(false);
                  setHudSel(null);
                  combatRef.current = null;
                  const inc = summary?.totalIncome ?? 5;
                  setGold((g) => g + inc);
                  setTotalGold((t) => t + inc);
                  const xr = addXpToLevel(level, xp, PASSIVE_XP_PER_ROUND);
                  setLevel(xr.level);
                  setXp(xr.xp);
                  const merged = resolveMerges(roster, false);
                  setRoster(merged.next);
                  mergeFeedback(merged.events);
                  setPrepTimer(DEFAULT_PREP_SECONDS);
                  if (!shopLocked) setShop(rollShopSlots(pool));
                  setPhase('prep');
                  showToast('已踏入无尽深渊 · 第 16 层', 'gold');
                }
              : undefined
          }
          onReturnTitle={returnToTitle}
        />
      )}
      {menuOpen && phase !== 'title' && (
        <GameMenuModal
          currentMode={mode}
          currentDifficulty={ai?.difficulty ?? lastAiDiff}
          muted={muted}
          onResume={() => setMenuOpen(false)}
          onSwitchMode={switchMode}
          onRestart={restart}
          onOpenCodex={() => setCodexOpen(true)}
          onToggleMute={() => {
            sound.setMuted(!muted);
            setMuted(!muted);
          }}
          onReturnTitle={returnToTitle}
        />
      )}
      {codexOpen && <CodexModal onClose={() => setCodexOpen(false)} onSelectCard={(c, list) => setPreview({ char: c, star: 1, list })} />}
      {preview && (
        <CardPreviewModal
          character={preview.char}
          initialStar={preview.star}
          onClose={() => setPreview(null)}
          onPrev={pList.length > 1 ? () => setPreview({ char: pList[(pIdx - 1 + pList.length) % pList.length], star: 1, list: pList }) : undefined}
          onNext={pList.length > 1 ? () => setPreview({ char: pList[(pIdx + 1) % pList.length], star: 1, list: pList }) : undefined}
        />
      )}
    </div>
  );
}

export default App;
