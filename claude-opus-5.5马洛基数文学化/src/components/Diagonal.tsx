import { useMemo, useState } from "react";

const N = 7;
const DAYS = ["初一", "初二", "初三", "初四", "初五", "初六", "初七"];
const PEOPLE = ["阿蘅", "柏舟", "采薇", "丁香", "鹤鸣", "芣苢", "蒹葭"];

function rand(): boolean[][] {
  return Array.from({ length: N }, () => Array.from({ length: N }, () => Math.random() < 0.5));
}
const INITIAL: boolean[][] = [
  [true, false, true, true, false, true, false],
  [false, false, true, false, true, true, true],
  [true, true, true, false, false, true, false],
  [false, true, false, true, true, false, true],
  [true, true, false, false, false, true, true],
  [false, false, true, true, false, false, true],
  [true, false, false, true, true, false, true],
];

/** 晴 = true，雨 = false */
function Cell({ sunny, diag, onClick, label }: { sunny: boolean; diag?: boolean; onClick?: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="relative grid place-items-center aspect-square w-full text-[1rem] sm:text-[1.25rem] rounded-[2px] transition-colors"
      style={{
        color: sunny ? "var(--amber)" : "var(--acc2)",
        background: diag ? "color-mix(in srgb, var(--acc) 14%, transparent)" : "transparent",
        outline: diag ? "1.5px solid var(--acc)" : "none",
        outlineOffset: "-1.5px",
        cursor: onClick ? "pointer" : "default",
      }}
    >
      {sunny ? "晴" : "雨"}
    </button>
  );
}

export default function Diagonal() {
  const [grid, setGrid] = useState<boolean[][]>(INITIAL);
  const [hover, setHover] = useState<number | null>(null);
  const missing = useMemo(() => grid.map((row, i) => !row[i]), [grid]);

  const toggle = (r: number, c: number) =>
    setGrid((g) => g.map((row, i) => (i === r ? row.map((v, j) => (j === c ? !v : v)) : row)));

  return (
    <div>
      <div className="grid grid-cols-[3.4rem_repeat(7,minmax(0,1fr))_1.2rem] sm:grid-cols-[4.6rem_repeat(7,minmax(0,1fr))_2rem] gap-[3px] sm:gap-1.5 items-center max-w-[36rem]">
        <div />
        {DAYS.map((d) => (
          <div key={d} className="text-center text-[0.75rem] sm:text-[0.875rem]" style={{ color: "var(--mute)" }}>{d}</div>
        ))}
        <div className="text-center text-[0.875rem]" style={{ color: "var(--mute)" }}>…</div>

        {grid.map((row, r) => (
          <div key={r} className="contents" onMouseEnter={() => setHover(r)} onMouseLeave={() => setHover(null)}>
            <div className="text-[0.875rem] sm:text-[1rem] leading-tight pr-1" style={{ color: hover === r ? "var(--acc)" : "var(--ink)" }}>
              <span className="text-[0.75rem] sm:text-[0.8125rem]" style={{ color: "var(--mute)" }}>{r + 1}号 </span>
              <span className="hidden sm:inline">{PEOPLE[r]}</span>
            </div>
            {row.map((v, c) => (
              <Cell key={c} sunny={v} diag={r === c} onClick={() => toggle(r, c)} label={`${r + 1}号 ${DAYS[c]} ${v ? "晴" : "雨"}，点按改写`} />
            ))}
            <div className="text-center" style={{ color: "var(--mute)" }}>…</div>
          </div>
        ))}
        <div className="text-[0.875rem] pr-1" style={{ color: "var(--mute)" }}>︙</div>
        {DAYS.map((d) => (<div key={d} className="text-center" style={{ color: "var(--mute)" }}>︙</div>))}
        <div />

        <div className="col-span-9 h-px my-2" style={{ background: "var(--acc)" }} />

        <div className="text-[0.875rem] sm:text-[1rem] leading-tight head pr-1" style={{ color: "var(--acc)" }}>名单外</div>
        {missing.map((v, c) => (
          <div key={c} className="relative">
            <Cell sunny={v} label={`名单外之人 ${DAYS[c]} ${v ? "晴" : "雨"}`} />
          </div>
        ))}
        <div className="text-center" style={{ color: "var(--acc)" }}>…</div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-seal" onClick={() => setGrid(rand())}>重排名册</button>
        <span className="text-[0.9375rem] leading-relaxed" style={{ color: "var(--mute)" }}>也可以点任何一格，改写那一天的天气。</span>
      </div>

      <p className="mt-5 text-[1rem] sm:text-[1.0625rem] leading-[1.9] max-w-[38rem]">
        “名单外”那人的日记是这样记的：他的初一与 1 号的初一相反，初二与 2 号的初二相反……
        {missing.slice(0, 3).map((v, i) => (
          <span key={i}>
            {i > 0 ? "，" : "（"}第 {i + 1} 天，{i + 1} 号记“{grid[i][i] ? "晴" : "雨"}”，他便记“{v ? "晴" : "雨"}”
          </span>
        ))}
        ）。于是他和名单上任何一个人，都至少有一天对不上。他不在名单里——无论名单怎么排。
      </p>
    </div>
  );
}
