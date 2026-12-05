import { useEffect, useRef, useState } from "react";
import { radar } from "../content/paper";
import { Figure } from "./Figure";

type LayerKey = "blind" | "rational";
const CX = 230;
const CY = 200;
const R = 124;
const MAX = 4;
const N = radar.axes.length;

const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / N;
const pt = (i: number, v: number): [number, number] => [
  CX + Math.cos(angle(i)) * R * (v / MAX),
  CY + Math.sin(angle(i)) * R * (v / MAX),
];
const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).join(",")).join(" ");

export function FigRadar() {
  const [layer, setLayer] = useState<LayerKey>("blind");
  const [vals, setVals] = useState(() => ({
    p: radar.layers.blind.patriot,
    i: radar.layers.blind.individual,
  }));
  const valsRef = useRef(vals);
  valsRef.current = vals;

  useEffect(() => {
    const to = radar.layers[layer];
    const from = valsRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVals({ p: to.patriot, i: to.individual });
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const e = Math.min(1, (now - t0) / 650);
      const k = 1 - Math.pow(1 - e, 3);
      setVals({
        p: from.p.map((v, i) => v + (to.patriot[i] - v) * k),
        i: from.i.map((v, i) => v + (to.individual[i] - v) * k),
      });
      if (e < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [layer]);

  return (
    <Figure
      no="图 3"
      title="层内比较：六项认知维度"
      en="Within-layer comparison across six cognitive dimensions"
      note="层内相对值的序数示意（0–4），表达的是同一层内两侧的比较秩序，不是实测分数，也不作跨层比较。"
    >
      <div className="mb-3 flex justify-center gap-2" role="tablist" aria-label="选择比较层">
        {(Object.keys(radar.layers) as LayerKey[]).map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={layer === k}
            aria-pressed={layer === k}
            className="chip sans"
            onClick={() => setLayer(k)}
          >
            {radar.layers[k].label}
          </button>
        ))}
      </div>

      <svg
        viewBox="0 0 460 400"
        className="mx-auto block h-auto w-full max-w-[520px]"
        role="img"
        aria-label={`${radar.layers[layer].label}：爱国主义侧与个人主义侧在六项认知维度上的层内比较`}
      >
        {[1, 2, 3, 4].map((r) => (
          <polygon
            key={r}
            points={Array.from({ length: N }, (_, i) => pt(i, r).join(",")).join(" ")}
            fill="none"
            stroke="var(--rule)"
            strokeWidth={r === MAX ? 1.2 : 0.8}
          />
        ))}
        {radar.axes.map((a, i) => {
          const [x, y] = pt(i, MAX);
          const [lx, ly] = pt(i, MAX + 0.46);
          const c = Math.cos(angle(i));
          const s = Math.sin(angle(i));
          return (
            <g key={a}>
              <line x1={CX} y1={CY} x2={x} y2={y} stroke="var(--rule)" strokeWidth={0.8} />
              <text
                x={lx}
                y={ly + (s > 0.4 ? 8 : s < -0.4 ? -2 : 4)}
                textAnchor={c > 0.3 ? "start" : c < -0.3 ? "end" : "middle"}
                fontSize="13"
                letterSpacing="0.06em"
                fill="var(--ink-soft)"
                style={{ fontFamily: "var(--font-cjk-sans)" }}
              >
                {a}
              </text>
            </g>
          );
        })}

        <polygon
          points={poly(vals.i)}
          fill="var(--blue)"
          fillOpacity={0.16}
          stroke="var(--blue)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        <polygon
          points={poly(vals.p)}
          fill="var(--vermillion)"
          fillOpacity={0.2}
          stroke="var(--vermillion)"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
        {vals.i.map((v, i) => {
          const [x, y] = pt(i, v);
          return <circle key={`i${i}`} cx={x} cy={y} r={3} fill="var(--blue)" />;
        })}
        {vals.p.map((v, i) => {
          const [x, y] = pt(i, v);
          return <circle key={`p${i}`} cx={x} cy={y} r={3} fill="var(--vermillion)" />;
        })}
      </svg>

      <div className="sans mt-2 flex justify-center gap-6 text-[12.5px] tracking-[0.14em]">
        <span className="inline-flex items-center gap-2 text-[var(--vermillion)]">
          <span className="inline-block h-[3px] w-5 bg-[var(--vermillion)]" />
          {layer === "blind" ? "盲目爱国主义" : "理性爱国主义"}
        </span>
        <span className="inline-flex items-center gap-2 text-[var(--blue)]">
          <span className="inline-block h-[3px] w-5 bg-[var(--blue)]" />
          {layer === "blind" ? "盲目个人主义" : "理性个人主义"}
        </span>
      </div>
    </Figure>
  );
}
