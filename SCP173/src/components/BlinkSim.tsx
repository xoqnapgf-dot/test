import { useCallback, useEffect, useRef, useState } from "react";
import { Corridor } from "./Corridor";
import { Sculpture } from "./Sculpture";
import { clamp } from "../hooks/useScroll";
import { sfxBlink, sfxScrape, sfxSnap, sfxBeep, sfxAlarm } from "../lib/audio";

type Phase = "idle" | "playing" | "win" | "lose";

const START_D = 12;
const KILL_D = 0.55;
const SURVIVE = 42; // 秒
const SPEED = 5.4; // 闭眼时 m/s
const BLINK_MS = 190;
const FORCED_MS = 430;

export default function BlinkSim() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [hud, setHud] = useState({ d: START_D, strain: 0, lid: 0, t: SURVIVE, blinks: 0, away: false });
  const [flash, setFlash] = useState(0);

  const st = useRef({
    d: START_D,
    strain: 0,
    lid: 0,
    t: SURVIVE,
    blinks: 0,
    blinkUntil: 0,
    forced: false,
    away: false,
    elapsed: 0,
    lastJump: 0,
  });
  const frameRef = useRef<HTMLDivElement | null>(null);

  const reset = () => {
    st.current = {
      d: START_D, strain: 0, lid: 0, t: SURVIVE, blinks: 0,
      blinkUntil: 0, forced: false, away: false, elapsed: 0, lastJump: 0,
    };
    setHud({ d: START_D, strain: 0, lid: 0, t: SURVIVE, blinks: 0, away: false });
    setFlash(0);
  };

  const start = () => {
    reset();
    setPhase("playing");
    sfxBeep(980, 0.08, 0.1);
  };

  const doBlink = useCallback(
    (forced: boolean) => {
      const s = st.current;
      const now = performance.now();
      if (now < s.blinkUntil) return;
      s.blinkUntil = now + (forced ? FORCED_MS : BLINK_MS);
      s.forced = forced;
      s.strain = 0;
      s.blinks += 1;
      s.lastJump = s.d;
      sfxBlink();
      if (forced) sfxScrape(0.9);
    },
    [],
  );

  // 输入
  useEffect(() => {
    if (phase !== "playing") return;
    const key = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        doBlink(false);
      }
    };
    const hidden = () => {
      st.current.away = document.hidden;
    };
    window.addEventListener("keydown", key);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [phase, doBlink]);

  // 主循环
  useEffect(() => {
    if (phase !== "playing") return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      s.elapsed += dt;

      const blinking = now < s.blinkUntil;
      const dur = s.forced ? FORCED_MS : BLINK_MS;
      if (blinking) {
        const prog = 1 - (s.blinkUntil - now) / dur;
        s.lid = Math.sin(Math.min(1, prog) * Math.PI) ** 0.6;
        s.d -= SPEED * dt * (s.forced ? 1.25 : 1);
      } else {
        s.lid += (0 - s.lid) * Math.min(1, dt * 16);
        const rate = 0.135 + s.elapsed * 0.0042 + (START_D - s.d) * 0.006;
        s.strain += dt * rate;
        if (s.strain >= 1) doBlink(true);
      }

      if (s.away) {
        s.lid = 1;
        s.d -= SPEED * 1.6 * dt;
      }

      s.t -= dt;

      if (s.d <= KILL_D) {
        s.d = KILL_D;
        cancelAnimationFrame(raf);
        sfxSnap();
        setFlash(1);
        setPhase("lose");
        setHud({ d: s.d, strain: s.strain, lid: 0, t: Math.max(0, s.t), blinks: s.blinks, away: s.away });
        return;
      }
      if (s.t <= 0) {
        cancelAnimationFrame(raf);
        sfxAlarm();
        setPhase("win");
        setHud({ d: s.d, strain: 0, lid: 0, t: 0, blinks: s.blinks, away: false });
        return;
      }

      setHud({
        d: s.d,
        strain: clamp(s.strain),
        lid: s.lid,
        t: Math.max(0, s.t),
        blinks: s.blinks,
        away: s.away,
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, doBlink]);

  useEffect(() => {
    if (flash <= 0) return;
    const id = setTimeout(() => setFlash(0), 900);
    return () => clearTimeout(id);
  }, [flash]);

  const a = clamp((START_D - hud.d) / (START_D - KILL_D)) * 1.12;
  // 基准高度 = 画面高度的 220%，随后缩小；位移以自身高度百分比表示
  const scale = (16 * Math.exp(a * 2.45)) / 220;
  const riseEl = -((34 - a * 40) / 220) * 100;
  const menace = Math.round(clamp(a) * 10) / 10;
  const danger = hud.d < 3.5;

  return (
    <section id="sim" className="relative border-y border-ash-700 bg-ash-900 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-ash-600 pb-5">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.5em] text-blood-bright">
              training module 173-α
            </div>
            <h2 className="mt-2 font-sans text-4xl font-black tracking-tight text-ash-50 sm:text-5xl">
              视线维持模拟
            </h2>
          </div>
          <p className="max-w-md font-mono text-[11px] leading-relaxed text-ash-400">
            按 <kbd className="border border-ash-600 px-1.5 py-0.5 text-ash-200">空格</kbd> / 点击画面主动眨眼。
            眼压满格将触发不受控的长时间闭眼。存活 {SURVIVE} 秒直至 MTF ε-11 抵达。
          </p>
        </div>

        {/* 画面 */}
        <div
          ref={frameRef}
          onMouseDown={() => phase === "playing" && doBlink(false)}
          onTouchStart={(e) => {
            if (phase === "playing") {
              e.preventDefault();
              doBlink(false);
            }
          }}
          onMouseEnter={() => (st.current.away = false)}
          onMouseLeave={() => {
            if (phase === "playing") st.current.away = true;
          }}
          className={`relative aspect-[16/10] w-full select-none overflow-hidden border-2 bg-black sm:aspect-[21/9] ${
            danger && phase === "playing" ? "border-blood" : "border-ash-700"
          }`}
          style={{ cursor: phase === "playing" ? "none" : "default" }}
        >
          <Corridor lights={1} />

          <div
            className="absolute bottom-0 left-1/2 aspect-[5/8] h-[220%]"
            style={{
              transformOrigin: "50% 100%",
              transform: `translate(-50%, ${riseEl.toFixed(1)}%) scale(${scale.toFixed(3)})`,
              filter: `brightness(${(0.35 + a * 0.75).toFixed(2)}) drop-shadow(0 18px 36px rgba(0,0,0,0.92))`,
              willChange: "transform",
            }}
          >
            <Sculpture uid="sim" className="h-full w-full" blood={0.5} menace={menace} shadow={false} />
          </div>

          {/* 危险红晕 */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: `inset 0 0 ${60 + a * 160}px rgba(141,31,20,${clamp(a - 0.35) * 0.9})`,
            }}
          />

          {/* 眼睑 */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-x-0 top-0 bg-[#0b0806]"
              style={{
                height: `${hud.lid * 52}%`,
                boxShadow: "0 8px 26px rgba(0,0,0,0.9)",
                transition: "height 20ms linear",
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 bg-[#0b0806]"
              style={{
                height: `${hud.lid * 52}%`,
                boxShadow: "0 -8px 26px rgba(0,0,0,0.9)",
                transition: "height 20ms linear",
              }}
            />
            <div
              className="absolute inset-0 bg-black"
              style={{ opacity: hud.lid > 0.92 ? 1 : 0, transition: "opacity 40ms linear" }}
            />
          </div>

          {/* 眼压 / HUD */}
          {phase === "playing" && (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-4 font-mono text-[10px] uppercase tracking-[0.28em] text-ash-300">
                <div>
                  <div className={danger ? "text-blood-bright" : ""}>距离 {hud.d.toFixed(2)} m</div>
                  <div className="mt-1 text-ash-500">眨眼次数 {hud.blinks}</div>
                </div>
                <div className="text-right">
                  <div className="tabular-nums text-ash-100">ε-11 抵达 T-{hud.t.toFixed(1)}s</div>
                  <div className="mt-1 text-ash-500">{danger ? "⚠ 极近距离" : "视线正常"}</div>
                </div>
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
                <div className="mb-1 flex justify-between font-mono text-[9px] uppercase tracking-[0.3em] text-ash-400">
                  <span>眼压 / ocular strain</span>
                  <span>{Math.round(hud.strain * 100)}%</span>
                </div>
                <div className="h-[6px] w-full bg-black/70">
                  <div
                    className="h-full"
                    style={{
                      width: `${hud.strain * 100}%`,
                      background:
                        hud.strain > 0.75
                          ? "linear-gradient(90deg,#8d1f14,#d63a22)"
                          : "linear-gradient(90deg,#3a372f,#c9a227)",
                    }}
                  />
                </div>
              </div>

              {hud.away && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                  <div className="text-center font-mono text-sm uppercase tracking-[0.4em] text-blood-bright glow-blood">
                    视线丢失<div className="mt-2 text-[10px] text-ash-400">把光标移回画面</div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* 血闪 */}
          <div
            className="pointer-events-none absolute inset-0 bg-blood"
            style={{ opacity: flash * 0.65, transition: "opacity 700ms ease-out", mixBlendMode: "screen" }}
          />

          {/* 状态层 */}
          {phase !== "playing" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-black/82 px-6 text-center backdrop-blur-[2px]">
              {phase === "idle" && (
                <>
                  <div className="font-mono text-[10px] uppercase tracking-[0.45em] text-ash-400">
                    d 级人员岗前必修
                  </div>
                  <div className="font-sans text-2xl font-black text-ash-50 sm:text-4xl">不要眨眼。</div>
                  <p className="max-w-lg font-mono text-[11px] leading-relaxed text-ash-400">
                    你与 SCP-173 同处收容间。它只在你看不见它的时候移动 ——
                    包括眨眼、转头、或者离开这块屏幕。
                  </p>
                </>
              )}
              {phase === "lose" && (
                <>
                  <div className="font-stamp text-4xl tracking-[0.25em] text-blood-bright glow-blood sm:text-6xl">
                    已 终 止
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-ash-300">
                    死因：颅底颈椎断裂 · 瞬时
                  </div>
                  <div className="font-mono text-[11px] text-ash-500">
                    存活 {(SURVIVE - hud.t).toFixed(1)} 秒 · 眨眼 {hud.blinks} 次
                  </div>
                </>
              )}
              {phase === "win" && (
                <>
                  <div className="font-stamp text-3xl tracking-[0.25em] text-term glow-term sm:text-5xl">
                    收 容 维 持
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-ash-300">
                    mtf ε-11「九尾狐」已接管视线
                  </div>
                  <div className="font-mono text-[11px] text-ash-500">
                    最终距离 {hud.d.toFixed(2)} m · 眨眼 {hud.blinks} 次 · 评级{" "}
                    <span className="text-amber-term">{hud.d > 6 ? "A" : hud.d > 3 ? "B" : "C"}</span>
                  </div>
                </>
              )}
              <button
                onClick={start}
                className="mt-2 border border-blood-bright/70 bg-blood/10 px-8 py-3 font-mono text-[11px] uppercase tracking-[0.35em] text-ash-50 transition hover:bg-blood/25"
                style={{ animation: "pulseRed 2.6s infinite" }}
              >
                {phase === "idle" ? "开始训练" : "再试一次"}
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 grid gap-3 font-mono text-[10px] uppercase tracking-[0.25em] text-ash-500 sm:grid-cols-3">
          <div className="border border-ash-700 px-3 py-2">01 · 空格 = 主动短眨眼（代价小）</div>
          <div className="border border-ash-700 px-3 py-2">02 · 眼压满格 = 强制长眨眼（代价大）</div>
          <div className="border border-ash-700 px-3 py-2">03 · 光标离开画面 = 视线丢失</div>
        </div>
      </div>
    </section>
  );
}
