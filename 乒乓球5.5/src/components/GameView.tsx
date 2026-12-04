import { useEffect, useRef, useState } from "react";
import { AI_NAMES, Game, GameEvent, HUD, MatchStats, Settings } from "../game/Game";

interface Props {
  settings: Settings;
  onExit: () => void;
  onEnd: (s: MatchStats) => void;
}

interface Toast {
  id: number;
  text: string;
  sub?: string;
  tone: "good" | "bad" | "info" | "gold";
}

const toneCls: Record<Toast["tone"], string> = {
  good: "from-cyan-300 to-sky-500",
  bad: "from-rose-300 to-rose-600",
  info: "from-white to-slate-300",
  gold: "from-amber-200 to-yellow-500",
};

export default function GameView({ settings, onExit, onEnd }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<HUD>({ points: [0, 0], games: [0, 0], server: "P", gameNo: 1, rally: 0, special: null });
  const [toast, setToast] = useState<Toast | null>(null);
  const [shot, setShot] = useState<{ id: number; speed: number; spin: string; label: string | null } | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(settings.sound);
  const [loading, setLoading] = useState(true);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    const c = canvasRef.current!;
    let id = 0;
    let game: Game | null = null;
    const t = setTimeout(() => {
      game = new Game(c, settings, (e: GameEvent) => {
        switch (e.type) {
          case "hud":
            setHud(e.hud);
            break;
          case "toast":
            setToast({ id: ++id, text: e.text, sub: e.sub, tone: e.tone });
            break;
          case "shot":
            setShot({ id: ++id, speed: e.speed, spin: e.spin, label: e.label });
            break;
          case "hint":
            setHint(e.text);
            break;
          case "end":
            onEndRef.current(e.stats);
            break;
        }
      });
      gameRef.current = game;
      setLoading(false);
    }, 60);
    return () => {
      clearTimeout(t);
      game?.dispose();
      gameRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast((x) => (x && x.id === toast.id ? null : x)), 1700);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const vis = () => {
      if (document.hidden) {
        setPaused(true);
        gameRef.current?.setPaused(true);
      }
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  const togglePause = (p: boolean) => {
    setPaused(p);
    gameRef.current?.setPaused(p);
  };

  const aiName = AI_NAMES[settings.difficulty];

  return (
    <div className="fixed inset-0 bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* cinematic vignette + grain */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }}
      />

      {/* Scoreboard */}
      <div className="pointer-events-none absolute left-3 top-3 select-none" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/70 shadow-2xl shadow-black/60 backdrop-blur-md">
          <div className="flex items-center justify-between bg-gradient-to-r from-cyan-500/25 via-transparent to-rose-500/25 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/60">
            <span>APEX World Tour</span>
            <span className="ml-3">G{hud.gameNo}</span>
          </div>
          {[
            { name: "你", sub: "YOU", g: hud.games[0], p: hud.points[0], srv: hud.server === "P", c: "text-cyan-300", bar: "bg-cyan-400" },
            { name: aiName, sub: "AI", g: hud.games[1], p: hud.points[1], srv: hud.server === "A", c: "text-rose-300", bar: "bg-rose-500" },
          ].map((r, i) => (
            <div key={i} className="flex items-center border-t border-white/5">
              <div className={`h-9 w-1 ${r.bar}`} />
              <div className="flex w-28 items-center gap-1.5 px-2">
                <span className="truncate text-[13px] font-bold text-white">{r.name}</span>
                <span className="text-[9px] font-semibold text-white/40">{r.sub}</span>
                {r.srv && <span className="ml-auto h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.9)]" />}
              </div>
              <div className="font-num flex h-9 w-8 items-center justify-center bg-white/5 text-sm font-bold text-white/70">{r.g}</div>
              <div className={`font-num flex h-9 w-11 items-center justify-center text-xl font-black ${r.c}`}>{r.p}</div>
            </div>
          ))}
        </div>
        {hud.special && (
          <div className="rise mt-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 to-orange-500 px-3 py-1 text-xs font-black tracking-widest text-black shadow-lg shadow-orange-500/40">
            ● {hud.special}
          </div>
        )}
      </div>

      {/* Rally counter */}
      {hud.rally > 2 && (
        <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 text-center" style={{ marginTop: "env(safe-area-inset-top)" }}>
          <div className="font-num text-2xl font-black text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{hud.rally}</div>
          <div className="text-[9px] font-semibold tracking-[0.3em] text-white/50">回合</div>
        </div>
      )}

      {/* Pause */}
      <button
        onClick={() => togglePause(true)}
        className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-slate-950/60 text-white backdrop-blur-md active:scale-95"
        style={{ marginTop: "env(safe-area-inset-top)" }}
        aria-label="暂停"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <rect x="3" y="2" width="3.5" height="12" rx="1" />
          <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
        </svg>
      </button>

      {/* Toast */}
      {toast && (
        <div key={toast.id} className="toast-anim pointer-events-none absolute left-1/2 top-[38%] text-center">
          <div
            className={`bg-gradient-to-b ${toneCls[toast.tone]} bg-clip-text text-5xl font-black italic tracking-tight text-transparent drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] sm:text-6xl`}
            style={{ WebkitTextStroke: "0.5px rgba(255,255,255,0.15)" }}
          >
            {toast.text}
          </div>
          {toast.sub && <div className="mt-1 whitespace-nowrap text-sm font-semibold tracking-widest text-white/80 drop-shadow">{toast.sub}</div>}
        </div>
      )}

      {/* Shot readout */}
      {shot && (
        <div key={shot.id} className="shot-anim pointer-events-none absolute bottom-6 left-4" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
          {shot.label && <div className="mb-1 text-xs font-black italic tracking-widest text-amber-300 drop-shadow">{shot.label}</div>}
          <div className="flex items-end gap-1">
            <span className="font-num text-4xl font-black italic leading-none text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{shot.speed}</span>
            <span className="mb-1 text-xs font-bold text-white/60">km/h</span>
          </div>
          <div className="mt-1 inline-block rounded bg-cyan-400/20 px-2 py-0.5 text-[11px] font-bold text-cyan-200 ring-1 ring-cyan-300/30">{shot.spin}</div>
        </div>
      )}

      {/* Hint */}
      {hint && !paused && (
        <div className="pointer-events-none absolute bottom-[14%] left-1/2 flex -translate-x-1/2 flex-col items-center gap-2" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
          <div className="relative h-14 w-10">
            <div className="swipe-anim absolute left-1/2 top-2 -ml-4 h-8 w-8 rounded-full border-2 border-white/80 bg-white/20 shadow-[0_0_20px_rgba(255,255,255,0.5)]" />
          </div>
          <div className="max-w-[86vw] rounded-full bg-black/55 px-4 py-2 text-center text-xs font-semibold text-white/90 backdrop-blur-md">{hint}</div>
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#020308]">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-300/20 border-t-cyan-300" />
          <div className="mt-4 text-xs tracking-[0.4em] text-white/50">正在进入赛场</div>
        </div>
      )}

      {/* Pause menu */}
      {paused && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="rise w-[min(86vw,340px)] rounded-3xl border border-white/10 bg-slate-950/90 p-6 shadow-2xl">
            <div className="text-center text-xs font-semibold tracking-[0.4em] text-white/40">PAUSED</div>
            <div className="mt-1 text-center text-2xl font-black text-white">比赛暂停</div>
            <div className="font-num mt-3 text-center text-sm text-white/60">
              第{hud.gameNo}局 · {hud.points[0]} : {hud.points[1]} · 大比分 {hud.games[0]} : {hud.games[1]}
            </div>
            <button onClick={() => togglePause(false)} className="mt-6 w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 py-3.5 text-base font-black text-slate-950 active:scale-[0.98]">
              继续比赛
            </button>
            <button
              onClick={() => {
                const s = !sound;
                setSound(s);
                gameRef.current?.setSound(s);
              }}
              className="mt-3 w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-bold text-white active:scale-[0.98]"
            >
              音效：{sound ? "开" : "关"}
            </button>
            <button onClick={onExit} className="mt-3 w-full rounded-2xl border border-rose-400/20 bg-rose-500/10 py-3 text-sm font-bold text-rose-200 active:scale-[0.98]">
              退出到主菜单
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
