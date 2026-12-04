import { useEffect, useRef, useState, useCallback } from "react";
import { TwinTowersScene, CameraPreset } from "./scene/Scene";
import { phaseLabel, formatHour } from "./scene/timeOfDay";

const TIME_PRESETS: Array<{ label: string; hour: number }> = [
  { label: "黎明", hour: 5.6 },
  { label: "日出", hour: 6.6 },
  { label: "正午", hour: 12.5 },
  { label: "黄昏", hour: 18.5 },
  { label: "暮色", hour: 20.1 },
  { label: "深夜", hour: 23.5 },
];

const CAM_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: "skyline", label: "天际线" },
  { id: "plaza", label: "广场" },
  { id: "aerial", label: "俯瞰" },
  { id: "river", label: "哈德逊河" },
  { id: "top", label: "塔顶" },
];

const SPEEDS = [
  { label: "×½", v: 1 / 12 },
  { label: "×1", v: 1 / 6 },
  { label: "×3", v: 0.5 },
  { label: "×10", v: 5 / 3 },
];

// slider track mirrors the sky palette around the clock
const TRACK = "linear-gradient(90deg,#0a1130 0%,#1a1d48 17%,#8a4a6a 23%,#f5a874 27%,#86b7ee 35%,#6fa9ec 52%,#8fb0e0 69%,#ff8a52 77%,#8a4a76 83%,#0a1132 92%,#0a1130 100%)";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<TwinTowersScene | null>(null);
  const [hour, setHour] = useState(18.2);
  const [fps, setFps] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1 / 6);
  const [ribbons, setRibbons] = useState(true);
  const [clouds, setClouds] = useState(true);
  const [figures, setFigures] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [density, setDensity] = useState(1);
  const [bloom, setBloom] = useState(1);
  const [psize, setPsize] = useState(1);
  const [panel, setPanel] = useState(true);
  const [count, setCount] = useState(0);
  const [cam, setCam] = useState<CameraPreset>("skyline");
  const lastUi = useRef(0);

  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new TwinTowersScene(canvasRef.current);
    sceneRef.current = scene;
    (window as unknown as { __scene?: TwinTowersScene }).__scene = scene;
    scene.onFrame = (h, f) => {
      const now = performance.now();
      if (now - lastUi.current > 120) {
        lastUi.current = now;
        setHour(h);
        setFps(f);
      }
    };
    setCount(scene.particleCount);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") { e.preventDefault(); setPlaying((p) => !p); }
      if (e.key === "h" || e.key === "H") setPanel((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); scene.dispose(); sceneRef.current = null; };
  }, []);

  // push UI state into the scene params
  useEffect(() => { const s = sceneRef.current; if (s) s.params.playing = playing; }, [playing]);
  useEffect(() => { const s = sceneRef.current; if (s) s.params.speed = speed; }, [speed]);
  useEffect(() => { const s = sceneRef.current; if (s) s.params.ribbons = ribbons; }, [ribbons]);
  useEffect(() => { const s = sceneRef.current; if (s) s.params.clouds = clouds; }, [clouds]);
  useEffect(() => { const s = sceneRef.current; if (s) s.params.figures = figures; }, [figures]);
  useEffect(() => { const s = sceneRef.current; if (s) s.params.autoRotate = autoRotate; }, [autoRotate]);
  useEffect(() => { const s = sceneRef.current; if (s) s.params.bloom = bloom; }, [bloom]);
  useEffect(() => { const s = sceneRef.current; if (s) s.params.particleSize = psize; }, [psize]);
  useEffect(() => {
    const s = sceneRef.current; if (!s) return;
    s.params.density = density;
    const id = setTimeout(() => setCount(s.particleCount), 100);
    return () => clearTimeout(id);
  }, [density]);

  const onScrub = useCallback((v: number) => {
    const s = sceneRef.current; if (!s) return;
    s.params.hour = v; setHour(v);
  }, []);

  const flyTo = (id: CameraPreset) => { setCam(id); sceneRef.current?.flyTo(id); };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#070b1f] text-white select-none">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full block" />

      {/* Title */}
      <header className="pointer-events-none absolute left-5 top-5 md:left-8 md:top-7">
        <div className="flex items-center gap-3">
          <span className="h-9 w-[3px] rounded-full bg-gradient-to-b from-amber-200 via-sky-300 to-indigo-400" />
          <div>
            <h1 className="font-serif text-[22px] md:text-[28px] leading-none tracking-[0.18em] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
              双子塔 <span className="opacity-60 text-[0.7em] tracking-[0.3em]">TWIN TOWERS</span>
            </h1>
            <p className="mt-2 text-[11px] md:text-xs tracking-[0.32em] text-white/60">粒子插画 · 昼夜沙盒 · 1 WTC &amp; 2 WTC · 1973–2001</p>
          </div>
        </div>
      </header>

      {/* Clock */}
      <div className="pointer-events-none absolute right-5 top-5 md:right-8 md:top-7 text-right">
        <div className="font-mono text-[40px] md:text-[56px] leading-none tabular-nums drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]">{formatHour(hour)}</div>
        <div className="mt-1 text-xs md:text-sm tracking-[0.5em] text-white/70">{phaseLabel(hour)}</div>
      </div>

      {/* Stats */}
      <div className="pointer-events-none absolute left-5 bottom-3 md:left-8 md:bottom-5 text-[10px] md:text-[11px] font-mono text-white/45 tracking-wider">
        {Math.round(fps)} FPS · {(count / 1000).toFixed(0)}k 粒子 · 拖拽旋转 / 滚轮缩放 · 空格 暂停 · H 隐藏面板
      </div>

      {/* Toggle panel button (mobile) */}
      <button
        onClick={() => setPanel((p) => !p)}
        className="absolute right-4 bottom-4 z-20 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] backdrop-blur-md hover:bg-white/10 transition md:hidden"
      >
        {panel ? "收起" : "控制"}
      </button>

      {/* Control panel */}
      <div
        className={`absolute inset-x-0 bottom-0 z-10 flex justify-center px-3 pb-8 md:pb-9 transition-all duration-500 ${panel ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 pointer-events-none"}`}
      >
        <div className="w-full max-w-4xl rounded-2xl border border-white/10 bg-[#0a0f24]/55 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
          {/* time row */}
          <div className="flex items-center gap-3 px-4 pt-3 md:px-5 md:pt-3.5">
            <button
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "暂停" : "播放"}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 hover:bg-white/15 transition"
            >
              {playing ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2" y="1.5" width="3.4" height="11" rx="1" /><rect x="8.6" y="1.5" width="3.4" height="11" rx="1" /></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><path d="M3 1.8v10.4a.8.8 0 0 0 1.2.7l8.3-5.2a.8.8 0 0 0 0-1.4L4.2 1.1A.8.8 0 0 0 3 1.8z" /></svg>
              )}
            </button>
            <div className="relative flex-1">
              <div className="h-2.5 w-full rounded-full border border-white/10" style={{ background: TRACK }} />
              <input
                type="range" min={0} max={24} step={0.01} value={hour}
                onChange={(e) => onScrub(parseFloat(e.target.value))}
                className="time-slider absolute inset-0 w-full appearance-none bg-transparent"
                aria-label="一天中的时刻"
              />
              <div className="mt-1.5 flex justify-between text-[9px] md:text-[10px] font-mono text-white/40">
                {["0", "3", "6", "9", "12", "15", "18", "21", "24"].map((t) => <span key={t}>{t}</span>)}
              </div>
            </div>
            <div className="hidden sm:flex shrink-0 gap-1 rounded-full border border-white/10 bg-white/5 p-0.5">
              {SPEEDS.map((s) => (
                <button key={s.label} onClick={() => setSpeed(s.v)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-mono transition ${Math.abs(speed - s.v) < 1e-6 ? "bg-white/20 text-white" : "text-white/55 hover:text-white"}`}>{s.label}</button>
              ))}
            </div>
          </div>

          {/* preset rows */}
          <div className="flex flex-col gap-2 px-4 pb-3 pt-2 md:flex-row md:items-center md:justify-between md:px-5 md:pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] tracking-[0.3em] text-white/40">时刻</span>
              {TIME_PRESETS.map((p) => (
                <button key={p.label} onClick={() => onScrub(p.hour)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] hover:bg-white/15 transition">{p.label}</button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[10px] tracking-[0.3em] text-white/40">镜头</span>
              {CAM_PRESETS.map((c) => (
                <button key={c.id} onClick={() => flyTo(c.id)}
                  className={`rounded-full border px-3 py-1 text-[11px] transition ${cam === c.id ? "border-sky-300/50 bg-sky-300/20" : "border-white/10 bg-white/5 hover:bg-white/15"}`}>{c.label}</button>
              ))}
            </div>
          </div>

          {/* settings */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-white/10 px-4 py-2.5 text-[11px] md:grid-cols-4 md:px-5">
            <div className="flex flex-wrap gap-x-3 gap-y-1.5 col-span-2">
              <Toggle label="流动笔触" on={ribbons} set={setRibbons} />
              <Toggle label="人物与飞鸟" on={figures} set={setFigures} />
              <Toggle label="云层" on={clouds} set={setClouds} />
              <Toggle label="自动环绕" on={autoRotate} set={setAutoRotate} />
            </div>
            <Slider label="辉光" v={bloom} min={0} max={2} step={0.05} set={setBloom} />
            <Slider label="粒径" v={psize} min={0.5} max={1.8} step={0.05} set={setPsize} />
            <div className="col-span-2 flex items-center gap-2 md:col-span-4">
              <span className="w-10 text-white/50">密度</span>
              {[0.5, 1, 1.6].map((d) => (
                <button key={d} onClick={() => setDensity(d)}
                  className={`rounded-full border px-2.5 py-0.5 font-mono transition ${density === d ? "border-amber-200/50 bg-amber-200/20" : "border-white/10 bg-white/5 hover:bg-white/15"}`}>
                  {d === 0.5 ? "低" : d === 1 ? "标准" : "极致"}
                </button>
              ))}
              <span className="ml-auto text-white/35 hidden md:inline">着色器材质随时刻连续插值 · 无跳变</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button onClick={() => set(!on)} className="flex items-center gap-2 text-white/80 hover:text-white transition">
      <span className={`relative inline-block h-4 w-7 rounded-full transition ${on ? "bg-sky-300/70" : "bg-white/15"}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${on ? "left-3.5" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

function Slider({ label, v, min, max, step, set }: { label: string; v: number; min: number; max: number; step: number; set: (v: number) => void }) {
  return (
    <label className="flex items-center gap-2">
      <span className="w-8 text-white/50">{label}</span>
      <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => set(parseFloat(e.target.value))} className="mini-slider flex-1" />
      <span className="w-8 font-mono text-white/50 text-right">{v.toFixed(2)}</span>
    </label>
  );
}
