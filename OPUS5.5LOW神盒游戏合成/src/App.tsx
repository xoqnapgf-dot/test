import { useEffect, useMemo, useRef, useState } from 'react';
import { Board, type Orb } from './engine';
import {
  BASE, CONCEPTS, ERAS, ORDER, PARENTS, RECIPE_LIST, TOTAL, roundPrefix, ASCEND_LINES,
  ERAS_ROMAN, ERAS_POEM, QUOTES, MILESTONES, kindOf, TOPO,
} from './data';
import * as A from './audio';
import StarMap from './StarMap';

const SAVE = 'shenhe-save-v1', MS_KEY = 'shenhe-ms-v1';
interface Save { found: string[]; round: number; tut: boolean; orbs?: [string, number, number][] }
function load(): Save | null { try { const s = JSON.parse(localStorage.getItem(SAVE) || 'null'); return s && Array.isArray(s.found) ? s : null; } catch { return null; } }
function readSave(): Save | null { return load(); }

type Toast = { key: number; id: string; era: number };
type Modal = null | { kind: 'inspect'; id: string } | { kind: 'codex' } | { kind: 'map' } | { kind: 'ending' } | { kind: 'help' } | { kind: 'demoend' };
const hueShiftOf = (round: number) => ((round - 1) * 47) % 360;

// 用 canvas 显示球体缩略图（file:// 下图片会污染画布，不能用 toDataURL）
let BOARD: Board | null = null;
const thumbListeners = new Set<() => void>();
export function refreshThumbs() { thumbListeners.forEach(f => f()); }
function Thumb({ id, className, style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => { const f = () => setV(x => x + 1); thumbListeners.add(f); return () => { thumbListeners.delete(f); }; }, []);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    let tries = 0;
    const paint = () => {
      if (!BOARD) { if (tries++ < 40) setTimeout(paint, 100); return; }
      const g = c.getContext('2d')!; g.clearRect(0, 0, 128, 128); g.drawImage(BOARD.sprite(id), 0, 0, 128, 128);
    };
    paint();
  }, [id, v]);
  return <canvas ref={ref} width={128} height={128} className={className} style={style} />;
}

function Ring({ value, size = 46, color = '#ffe7a8', stroke = 3 }: { value: number; size?: number; color?: string; stroke?: number }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.13)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={`${c * Math.min(1, value)} ${c}`} style={{ transition: 'stroke-dasharray 1s cubic-bezier(.2,.8,.2,1)', filter: `drop-shadow(0 0 6px ${color})` }} />
    </svg>
  );
}

