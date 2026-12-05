import { useEffect, useRef, useState } from "react";
import Infog from "./Infog";
import { useInView } from "../../lib/hooks";

const STEPS = ["原始时代", "法条", "宗教教义", "工会组织", "民主投票", "自然法学说"];
const LEVELS = [1, 0.8, 0.62, 0.46, 0.32, 0.2]; // 仅表意：逐级下降，却“放缓”而非一步到位

export default function ChainSteps() {
  const [n, setN] = useState(0);
  const [ref, seen] = useInView<HTMLDivElement>(0.4);
  const touched = useRef(false);

  useEffect(() => {
    if (!seen) return;
    let i = 0;
    const id = window.setInterval(() => {
      if (touched.current) return window.clearInterval(id);
      i++;
      setN(i);
      if (i >= STEPS.length - 1) window.clearInterval(id);
    }, 1100);
    return () => window.clearInterval(id);
  }, [seen]);

  const pick = (i: number) => {
    touched.current = true;
    setN(i);
  };

  return (
    <Infog
      tag="叁"
      title="新锁链，一环一环"
      lead="从原始时代出发，逐一加上人类为“缓和痛苦”而发明的东西。观察圈层与自由的余量。"
      src="为了缓和绝对奴役的痛苦，人类发明了法条、宗教教义、工会组织、民主投票以及自然法学说。然而，这些所谓的保障机制在本质上只是在放缓人类自由彻底消失的进度，它们无一例外，都是为了否定和禁锢绝对自由而量身定制的。"
    >
      <div ref={ref} className="grid items-center gap-7 md:grid-cols-[minmax(0,15rem)_1fr] md:gap-10">
        {/* 圈层图 */}
        <div className="mx-auto aspect-square w-full max-w-[15rem]">
          <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label={`已加上 ${n} 道锁链`}>
            {/* 自由之光（仅原始时代） */}
            <g style={{ opacity: n === 0 ? 1 : 0, transition: "opacity .6s" }}>
              {Array.from({ length: 16 }).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                return (
                  <line key={i} x1={100 + Math.cos(a) * 28} y1={100 + Math.sin(a) * 28} x2={100 + Math.cos(a) * 46} y2={100 + Math.sin(a) * 46} stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
                );
              })}
            </g>
            {/* 圈层 */}
            {STEPS.slice(1).map((_, i) => {
              const r = 44 + i * 12.5;
              const on = n > i;
              const a = (-90 + i * 72) * (Math.PI / 180);
              const lx = 100 + Math.cos(a) * r;
              const ly = 100 + Math.sin(a) * r;
              return (
                <g key={i}>
                  <circle
                    cx="100"
                    cy="100"
                    r={r}
                    fill="none"
                    stroke={n - 1 === i ? "var(--accent)" : "var(--ink)"}
                    strokeWidth={n - 1 === i ? 2.4 : 1.4}
                    strokeDasharray={`${7 + i * 2} 3.5`}
                    style={{
                      opacity: on ? 1 : 0,
                      transformOrigin: "100px 100px",
                      transform: on ? "scale(1)" : "scale(1.25)",
                      transition: "opacity .6s, transform .7s cubic-bezier(.3,.8,.3,1), stroke .4s",
                    }}
                  />
                  <g
                    style={{
                      opacity: on ? 1 : 0,
                      transformOrigin: `${lx}px ${ly}px`,
                      transform: on ? "scale(1)" : "scale(0)",
                      transition: "opacity .4s .25s, transform .5s .25s cubic-bezier(.3,1.6,.4,1)",
                    }}
                  >
                    <circle cx={lx} cy={ly} r="8.2" fill="var(--card)" stroke="var(--accent)" strokeWidth="1.6" />
                    <rect x={lx - 3.6} y={ly - 0.6} width="7.2" height="5" rx="1" fill="var(--accent)" />
                    <path d={`M${lx - 2.4} ${ly - 0.8}v-1.6a2.4 2.4 0 0 1 4.8 0v1.6`} fill="none" stroke="var(--accent)" strokeWidth="1.3" />
                  </g>
                </g>
              );
            })}
            {/* 人 */}
            <circle cx="100" cy="92" r="9" fill="var(--ink)" />
            <path d="M83 124c3-18 11-24 17-24s14 6 17 24Z" fill="var(--ink)" />
          </svg>
        </div>

        {/* 右侧：余量阶梯与文字 */}
        <div className="min-w-0">
          <p className="m-0 mb-2 text-[0.72rem] font-semibold tracking-[0.25em] text-faint">绝对自由的余量</p>
          <div className="flex h-[5.5rem] items-end gap-1.5" aria-hidden="true">
            {LEVELS.map((v, i) => (
              <div
                key={i}
                className="flex-1 transition-all duration-700"
                style={{
                  height: `${v * 100}%`,
                  background: i === n ? "var(--accent)" : i < n ? "var(--rule)" : "var(--faint)",
                  opacity: i === n ? 1 : i < n ? 0.7 : 0.28,
                }}
              />
            ))}
          </div>
          <div className="mt-4 min-h-[6.2rem] border-l-2 border-accent pl-4" aria-live="polite">
            {n === 0 ? (
              <>
                <p className="m-0 text-[0.76rem] font-semibold tracking-[0.18em] text-accent">原始时代</p>
                <p className="mt-2 text-[1rem] leading-relaxed">“那个在原始时代曾拥有的、完整的绝对自由”</p>
              </>
            ) : (
              <>
                <p className="m-0 text-[0.76rem] font-semibold tracking-[0.18em] text-accent">
                  第 {n} 环 · {STEPS[n]}
                </p>
                <p className="mt-2 text-[1rem] leading-relaxed">
                  {n < STEPS.length - 1 ? "“只是在放缓人类自由彻底消失的进度”" : "“它们无一例外，都是为了否定和禁锢绝对自由而量身定制的”"}
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="文明史阶段">
        {STEPS.map((s, i) => (
          <button key={s} type="button" aria-pressed={n === i} className={"chip" + (i <= n && n !== i ? " !border-accent !text-accent" : "")} onClick={() => pick(i)}>
            {i === 0 ? s : `${i}　${s}`}
          </button>
        ))}
      </div>
    </Infog>
  );
}
