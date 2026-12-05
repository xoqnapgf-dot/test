import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { ArrowUpRight } from "./ui";

type Stone = {
  id: string;
  row: number;
  col: number;
  side: "you" | "them" | "neutral";
  label?: string;
  large?: boolean;
};

const STONES: Stone[] = [
  { id: "s1", row: 1, col: 1, side: "you" },
  { id: "s2", row: 1, col: 6, side: "them", large: true },
  { id: "s3", row: 2, col: 1, side: "you" },
  { id: "s4", row: 2, col: 4, side: "them" },
  { id: "s5", row: 3, col: 7, side: "them" },
  { id: "s6", row: 4, col: 4, side: "you", large: true, label: "此刻" },
  { id: "s7", row: 5, col: 3, side: "you" },
  { id: "s8", row: 5, col: 7, side: "neutral" },
  { id: "s9", row: 6, col: 2, side: "them" },
  { id: "s10", row: 6, col: 5, side: "you" },
  { id: "s11", row: 7, col: 3, side: "you" },
  { id: "s12", row: 7, col: 6, side: "them", large: true },
  { id: "s13", row: 0, col: 4, side: "you" },
];

const MINES = [
  { id: "m1", row: 1, col: 3, code: "01" },
  { id: "m2", row: 2, col: 6, code: "02" },
  { id: "m3", row: 3, col: 2, code: "03" },
  { id: "m4", row: 4, col: 7, code: "04" },
  { id: "m5", row: 5, col: 5, code: "05" },
  { id: "m6", row: 6, col: 4, code: "06" },
  { id: "m7", row: 7, col: 1, code: "07" },
];

const point = (row: number, col: number) => ({
  left: `${8 + col * 10.5}%`,
  top: `${8 + row * 10.5}%`,
});

type Phase = "idle" | "blast" | "settled";

export function ReversalBoard() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [hoveredMine, setHoveredMine] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const trigger = () => {
    if (phase === "blast") return;
    if (phase === "settled") {
      setPhase("idle");
      return;
    }
    setPhase("blast");
    timer.current = window.setTimeout(() => setPhase("settled"), 2300);
  };

  return (
    <div className={cn("board-shell", phase !== "idle" && "is-ignited", phase === "blast" && "is-blasting")}>
      <div className="board-shell__top">
        <div>
          <span className="label">同步引爆 · 沙盘 01</span>
          <p className="board-shell__position">当前局面 / POSITION 07</p>
        </div>
        <div className="board-shell__topright">
          <span className={cn("live-dot", phase === "blast" && "is-hot")} />
          <span>{phase === "idle" ? "静止" : phase === "blast" ? "扩散中" : "已结算"}</span>
        </div>
      </div>

      <div className="board-canvas">
        <div className="board-axis board-axis--top" aria-hidden="true">
          {["A", "B", "C", "D", "E", "F", "G", "H", "I"].map((letter) => (
            <span key={letter}>{letter}</span>
          ))}
        </div>
        <div className="board-axis board-axis--left" aria-hidden="true">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((number) => (
            <span key={number}>{number}</span>
          ))}
        </div>

        <div className="board-surface" aria-label="九路棋局沙盘，七枚旧账分布在棋盘上">
          <div className="board-surface__wash" aria-hidden="true" />
          <svg viewBox="0 0 100 100" className="board-grid-svg" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => {
              const position = 8 + i * 10.5;
              return (
                <g key={i}>
                  <line x1={position} y1="8" x2={position} y2="92" vectorEffect="non-scaling-stroke" />
                  <line x1="8" y1={position} x2="92" y2={position} vectorEffect="non-scaling-stroke" />
                </g>
              );
            })}
            {[
              [29, 29],
              [71, 29],
              [29, 71],
              [71, 71],
              [50, 50],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="0.72" className="board-star" />
            ))}
            <rect x="8" y="8" width="84" height="84" className="board-frame" vectorEffect="non-scaling-stroke" />
          </svg>

          <svg viewBox="0 0 100 100" className="board-fuse-svg" aria-hidden="true">
            {MINES.map((mine) => (
              <line
                key={mine.id}
                x1="50"
                y1="50"
                x2={8 + mine.col * 10.5}
                y2={8 + mine.row * 10.5}
                pathLength="1"
                style={{ animationDelay: `${Number(mine.code) * 70}ms` }}
              />
            ))}
            <circle cx="50" cy="50" r="7" className="fuse-pulse" />
            <circle cx="50" cy="50" r="14" className="fuse-pulse fuse-pulse--late" />
          </svg>

          {STONES.map((stone) => (
            <span
              key={stone.id}
              className={cn(
                "stone",
                `stone--${stone.side}`,
                stone.large && "stone--large",
                stone.id === "s6" && "stone--now"
              )}
              style={point(stone.row, stone.col)}
              aria-hidden="true"
            >
              {stone.side === "neutral" ? <i /> : null}
              {stone.label ? <em>{stone.label}</em> : null}
            </span>
          ))}

          {MINES.map((mine, index) => (
            <button
              type="button"
              key={mine.id}
              className={cn("mine", phase !== "idle" && "is-detached")}
              style={{
                ...point(mine.row, mine.col),
                transitionDelay: `${index * 55}ms`,
              }}
              aria-label={`旧账 ${mine.code}，${phase === "idle" ? "尚未引爆" : "已引爆"}`}
              onMouseEnter={() => setHoveredMine(index)}
              onMouseLeave={() => setHoveredMine(null)}
              onFocus={() => setHoveredMine(index)}
              onBlur={() => setHoveredMine(null)}
              onClick={() => setHoveredMine(index)}
            >
              <i />
              <b>{mine.code}</b>
              {hoveredMine === index ? <span className="mine__tip">旧账 {mine.code} · 连着不同的人</span> : null}
            </button>
          ))}

          <div className={cn("board-verdict", phase === "settled" && "is-visible")} aria-live="polite">
            <span className="label">结算 / SETTLEMENT</span>
            <strong>局面没有逆转。</strong>
            <p>四散的火点被同时看见，原本分散的对手，先完成了对你的共同定价。</p>
            <div className="board-verdict__stats">
              <span>
                卷入决策方 <b>4</b>
              </span>
              <span>
                可谈判接口 <b>1</b>
              </span>
              <span>
                新增敌意 <b>+3</b>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="board-shell__action">
        <div className="board-legend">
          <span>
            <i className="legend-stone legend-stone--you" /> 你
          </span>
          <span>
            <i className="legend-stone legend-stone--them" /> 对手
          </span>
          <span>
            <i className="legend-mine" /> 旧账
          </span>
        </div>
        <button type="button" className={cn("blast-button", phase === "blast" && "is-busy")} onClick={trigger}>
          {phase === "idle" ? "一起引爆" : phase === "blast" ? "余震扩散中…" : "复位重演"}
          <ArrowUpRight />
        </button>
      </div>

      <div className="board-shell__footer">
        <span className="label">读数 / STRUCTURAL NOTE</span>
        <p>一起爆 ≠ 一起翻盘。它只是把多笔坏账，变成同一秒的挤兑。</p>
      </div>
    </div>
  );
}