const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export default function App() {
  const saved = useMemo(load, []);
  const [started, setStarted] = useState(false);
  const [found, setFound] = useState<Set<string>>(() => new Set(saved?.found?.filter(id => CONCEPTS[id]) ?? BASE));
  const [round, setRound] = useState(saved?.round ?? 1);
  const [tut, setTut] = useState(saved?.tut ?? false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [eraBanner, setEraBanner] = useState<{ era: number; key: number } | null>(null);
  const [fail, setFail] = useState<{ key: number; a: string; b: string } | null>(null);
  const [modal, setModal] = useState<Modal>(null);
  const [hint, setHint] = useState<{ a: string; b: string; key: number } | null>(null);
  const [count, setCount] = useState(0);
  const [fps, setFps] = useState(60);
  const [sound, setSound] = useState(true);
  const [libOpen, setLibOpen] = useState(true);
  const [filter, setFilter] = useState<number | -1>(-1);
  const [q, setQ] = useState('');
  const [ghost, setGhost] = useState<{ id: string; x: number; y: number } | null>(null);
  const [demo, setDemo] = useState(false);
  const [demoEra, setDemoEra] = useState(0);
  const [demoStep, setDemoStep] = useState(0);
  const [demoTotal, setDemoTotal] = useState(TOPO.length);
  const [demoSpeed, setDemoSpeed] = useState(1);
  const [demoCap, setDemoCap] = useState<{ title: string; text: string; tag?: string } | null>(null);
  const [msToast, setMsToast] = useState<{ key: number; name: string; desc: string } | null>(null);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const board = useRef<Board | null>(null);
  const foundRef = useRef(found); foundRef.current = found;
  const demoRef = useRef(false); demoRef.current = demo;
  const autoDemo = useRef(false);
  const demoRun = useRef(0);
  const demoEraRef = useRef(0);
  const demoFound = useRef<Set<string>>(new Set(BASE));
  const demoSpeedRef = useRef(1);
  demoSpeedRef.current = demoSpeed;
  const runDemoRef = useRef<() => void>(() => {});
  const prefix = roundPrefix(round), hueShift = hueShiftOf(round);
  const realEra = useMemo(() => Math.max(...[...found].map(id => CONCEPTS[id].era)), [found]);
  const era = demo ? demoEra : realEra;

  useEffect(() => { document.fonts?.ready.then(() => { refreshThumbs(); }); }, []);
  useEffect(() => { if (!msToast) return; const t = setTimeout(() => setMsToast(null), 5200); return () => clearTimeout(t); }, [msToast]);

  // 存档
  useEffect(() => {
    const save = () => {
      const orbs = demoRef.current ? undefined : board.current?.orbs.filter(o => !o.dead && !o.merging).slice(0, 80).map(o => [o.id, Math.round(o.x), Math.round(o.z)] as [string, number, number]);
      localStorage.setItem(SAVE, JSON.stringify({ found: [...found], round, tut, orbs }));
    };
    save(); const iv = setInterval(save, 4000); window.addEventListener('pagehide', save);
    return () => { clearInterval(iv); window.removeEventListener('pagehide', save); };
  }, [found, round, tut]);

  // 建立沙盘
  useEffect(() => {
    if (!started || !cvRef.current) return;
    const b = new Board(cvRef.current, {
      onFuse: (_a, _b, r, px, pz, qx, qz) => {
        if (demoRef.current) {
          const isNew = !demoFound.current.has(r); demoFound.current.add(r);
          A.sfxFuse(CONCEPTS[r].era, isNew); return;
        }
        const isNew = !foundRef.current.has(r);
        A.sfxFuse(CONCEPTS[r].era, isNew);
        setTut(true);
        board.current?.addWeb(px, pz, qx, qz, CONCEPTS[r].hue);
        if (isNew) {
          const prevEra = Math.max(...[...foundRef.current].map(id => CONCEPTS[id].era));
          const next = new Set(foundRef.current); next.add(r); foundRef.current = next; setFound(next);
          setToast({ key: Date.now(), id: r, era: CONCEPTS[r].era });
          setHint(null);
          if (CONCEPTS[r].era > prevEra) setTimeout(() => setEraBanner({ era: CONCEPTS[r].era, key: Date.now() }), 1700);
        }
      },
      onFail: (a, bb) => { A.sfxFail(); setFail({ key: Date.now(), a, b: bb }); },
      onInspect: id => { A.sfxPick(); setModal({ kind: 'inspect', id }); },
      onCount: n => setCount(n),
    });
    board.current = b; BOARD = b; (window as any).__board = b;
    b.imgs.forEach(im => im.addEventListener('load', () => setTimeout(refreshThumbs, 30)));
    b.tex?.addEventListener('load', () => { b.sprites.clear(); setTimeout(refreshThumbs, 30); });
    b.setRound(roundPrefix(roundRef.current), hueShiftOf(roundRef.current));
    b.setEra(realEraRef.current); b.eraT = 1;
    const s = readSave();
    if (s?.orbs?.length) s.orbs.forEach(([id, x, z]) => CONCEPTS[id] && b.spawn(id, x, z, true));
    else BASE.forEach((id, i) => b.spawn(id, (i - 1.5) * 120, 40 + (i % 2) * 40));
    setCount(b.liveCount());
    if (autoDemo.current) { autoDemo.current = false; setTimeout(() => runDemoRef.current(), 500); }
    return () => { b.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  const realEraRef = useRef(realEra); realEraRef.current = realEra;
  const roundRef = useRef(round); roundRef.current = round;
  useEffect(() => { if (!demo) { board.current?.setEra(realEra); A.setEra(realEra); } }, [realEra, demo]);
  useEffect(() => {
    if (!started) return;
    const iv = setInterval(() => { if (board.current) setFps(Math.round(board.current.fps)); }, 1000);
    return () => clearInterval(iv);
  }, [started]);
  useEffect(() => { refreshThumbs(); }, [hueShift, started]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 5600); return () => clearTimeout(t); }, [toast]);
  // 抵达『神盒世界』时弹出终幕
  useEffect(() => {
    if (!found.has('神盒世界') || demo) return;
    const t = setTimeout(() => setModal({ kind: 'ending' }), 4200);
    return () => clearTimeout(t);
  }, [found, demo]);
  useEffect(() => { if (!eraBanner) return; const t = setTimeout(() => setEraBanner(null), 4400); return () => clearTimeout(t); }, [eraBanner]);
  useEffect(() => { if (!fail) return; const t = setTimeout(() => setFail(null), 1800); return () => clearTimeout(t); }, [fail]);
  useEffect(() => { if (matchMedia('(max-width: 760px)').matches) setLibOpen(false); }, []);
  useEffect(() => { if (board.current) board.current.viewX = libOpen && !demo && window.innerWidth > 760 ? -150 : 0; }, [libOpen, demo, started]);

  // 里程碑
  const unlocked = useMemo(() => MILESTONES.filter(m => m.test(found, round)).map(m => m.id), [found, round]);
  useEffect(() => {
    if (demo) return;
    try {
      const prev: string[] = JSON.parse(localStorage.getItem(MS_KEY) || '[]');
      const fresh = MILESTONES.filter(m => unlocked.includes(m.id) && !prev.includes(m.id));
      if (fresh.length) setMsToast({ key: Date.now(), name: fresh[0].name, desc: fresh[0].desc });
      localStorage.setItem(MS_KEY, JSON.stringify(unlocked));
    } catch { /* ignore */ }
  }, [unlocked, demo]);

  const spawn = (id: string) => {
    A.sfxDrop(); board.current?.spawn(id);
    if (matchMedia('(max-width: 760px)').matches) setLibOpen(false);
  };

  const libDown = (id: string, e: React.PointerEvent) => {
    const sx = e.clientX, sy = e.clientY; let moved = false;
    const mv = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { moved = true; A.sfxPick(); }
      if (moved) setGhost({ id, x: ev.clientX, y: ev.clientY });
    };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      setGhost(null);
      if (!moved) { spawn(id); return; }
      const el = document.elementFromPoint(ev.clientX, ev.clientY);
      if (el === cvRef.current) { A.sfxDrop(); board.current?.spawnAtScreen(id, ev.clientX, ev.clientY); }
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  };

  const giveHint = () => {
    const cand = RECIPE_LIST.filter(([a, b, c]) => found.has(a) && found.has(b) && !found.has(c));
    if (!cand.length) return;
    cand.sort((x, y) => CONCEPTS[x[2]].era - CONCEPTS[y[2]].era);
    const [a, b] = cand[0]; setHint({ a, b, key: Date.now() }); A.sfxLink();
  };

  const ascend = () => {
    setModal(null); A.sfxAscend();
    board.current?.implode(() => {
      const r = round + 1; setRound(r); roundRef.current = r;
      const base = new Set(BASE); foundRef.current = base; setFound(base);
      board.current!.setRound(roundPrefix(r), hueShiftOf(r)); refreshThumbs();
      board.current!.setEra(0); A.setEra(0);
      setTimeout(() => BASE.forEach((id, i) => board.current!.spawn(id, (i - 1.5) * 120, 40 + (i % 2) * 40)), 900);
      setEraBanner({ era: -1, key: Date.now() });
    });
  };

  const resetAll = () => {
    if (!confirm('抹除全部旅程，回到最初的起点？')) return;
    localStorage.removeItem(SAVE); localStorage.removeItem(MS_KEY); location.reload();
  };

  // ---------- 自动演示 ----------
  const restoreBoard = () => {
    const b = board.current; if (!b) return;
    b.clear(); b.focusHome(); b.cam.tR = Math.min(1150, window.innerWidth < 760 ? 780 : 1150);
    b.setRound(prefix, hueShift); refreshThumbs(); b.setEra(realEra); A.setEra(realEra);
    const s = readSave();
    if (s?.orbs?.length) s.orbs.forEach(([id, x, z]) => CONCEPTS[id] && b.spawn(id, x, z, true));
    else BASE.forEach((id, i) => b.spawn(id, (i - 1.5) * 120, 40 + (i % 2) * 40));
    setCount(b.liveCount());
  };
  const stopDemo = (silent = false) => {
    demoRun.current++; setDemo(false); setDemoCap(null);
    if (!silent) { restoreBoard(); }
  };
  const runDemo = async () => {
    const b = board.current; if (!b) return;
    const run = ++demoRun.current;
    const alive = () => demoRun.current === run;
    const wait = async (ms: number) => { await sleep(ms / demoSpeedRef.current); return alive(); };
    const narrow = window.innerWidth < 760;
    setModal(null); setLibOpen(false); setDemo(true); setDemoStep(0); setDemoTotal(TOPO.length);
    demoFound.current = new Set(BASE);
    A.initAudio(); A.setEnabled(sound);
    b.clear(); b.cam.goal = null; b.cam.tx = 0; b.cam.tz = 0; b.cam.R = narrow ? 720 : 900; b.cam.tR = b.cam.R;
    b.setEra(0); setDemoEra(0); A.setEra(0);
    setDemoCap({ title: '起点 · 唯一的基本单位', text: '粒子、能量、空间、时间。旅程从这四个东西开始——而它们终将成为连“尘埃”都算不上的东西。' });

    // 四个基本单位
    const gallery: Orb[] = [];
    const byId = new Map<string, Orb>();
    BASE.forEach((id, i) => {
      const a = (i / BASE.length) * Math.PI * 2;
      const o = b.spawn(id, Math.cos(a) * 95, Math.sin(a) * 95 * 0.6, true);
      gallery.push(o); byId.set(id, o);
    });
    if (!await wait(2100)) return;
    b.spiralLayout(gallery);
    b.cam.tR = narrow ? 640 : 820;
    if (!await wait(1200)) return;

    // 逐个合成
    for (let i = BASE.length; i < TOPO.length; i++) {
      const res = TOPO[i];
      const par = PARENTS[res];
      if (!par) continue;
      const era = CONCEPTS[res].era;
      if (era !== demoEraRef.current) {
        demoEraRef.current = era; setDemoEra(era); b.setEra(era); A.setEra(era);
        b.cam.tR = narrow ? 760 : 1050;
        setDemoCap({ title: ERAS[era].name, text: ERAS_POEM[era], tag: `第 ${era + 1} 纪元` });
        if (!await wait(1900)) return;
      }
      const [pa, pb] = par;
      setDemoCap({ title: `${pa} ＋ ${pb}`, text: '两个概念在同一条路径上相遇——', tag: `第 ${i + 1} / ${TOPO.length}` });
      const ang = (i * 2.399963) % 6.283;
      const oa = b.spawn(pa, Math.cos(ang) * 62, Math.sin(ang) * 62 * 0.55, true);
      const ob = b.spawn(pb, Math.cos(ang + 2.4) * 62, Math.sin(ang + 2.4) * 62 * 0.55, true);
      b.cam.tR = narrow ? 560 : 700;
      if (!await wait(760)) return;
      b.link(oa, ob, 0.9);
      if (!await wait(620)) return;
      b.fuse(oa, ob);
      if (!await wait(980)) return;
      const made = b.orbs.find(o => o.id === res && !o.dead);
      if (made) {
        made.glow = 1.2; gallery.push(made); byId.set(res, made);
        const gp = byId.get(pa), gq = byId.get(pb);
        if (gp && gq) { b.addWeb(gp.x, gp.z, made.x, made.z, CONCEPTS[res].hue); b.addWeb(gq.x, gq.z, made.x, made.z, CONCEPTS[pa].hue); }
      }
      const rad = b.spiralLayout(gallery);
      setDemoStep(i + 1);
      const quote = QUOTES[res];
      setDemoCap({ title: res, text: quote || CONCEPTS[res].desc, tag: `第 ${i + 1} / ${TOPO.length}` });
      b.cam.tR = narrow ? 700 + rad * 1.05 : 860 + rad * 1.45;
      if (!await wait(880)) return;
    }

    // 终幕：内爆升格
    setDemoCap({ title: '神盒世界', text: '所有程度的“超越”都在它之中。而这，也只是它最底层的末端。', tag: '终幕' });
    b.cam.tR = narrow ? 640 : 900;
    if (!await wait(2200)) return;
    b.implode(() => { });
    if (!await wait(3200)) return;
    setDemo(false); setDemoCap(null); setModal({ kind: 'demoend' });
  };
    runDemoRef.current = runDemo;

  const startDemo = () => {
    A.initAudio(); A.setEnabled(sound);
    if (!started) { autoDemo.current = true; setStarted(true); }
    else setTimeout(runDemo, 30);
  };

  // 键盘快捷键
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (e.key === 'Escape') { if (demo) { stopDemo(); return; } setModal(null); return; }
      if (demo) return;
      const k = e.key.toLowerCase();
      if (k === 'h') giveHint();
      else if (k === 'c') setModal({ kind: 'codex' });
      else if (k === 'm') setModal({ kind: 'map' });
      else if (k === '?' && e.shiftKey) setModal({ kind: 'help' });
      else if (k === 'a') board.current?.arrange();
      else if (k === '+' || k === '=') board.current?.zoomBy(0.8);
      else if (k === '-') board.current?.zoomBy(1.25);
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  });

  // 演示中点击画布即接管
  useEffect(() => {
    if (!demo || !cvRef.current) return;
    const cv = cvRef.current;
    const take = () => stopDemo();
    const t = setTimeout(() => cv.addEventListener('pointerdown', take, { once: true }), 900);
    return () => { clearTimeout(t); cv.removeEventListener('pointerdown', take); };
  }, [demo]);

  const libList = ORDER.filter(id => found.has(id) && (filter === -1 || CONCEPTS[id].era === filter) && (!q || id.includes(q)));
  const nFound = found.size;
  const nextTarget = useMemo(() => {
    const cand = RECIPE_LIST.filter(([a, b, c]) => found.has(a) && found.has(b) && !found.has(c));
    cand.sort((x, y) => CONCEPTS[x[2]].era - CONCEPTS[y[2]].era);
    return cand[0]?.[2] ?? null;
  }, [found]);

  if (!started) return <Title onStart={() => { A.initAudio(); A.setEnabled(sound); setStarted(true); }} onDemo={startDemo} hasSave={!!saved && saved.found.length > 4} round={saved?.round ?? 1} found={saved?.found.length ?? 0} />;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#05060a] text-[#efe9dc] select-none">
      <canvas ref={cvRef} className="absolute inset-0 w-full h-full touch-none" />
      {count === 0 && !demo && (
        <div className="absolute inset-x-0 top-[42%] text-center pointer-events-none fade-in">
          <div className="text-5xl opacity-25">◇</div>
          <div className="mt-3 text-sm opacity-50">沙盘空空如也 · 从概念库放入概念，或让引路人提示一条路径</div>
        </div>
      )}

      {/* 顶部 HUD */}
      {!demo && <div className="absolute top-0 left-0 right-0 p-2.5 md:p-5 flex items-start justify-between pointer-events-none gap-2 md:gap-4">
        <div className="pointer-events-auto glass rounded-2xl pl-3 pr-3.5 py-2.5 flex items-center gap-3 min-w-0 fade-in">
          <span className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center font-title text-lg shrink-0"
            style={{ color: ERAS[era].accent, background: `hsla(${ERAS[era].hue + (demo ? 0 : hueShift)},70%,50%,.12)`, border: `1px solid hsla(${ERAS[era].hue},70%,70%,.35)` }}>{ERAS_ROMAN[era]}</span>
          <div className="min-w-0">
            <div className="text-[9px] md:text-[10px] tracking-[0.2em] opacity-55 whitespace-nowrap">{demo ? '自动合成 · ' : round > 1 ? `第 ${round} 层 · ` : ''}{ERAS[era].sub}</div>
            <div className="font-title text-[17px] md:text-[22px] leading-tight mt-0.5 whitespace-nowrap" style={{ color: ERAS[era].accent }}>{ERAS[era].name}</div>
          </div>
          <div className="relative shrink-0 ml-1">
            <Ring value={nFound / TOTAL} size={40} color={ERAS[era].accent} />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] tabular-nums opacity-80">{Math.round(nFound / TOTAL * 100)}%</span>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-1.5 shrink-0">
          <div className="grid grid-cols-5 sm:flex gap-1.5 md:gap-2">
            <Btn label="图鉴" icon="❖" onClick={() => setModal({ kind: 'codex' })} />
            <Btn label="星图" icon="✦" onClick={() => setModal({ kind: 'map' })} />
            <Btn label="提示" icon="☍" onClick={giveHint} />
            <Btn label="整理" icon="⊞" onClick={() => board.current?.arrange()} />
            <Btn label="清空" icon="◌" onClick={() => board.current?.clear()} />
          </div>
          <div className="grid grid-cols-5 sm:flex gap-1.5 md:gap-2">
            <Btn label={sound ? '声音' : '静音'} icon={sound ? '♪' : '∅'} onClick={() => { A.setEnabled(!sound); setSound(!sound); }} />
            <Btn label="说明" icon="?" onClick={() => setModal({ kind: 'help' })} />
            <button onClick={startDemo} className="demo-btn glass rounded-xl h-9 lg:h-10 px-2.5 flex items-center gap-1.5 text-[12px] col-span-3 lg:col-auto whitespace-nowrap">
              <span className="text-amber-200">▷</span><span className="tracking-wider">自动合成</span>
            </button>
          </div>
        </div>
      </div>}

      {/* 时代刻度（桌面） */}
      <div className={`hidden ${demo ? '' : 'lg:flex'} absolute left-5 top-1/2 -translate-y-1/2 z-10 flex-col gap-1 fade-in`}>
        {ERAS.map((e, i) => (
          <div key={i} className={`era-tick ${i === era ? 'on' : ''} ${i < era ? 'past' : ''}`} title={`${e.name} · ${e.sub}`}>
            <span className="font-title text-[11px] w-6">{ERAS_ROMAN[i]}</span>
            <span className="tick-line" style={{ background: i === era ? e.accent : undefined }} />
            <span className="text-[11px] tracking-wider opacity-70 max-w-0 group-hover:max-w-xs overflow-hidden whitespace-nowrap transition-all">{e.name}</span>
          </div>
        ))}
      </div>

      {/* 缩放 */}
      {!demo && <div className="absolute left-2.5 md:left-5 bottom-[74px] md:bottom-6 z-10 hidden md:flex flex-col gap-1.5">
        <Btn icon="+" onClick={() => board.current?.zoomBy(0.8)} />
        <Btn icon="−" onClick={() => board.current?.zoomBy(1.25)} />
        <Btn icon="◎" onClick={() => board.current?.focusHome()} />
      </div>}
      <div className={`hidden ${demo ? '' : 'md:block'} absolute left-20 bottom-7 text-[11px] opacity-40 pointer-events-none`}>沙盘中 {count} 个概念 · 已连结 {Math.max(0, nFound - 4)} 次 · <span className={fps < 30 ? 'text-amber-300/70' : ''}>{fps} FPS</span></div>

      {/* 概念库 */}
      <aside className={`lib glass absolute z-20 flex flex-col transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${libOpen ? 'open' : ''} ${demo ? 'demo-hide' : ''}`}>
        <button className="lib-handle" onClick={() => setLibOpen(!libOpen)}>
          <span className="font-title tracking-[0.3em] text-sm">概念库</span><span className="opacity-60 text-xs ml-2">{nFound}</span>
          <span className={`ml-auto transition-transform ${libOpen ? 'rotate-180' : ''}`}>⌃</span>
        </button>
        <div className="px-3 pb-2 flex gap-2 items-center">
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="搜索已发现的概念" className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-white/30 placeholder:text-white/30" />
        </div>
        <div className="px-3 pb-2 flex gap-1 overflow-x-auto no-scrollbar">
          {[-1, 0, 1, 2, 3, 4, 5].filter(e => e === -1 || ORDER.some(id => found.has(id) && CONCEPTS[id].era === e)).map(e => (
            <button key={e} onClick={() => setFilter(e)} className={`shrink-0 text-[11px] px-2.5 py-1 rounded-full border transition ${filter === e ? 'bg-white/15 border-white/40' : 'border-white/10 opacity-60 hover:opacity-100'}`}>
              {e === -1 ? '全部' : ERAS[e].name}
            </button>
          ))}
        </div>
        <div className="lib-grid flex-1 overflow-y-auto px-3 pb-4">
          {libList.map(id => (
            <div key={id} onPointerDown={e => libDown(id, e)} onContextMenu={e => { e.preventDefault(); setModal({ kind: 'inspect', id }); }}
              className={`lib-item group ${hint && (hint.a === id || hint.b === id) ? 'hinted' : ''}`} title="点击放入沙盘 · 拖到球体上直接结合 · 右键查看">
              <Thumb id={id} className="w-11 h-11 rounded-full shrink-0 transition-transform group-hover:scale-110" />
              <div className="min-w-0">
                <div className="text-[13px] truncate">{prefix}{id}</div>
                <div className="text-[10px] opacity-45 truncate">{CONCEPTS[id].stage}</div>
              </div>
              <span className="ml-auto w-1.5 h-1.5 rounded-full shrink-0" style={{ background: kindOf(id) && ERAS[CONCEPTS[id].era].accent, opacity: .7 }} />
            </div>
          ))}
          {!libList.length && <div className="text-xs opacity-40 p-4 text-center col-span-full">没有匹配的概念</div>}
        </div>
      </aside>

      {ghost && <div className="fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2" style={{ left: ghost.x, top: ghost.y }}>
        <Thumb id={ghost.id} className="w-20 h-20 rounded-full drop-shadow-[0_0_24px_rgba(255,230,180,0.55)]" />
        <div className="absolute inset-0 rounded-full border border-amber-200/60 animate-ping" />
      </div>}

      {/* 新手引导 / 下一步 */}
      {!demo && !modal && (
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[70px] md:bottom-6 z-10 pointer-events-none text-center fade-in px-2 w-full max-w-2xl">
          {!tut ? (
            <>
              <div className="glass rounded-full px-5 py-2.5 text-[13px] md:text-sm tracking-wider inline-block">
                <span className="hand">☝</span> 把一个球体<b className="text-amber-200">拖到</b>另一个球体上，<b className="text-amber-200">连结</b>它们
              </div>
              <div className="hidden sm:block text-[10px] md:text-[11px] opacity-45 mt-1.5">也可依次轻点两个球体 · 双击复制 · 长按查看 · 拖动空白处平移</div>
            </>
          ) : nextTarget ? (
            <button onClick={giveHint} className="glass rounded-full px-4 py-2 text-[11px] md:text-[12px] tracking-wide pointer-events-auto hover:bg-white/10 transition inline-flex items-center gap-2 max-w-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-200 animate-pulse shrink-0" />
              <span className="opacity-55 shrink-0">下一层存在：</span><span className="opacity-40">？？？</span>
              <span className="opacity-35 ml-1 shrink-0">· 求助于引路人</span>
            </button>
          ) : (
            <div className="glass rounded-full px-4 py-2 text-[12px] opacity-70">这一层的路径已全部走通 —— 去『神盒世界』升格吧</div>
          )}
        </div>
      )}

      {/* 提示 */}
      {hint && (
        <div key={hint.key} className="absolute left-1/2 -translate-x-1/2 top-[112px] md:top-8 z-30 glass rounded-full px-4 py-2 text-[12px] md:text-sm fade-in flex items-center gap-2 max-w-[94vw]">
          <span className="opacity-55 shrink-0">引路人低语：</span>
          <Thumb id={hint.a} className="w-6 h-6 rounded-full shrink-0" /><span className="whitespace-nowrap">{prefix}{hint.a}</span>
          <span className="opacity-45">＋</span>
          <Thumb id={hint.b} className="w-6 h-6 rounded-full shrink-0" /><span className="whitespace-nowrap">{prefix}{hint.b}</span>
          <button className="ml-1 opacity-50 hover:opacity-100 shrink-0" onClick={() => setHint(null)}>✕</button>
        </div>
      )}

      {fail && (
        <div key={fail.key} className="absolute left-1/2 -translate-x-1/2 top-1/2 z-30 pointer-events-none fail-pop text-sm text-red-100/90 glass rounded-full px-4 py-1.5 max-w-[92vw] text-center">
          「{fail.a}」与「{fail.b}」之间，尚无可连结的路径
        </div>
      )}

      {/* 新发现 */}
      {toast && !demo && (
        <div key={toast.key} className="discover absolute left-1/2 bottom-[86px] md:bottom-8 z-40 w-[min(94vw,540px)] cursor-pointer" onClick={() => setToast(null)}>
          <div className="glass-strong rounded-3xl p-3.5 md:p-4 flex gap-3.5 items-center overflow-hidden relative">
            <div className="shine" />
            <div className="relative shrink-0">
              <Thumb id={toast.id} className="w-[68px] h-[68px] md:w-[86px] md:h-[86px] rounded-full orb-spin" style={{ boxShadow: `0 0 44px hsla(${CONCEPTS[toast.id].hue + hueShift},100%,65%,0.55)` }} />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] tracking-[0.2em] whitespace-nowrap opacity-70">{ERAS_ROMAN[toast.era]}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[9px] md:text-[10px] tracking-[0.35em] opacity-55">新的概念 · {CONCEPTS[toast.id].stage}</div>
              <div className="font-title text-xl md:text-[28px] mt-0.5 truncate" style={{ color: ERAS[toast.era].accent }}>{prefix}{toast.id}</div>
              <p className="text-[11.5px] md:text-[12.5px] leading-relaxed opacity-75 mt-1 line-clamp-2 md:line-clamp-3">{CONCEPTS[toast.id].desc}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-[9px] opacity-40">{PARENTS[toast.id]?.join(' × ')}</span>
                <span className="ml-auto text-[9px] opacity-40 tabular-nums">{Math.round(nFound / TOTAL * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 里程碑 */}
      {msToast && !demo && (
        <div key={msToast.key} className="absolute right-3 md:right-5 top-[46%] -translate-y-1/2 z-40 glass-strong rounded-2xl px-4 py-3 max-w-[76vw] md:max-w-xs discover-rise">
          <div className="text-[9px] tracking-[0.35em] text-amber-200/80">里程碑</div>
          <div className="font-title text-lg mt-0.5">{msToast.name}</div>
          <div className="text-[11px] opacity-60 mt-0.5 leading-relaxed">{msToast.desc}</div>
        </div>
      )}

      {eraBanner && !demo && (
        <div key={eraBanner.key} className="era-banner absolute inset-0 z-30 pointer-events-none flex flex-col items-center justify-center text-center px-6">
          <div className="text-[10px] md:text-xs tracking-[0.6em] opacity-70">{eraBanner.era < 0 ? '升格完成' : '你已抵达'}</div>
          <div className="font-title text-5xl md:text-7xl mt-3 glow-text" style={{ color: eraBanner.era < 0 ? '#ffe7a8' : ERAS[eraBanner.era].accent }}>
            {eraBanner.era < 0 ? `第 ${round} 层 · 起点` : ERAS[eraBanner.era].name}
          </div>
          <div className="mt-4 text-xs md:text-sm opacity-70 max-w-md leading-loose">{eraBanner.era < 0 ? '从一种程度的“最底层”，进入了另一种程度上的“最底层”。' : ERAS[eraBanner.era].sub}</div>
        </div>
      )}

      {/* 自动演示 UI */}
      {demo && (
        <>
          <div className="absolute top-3 right-3 md:top-5 md:right-5 z-40 flex items-center gap-1.5 md:gap-2">
            <div className="glass rounded-full px-1 py-1 flex items-center gap-0.5">
              {[1, 2, 4].map(sp => (
                <button key={sp} onClick={() => setDemoSpeed(sp)}
                  className={`text-[10px] px-2.5 py-1 rounded-full transition ${demoSpeed === sp ? 'bg-amber-200/25 text-amber-100' : 'opacity-55 hover:opacity-100'}`}>
                  {sp}×
                </button>
              ))}
            </div>
            <span className="glass rounded-full px-2.5 md:px-3 py-1.5 text-[10px] md:text-[11px] tracking-[0.2em] flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />自动合成
            </span>
            <button onClick={() => stopDemo()} className="glass rounded-full px-3 py-1.5 text-[10px] md:text-[11px] tracking-wider hover:bg-white/10">退出</button>
          </div>
          <div className="absolute top-3 left-3 md:top-5 md:left-5 z-40 glass rounded-2xl px-3 md:px-3.5 py-2 pointer-events-none max-w-[58vw]">
            <div className="text-[8px] md:text-[9px] tracking-[0.3em] opacity-50">AUTO SYNTHESIS</div>
            <div className="font-title text-[15px] md:text-lg mt-0.5" style={{ color: ERAS[demoEra].accent }}>{ERAS[demoEra].name}</div>
            <div className="mt-1.5 h-[2px] w-28 md:w-40 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${demoStep / demoTotal * 100}%`, background: ERAS[demoEra].accent }} />
            </div>
            <div className="text-[9px] opacity-45 mt-1 tabular-nums">{demoStep} / {demoTotal} 个概念已被合成</div>
          </div>
          {demoCap && (
            <div key={demoCap.title + demoStep} className="absolute left-1/2 -translate-x-1/2 bottom-[62px] md:bottom-8 z-40 w-[min(94vw,660px)] demo-cap">
              <div className="glass-strong rounded-2xl p-3 md:p-3.5 flex gap-3 md:gap-4 items-center">
                <img src="img/guide.jpg" alt="引路人" className="w-12 h-12 md:w-14 md:h-14 rounded-xl object-cover shrink-0 border border-white/15" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[8.5px] md:text-[9px] tracking-[0.3em] opacity-50">{demoCap.tag ?? '引路人'}</span>
                    {demoCap.tag && <span className="text-[8.5px] opacity-30">· 引路人</span>}
                  </div>
                  <div className="font-title text-base md:text-xl mt-0.5 truncate" style={{ color: ERAS[demoEra].accent }}>{demoCap.title}</div>
                  <div className="text-[10.5px] md:text-[12px] opacity-70 leading-relaxed mt-0.5 line-clamp-2 md:line-clamp-3">{demoCap.text}</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* 弹窗 */}
      {modal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-2.5 md:p-8 modal-bg" onClick={() => modal.kind !== 'ending' && modal.kind !== 'demoend' && setModal(null)}>
          <div className="w-full h-full flex items-center justify-center pointer-events-none">
            <div className={`pointer-events-auto max-h-full flex justify-center ${modal.kind === 'map' ? 'w-full max-w-5xl' : 'w-full max-w-lg'}`} onClick={e => e.stopPropagation()}>
              {modal.kind === 'inspect' && <Inspect id={modal.id} found={found} prefix={prefix} hueShift={hueShift}
                onPlace={() => { spawn(modal.id); setModal(null); }} onClose={() => setModal(null)} onGo={id => setModal({ kind: 'inspect', id })} />}
              {modal.kind === 'codex' && <Codex found={found} prefix={prefix} q={q} setQ={setQ} unlocked={unlocked} onPick={id => setModal({ kind: 'inspect', id })} onClose={() => setModal(null)} onReset={resetAll} />}
              {modal.kind === 'map' && (
                <div className="glass-strong rounded-3xl w-full h-[88vh] relative overflow-hidden">
                  <StarMap found={found} prefix={prefix} hueShift={hueShift} onPick={id => setModal({ kind: 'inspect', id })} />
                  <div className="absolute top-4 left-5 pointer-events-none">
                    <div className="font-title text-xl md:text-2xl">谱系星图</div>
                    <div className="text-[10px] md:text-xs opacity-60 mt-1">每一道光线都是一次连结 · 拖动旋转 · 滚轮缩放 · 点击星辰查看</div>
                  </div>
                  <CloseBtn onClick={() => setModal(null)} />
                </div>
              )}
              {modal.kind === 'help' && <Help onClose={() => setModal(null)} onDemo={() => { setModal(null); startDemo(); }} />}
              {modal.kind === 'ending' && <Ending round={round} onAscend={ascend} onStay={() => setModal(null)} />}
              {modal.kind === 'demoend' && <DemoEnd onStart={() => { setModal(null); stopDemo(); }} onReplay={() => { setModal(null); runDemo(); }} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Btn({ label, icon, onClick }: { label?: string; icon: string; onClick: () => void }) {
  return (
    <button onClick={() => { A.sfxPick(); onClick(); }} title={label} className="btn glass rounded-xl h-9 w-9 lg:w-auto lg:h-10 lg:min-w-10 lg:px-2.5 flex items-center justify-center gap-1.5 text-sm">
      <span className="text-base leading-none opacity-90">{icon}</span>{label && <span className="hidden xl:inline text-[12px] tracking-wider">{label}</span>}
    </button>
  );
}
function CloseBtn({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 transition z-20">✕</button>;
}

function Title({ onStart, onDemo, hasSave, round, found }: { onStart: () => void; onDemo: () => void; hasSave: boolean; round: number; found: number }) {
  const [leaving, setLeaving] = useState(false);
  const go = (fn: () => void) => { setLeaving(true); setTimeout(fn, 900); };
  return (
    <div className={`fixed inset-0 bg-black text-[#efe9dc] overflow-hidden ${leaving ? 'title-out' : ''}`}>
      <picture>
        <source media="(max-width: 760px)" srcSet="img/title-m.jpg" />
        <img src="img/title.jpg" className="absolute inset-0 w-full h-full object-cover kenburns" alt="" />
      </picture>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_15%,rgba(0,0,0,0.88)_92%)]" />
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black via-black/65 to-transparent" />

      <div className="absolute inset-0 flex flex-col lg:flex-row">
        <div className="flex-1 flex flex-col items-center justify-end lg:justify-center pb-[8vh] lg:pb-0 px-6 text-center lg:text-left">
          <div className="text-[8.5px] md:text-[11px] tracking-[0.28em] md:tracking-[0.7em] opacity-60 rise whitespace-nowrap" style={{ animationDelay: '.2s' }}>THE GOD BOX · 2.5D 概念连结沙盘</div>
          <h1 className="font-title text-6xl md:text-8xl mt-3 md:mt-4 glow-text rise" style={{ animationDelay: '.45s' }}>神盒世界</h1>
          <p className="max-w-lg mt-5 md:mt-6 text-sm md:text-[15px] leading-loose opacity-80 rise" style={{ animationDelay: '.8s' }}>
            “如果这个世界存在唯一的主题，那就必然是永无止境。你若想在此处开启你的旅程，就必须丢弃所有关于‘至高’与‘最大’的理念。”
          </p>
          <div className="text-[11px] opacity-50 mt-2 rise" style={{ animationDelay: '1s' }}>—— 引路人</div>

          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mt-6 rise" style={{ animationDelay: '1.15s' }}>
            {['80 个概念', '6 个时代', '无限升格', '纯实时渲染'].map(t => (
              <span key={t} className="text-[10px] md:text-[11px] tracking-wider px-2.5 py-1 rounded-full border border-white/15 bg-white/5 backdrop-blur-sm opacity-80">{t}</span>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 mt-8 md:mt-9 rise" style={{ animationDelay: '1.35s' }}>
            <button onClick={() => go(onStart)} className="start-btn">{hasSave ? '继续旅程' : '开启旅程'}</button>
            <button onClick={() => go(onDemo)} className="demo-title-btn group">
              <span className="w-7 h-7 rounded-full border border-white/30 flex items-center justify-center text-[11px] group-hover:bg-white/15 transition">▷</span>
              观看自动合成
            </button>
          </div>
          {hasSave && <div className="text-[11px] opacity-50 mt-3 rise" style={{ animationDelay: '1.5s' }}>第 {round} 层 · 已发现 {found} 个概念</div>}
          <div className="text-[9.5px] opacity-35 mt-6 md:mt-8 max-w-md leading-relaxed rise" style={{ animationDelay: '1.6s' }}>
            建议佩戴耳机 · 声音由浏览器实时合成，无外部音频文件<br />设定改编自网络设定文《神盒世界》· 支持手机与电脑
          </div>
        </div>

        <div className="hidden lg:flex w-[400px] xl:w-[460px] flex-col justify-end p-8 pb-10 gap-4">
          <div className="guide-card rise" style={{ animationDelay: '1.1s' }}>
            <div className="relative shrink-0">
              <img src="img/guide.jpg" alt="引路人" className="w-16 h-16 rounded-xl object-cover border border-white/20" />
              <span className="absolute -inset-1 rounded-xl border border-amber-200/20" />
            </div>
            <div>
              <div className="text-[9px] tracking-[0.35em] opacity-50">引路人 · 致全体读者</div>
              <div className="font-title text-lg mt-0.5">“这仅仅只是个开始，<br />也许连‘开始’都算不上。”</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 rise" style={{ animationDelay: '1.3s' }}>
            {[['连结', '两个概念'], ['发现', '一段设定'], ['升格', '无数起点']].map(([a, b]) => (
              <div key={a} className="rounded-xl border border-white/10 bg-black/30 backdrop-blur px-3 py-2.5">
                <div className="font-title text-sm">{a}</div>
                <div className="text-[10px] opacity-50 mt-0.5">{b}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute top-4 right-5 text-[9px] tracking-[0.5em] opacity-35 hidden md:block">VOL. I — 永无止境</div>
    </div>
  );
}

function Inspect({ id, found, prefix, hueShift, onPlace, onClose, onGo }: { id: string; found: Set<string>; prefix: string; hueShift: number; onPlace: () => void; onClose: () => void; onGo: (id: string) => void }) {
  const c = CONCEPTS[id], par = PARENTS[id], known = found.has(id), kind = kindOf(id);
  const uses = RECIPE_LIST.filter(([a, b]) => a === id || b === id);
  const usedKnown = uses.filter(([, , r]) => found.has(r));
  return (
    <div className="sheet glass-strong rounded-3xl w-full p-5 md:p-7 relative overflow-y-auto max-h-[94vh]">
      <CloseBtn onClick={onClose} />
      <div className="flex flex-col items-center text-center">
        {known ? (
          <div className="relative">
            <Thumb id={id} className="w-28 h-28 md:w-32 md:h-32 rounded-full orb-float" style={{ boxShadow: `0 0 70px hsla(${c.hue + hueShift},100%,60%,0.5)` }} />
            <span className="absolute inset-[-10px] rounded-full border border-white/10" />
            <span className="absolute inset-[-22px] rounded-full border border-white/5" />
          </div>
        ) : <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-5xl opacity-40">？</div>}
        <div className="flex items-center gap-2 mt-5">
          <span className="text-[10px] tracking-[0.3em] opacity-55">{ERAS[c.era].name} · {c.stage}</span>
        </div>
        <div className="font-title text-3xl md:text-4xl mt-1.5" style={{ color: ERAS[c.era].accent }}>{known ? prefix + id : '？？？'}</div>
        <div className="flex items-center gap-2 mt-3">
          <span className="chip" style={{ borderColor: `hsla(${kind.hue},70%,70%,.4)`, color: `hsl(${kind.hue},80%,82%)` }}>{kind.name}</span>
          <span className="chip">{CONCEPTS[id].era === 5 ? '终极' : `第 ${CONCEPTS[id].era + 1} 纪元`}</span>
        </div>
        <p className="text-[13px] md:text-sm leading-loose opacity-85 mt-4">{known ? c.desc : '尚未被发现。它就在某两个已知概念的连结之中。'}</p>
        {known && QUOTES[id] && (
          <blockquote className="mt-4 text-left text-[11.5px] md:text-[12px] leading-loose opacity-65 border-l-2 pl-3 w-full" style={{ borderColor: `hsla(${c.hue + hueShift},80%,70%,.5)` }}>
            {QUOTES[id]}
            <span className="block text-[9px] opacity-50 mt-1 tracking-widest">— 改编自原文</span>
          </blockquote>
        )}
      </div>
      {known && par && (
        <div className="mt-5">
          <div className="text-[10px] tracking-[0.3em] opacity-45 mb-2">由此连结而成</div>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {par.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                {i === 1 && <span className="opacity-40">＋</span>}
                <button onClick={() => onGo(p)} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-full pl-1 pr-3 py-1 transition">
                  <Thumb id={p} className="w-7 h-7 rounded-full" /><span className="text-[12px]">{prefix}{p}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      {known && uses.length > 0 && (
        <div className="mt-4">
          <div className="text-[10px] tracking-[0.3em] opacity-45 mb-2">通往 · 已记录 {usedKnown.length} / {uses.length}</div>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {uses.map(([, , r], i) => found.has(r)
              ? <button key={i} onClick={() => onGo(r)} className="text-[11px] bg-white/5 hover:bg-white/10 rounded-full px-2.5 py-1 transition">{prefix}{r}</button>
              : <span key={i} className="text-[11px] border border-dashed border-white/15 rounded-full px-2.5 py-1 opacity-40">？？</span>)}
          </div>
        </div>
      )}
      {known && <button onClick={onPlace} className="start-btn mt-6 w-full !py-2.5 !text-[15px]">放入沙盘</button>}
    </div>
  );
}

function Codex({ found, prefix, q, setQ, unlocked, onPick, onClose, onReset }: { found: Set<string>; prefix: string; q: string; setQ: (s: string) => void; unlocked: string[]; onPick: (id: string) => void; onClose: () => void; onReset: () => void }) {
  const list = ORDER.filter(id => found.has(id) && (!q || id.includes(q)));
  return (
    <div className="sheet glass-strong rounded-3xl w-full max-w-5xl h-[92vh] relative flex flex-col overflow-hidden">
      <CloseBtn onClick={onClose} />
      <div className="p-5 md:p-6 pb-3 flex items-center gap-4">
        <div className="relative shrink-0">
          <Ring value={found.size / TOTAL} size={54} color="#ffe0a3" stroke={4} />
          <span className="absolute inset-0 flex items-center justify-center text-[11px] tabular-nums">{Math.round(found.size / TOTAL * 100)}%</span>
        </div>
        <div className="min-w-0">
          <div className="font-title text-2xl md:text-3xl">神盒图鉴</div>
          <div className="text-[11px] opacity-55 mt-0.5">已记录 {found.size} / {TOTAL} —— 而这只是它最底层的末端。</div>
        </div>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="搜索" className="ml-auto w-24 md:w-40 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-white/30 placeholder:text-white/30" />
      </div>
      <div className="px-5 md:px-6 grid grid-cols-3 md:grid-cols-6 gap-2 pb-3">
        {ERAS.map((e, i) => {
          const all = ORDER.filter(id => CONCEPTS[id].era === i), got = all.filter(id => found.has(id));
          return (
            <div key={i}>
              <div className="flex items-center justify-between text-[9px] opacity-60"><span className="truncate">{e.name}</span><span className="tabular-nums">{got.length}/{all.length}</span></div>
              <div className="h-[2px] bg-white/10 rounded-full mt-1 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${got.length / all.length * 100}%`, background: e.accent }} /></div>
            </div>
          );
        })}
      </div>
      <div className="px-5 md:px-6 pb-2 flex gap-1.5 overflow-x-auto no-scrollbar">
        {MILESTONES.map(m => {
          const on = unlocked.includes(m.id);
          return (
            <div key={m.id} title={m.desc} className={`shrink-0 flex items-center gap-1.5 text-[10px] rounded-full border px-2.5 py-1 ${on ? 'border-amber-200/40 bg-amber-100/10 text-amber-100/90' : 'border-white/10 opacity-35'}`}>
              <span>{on ? '✦' : '·'}</span>{m.name}
            </div>
          );
        })}
      </div>
      <div className="flex-1 overflow-y-auto px-5 md:px-6 pb-6">
        {ERAS.map((e, ei) => {
          const items = list.filter(id => CONCEPTS[id].era === ei);
          if (!items.length) return null;
          return (
            <section key={ei} className="mt-3">
              <div className="flex items-baseline gap-3 border-b border-white/10 pb-2 mb-3">
                <span className="font-title text-[15px]" style={{ color: e.accent }}>{ERAS_ROMAN[ei]} · {e.name}</span>
                <span className="text-[10px] opacity-45 hidden sm:inline">{e.sub}</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {ORDER.filter(id => CONCEPTS[id].era === ei).map(id => {
                  const k = found.has(id);
                  return (
                    <button key={id} onClick={() => onPick(id)} className={`codex-cell ${k ? '' : 'locked'}`}>
                      {k ? <Thumb id={id} className="w-12 h-12 md:w-14 md:h-14 rounded-full mx-auto" /> : <div className="w-12 h-12 md:w-14 md:h-14 rounded-full mx-auto bg-white/5 border border-white/10 flex items-center justify-center opacity-50">？</div>}
                      <div className="text-[10px] md:text-[11px] mt-1.5 truncate">{k ? prefix + id : '？？？'}</div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
        <div className="mt-10 flex items-center justify-between">
          <div className="text-[10px] opacity-35 leading-relaxed">概念与描述改编自《神盒世界》· 为游戏性做了简化与重组</div>
          <button onClick={onReset} className="text-[10px] opacity-40 hover:opacity-80 underline shrink-0 ml-3">抹除全部旅程</button>
        </div>
      </div>
    </div>
  );
}

function Help({ onClose, onDemo }: { onClose: () => void; onDemo: () => void }) {
  const rows = [
    ['拖动球体 → 另一个球体', '连结两者。若存在路径，它们将融合为更高层次的概念'],
    ['依次轻点两个球体', '同样可以连结（适合手机）'],
    ['双击球体', '复制一个'],
    ['长按 / 右键球体', '查看概念详情、来源与去向'],
    ['拖动空白处 · 双指 / 滚轮', '平移与缩放沙盘'],
    ['概念库', '点击放入沙盘，或直接拖到某个球体上结合'],
    ['快捷键', 'H 提示 · C 图鉴 · M 星图 · A 整理 · ＋/－ 缩放'],
  ];
  return (
    <div className="sheet glass-strong rounded-3xl w-full p-5 md:p-7 relative max-h-[94vh] overflow-y-auto">
      <CloseBtn onClick={onClose} />
      <div className="flex gap-4 items-center">
        <img src="img/guide.jpg" alt="引路人" className="w-16 h-16 md:w-20 md:h-20 rounded-2xl object-cover border border-white/15 shrink-0" />
        <div>
          <div className="text-[9px] tracking-[0.4em] opacity-50">旅行者须知</div>
          <div className="font-title text-2xl md:text-3xl">如何连结世界</div>
        </div>
      </div>
      <p className="text-[13px] opacity-75 leading-relaxed mt-4">从四个基本单位出发，连结出宇宙、多元宇宙、无限之盒、无量梦境、深渊与“？”……直至触及『神盒世界』。然后你会发现：一切终点都只是另一个起点。</p>
      <div className="mt-5 space-y-2.5">
        {rows.map(([a, b]) => (
          <div key={a} className="flex gap-3 text-[12.5px] items-start"><span className="shrink-0 w-[9.5rem] text-amber-100/90">{a}</span><span className="opacity-65 leading-relaxed">{b}</span></div>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 text-[11px] leading-relaxed opacity-60">
        每走通一层，就可以在『神盒世界』处选择“升格 · 压缩旅程”：整段旅程会被压回起点，你将在更高的一层重新开始——同样的概念，不同的颜色与名字前缀，没有终点。
      </div>
      <div className="flex gap-2 mt-5">
        <button onClick={onDemo} className="start-btn flex-1 !py-2.5 !text-[15px]">观看自动合成</button>
        <button onClick={onClose} className="px-5 rounded-full border border-white/15 text-sm hover:bg-white/10 transition">明白了</button>
      </div>
      <p className="text-[10px] opacity-35 mt-4 leading-relaxed">概念与描述改编自网络设定文《神盒世界》（引路人 著）的世界观目录，并非原文完整复述。</p>
    </div>
  );
}

function Ending({ round, onAscend, onStay }: { round: number; onAscend: () => void; onStay: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => { if (n >= ASCEND_LINES.length) return; const t = setTimeout(() => setN(n + 1), 2100); return () => clearTimeout(t); }, [n]);
  return (
    <div className="w-full max-w-2xl text-center px-4">
      <div className="relative rounded-3xl overflow-hidden border border-white/10 mb-5">
        <img src="img/ending.jpg" alt="" className="w-full h-32 md:h-44 object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-transparent" />
        <div className="absolute bottom-2 inset-x-0 text-[9px] tracking-[0.5em] opacity-60">第 {round} 层 · 终点？</div>
      </div>
      <div className="font-title text-5xl md:text-6xl glow-text fade-in">神盒世界</div>
      <div className="mt-6 space-y-3 min-h-[150px]">
        {ASCEND_LINES.slice(0, n).map((l, i) => <p key={i} className="rise text-[12.5px] md:text-sm leading-loose opacity-85">{l}</p>)}
      </div>
      <div className={`mt-7 flex flex-col sm:flex-row gap-3 justify-center transition-opacity duration-1000 ${n >= ASCEND_LINES.length ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <button onClick={onAscend} className="start-btn">升格 · 压缩旅程</button>
        <button onClick={onStay} className="text-sm opacity-60 hover:opacity-100 px-6 py-3">留在此层，继续把玩</button>
      </div>
    </div>
  );
}

function DemoEnd({ onStart, onReplay }: { onStart: () => void; onReplay: () => void }) {
  return (
    <div className="text-center px-4 w-full max-w-xl">
      <div className="relative rounded-3xl overflow-hidden border border-white/10 mb-5">
        <img src="img/ending.jpg" alt="" className="w-full h-36 md:h-48 object-cover opacity-85" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-transparent" />
        <div className="absolute inset-0 flex items-end justify-center pb-3"><span className="text-[9px] tracking-[0.5em] opacity-70">AUTO SYNTHESIS · END</span></div>
      </div>
      <div className="font-title text-3xl md:text-4xl glow-text">这是一段没有终点的旅程</div>
      <p className="text-[12.5px] md:text-sm opacity-70 leading-loose mt-4 max-w-md mx-auto">
        演示里的每一个概念，都可以由你亲手连结出来。<br />同样的两个球体，在更高的一层里，还会变成另一些东西。
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center mt-7">
        <button onClick={onStart} className="start-btn">亲自开始</button>
        <button onClick={onReplay} className="px-6 py-3 rounded-full border border-white/15 text-sm hover:bg-white/10 transition">再看一次</button>
      </div>
    </div>
  );
}
