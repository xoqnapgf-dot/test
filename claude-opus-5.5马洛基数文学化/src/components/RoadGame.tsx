import { useEffect, useMemo, useRef, useState } from "react";
import { CityGlyph } from "../ui";

/* ——— 大地：横向一条，从山脚（左）到山顶（右）。位置用百分比。 ——— */
const START = 3;
const SEAMS = [34, 60, 77, 87.5, 93.6, 96.9];
type Land = "jia" | "yi";
const SEAM_IS_CITY: Record<Land, boolean[]> = {
  jia: [false, false, false, false, false, false],
  yi: [false, true, false, true, false, true],
};

type Pt = { x: number; kind: "city" | "seam"; idx: number; size: number };
const CITIES: Pt[] = (() => {
  const out: Pt[] = [];
  SEAMS.forEach((s, k) => {
    const prev = k === 0 ? START : SEAMS[k - 1];
    for (let j = 1; j < 9; j++) {
      const x = s - (s - prev) * Math.pow(0.55, j);
      if (s - x < 0.42) break;
      out.push({ x, kind: "city", idx: k, size: Math.max(8, 22 * Math.pow(0.84, k) * Math.pow(0.86, j - 1)) });
    }
  });
  return out;
})();
const SEAM_PTS: Pt[] = SEAMS.map((x, k) => ({ x, kind: "seam", idx: k, size: Math.max(10, 24 * Math.pow(0.85, k)) }));

function structure(land: Land) {
  return [...CITIES.map((c) => ({ ...c, isCity: true })), ...SEAM_PTS.map((s) => ({ ...s, isCity: SEAM_IS_CITY[land][s.idx] }))].sort((a, b) => a.x - b.x);
}

type Stop = { x: number; gather?: boolean };
type RoadResult = { stops: Stop[]; hitAt: number | null; firstGatherHollow?: number | null };

function approach(from: number, to: number, n = 8): Stop[] {
  const out: Stop[] = [];
  for (let i = 1; i <= n; i++) out.push({ x: to - (to - from) * Math.pow(0.58, i) });
  out.push({ x: to, gather: true });
  return out;
}

const R1_TARGET = CITIES[1].x;

function buildRoad(road: 1 | 2 | 3, land: Land, marks: number[]): RoadResult {
  const st = structure(land);
  const isCityAt = (x: number) => st.some((p) => p.isCity && Math.abs(p.x - x) < 0.01);
  if (road === 1) {
    const stops: Stop[] = [{ x: START }, ...approach(START, R1_TARGET, 9)];
    [41, 50, 67, 72.5, 82, 90.4, 95.2].forEach((x) => stops.push({ x }));
    return { stops, hitAt: stops.findIndex((s) => s.gather) };
  }
  if (road === 2) {
    const stops: Stop[] = SEAMS.map((x) => ({ x, gather: true }));
    const i = stops.findIndex((s) => isCityAt(s.x));
    return { stops, hitAt: i < 0 ? null : i };
  }
  // 自撒路标
  const ms = [...marks].sort((a, b) => a - b);
  const stops: Stop[] = ms.map((x) => ({ x }));
  // 路标正落在城上
  for (let i = 0; i < ms.length; i++) {
    const c = st.find((p) => p.isCity && Math.abs(p.x - ms[i]) < 0.55);
    if (c) {
      stops[i] = { x: c.x };
      return { stops, hitAt: i };
    }
  }
  let last = ms.length ? ms[ms.length - 1] : START;
  let firstHollow: number | null = null;
  for (let guard = 0; guard < 6; guard++) {
    const target = st.find((p) => p.x > last + 0.05);
    if (!target) break;
    const seg = approach(last, target.x, 7);
    stops.push(...seg);
    if (target.isCity) return { stops, hitAt: stops.length - 1, firstGatherHollow: firstHollow };
    if (firstHollow === null) firstHollow = stops.length - 1;
    if (land === "jia") return { stops, hitAt: null, firstGatherHollow: firstHollow };
    last = target.x;
  }
  return { stops, hitAt: null, firstGatherHollow: firstHollow };
}

