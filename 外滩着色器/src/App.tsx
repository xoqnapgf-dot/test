import { useCallback, useEffect, useRef, useState } from "react";
import { Engine, type EngineState, type Tool, type CameraPreset } from "./engine/Engine";
import { Timeline, phaseName, fmtHour } from "./components/Timeline";
import { IconView, IconWalker, IconBoat, IconFirework, IconErase, IconCamera, IconSliders, IconClose } from "./components/Icons";

const TOOLS: { id: Tool; cn: string; hint: string; Icon: typeof IconView; key: string }[] = [
  { id: "view", cn: "漫游", hint: "拖拽旋转 · 右键平移 · 滚轮缩放", Icon: IconView, key: "1" },
  { id: "walker", cn: "行人", hint: "点击地面放置行人，他们身后会拖出流动的笔触", Icon: IconWalker, key: "2" },
  { id: "boat", cn: "游船", hint: "点击黄浦江水面放下一艘游船", Icon: IconBoat, key: "3" },
  { id: "firework", cn: "烟花", hint: "点击任意位置燃放烟花（夜里最美）", Icon: IconFirework, key: "4" },
  { id: "erase", cn: "清除", hint: "点击以移除附近的行人与船只", Icon: IconErase, key: "5" },
];

const CAMS: { id: CameraPreset; cn: string; en: string }[] = [
  { id: "overview", cn: "沙盘全景", en: "Diorama" },
  { id: "bund", cn: "外滩眺望", en: "From the Bund" },
  { id: "pudong", cn: "浦东回望", en: "From Pudong" },
  { id: "river", cn: "江面低飞", en: "Over the River" },
  { id: "aerial", cn: "高空俯瞰", en: "Aerial" },
];

const QUALITIES = [
  { v: 0.55, cn: "流畅" },
  { v: 1.0, cn: "精细" },
  { v: 1.45, cn: "极致" },
];

