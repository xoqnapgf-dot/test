import { useEffect, useMemo, useRef, useState } from "react";
import { Engine } from "./engine/engine";
import { AIS } from "./engine/data";
import InfoPanel from "./components/InfoPanel";

const LOADER_TONE = ["#d97757", "#1fb98f", "#8d9cf0", "#c3ccdf", "#4d6bfe", "#8b74f2"];
// net layout: [ai index, column, row]
const NET: [number, number, number][] = [
  [5, 0, 1],
  [1, 1, 1],
  [3, 2, 1],
  [0, 3, 1],
  [2, 1, 0],
  [4, 1, 2],
];
const CELL = 15;
const GAP = 1.6;
const FACE = CELL * 3 + GAP * 2;
const FGAP = 9;

const STAGES: [number, string][] = [
  [0.0, "铸造魔方本体"],
  [0.14, "点亮五十四格"],
  [0.3, "悬浮六座世界"],
  [0.66, "编织语脉 · 唤醒居民"],
  [0.84, "校准光线与材质"],
];

export default function App() {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);
  const [info, setInfo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!host.current) return;
    const e = new Engine(host.current);
    engine.current = e;
    e.init((p) => setProgress(p))
      .then(() => {
        if (e.disposed) return;
        setReady(true);
        setTimeout(() => setGone(true), 1600);
      })
      .catch((err: unknown) => {
        if (e.disposed) return;
        console.error(err);
        setError("WebGL 初始化失败，请使用支持 WebGL2 的现代浏览器打开");
      });
    return () => {
      e.dispose();
      engine.current = null;
    };
  }, []);

  const cells = useMemo(() => {
    const out: { x: number; y: number; c: string; i: number }[] = [];
    let i = 0;
    for (const [ai, fc, fr] of NET) {
      const ox = fc * (FACE + FGAP);
      const oy = fr * (FACE + FGAP);
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++) {
          out.push({ x: ox + c * (CELL + GAP), y: oy + r * (CELL + GAP), c: LOADER_TONE[ai], i });
          i++;
        }
    }
    return out;
  }, []);

  const stage = STAGES.reduce((s, [p, label]) => (progress >= p ? label : s), STAGES[0][1]);
  const lit = Math.floor(((progress - 0.04) / 0.86) * 54);
  const vb = `0 0 ${FACE * 4 + FGAP * 3} ${FACE * 3 + FGAP * 2}`;

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#05060b]">
      <div ref={host} className="absolute inset-0" />

      {ready && (
        <div className="corner-ui absolute right-3 top-3 z-30 flex items-center gap-0.5">
          <button aria-label="缓慢还原魔方" title="缓慢还原" className="cbtn" onClick={() => engine.current?.restore()}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M3 2.2v2.9h2.9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button aria-label="说明" title="说明" className="cbtn" onClick={() => setInfo(true)}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6.3" stroke="currentColor" strokeWidth="1.1" />
              <path d="M8 7.2v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              <circle cx="8" cy="4.9" r="0.8" fill="currentColor" />
            </svg>
          </button>
        </div>
      )}

      {info && <InfoPanel onClose={() => setInfo(false)} />}

      {!gone && (
        <div
          className={`absolute inset-0 z-50 grid place-items-center bg-[#05060b] transition-opacity duration-[1500ms] ${
            ready ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex w-[min(460px,86vw)] flex-col items-center">
            <svg viewBox={vb} className="mb-8 w-[min(300px,64vw)]" aria-hidden>
              {cells.map((c) => (
                <rect
                  key={c.i}
                  className={`load-cell ${c.i < lit ? "on" : ""}`}
                  x={c.x}
                  y={c.y}
                  width={CELL}
                  height={CELL}
                  rx={3.5}
                  fill={c.c}
                  style={{ transitionDelay: `${(c.i % 9) * 12}ms` }}
                />
              ))}
            </svg>
            <div className="load-title mb-6 text-[13px] text-white/70">六面 · 五十四格 · 六个世界</div>
            <div className="h-px w-full overflow-hidden bg-white/[0.08]">
              <div
                className="h-full bg-gradient-to-r from-white/25 via-white/70 to-white/25 transition-[width] duration-500 ease-out"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <div className="mt-3.5 flex w-full items-baseline justify-between">
              <span key={stage} className="load-status text-[11.5px] tracking-[0.16em] text-white/45">
                {error ?? stage}
              </span>
              <span className="ui-display text-[22px] leading-none text-white/60 tabular-nums">
                {Math.round(progress * 100)}
                <span className="ml-0.5 text-[11px] text-white/30">%</span>
              </span>
            </div>
            {!error && (
              <div className="mt-7 flex gap-3 text-[10px] tracking-[0.18em] text-white/22">
                {AIS.map((a) => (
                  <span key={a.key}>{a.name.toUpperCase()}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