const ROADS = [
  { id: 1 as const, name: "均步之路", desc: "照自己的步子走，步子越迈越碎，逼近某处，在那里歇一夜，再接着走。" },
  { id: 2 as const, name: "缝隙之路", desc: "专挑城与城之间走：只在城群越聚越密、密到化成一点的地方歇脚。" },
  { id: 3 as const, name: "自撒路标", desc: "在下面的大地上点几下，撒下你自己的路标。路会顺着它们走下去。" },
];

function verdict(road: 1 | 2 | 3, land: Land, r: RoadResult, marks: number): string {
  if (road === 3 && marks === 0) return "先在大地上点几下，撒下路标。";
  if (r.hitAt !== null) {
    if (road === 2) return "宿城：同样只走缝隙。可在这片大地上，那道缝隙本身就是一座城。";
    if (road === 3 && land === "yi" && r.firstGatherHollow != null) return "宿城：第一处汇聚是雾，但路不能停；往前走，下一处汇聚便是城。";
    if (land === "jia") return "宿城：这条路遇上了一座城。不过，遇城的路不稀奇——要问的是，有没有一条路能一座城也不遇。";
    return "宿城：这条路在某一夜宿进了一座城。";
  }
  if (road === 2) return "一城未遇：甲地的缝隙全是雾。存在这样一条路，所以甲地不是马洛。";
  return "这条路的汇聚处是雾，没有遇城。在甲地，这样的路是可能的。";
}

