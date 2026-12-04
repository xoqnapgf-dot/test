import { useCallback, useEffect, useRef, useState } from "react";
import type { World as WorldT } from "./world/World";
import type { CamMode } from "./world/camera";

type Stage = "loading" | "ready" | "nogl" | "error";

function hasWebGL2() {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}

const SHOTS = ["开场 · 逆光", "树冠之下", "盆地全景", "晶簇侧光"];

export default function App() {
  const mount = useRef<HTMLDivElement>(null);
  const world = useRef<WorldT | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [progress, setProgress] = useState({ p: 0, label: "准备画布" });
  const [hover, setHover] = useState(false);
  const [mode, setMode] = useState<CamMode>("cruise");
  const [sound, setSound] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [blooming, setBlooming] = useState(false);
  const [bloomedOnce, setBloomedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    if (!hasWebGL2()) {
      setStage("nogl");
      return;
    }
    let w: WorldT | null = null;
    let cancelled = false;
    import("./world/World")
      .then(({ World }) => {
        if (cancelled || !mount.current) return;
        w = new World(mount.current, {
          onProgress: (p, label) => setProgress({ p, label }),
          onHover: setHover,
          onMode: setMode,
          onBloom: (a) => {
            setBlooming(a);
            if (a) setBloomedOnce(true);
          },
          onError: (m) => setError(m),
        });
        world.current = w;
        return w.init();
      })
      .then(() => {
        if (cancelled) return;
        setFadeOut(true);
        setTimeout(() => setStage("ready"), 1400);
      })
      .catch((e) => {
        console.error(e);
        setError(String(e?.message ?? e));
        setStage("error");
      });
    return () => {
      cancelled = true;
      w?.dispose();
      world.current = null;
    };
  }, []);

  const toggleSound = useCallback(async () => {
    const next = !sound;
    setSound(next);
    await world.current?.setSound(next);
  }, [sound]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const w = world.current;
      if (!w) return;
      if (e.key === "h" || e.key === "H") setHidden((v) => !v);
      else if (e.key === "b" || e.key === "B") w.triggerBloom();
      else if (e.key === "c" || e.key === "C") w.resumeCruise();
      else if (e.key === "m" || e.key === "M") toggleSound();
      else if (["1", "2", "3", "4"].includes(e.key)) w.flyTo(Number(e.key) - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSound]);

  const hint = hover
    ? "种子在回应你 —— 点击，唤醒暮光"
    : bloomedOnce
      ? "拖拽环视 · 滚轮推拉 · 点击地面泛起涟漪 · 再次点击树心之种"
      : "拖拽环视 · 滚轮推拉 · 点击地面泛起涟漪 · 点击树心发光的种子";

  const modeLabel =
    mode === "cruise" ? "巡航 · CRUISE" : mode === "fly" ? "飞往机位 · FLYING" : mode === "return" ? "回归航线 · RETURN" : "手动 · MANUAL";

  if (stage === "nogl") return <NoGL />;

  return (
    <div className="fixed inset-0 bg-[#07060d] overflow-hidden select-none">
      <div ref={mount} className="absolute inset-0" />

      {/* —— 界面 —— */}
      {stage !== "error" && (
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            hidden || stage !== "ready" ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="absolute top-6 left-6 md:top-9 md:left-10">
            <h1 className="font-display font-light text-white/90 text-2xl md:text-[34px] tracking-[0.55em] leading-none">
              VESPER
            </h1>
            <div className="mt-3 flex items-center gap-3">
              <span className="h-px w-8 bg-gradient-to-r from-amber-300/80 to-transparent" />
              <p className="text-[12px] md:text-[13px] tracking-[0.3em] text-white/60">暮光之种</p>
            </div>
            <p className="mt-2 font-mono text-[10px] tracking-[0.25em] text-white/30 uppercase hidden md:block">
              A procedural world · twin-sun basin
            </p>
          </div>

          <div className="absolute top-6 right-6 md:top-9 md:right-10 flex items-center gap-3 pointer-events-auto">
            <span className="hidden sm:flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-white/45">
              <span className={`w-1.5 h-1.5 rounded-full ${mode === "manual" ? "bg-amber-300" : "bg-cyan-300"} animate-pulse`} />
              {modeLabel}
            </span>
            <button
              onClick={toggleSound}
              className="group flex items-center gap-2 rounded-full border border-white/12 bg-black/25 backdrop-blur-md px-3.5 py-1.5 text-[11px] tracking-[0.15em] text-white/70 hover:text-white hover:border-white/30 transition"
              aria-label="切换声音"
            >
              <SoundIcon on={sound} />
              {sound ? "声音 开" : "声音 关"}
            </button>
          </div>

          <div className="absolute bottom-[86px] md:bottom-12 inset-x-0 flex justify-center px-6">
            <p
              className={`text-center text-[12px] md:text-[13px] tracking-[0.18em] transition-colors duration-500 ${
                hover ? "text-cyan-200" : "text-white/55"
              }`}
              style={{ textShadow: "0 1px 12px rgba(0,0,0,0.6)" }}
            >
              {hint}
            </p>
          </div>

          <div className="absolute bottom-6 left-6 md:bottom-9 md:left-10 flex items-center gap-1.5 pointer-events-auto">
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/30 mr-2 hidden md:inline">机位</span>
            {SHOTS.map((s, i) => (
              <button
                key={s}
                title={`${s}（按 ${i + 1}）`}
                onClick={() => world.current?.flyTo(i)}
                className="font-mono text-[11px] w-9 h-8 rounded-md border border-white/10 bg-black/25 backdrop-blur-md text-white/55 hover:text-white hover:border-cyan-200/40 transition"
              >
                0{i + 1}
              </button>
            ))}
            <button
              onClick={() => world.current?.resumeCruise()}
              title="回到自动巡航（按 C）"
              className="ml-1 font-mono text-[10px] tracking-[0.15em] h-8 px-3 rounded-md border border-white/10 bg-black/25 backdrop-blur-md text-white/55 hover:text-white hover:border-amber-200/40 transition"
            >
              巡航
            </button>
          </div>

          <div className="absolute bottom-9 right-10 hidden lg:block font-mono text-[10px] tracking-[0.18em] text-white/28 text-right leading-5">
            <p>1–4 机位 · C 巡航 · B 盛放</p>
            <p>M 声音 · H 隐藏界面</p>
          </div>
        </div>
      )}

      {/* —— 盛放字幕 —— */}
      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-[1600ms] ${
          blooming && !hidden ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className={`text-center transition-all duration-[2600ms] ease-out ${blooming ? "tracking-[0.9em]" : "tracking-[0.3em]"}`}>
          <p className="font-display font-light text-white/85 text-lg md:text-2xl pl-[0.9em]" style={{ textShadow: "0 0 30px rgba(255,210,150,0.5)" }}>
            暮光盛放
          </p>
          <p className="mt-3 font-mono text-[10px] text-amber-100/50 tracking-[0.5em]">BLOOM</p>
        </div>
      </div>

      {/* —— 加载 —— */}
      {stage === "loading" && <Loader p={progress.p} label={progress.label} fading={fadeOut} />}

      {/* —— 错误 —— */}
      {error && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 max-w-xl w-[92%] rounded-lg border border-rose-300/25 bg-[#1a0d14]/85 backdrop-blur px-4 py-3 text-[12px] text-rose-100/85 leading-relaxed pointer-events-auto">
          <p className="font-mono text-[10px] tracking-[0.2em] text-rose-200/60 mb-1">RENDER NOTICE</p>
          {error}
        </div>
      )}
      {stage === "error" && <NoGL message={error ?? undefined} />}
    </div>
  );
}

