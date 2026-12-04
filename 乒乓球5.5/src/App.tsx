import { useEffect, useState } from "react";
import hero from "./assets/hero.jpg";
import GameView from "./components/GameView";
import { AI_NAMES, Difficulty, MatchStats, Settings } from "./game/Game";

type Screen = "menu" | "play" | "end";

const DEFAULTS: Settings = {
  difficulty: "pro",
  bestOf: 3,
  quality: "high",
  sound: true,
  voice: true,
  offset: 70,
  ballColor: "white",
};

const OPP: { id: Difficulty; tier: string; desc: string; stars: number; color: string }[] = [
  { id: "amateur", tier: "业余", desc: "俱乐部选手 · 节奏温和", stars: 1, color: "from-emerald-400 to-teal-500" },
  { id: "pro", tier: "职业", desc: "职业联赛 · 旋转多变", stars: 2, color: "from-cyan-400 to-blue-500" },
  { id: "champion", tier: "世界冠军", desc: "大满贯 · 暴冲与落点", stars: 3, color: "from-amber-300 to-rose-500" },
];

function loadSettings(): Settings {
  try {
    const s = localStorage.getItem("apex-tt-settings");
    if (s) return { ...DEFAULTS, ...JSON.parse(s) };
  } catch {
    /* noop */
  }
  return DEFAULTS;
}

