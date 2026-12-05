import { useEffect, useMemo, useRef, useState } from "react";
import { Figure } from "./Figure";

const N = 300;
const LABELS = ["经济", "历史", "文化", "制度", "国际"];
const PRESETS = [
  { label: "低认同", v: 10 },
  { label: "中认同", v: 52 },
  { label: "高认同", v: 92 },
];

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = r();
  while (v === 0) v = r();
  return Math.max(-2.1, Math.min(2.1, Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)));
}
function hexRgb(h: string): [number, number, number] {
  let s = h.trim().replace("#", "");
  if (s.length === 3) s = s.split("").map((c) => c + c).join("");
  const n = parseInt(s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** 由缩放系数解析计算：有效维度（参与比）与方差保留率 */
function metrics(level: number) {
  const k = level / 100;
  const sx = 1 - 0.25 * k;
  const sy = Math.pow(1 - k, 1.25) * 0.98 + 0.03;
  const sz = Math.pow(1 - k, 1.5) * 0.98 + 0.025;
  const l = [sx * sx, sy * sy, sz * sz];
  const sum = l[0] + l[1] + l[2];
  const sq = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
  return { dim: (sum * sum) / sq, keep: (sum / 3) * 100, sx, sy, sz };
}

export function FigCompress() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [level, setLevel] = useState(14);
  const target = useRef(14);
  const cur = useRef(14);
  const redraw = useRef<(() => void) | null>(null);

  const m = useMemo(() => metrics(level), [level]);

  const pts = useMemo(() => {
    const r = mulberry32(20260);
    return Array.from({ length: N }, (_, i) => ({
      u: gauss(r),
      v: gauss(r),
      w: gauss(r),
      k: i % 5,
      s: 0.85 + r() * 1.3,
    }));
  }, []);

  useEffect(() => {
    target.current = level;
    redraw.current?.();
  }, [level]);

  useEffect(() => {
    const cvs = canvas.current;
    const box = wrap.current;
    if (!cvs || !box) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 600;
    let h = 300;
    let raf = 0;
    let visible = false;
    let frame = 0;
    let colors = readColors();

    function readColors() {
      const cs = getComputedStyle(document.documentElement);
      const get = (n: string) => hexRgb(cs.getPropertyValue(n) || "#888");
      return {
        pg: [1, 2, 3, 4, 5].map((i) => get(`--pg${i}`)),
        narr: get("--vermillion"),
        faint: cs.getPropertyValue("--ink-faint").trim() || "#888",
        rule: cs.getPropertyValue("--rule-strong").trim() || "#aaa",
      };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = box!.clientWidth;
      h = Math.round(Math.min(300, Math.max(236, w * 0.44)));
      cvs!.style.height = `${h}px`;
      cvs!.width = Math.round(w * dpr);
      cvs!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    }

    function draw(time: number) {
      if (reduced) cur.current = target.current;
      else {
        cur.current += (target.current - cur.current) * 0.08;
        if (Math.abs(target.current - cur.current) < 0.02) cur.current = target.current;
      }
      if (frame++ % 30 === 0) colors = readColors();
      const k = cur.current / 100;
      const { sx, sy, sz } = metrics(cur.current);
      const R = Math.min(w * 0.2, h * 0.205);
      const cx = w / 2;
      const cy = h / 2 + 4;
      const theta = reduced ? 0.55 : 0.5 + Math.sin(time * 0.00035) * 0.55;
      const tilt = 0.3;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const cT = Math.cos(tilt);
      const sT = Math.sin(tilt);
      const mix = Math.pow(k, 0.9);

      ctx!.clearRect(0, 0, w, h);

      // 叙事轴
      if (k > 0.2) {
        ctx!.save();
        ctx!.globalAlpha = Math.min(0.9, (k - 0.2) * 1.3);
        ctx!.strokeStyle = `rgb(${colors.narr.join(",")})`;
        ctx!.setLineDash([4, 5]);
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(cx - R * 3.1, cy);
        ctx!.lineTo(cx + R * 3.1, cy);
        ctx!.stroke();
        ctx!.restore();
        if (k > 0.55) {
          ctx!.save();
          ctx!.globalAlpha = Math.min(1, (k - 0.55) * 3);
          ctx!.fillStyle = `rgb(${colors.narr.join(",")})`;
          ctx!.font = "12px NotoSansSC-Sub, 'PingFang SC', sans-serif";
          ctx!.textAlign = "right";
          ctx!.fillText("单一叙事轴", cx + R * 3.1, cy - 12);
          ctx!.restore();
        }
      }

      const proj = pts.map((p) => {
        const X = p.u * sx * R;
        const Y = p.v * sy * R;
        const Z = p.w * sz * R;
        const X1 = X * ct + Z * st;
        const Z1 = -X * st + Z * ct;
        const Y2 = Y * cT - Z1 * sT;
        const Z2 = Y * sT + Z1 * cT;
        const persp = 1 / (1 - Z2 / (R * 6));
        return { x: cx + X1 * persp, y: cy + Y2 * persp, z: Z2, p, persp };
      });
      proj.sort((a, b) => a.z - b.z);

      for (const q of proj) {
        const base = colors.pg[q.p.k];
        const c = base.map((v, i) => Math.round(v + (colors.narr[i] - v) * mix));
        const depth = 0.5 + 0.5 * Math.max(-1, Math.min(1, q.z / (R * 2.2)));
        ctx!.globalAlpha = 0.5 + depth * 0.42;
        ctx!.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        ctx!.beginPath();
        ctx!.arc(q.x, q.y, Math.max(1.1, 2.1 * q.p.s * q.persp * (0.8 + depth * 0.35)), 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.globalAlpha = 1;
    }

    function loop(t: number) {
      draw(t);
      raf = requestAnimationFrame(loop);
    }

    redraw.current = () => draw(performance.now());

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visible && !reduced) raf = requestAnimationFrame(loop);
        else if (visible) draw(performance.now());
      },
      { threshold: 0.05 },
    );
    io.observe(box);
    const ro = new ResizeObserver(resize);
    ro.observe(box);
    const mo = new MutationObserver(() => {
      colors = readColors();
      if (!visible || reduced) draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    resize();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      redraw.current = null;
    };
  }, [pts]);

  return (
    <Figure
      no="图 2"
      title="认知压缩模拟"
      en="Dimensional collapse under rising identity intensity"
      note="示意模拟：300 个点代表复杂现实中的信息，五种颜色代表五类变量。拖动滑块提高国家认同强度，各维度被依次压缩并并入同一条叙事轴。有效维度数 D 与方差保留率由模型参数解析计算，不是实测数据。"
    >
      <div ref={wrap} className="w-full">
        <canvas
          ref={canvas}
          className="block w-full"
          role="img"
          aria-label={`认知压缩模拟：当前认同强度 ${level}%，有效维度 ${m.dim.toFixed(2)}`}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
        {LABELS.map((l, i) => (
          <span key={l} className="sans inline-flex items-center gap-1.5 text-[11.5px] tracking-[0.12em] text-[var(--ink-soft)]">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: `var(--pg${i + 1})` }}
            />
            {l}
          </span>
        ))}
      </div>

      <div className="mx-auto mt-6 max-w-xl">
        <div className="sans mb-1 flex items-baseline justify-between text-[12px] tracking-[0.14em] text-[var(--ink-soft)]">
          <label htmlFor="identity-range">国家认同强度（A · S · G）</label>
          <span className="latin text-[18px] italic text-[var(--vermillion)]">{level}%</span>
        </div>
        <input
          id="identity-range"
          className="range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
        />
        <div className="mt-2 flex justify-center gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="chip sans"
              aria-pressed={Math.abs(level - p.v) < 1}
              onClick={() => setLevel(p.v)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3 border-t border-[var(--rule)] pt-5 text-center">
        <div>
          <div className="latin text-[2.1rem] italic leading-none text-[var(--ink)]">
            {m.dim.toFixed(2)}
          </div>
          <div className="sans mt-1.5 text-[11.5px] tracking-[0.16em] text-[var(--ink-faint)]">
            有效维度 D（满值 3.00）
          </div>
        </div>
        <div>
          <div className="latin text-[2.1rem] italic leading-none text-[var(--vermillion)]">
            {m.keep.toFixed(0)}%
          </div>
          <div className="sans mt-1.5 text-[11.5px] tracking-[0.16em] text-[var(--ink-faint)]">
            方差保留率
          </div>
        </div>
      </div>
    </Figure>
  );
}