function Loader({ p, label, fading }: { p: number; label: string; fading: boolean }) {
  const R = 46;
  const C = 2 * Math.PI * R;
  return (
    <div
      className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_60%,#1a1028_0%,#09070f_60%,#050409_100%)] transition-opacity duration-[1400ms] ${
        fading ? "opacity-0" : "opacity-100"
      }`}
    >
      <svg width="120" height="120" viewBox="0 0 120 120" className="mb-8">
        <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <circle
          cx="60"
          cy="60"
          r={R}
          fill="none"
          stroke="url(#lg)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - p)}
          transform="rotate(-90 60 60)"
          style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(.2,.8,.2,1)" }}
        />
        <circle cx="60" cy="60" r="4" fill="#9ff5e8" className="animate-pulse" />
        <circle cx="60" cy="60" r="12" fill="none" stroke="rgba(159,245,232,0.25)" strokeWidth="0.75" />
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffc58a" />
            <stop offset="100%" stopColor="#7ff0e0" />
          </linearGradient>
        </defs>
      </svg>
      <p className="font-display font-light text-white/85 text-xl tracking-[0.6em] pl-[0.6em]">VESPER</p>
      <p className="mt-3 text-[11px] tracking-[0.3em] text-white/40">暮光之种</p>
      <p className="mt-10 font-mono text-[10px] tracking-[0.15em] text-white/40 h-4">{label}</p>
      <p className="mt-2 font-mono text-[10px] text-white/25">{Math.round(p * 100)}%</p>
    </div>
  );
}

function NoGL({ message }: { message?: string }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_60%_85%,#5a2a2f_0%,#1c1026_45%,#07060d_100%)] p-8">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-8 w-24 h-24 rounded-full bg-[radial-gradient(circle,#ffcf9a_0%,#ff8a4c_35%,transparent_70%)] opacity-80" />
        <h1 className="font-display font-light text-white/90 text-3xl tracking-[0.5em] pl-[0.5em]">VESPER</h1>
        <p className="mt-6 text-sm text-white/65 leading-7 tracking-wide">
          这个世界需要 <span className="text-amber-200">WebGL 2</span> 才能生长。
          <br />
          你的浏览器或显卡当前未能提供它。
        </p>
        <p className="mt-4 text-xs text-white/40 leading-6">
          请尝试最新版 Chrome / Edge / Firefox / Safari，并在设置中开启「硬件加速」。
        </p>
        {message && <p className="mt-6 font-mono text-[10px] text-rose-200/50 break-all">{message}</p>}
      </div>
    </div>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 9v6h4l5 4V5L8 9H4z" />
      {on ? (
        <>
          <path d="M16.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 6a8.5 8.5 0 0 1 0 12" />
        </>
      ) : (
        <path d="M17 9l5 6M22 9l-5 6" />
      )}
    </svg>
  );
}