function detectQuality() {
  if (typeof window === "undefined") return 1;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  if (coarse || window.innerWidth < 820) return 0.55;
  return 1.0;
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function Toggle({ on, onChange, label, sub }: { on: boolean; onChange: (v: boolean) => void; label: string; sub?: string }) {
  return (
    <button onClick={() => onChange(!on)} className="flex items-center justify-between w-full py-1.5 group text-left">
      <span className="flex flex-col">
        <span className="text-[13px] text-white/90">{label}</span>
        {sub && <span className="text-[10.5px] text-white/45">{sub}</span>}
      </span>
      <span className={`relative w-9 h-5 rounded-full transition ${on ? "bg-amber-200/90" : "bg-white/15"}`}>
        <span className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${on ? "left-[18px] bg-slate-900" : "left-0.5 bg-white/80"}`} />
      </span>
    </button>
  );
}

export default function App() {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const [quality, setQuality] = useState(detectQuality);
  const [state, setState] = useState<EngineState>({ hour: 17.3, walkers: 0, boats: 0, particles: 0, fps: 60, ready: false, progress: 0, stage: "初始化" });
  const [tool, setTool] = useState<Tool>("view");
  const [auto, setAuto] = useState(true);
  const [speed, setSpeed] = useState(0.1);
  const [ribbons, setRibbons] = useState(true);
  const [labels, setLabels] = useState(true);
  const [rotate, setRotate] = useState(false);
  const [festive, setFestive] = useState(false);
  const [bloom, setBloom] = useState(1);
  const [panel, setPanel] = useState(() => (typeof window !== "undefined" ? window.innerWidth >= 1024 : true));
  const [cam, setCam] = useState<CameraPreset>("overview");
  const [error, setError] = useState<string | null>(null);
  const [introDone, setIntroDone] = useState(false);
  const hourRef = useRef(17.3);

  // (re)create engine when quality changes
  useEffect(() => {
    if (!host.current) return;
    if (!hasWebGL()) {
      setError("当前浏览器不支持 WebGL，无法渲染三维场景。");
      return;
    }
    let e: Engine;
    try {
      e = new Engine(host.current, quality, (s) => setState(s));
    } catch (err) {
      setError("WebGL 初始化失败：" + (err as Error).message);
      return;
    }
    engine.current = e;
    e.setHour(hourRef.current);
    e.setAuto(auto);
    e.setSpeed(speed);
    e.setTool(tool);
    e.setRibbons(ribbons);
    e.setLabels(labels);
    e.setAutoRotate(rotate);
    e.setAutoFireworks(festive);
    e.setBloom(bloom);
    return () => {
      hourRef.current = e.hour;
      e.dispose();
      engine.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality]);

  useEffect(() => {
    hourRef.current = state.hour;
  }, [state.hour]);

  useEffect(() => {
    if (state.ready) {
      const t = setTimeout(() => setIntroDone(true), 1800);
      return () => clearTimeout(t);
    }
    setIntroDone(false);
  }, [state.ready]);

  const pickTool = useCallback((t: Tool) => {
    setTool(t);
    engine.current?.setTool(t);
  }, []);

  const onHour = useCallback((h: number) => engine.current?.setHour(h), []);
  const onAuto = useCallback((a: boolean) => {
    setAuto(a);
    engine.current?.setAuto(a);
  }, []);
  const onSpeed = useCallback((s: number) => {
    setSpeed(s);
    engine.current?.setSpeed(s);
  }, []);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.target as HTMLElement)?.tagName === "INPUT") return;
      if (ev.code === "Space") {
        ev.preventDefault();
        setAuto((a) => {
          engine.current?.setAuto(!a);
          return !a;
        });
      }
      const t = TOOLS.find((x) => x.key === ev.key);
      if (t) pickTool(t.id);
      if (ev.key === "ArrowRight") engine.current?.setHour((engine.current.hour + 0.5) % 24);
      if (ev.key === "ArrowLeft") engine.current?.setHour((engine.current.hour + 23.5) % 24);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pickTool]);

  const shot = () => {
    const url = engine.current?.screenshot();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `bund-particles-${fmtHour(state.hour).replace(":", "")}.png`;
    a.click();
  };

  const ph = phaseName(state.hour);
  const activeTool = TOOLS.find((t) => t.id === tool)!;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#05070f]">
      <div ref={host} className="absolute inset-0" />

      {/* ---------- Loading veil ---------- */}
      <div
        className={`absolute inset-0 z-40 grid place-items-center transition-opacity duration-[1600ms] ${state.ready ? "opacity-0 pointer-events-none" : "opacity-100"}`}
        style={{ background: "radial-gradient(ellipse at 50% 60%, #1a1d3a 0%, #070912 70%)" }}
      >
        <div className="text-center px-6">
          <div className="font-serif-cn text-[13px] tracking-[0.6em] text-amber-100/60 mb-4">SHANGHAI · THE BUND</div>
          <h1 className="font-serif-cn text-5xl md:text-6xl tracking-[0.3em] text-amber-50 mb-3 pl-[0.3em]">外滩</h1>
          <div className="font-serif-cn text-lg tracking-[0.5em] text-white/70 pl-[0.5em] mb-10">微 粒 浮 光</div>
          <div className="w-64 mx-auto h-[2px] bg-white/10 rounded overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-200 via-rose-300 to-sky-300 transition-all duration-500" style={{ width: `${state.progress * 100}%` }} />
          </div>
          <div className="mt-4 text-[12px] tracking-[0.25em] text-white/50">{state.stage}…</div>
          {error && <div className="mt-6 text-rose-300 text-sm max-w-sm mx-auto">{error}</div>}
        </div>
      </div>

      {/* ---------- Title ---------- */}
      <div className={`absolute top-4 left-4 md:top-6 md:left-6 z-20 pointer-events-none ${introDone ? "rise" : "opacity-0"}`}>
        <div className="flex items-start gap-3">
          <div className="hidden sm:block w-[2px] h-16 mt-1 bg-gradient-to-b from-amber-200 via-rose-300/70 to-transparent" />
          <div>
            <div className="text-[10px] tracking-[0.45em] text-white/55 mb-1">SHANGHAI · THE BUND · PARTICLE ILLUSTRATION</div>
            <h1 className="font-serif-cn text-[26px] md:text-[34px] leading-none tracking-[0.18em] text-amber-50 drop-shadow-[0_2px_18px_rgba(0,0,0,0.5)]">
              外滩 · 微粒浮光
            </h1>
            <div className="mt-2 flex items-center gap-2 text-[12px] text-white/70">
              <span className="font-serif-cn tracking-[0.3em]">{ph.cn}</span>
              <span className="w-1 h-1 rounded-full bg-white/40" />
              <span className="tracking-[0.2em] uppercase text-[10px] text-white/50">{ph.en}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Tool rail ---------- */}
      <div className={`absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-20 ${introDone ? "rise" : "opacity-0 pointer-events-none"}`} style={{ animationDelay: "0.15s" }}>
        <div className="glass rounded-2xl p-1.5 flex flex-col gap-1">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => pickTool(t.id)}
              title={`${t.cn}  (${t.key})`}
              className={`group relative w-11 h-11 md:w-12 md:h-12 rounded-xl grid place-items-center transition ${
                tool === t.id ? "bg-amber-100 text-slate-900 shadow-[0_0_24px_rgba(255,220,160,0.45)]" : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              <t.Icon />
              <span className={`absolute -bottom-0.5 text-[9px] tracking-wider ${tool === t.id ? "text-slate-700" : "text-white/40"}`}>{t.cn}</span>
            </button>
          ))}
        </div>
      </div>

      {/* tool hint */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 top-[96px] md:top-6 z-20 max-w-[92vw] transition-all duration-500 ${
          introDone && tool !== "view" ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="glass rounded-full px-4 py-2 text-[12px] text-white/85 flex items-center gap-2 md:whitespace-nowrap">
          <activeTool.Icon width={14} height={14} />
          {activeTool.hint}
        </div>
      </div>

      {/* ---------- Right panel ---------- */}
      <button
        onClick={() => setPanel((p) => !p)}
        className={`absolute top-4 right-4 md:top-6 md:right-6 z-30 w-10 h-10 rounded-full glass grid place-items-center text-white/85 hover:text-white transition ${introDone ? "opacity-100" : "opacity-0"}`}
        title="控制面板"
      >
        {panel ? <IconClose /> : <IconSliders />}
      </button>
      <div
        className={`absolute right-4 md:right-6 top-16 md:top-[76px] z-20 w-[248px] max-h-[calc(100%-230px)] overflow-y-auto scroll-thin transition-all duration-500 ${
          panel && introDone ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4 pointer-events-none"
        }`}
      >
        <div className="glass rounded-2xl p-4 flex flex-col gap-4">
          <section>
            <h3 className="text-[10px] tracking-[0.35em] text-white/45 mb-2">镜头 · CAMERA</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {CAMS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setCam(c.id);
                    engine.current?.tweenTo(c.id);
                  }}
                  className={`rounded-lg px-2 py-1.5 text-left transition border ${
                    cam === c.id ? "bg-amber-100/90 text-slate-900 border-transparent" : "bg-white/[0.04] border-white/10 hover:bg-white/10 text-white/85"
                  }`}
                >
                  <div className="text-[12.5px] font-serif-cn tracking-wider">{c.cn}</div>
                  <div className={`text-[9px] tracking-wider uppercase ${cam === c.id ? "text-slate-600" : "text-white/40"}`}>{c.en}</div>
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[10px] tracking-[0.35em] text-white/45 mb-1">画面 · LOOK</h3>
            <Toggle on={ribbons} onChange={(v) => { setRibbons(v); engine.current?.setRibbons(v); }} label="流动笔触" sub="人物与船只身后的带状笔触" />
            <Toggle on={labels} onChange={(v) => { setLabels(v); engine.current?.setLabels(v); }} label="地标标注" sub="东方明珠、海关大楼……" />
            <Toggle on={rotate} onChange={(v) => { setRotate(v); engine.current?.setAutoRotate(v); }} label="缓慢环绕" sub="镜头自动绕场" />
            <Toggle on={festive} onChange={(v) => { setFestive(v); engine.current?.setAutoFireworks(v); }} label="节庆烟花" sub="入夜后江面自动燃放" />
            <div className="mt-2">
              <div className="flex justify-between text-[12px] text-white/75 mb-1.5">
                <span>辉光强度</span>
                <span className="tabular-nums text-white/50">{bloom.toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="slim"
                min={0}
                max={2}
                step={0.05}
                value={bloom}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setBloom(v);
                  engine.current?.setBloom(v);
                }}
              />
            </div>
          </section>

          <section>
            <h3 className="text-[10px] tracking-[0.35em] text-white/45 mb-2">沙盒 · SANDBOX</h3>
            <div className="grid grid-cols-2 gap-1.5 text-[12px]">
              <button onClick={() => engine.current?.addWalkers(20)} className="rounded-lg py-1.5 bg-white/[0.06] hover:bg-white/15 border border-white/10 transition">+20 行人</button>
              <button onClick={() => engine.current?.addBoat()} className="rounded-lg py-1.5 bg-white/[0.06] hover:bg-white/15 border border-white/10 transition">+ 游船</button>
              <button onClick={() => engine.current?.fireworkShow()} className="rounded-lg py-1.5 bg-white/[0.06] hover:bg-white/15 border border-white/10 transition">烟花秀</button>
              <button onClick={() => engine.current?.clearAll()} className="rounded-lg py-1.5 bg-white/[0.06] hover:bg-rose-400/25 border border-white/10 transition">清空</button>
            </div>
          </section>

          <section>
            <h3 className="text-[10px] tracking-[0.35em] text-white/45 mb-2">粒子密度 · DENSITY</h3>
            <div className="flex gap-1.5">
              {QUALITIES.map((q) => (
                <button
                  key={q.v}
                  onClick={() => setQuality(q.v)}
                  className={`flex-1 rounded-lg py-1.5 text-[12px] transition border ${
                    Math.abs(quality - q.v) < 0.01 ? "bg-amber-100/90 text-slate-900 border-transparent" : "bg-white/[0.04] border-white/10 hover:bg-white/10"
                  }`}
                >
                  {q.cn}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-white/40 mt-1.5 leading-relaxed">切换后场景会重新以微粒聚合。</p>
          </section>

          <button onClick={shot} className="flex items-center justify-center gap-2 rounded-xl py-2 bg-gradient-to-r from-amber-100 to-rose-100 text-slate-900 text-[13px] font-medium hover:brightness-105 transition">
            <IconCamera width={16} height={16} /> 保存此刻画面
          </button>
        </div>
      </div>

      {/* ---------- Bottom: timeline + stats ---------- */}
      <div className={`absolute bottom-3 md:bottom-5 left-3 right-3 md:left-24 md:right-6 z-20 flex flex-col md:flex-row gap-2 md:items-end ${introDone ? "rise" : "opacity-0 pointer-events-none"}`} style={{ animationDelay: "0.3s" }}>
        <div className="flex-1 min-w-0">
          <Timeline hour={state.hour} auto={auto} speed={speed} onHour={onHour} onAuto={onAuto} onSpeed={onSpeed} />
        </div>
        <div className="glass rounded-2xl px-4 py-2.5 text-[11px] text-white/60 grid grid-cols-4 md:grid-cols-2 gap-x-4 gap-y-0.5 tabular-nums md:w-[200px] shrink-0">
          <span>微粒</span>
          <span className="text-amber-50 text-right md:text-left">{(state.particles / 1000).toFixed(0)}k</span>
          <span>行人</span>
          <span className="text-amber-50 text-right md:text-left">{state.walkers}</span>
          <span>游船</span>
          <span className="text-amber-50 text-right md:text-left">{state.boats}</span>
          <span>帧率</span>
          <span className="text-amber-50 text-right md:text-left">{Math.round(state.fps)}</span>
        </div>
      </div>
    </div>
  );
}
