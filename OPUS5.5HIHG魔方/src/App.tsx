import { useEffect, useRef, useState } from "react";
import { Engine } from "./engine/engine";
import InfoPanel from "./components/InfoPanel";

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
        setTimeout(() => setGone(true), 1400);
      })
      .catch((err: unknown) => {
        if (e.disposed) return;
        console.error(err);
        setError("WebGL 初始化失败：请使用支持 WebGL2 的现代浏览器打开。");
      });
    return () => {
      e.dispose();
      engine.current = null;
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#05060b] select-none">
      <div ref={host} className="absolute inset-0" />

      {/* corner: the only on-screen UI after loading — tiny, low-key */}
      {ready && (
        <div className="corner-ui absolute right-3 top-3 z-30 flex items-center gap-1">
          <button
            aria-label="缓慢还原魔方"
            title="缓慢还原"
            onClick={() => engine.current?.restore()}
            className="grid h-7 w-7 place-items-center rounded-full text-white/30 transition hover:bg-white/10 hover:text-white/80"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M3 2.2v2.9h2.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            aria-label="说明"
            title="说明"
            onClick={() => setInfo(true)}
            className="grid h-7 w-7 place-items-center rounded-full text-white/30 transition hover:bg-white/10 hover:text-white/80"
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6.3" stroke="currentColor" strokeWidth="1.2" />
              <path d="M8 7.2v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              <circle cx="8" cy="4.9" r="0.85" fill="currentColor" />
            </svg>
          </button>
        </div>
      )}

      {info && <InfoPanel onClose={() => setInfo(false)} />}

      {/* loading */}
      {!gone && (
        <div
          className={`absolute inset-0 z-50 grid place-items-center bg-[#05060b] transition-opacity duration-[1300ms] ${ready ? "pointer-events-none opacity-0" : "opacity-100"}`}
        >
          <div className="flex w-[min(320px,70vw)] flex-col items-center">
            <div className="loader-glyph mb-7" aria-hidden>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <span key={i} style={{ animationDelay: `${(i % 3) * 0.12 + Math.floor(i / 3) * 0.12}s`, background: ["#d97757", "#e9ece8", "#8d9cf0", "#3b3e48", "#4d6bfe", "#8b74f2", "#d97757", "#4d6bfe", "#8b74f2"][i] }} />
              ))}
            </div>
            <div className="h-px w-full overflow-hidden bg-white/10">
              <div className="h-full bg-white/60 transition-[width] duration-500 ease-out" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <div className="mt-3 flex w-full justify-between text-[11px] tracking-[0.2em] text-white/40">
              <span>{error ?? "正在编织六个世界"}</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
