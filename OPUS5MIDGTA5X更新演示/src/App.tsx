import { useCallback, useEffect, useRef, useState } from "react";
import Stage from "./components/Stage";
import { Soundtrack } from "./lib/audio";
import { DURATION, SHOTS, clamp, fmtTime, shotAt } from "./lib/anim";

const POSTER = 0.95; // frame shown before the first play

export default function App() {
  const [time, setTime] = useState(POSTER);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loop, setLoop] = useState(true);
  const [started, setStarted] = useState(false);
  const [fs, setFs] = useState(false);

  const tRef = useRef(POSTER);
  const playRef = useRef(false);
  const loopRef = useRef(true);
  const audio = useRef<Soundtrack | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  if (!audio.current && typeof window !== "undefined") audio.current = new Soundtrack();

  loopRef.current = loop;

  // ---- master clock -------------------------------------------------------
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (playRef.current) {
        let nt = tRef.current + dt;
        if (nt >= DURATION) {
          if (loopRef.current) {
            nt -= DURATION;
            audio.current?.play(nt);
          } else {
            nt = DURATION;
            playRef.current = false;
            setPlaying(false);
            audio.current?.stop();
          }
        }
        tRef.current = nt;
        setTime(nt);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => () => audio.current?.dispose(), []);

  const seek = useCallback((v: number) => {
    const nv = clamp(v, 0, DURATION);
    tRef.current = nv;
    setTime(nv);
    if (playRef.current) audio.current?.play(nv);
  }, []);

  const play = useCallback(() => {
    if (!started) {
      setStarted(true);
      tRef.current = 0;
      setTime(0);
    }
    playRef.current = true;
    setPlaying(true);
    audio.current?.play(tRef.current);
  }, [started]);

  const pause = useCallback(() => {
    playRef.current = false;
    setPlaying(false);
    audio.current?.stop();
  }, []);

  const toggle = useCallback(() => (playRef.current ? pause() : play()), [pause, play]);

  const restart = useCallback(() => {
    tRef.current = 0;
    setTime(0);
    setStarted(true);
    playRef.current = true;
    setPlaying(true);
    audio.current?.play(0);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      audio.current?.setMuted(!m);
      return !m;
    });
  }, []);

  const toggleFs = useCallback(() => {
    const el = wrap.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  }, []);

  useEffect(() => {
    const h = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        toggle();
      } else if (e.key === "r") restart();
      else if (e.key === "m") toggleMute();
      else if (e.key === "f") toggleFs();
      else if (e.key === "ArrowLeft") seek(tRef.current - 1);
      else if (e.key === "ArrowRight") seek(tRef.current + 1);
      else if (e.key === "ArrowUp") seek(shotAt(tRef.current).start - 0.001);
      else if (e.key === "ArrowDown") seek(shotAt(tRef.current).end);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, restart, toggleMute, toggleFs, seek]);

  const cur = shotAt(time);
  const pct = (time / DURATION) * 100;

  return (
    <div className="min-h-full w-full bg-[#05030a] text-white">
      {/* ambient backdrop */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(1200px 700px at 50% -10%, rgba(255,45,132,0.16), transparent 70%), radial-gradient(900px 600px at 10% 110%, rgba(25,227,255,0.1), transparent 70%)",
        }}
      />

      <div className="relative mx-auto flex min-h-full max-w-[1400px] flex-col gap-5 px-5 py-6 md:px-8 md:py-8">
        {/* header */}
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mono text-[11px] font-bold tracking-[0.42em] text-white/45">
              MOTION DESIGN SPOT · REAL-TIME IN BROWSER
            </div>
            <h1 className="ds mt-1 text-[clamp(30px,5vw,58px)] leading-[0.92]">
              GTA ONLINE —{" "}
              <span
                style={{
                  background: "linear-gradient(90deg,#ffc531,#ff2d84 55%,#19e3ff)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                NEON NIGHTS
              </span>
            </h1>
          </div>
          <div className="mono text-right text-[11px] leading-relaxed tracking-[0.22em] text-white/45">
            <div>25.0 S · 16:9 · 1920×1080</div>
            <div>125 BPM · SCORE SYNTHESISED LIVE</div>
          </div>
        </header>

        {/* player */}
        <div
          ref={wrap}
          className={
            fs
              ? "flex h-screen w-screen items-center justify-center bg-black"
              : "relative"
          }
        >
          <div
            className="relative w-full"
            style={fs ? { maxWidth: "min(100vw, calc(100vh * 16 / 9))" } : undefined}
          >
            <div
              className="relative overflow-hidden rounded-[4px]"
              style={{
                boxShadow:
                  "0 0 0 1px rgba(255,255,255,0.12), 0 40px 120px rgba(255,45,132,0.14), 0 20px 70px rgba(0,0,0,0.8)",
              }}
            >
              <Stage t={time} />

              {/* click layer */}
              <button
                onClick={toggle}
                className="absolute inset-0 cursor-pointer"
                aria-label={playing ? "Pause" : "Play"}
              />

              {/* poster / play overlay */}
              {!playing && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="absolute inset-0 bg-black/45" />
                  <div className="relative flex flex-col items-center gap-4">
                    <div
                      className="flex h-[76px] w-[76px] items-center justify-center rounded-full md:h-[96px] md:w-[96px]"
                      style={{
                        background: "rgba(255,255,255,0.95)",
                        boxShadow: "0 0 50px rgba(255,45,132,0.75)",
                      }}
                    >
                      <div
                        style={{
                          width: 0,
                          height: 0,
                          marginLeft: 6,
                          borderTop: "17px solid transparent",
                          borderBottom: "17px solid transparent",
                          borderLeft: "28px solid #07030c",
                        }}
                      />
                    </div>
                    <div className="mono text-[11px] font-bold tracking-[0.42em] text-white/80">
                      {started ? "PAUSED" : "PLAY WITH SOUND"}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* transport */}
            {!fs && (
              <div className="mt-3 rounded-[4px] border border-white/10 bg-white/[0.03] p-3 backdrop-blur">
                <div className="flex items-center gap-3">
                  <TransportBtn onClick={toggle} label={playing ? "PAUSE" : "PLAY"} primary />
                  <TransportBtn onClick={restart} label="RESTART" />
                  <TransportBtn onClick={toggleMute} label={muted ? "UNMUTE" : "MUTE"} />
                  <TransportBtn
                    onClick={() => setLoop((l) => !l)}
                    label={loop ? "LOOP ON" : "LOOP OFF"}
                  />
                  <TransportBtn onClick={toggleFs} label="FULLSCREEN" />
                  <div className="mono ml-auto text-[12px] tracking-[0.2em] text-white/60">
                    {fmtTime(time)} / {fmtTime(DURATION)}
                  </div>
                </div>

                {/* scrubber */}
                <div className="relative mt-3 h-[22px]">
                  <div className="absolute left-0 top-[8px] h-[6px] w-full rounded-full bg-white/12" />
                  <div
                    className="absolute left-0 top-[8px] h-[6px] rounded-full"
                    style={{
                      width: `${pct}%`,
                      background: "linear-gradient(90deg,#ffc531,#ff2d84 60%,#19e3ff)",
                    }}
                  />
                  {SHOTS.slice(1).map((s) => (
                    <div
                      key={s.id}
                      className="absolute top-[4px] h-[14px] w-[2px] bg-black/60"
                      style={{ left: `${(s.start / DURATION) * 100}%` }}
                    />
                  ))}
                  <input
                    className="scrub absolute left-0 top-0 h-[22px] w-full"
                    type="range"
                    min={0}
                    max={DURATION}
                    step={1 / 60}
                    value={time}
                    onChange={(e) => seek(parseFloat(e.target.value))}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* shot list */}
        {!fs && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {SHOTS.map((s, i) => {
              const active = s.id === cur.id;
              return (
                <button
                  key={s.id}
                  onClick={() => seek(s.start)}
                  className="group relative overflow-hidden rounded-[3px] border px-3 py-2 text-left transition"
                  style={{
                    borderColor: active ? "rgba(255,45,132,0.9)" : "rgba(255,255,255,0.12)",
                    background: active ? "rgba(255,45,132,0.14)" : "rgba(255,255,255,0.03)",
                  }}
                >
                  <div className="mono text-[10px] tracking-[0.3em] text-white/40">
                    {String(i + 1).padStart(2, "0")} · {s.start.toFixed(2)}s
                  </div>
                  <div className="ds text-[20px] leading-tight">{s.label}</div>
                </button>
              );
            })}
          </div>
        )}

        {!fs && (
          <footer className="mono flex flex-wrap items-center gap-x-6 gap-y-1 pb-2 text-[11px] tracking-[0.22em] text-white/35">
            <span>SPACE PLAY/PAUSE</span>
            <span>R RESTART</span>
            <span>M MUTE</span>
            <span>F FULLSCREEN</span>
            <span>← → SEEK 1s</span>
            <span>↑ ↓ SHOT</span>
            <span className="ml-auto text-white/25">
              Everything (art, score, motion) renders live — no video file.
            </span>
          </footer>
        )}
      </div>
    </div>
  );
}

function TransportBtn({
  onClick,
  label,
  primary,
}: {
  onClick: () => void;
  label: string;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="mono rounded-[3px] px-3 py-2 text-[11px] font-bold tracking-[0.24em] transition"
      style={{
        background: primary ? "#ff2d84" : "rgba(255,255,255,0.07)",
        color: primary ? "#fff" : "rgba(255,255,255,0.75)",
        boxShadow: primary ? "0 0 24px rgba(255,45,132,0.45)" : undefined,
      }}
    >
      {label}
    </button>
  );
}