function Panel({ land, title, sub, road, result, t, marks, onMark, done, interactive }: {
  land: Land; title: string; sub: string; road: 1 | 2 | 3; result: RoadResult; t: number; marks: number[]; onMark: (x: number) => void; done: boolean; interactive: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const upd = () => setK(Math.max(0.5, Math.min(1, el.clientWidth / 760)));
    upd();
    const ro = new ResizeObserver(upd); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const shown = result.stops.slice(0, Math.min(t, result.stops.length));
  const cur = shown.length ? shown[shown.length - 1] : null;
  const hitShown = result.hitAt !== null && t > result.hitAt;
  const hitX = result.hitAt !== null ? result.stops[result.hitAt].x : 0;
  const finished = done || t >= result.stops.length;
  const LINE = 70;

  return (
    <div className="rounded-[3px] border px-4 sm:px-6 pt-4 pb-5" style={{ borderColor: "var(--line)", background: "var(--card)" }}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h4 className="head text-[1.125rem] sm:text-[1.25rem]">{title}</h4>
        <span className="text-[0.875rem] sm:text-[0.9375rem]" style={{ color: "var(--mute)" }}>{sub}</span>
      </div>

      <div
        ref={ref}
        className="relative mt-3 select-none"
        style={{ height: 116, cursor: interactive ? "crosshair" : "default", touchAction: "manipulation" }}
        onClick={(e) => {
          if (!interactive || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          const x = ((e.clientX - r.left) / r.width) * 100;
          onMark(Math.min(95, Math.max(4, x)));
        }}
        role={interactive ? "button" : undefined}
        aria-label={interactive ? "在大地上点按以撒下路标" : `${title}的大地`}
      >
        {/* 地平线 */}
        <div className="absolute left-0 right-0" style={{ top: LINE, height: 1.5, background: "var(--ink)", opacity: 0.55 }} />
        {/* 山顶之雾 */}
        <div className="absolute top-0 bottom-0 right-0 w-[9%] pointer-events-none" style={{ background: "linear-gradient(90deg, transparent, var(--card) 70%)", zIndex: 3 }} />
        <div className="absolute right-0 top-0 text-[0.8125rem] head" style={{ color: "var(--amber)", zIndex: 4 }}>山顶 →</div>
        <div className="absolute left-0 bottom-0 text-[0.8125rem]" style={{ color: "var(--mute)" }}>山脚</div>

        {/* 城 */}
        {CITIES.map((c, i) => (
          <div key={i} className="absolute" style={{ left: `${c.x}%`, top: LINE - c.size * k - 1, transform: "translateX(-50%)", color: "var(--acc)", opacity: 0.92 }}>
            <CityGlyph size={Math.max(6, c.size * k)} />
          </div>
        ))}
        {/* 缝隙 */}
        {SEAM_PTS.map((s, i) =>
          SEAM_IS_CITY[land][i] ? (
            <div key={i} className="absolute" style={{ left: `${s.x}%`, top: LINE - s.size * k - 3, transform: "translateX(-50%)", color: "var(--amber)" }}>
              <CityGlyph size={Math.max(8, s.size * k)} double />
            </div>
          ) : (
            <div key={i} className="absolute" style={{ left: `${s.x}%`, top: LINE - s.size * 0.5 * k, transform: "translate(-50%,-50%)" }}>
              <div style={{ width: Math.max(7, s.size * 0.85 * k), height: Math.max(7, s.size * 0.85 * k), borderRadius: 99, border: "1.5px dashed var(--mute)", opacity: 0.9 }} />
            </div>
          )
        )}

        {/* 路标 */}
        {road === 3 &&
          marks.map((m, i) => (
            <div key={i} className="absolute" style={{ left: `${m}%`, top: LINE + 22, transform: "translateX(-1px)" }}>
              <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><path d="M1 14V1h8L6 4.5 9 8H1" fill="var(--acc2)" stroke="var(--acc2)" strokeWidth="1" strokeLinejoin="round" /></svg>
            </div>
          ))}

        {/* 歇脚处 */}
        {shown.map((s, i) => (
          <div key={i} className="absolute" style={{ left: `${s.x}%`, top: LINE + 5, transform: "translateX(-50%)" }}>
            {s.gather ? (
              <div style={{ width: 11, height: 11, borderRadius: 99, border: "2px solid var(--amber)", marginTop: -1 }} />
            ) : (
              <div style={{ width: 2, height: 9, background: "var(--amber)", borderRadius: 1 }} />
            )}
          </div>
        ))}
        {/* 行人之灯 */}
        {cur && !finished && (
          <div className="absolute" style={{ left: `${cur.x}%`, top: LINE + 3, transform: "translateX(-50%)", transition: "left .16s linear", zIndex: 5 }}>
            <div style={{ width: 9, height: 9, borderRadius: 99, background: "var(--amber)", boxShadow: "0 0 0 4px color-mix(in srgb, var(--amber) 25%, transparent)" }} />
          </div>
        )}
        {/* 宿城 */}
        {hitShown && (
          <>
            <div className="absolute pointer-events-none" style={{ left: `${hitX}%`, top: LINE - 9, zIndex: 4 }}>
              <div className="pulse" style={{ position: "absolute", width: 30, height: 30, borderRadius: 99, border: "2px solid var(--amber)" }} />
            </div>
            <div
              className="absolute stamp head text-[0.875rem] leading-none px-1.5 py-1 border-2 rounded-[2px]"
              style={{ left: `min(calc(${hitX}% - 18px), calc(100% - 48px))`, top: 2, color: "var(--acc)", borderColor: "var(--acc)", zIndex: 6, background: "var(--card)" }}
            >
              宿城
            </div>
          </>
        )}
      </div>

      <p className="mt-2 text-[1rem] leading-[1.8] min-h-[3.6em]" aria-live="polite" style={{ color: finished ? "var(--ink)" : "var(--mute)" }}>
        {finished || (road === 3 && marks.length === 0) ? verdict(road, land, result, marks.length) : t === 0 ? "提灯出发，看这条路会不会宿进一座城。" : "行路中……"}
      </p>
    </div>
  );
}

export default function RoadGame() {
  const [road, setRoad] = useState<1 | 2 | 3>(2);
  const [marks, setMarks] = useState<number[]>([]);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  const rj = useMemo(() => buildRoad(road, "jia", marks), [road, marks]);
  const ry = useMemo(() => buildRoad(road, "yi", marks), [road, marks]);
  const total = Math.max(rj.stops.length, ry.stops.length);

  useEffect(() => {
    if (!running) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setT(total); setRunning(false); setDone(true); return; }
    if (t >= total) { setRunning(false); setDone(true); return; }
    const id = window.setTimeout(() => setT((v) => v + 1), t < 3 ? 320 : 200);
    return () => window.clearTimeout(id);
  }, [running, t, total]);

  // 初始状态：直接把“缝隙之路”的结果摊开，页面不依赖动画也读得懂
  useEffect(() => { setT(999); setDone(true); }, []);

  const go = () => { if (road === 3 && marks.length === 0) return; setT(0); setDone(false); setRunning(true); };
  const pick = (id: 1 | 2 | 3) => { setRoad(id); setT(0); setDone(false); setRunning(false); };

  const bothDone = done && !(road === 3 && marks.length === 0);

  return (
    <div>
      <div className="grid sm:grid-cols-3 gap-3" role="radiogroup" aria-label="选一条路">
        {ROADS.map((r) => {
          const on = road === r.id;
          return (
            <button
              key={r.id}
              role="radio"
              aria-checked={on}
              onClick={() => pick(r.id)}
              className="relative text-left rounded-[3px] border px-4 py-3 transition-colors"
              style={{ borderColor: on ? "var(--acc)" : "var(--line)", background: on ? "color-mix(in srgb, var(--acc) 9%, var(--card))" : "var(--card)" }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="head text-[1.0625rem]" style={{ color: on ? "var(--acc)" : "var(--ink)" }}>路引 · {r.name}</span>
                {on && <span className="head text-[0.75rem] border px-1 leading-tight rounded-[2px]" style={{ color: "var(--acc)", borderColor: "var(--acc)" }}>已选</span>}
              </div>
              <p className="mt-1.5 text-[0.9375rem] leading-[1.75]" style={{ color: "var(--mute)" }}>{r.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className="btn-seal solid" onClick={go} disabled={running || (road === 3 && marks.length === 0)}>提灯出发</button>
        {road === 3 && (
          <button className="btn-seal" onClick={() => { setMarks([]); setT(0); setDone(false); }} disabled={running || marks.length === 0}>
            收回路标
          </button>
        )}
        <span className="text-[0.9375rem]" style={{ color: "var(--mute)" }}>
          {road === 3 ? `已撒 ${marks.length} 枚路标；点下方任一片大地即可再撒。` : "两片大地上，走的是同一条路。"}
        </span>
      </div>

      <div className="mt-5 grid gap-4">
        <Panel land="jia" title="甲地" sub="最小的“城上之城”脚下" road={road} result={rj} t={t} marks={marks} done={done && t >= rj.stops.length} interactive={road === 3 && !running}
          onMark={(x) => { setMarks((m) => (m.length >= 8 ? m : [...m, x])); setT(0); setDone(false); }} />
        <Panel land="yi" title="乙地" sub="马洛之城脚下" road={road} result={ry} t={t} marks={marks} done={done && t >= ry.stops.length} interactive={road === 3 && !running}
          onMark={(x) => { setMarks((m) => (m.length >= 8 ? m : [...m, x])); setT(0); setDone(false); }} />
      </div>

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.875rem] sm:text-[0.9375rem]" style={{ color: "var(--mute)" }}>
        <span className="flex items-center gap-1.5"><span style={{ color: "var(--acc)" }}><CityGlyph size={14} /></span>不可达之城</span>
        <span className="flex items-center gap-1.5"><span style={{ color: "var(--amber)" }}><CityGlyph size={14} double /></span>恰好落在缝隙上的城</span>
        <span className="flex items-center gap-1.5"><span style={{ width: 12, height: 12, borderRadius: 99, border: "1.5px dashed var(--mute)", display: "inline-block" }} />缝隙（城群汇聚处，只有雾）</span>
        <span className="flex items-center gap-1.5"><span style={{ width: 2, height: 10, background: "var(--amber)", display: "inline-block" }} />歇脚处</span>
        <span className="flex items-center gap-1.5"><span style={{ width: 10, height: 10, borderRadius: 99, border: "2px solid var(--amber)", display: "inline-block" }} />汇聚处（必须歇脚）</span>
      </div>

      {bothDone && road === 2 && (
        <p className="mt-5 text-[1.0625rem] leading-[1.9] max-w-[42rem] border-l-2 pl-4" style={{ borderColor: "var(--amber)" }}>
          同一条“缝隙之路”：在甲地一城未遇，在乙地却宿进了城。甲地有路可以绕开所有的城；乙地没有——不只是这一条，<span className="dot">任何</span>一条不停、不装作没路过的路，都绕不开。
        </p>
      )}
    </div>
  );
}