function Seg<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-xl bg-white/5 p-1 ring-1 ring-white/10">
      {options.map((o) => (
        <button
          key={String(o.v)}
          onClick={() => onChange(o.v)}
          className={`flex-1 rounded-lg px-2 py-2 text-xs font-bold transition-all ${value === o.v ? "bg-white text-slate-950 shadow" : "text-white/60"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Guide({ onClose }: { onClose: () => void }) {
  const items = [
    { t: "移动球拍", d: "手指在屏幕下半区滑动，球拍跟随手指（自动略高于指尖，避免遮挡）。高度会根据来球自动微调。" },
    { t: "击球", d: "来球在本方台面弹起后，从下往上滑过球。滑动越快越有力 → 上旋越强；过猛会打出界。" },
    { t: "落点 & 侧旋", d: "击球瞬间向左/右斜滑控制落点，同时加入侧旋。用球拍中心接球最精准。" },
    { t: "搓球 / 挡球", d: "向下滑 = 下旋搓球；不动 = 挡球借力。注意：对手的下旋球如果只是平挡容易下网。" },
    { t: "发球", d: "按住屏幕下方即抛球，球回落时向上快速滑动。轻滑 = 短下旋，重滑 = 急长上旋。" },
    { t: "规则", d: "ITTF 规则：11 分制、需领先 2 分；每 2 分换发，10 平后每球换发；发球擦网重发。" },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div className="rise max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-slate-950/95 p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />
        <div className="text-xs font-semibold tracking-[0.35em] text-cyan-300/80">HOW TO PLAY</div>
        <div className="mt-1 text-2xl font-black text-white">操作指南</div>
        <div className="mt-5 space-y-3">
          {items.map((it, i) => (
            <div key={i} className="flex gap-3 rounded-2xl bg-white/[0.04] p-3 ring-1 ring-white/5">
              <div className="font-num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 to-blue-500 text-xs font-black text-slate-950">{i + 1}</div>
              <div>
                <div className="text-sm font-bold text-white">{it.t}</div>
                <div className="mt-0.5 text-xs leading-relaxed text-white/60">{it.d}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-amber-400/10 p-3 text-xs leading-relaxed text-amber-100/80 ring-1 ring-amber-300/20">
          物理引擎：空气阻力（Cd≈0.40）+ 马格努斯力 + 球台弹性（随速度衰减的恢复系数）+ 摩擦滑动/滚动接触模型，旋转会真实影响弧线与反弹。
        </div>
        <button onClick={onClose} className="mt-5 w-full rounded-2xl bg-white py-3 text-sm font-black text-slate-950">
          明白了
        </button>
      </div>
    </div>
  );
}

function EndScreen({ stats, settings, onAgain, onMenu }: { stats: MatchStats; settings: Settings; onAgain: () => void; onMenu: () => void }) {
  const items = [
    ["总得分", `${stats.pointsWon}`],
    ["总失分", `${stats.pointsLost}`],
    ["最快球速", `${stats.fastest} km/h`],
    ["最长回合", `${stats.longestRally} 拍`],
    ["得分球", `${stats.winners}`],
    ["发球直接得分", `${stats.aces}`],
  ];
  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#020308]">
      <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 blur-sm" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/70 to-black" />
      <div className="relative mx-auto flex min-h-full max-w-md flex-col px-6 py-10">
        <div className="rise text-center">
          <div className="text-xs font-semibold tracking-[0.4em] text-white/50">MATCH RESULT</div>
          <div
            className={`mt-2 bg-gradient-to-b bg-clip-text text-6xl font-black italic text-transparent ${stats.won ? "from-amber-100 to-amber-400" : "from-slate-100 to-slate-400"}`}
          >
            {stats.won ? "胜利" : "惜败"}
          </div>
          <div className="mt-2 text-sm text-white/60">对手 · {AI_NAMES[settings.difficulty]}</div>
          <div className="font-num mt-5 flex items-center justify-center gap-5">
            <span className="text-6xl font-black text-cyan-300">{stats.games[0]}</span>
            <span className="text-2xl text-white/30">:</span>
            <span className="text-6xl font-black text-rose-300">{stats.games[1]}</span>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {stats.gameScores.map((g, i) => (
              <span key={i} className={`font-num rounded-full px-3 py-1 text-xs font-bold ring-1 ${g[0] > g[1] ? "bg-cyan-400/10 text-cyan-200 ring-cyan-300/30" : "bg-rose-400/10 text-rose-200 ring-rose-300/30"}`}>
                G{i + 1} {g[0]}-{g[1]}
              </span>
            ))}
          </div>
        </div>
        <div className="rise mt-8 grid grid-cols-2 gap-3" style={{ animationDelay: "0.15s" }}>
          {items.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
              <div className="text-[11px] font-semibold text-white/50">{k}</div>
              <div className="font-num mt-1 text-2xl font-black text-white">{v}</div>
            </div>
          ))}
        </div>
        <div className="mt-auto space-y-3 pt-8">
          <button onClick={onAgain} className="pulse-glow w-full rounded-2xl bg-gradient-to-r from-cyan-300 to-sky-500 py-4 text-base font-black text-slate-950 active:scale-[0.98]">
            再来一场
          </button>
          <button onClick={onMenu} className="w-full rounded-2xl border border-white/15 bg-white/5 py-3.5 text-sm font-bold text-white active:scale-[0.98]">
            返回主菜单
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [guide, setGuide] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [stats, setStats] = useState<MatchStats | null>(null);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem("apex-tt-settings", JSON.stringify(settings));
    } catch {
      /* noop */
    }
  }, [settings]);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setSettings((s) => ({ ...s, [k]: v }));

  const start = () => {
    try {
      const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
      if (!document.fullscreenElement && window.matchMedia("(pointer: coarse)").matches) {
        if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
        else el.webkitRequestFullscreen?.();
      }
    } catch {
      /* noop */
    }
    setRunId((r) => r + 1);
    setScreen("play");
  };

  if (screen === "play")
    return (
      <GameView
        key={runId}
        settings={settings}
        onExit={() => setScreen("menu")}
        onEnd={(s) => {
          setStats(s);
          setScreen("end");
        }}
      />
    );

  if (screen === "end" && stats) return <EndScreen stats={stats} settings={settings} onAgain={start} onMenu={() => setScreen("menu")} />;

  return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-[#020308] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <img src={hero} alt="" className="kenburns h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-[#020308]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-full max-w-md flex-col px-5 pb-8" style={{ paddingTop: "max(env(safe-area-inset-top), 24px)" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 rounded-full bg-black/40 px-3 py-1.5 text-[10px] font-bold tracking-[0.25em] text-white/70 ring-1 ring-white/10 backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" /> LIVE · GRAND FINALS
          </div>
          <button onClick={() => setGuide(true)} className="rounded-full bg-black/40 px-3 py-1.5 text-xs font-bold text-white/80 ring-1 ring-white/10 backdrop-blur">
            操作指南
          </button>
        </div>

        <div className="rise mt-[16vh]">
          <div className="text-[11px] font-bold tracking-[0.5em] text-cyan-300">FIRST-PERSON TABLE TENNIS</div>
          <h1 className="mt-2 text-[56px] font-black italic leading-[0.95] tracking-tight drop-shadow-[0_6px_30px_rgba(0,0,0,0.8)]">
            乒乓
            <span className="bg-gradient-to-r from-white via-cyan-200 to-cyan-400 bg-clip-text text-transparent">巅峰</span>
          </h1>
          <div className="relative mt-1 inline-block overflow-hidden text-2xl font-black italic tracking-[0.12em] text-white/90">
            PING PONG APEX
            <span className="shine absolute inset-0" />
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/70">超写实第一人称视角 · 真实旋转物理 · 指尖挥拍，感受每一次弧圈与暴冲。</p>
        </div>

        <div className="rise mt-8" style={{ animationDelay: "0.1s" }}>
          <div className="mb-2 text-xs font-bold tracking-[0.3em] text-white/50">选择对手</div>
          <div className="grid grid-cols-3 gap-2">
            {OPP.map((o) => {
              const on = settings.difficulty === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => set("difficulty", o.id)}
                  className={`relative overflow-hidden rounded-2xl p-3 text-left transition-all ${on ? "scale-[1.02] bg-white/15 ring-2 ring-white/70" : "bg-black/40 ring-1 ring-white/10"} backdrop-blur-md`}
                >
                  <div className={`absolute -right-6 -top-6 h-16 w-16 rounded-full bg-gradient-to-br ${o.color} opacity-40 blur-xl`} />
                  <div className={`bg-gradient-to-r ${o.color} bg-clip-text text-[15px] font-black text-transparent`}>{o.tier}</div>
                  <div className="mt-1 text-[12px] font-bold text-white">{AI_NAMES[o.id]}</div>
                  <div className="mt-1 text-[10px] leading-tight text-white/50">{o.desc}</div>
                  <div className="mt-2 text-[10px] text-amber-300">{"★".repeat(o.stars)}<span className="text-white/20">{"★".repeat(3 - o.stars)}</span></div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rise mt-5" style={{ animationDelay: "0.18s" }}>
          <div className="mb-2 text-xs font-bold tracking-[0.3em] text-white/50">赛制</div>
          <Seg
            value={settings.bestOf}
            onChange={(v) => set("bestOf", v)}
            options={[
              { v: 1, label: "一局定胜" },
              { v: 3, label: "三局两胜" },
              { v: 5, label: "五局三胜" },
            ]}
          />
        </div>

        <div className="rise mt-4" style={{ animationDelay: "0.24s" }}>
          <button onClick={() => setShowSettings((s) => !s)} className="flex w-full items-center justify-between rounded-2xl bg-black/40 px-4 py-3 text-sm font-bold ring-1 ring-white/10 backdrop-blur-md">
            <span>画面与操作设置</span>
            <span className={`transition-transform ${showSettings ? "rotate-180" : ""}`}>⌄</span>
          </button>
          {showSettings && (
            <div className="mt-2 space-y-4 rounded-2xl bg-black/50 p-4 ring-1 ring-white/10 backdrop-blur-md">
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-white/50">画质</div>
                <Seg
                  value={settings.quality}
                  onChange={(v) => set("quality", v)}
                  options={[
                    { v: "high", label: "极致" },
                    { v: "medium", label: "均衡" },
                    { v: "low", label: "流畅" },
                  ]}
                />
              </div>
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-white/50">球的颜色</div>
                <Seg
                  value={settings.ballColor}
                  onChange={(v) => set("ballColor", v)}
                  options={[
                    { v: "white", label: "白色" },
                    { v: "orange", label: "橙色" },
                  ]}
                />
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-[11px] font-semibold text-white/50">
                  <span>球拍指尖偏移（防遮挡）</span>
                  <span className="font-num text-white/80">{settings.offset}px</span>
                </div>
                <input type="range" min={0} max={160} step={5} value={settings.offset} onChange={(e) => set("offset", Number(e.target.value))} className="w-full" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => set("sound", !settings.sound)} className={`rounded-xl py-2.5 text-xs font-bold ring-1 ${settings.sound ? "bg-cyan-400/15 text-cyan-200 ring-cyan-300/40" : "bg-white/5 text-white/50 ring-white/10"}`}>
                  音效 {settings.sound ? "开" : "关"}
                </button>
                <button onClick={() => set("voice", !settings.voice)} className={`rounded-xl py-2.5 text-xs font-bold ring-1 ${settings.voice ? "bg-cyan-400/15 text-cyan-200 ring-cyan-300/40" : "bg-white/5 text-white/50 ring-white/10"}`}>
                  裁判报分 {settings.voice ? "开" : "关"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-auto pt-8">
          <button onClick={start} className="pulse-glow relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-400 to-blue-500 py-4 text-lg font-black tracking-widest text-slate-950 active:scale-[0.98]">
            <span className="relative z-10">开始比赛</span>
            <span className="shine absolute inset-0" />
          </button>
          <div className="mt-3 text-center text-[10px] tracking-widest text-white/35">建议竖屏游玩 · 戴上耳机体验更佳</div>
        </div>
      </div>

      {guide && <Guide onClose={() => setGuide(false)} />}
    </div>
  );
}
