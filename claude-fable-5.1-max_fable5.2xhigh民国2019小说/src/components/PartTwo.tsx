import { useEffect, useRef } from "react";
import { part2Lead, part2Title } from "../content/part2";
import { chapters, PART1_COUNT } from "../content/story";
import { jumpTo, prefersReducedMotion } from "../lib/depth";

/* 固定种子的伪随机：每次渲染刻出来的砖都一样 */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const C = 300; // 画心
const N = 13; // 砖圈数
const R0 = 430; // 最外一圈（超出画框，四角也铺满）
const K = 0.79; // 每往上一圈缩多少
const J = 26; // 每圈砖数
const LIGHT = (-52 * Math.PI) / 180; // 井口的光打在井壁的哪一侧

const pt = (r: number, a: number) => `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`;

/** 从井底往上看：一圈圈砖收向一小片朱红的天。全部用代码“刻”出来 */
function Shaft() {
  const rand = rng(1919);
  const radii = Array.from({ length: N + 1 }, (_, i) => R0 * Math.pow(K, i));
  const bricks: { d: string; o: number }[] = [];
  const joints: { d: string; w: number }[] = [];
  for (let i = 0; i < N; i++) {
    const ro = radii[i];
    const ri = radii[i + 1];
    const off = (i % 2) * (Math.PI / J);
    const depthK = i / (N - 1); // 越靠近井口越亮
    for (let j = 0; j < J; j++) {
      const a0 = off + (j * 2 * Math.PI) / J;
      const a1 = off + ((j + 1) * 2 * Math.PI) / J;
      const mid = (a0 + a1) / 2;
      joints.push({ d: `M${pt(ri, a0)}L${pt(ro, a0)}`, w: Math.max(0.9, ro * 0.011) });
      const lit = Math.max(0, Math.cos(mid - LIGHT));
      const o = lit * lit * (0.18 + 0.78 * depthK) * (0.55 + 0.45 * rand());
      if (o > 0.06 || rand() > 0.9) {
        bricks.push({
          d: `M${pt(ro, a0)}A${ro.toFixed(1)} ${ro.toFixed(1)} 0 0 1 ${pt(ro, a1)}L${pt(ri, a1)}A${ri.toFixed(1)} ${ri.toFixed(1)} 0 0 0 ${pt(ri, a0)}Z`,
          o: Math.max(o, 0.07),
        });
      }
    }
  }
  // 铁梯：沿井壁一直通到井口
  const la = (101 * Math.PI) / 180;
  const half = (3.6 * Math.PI) / 180;
  const rungs: { d: string; w: number }[] = [];
  for (let i = 0; i < N; i++) {
    for (let q = 0; q < 3; q++) {
      const r = radii[i] * Math.pow(K, q / 3);
      rungs.push({ d: `M${pt(r, la - half)}L${pt(r, la + half)}`, w: Math.max(1, r * 0.012) });
    }
  }
  const rTop = radii[N] * 1.1;
  // 一串没有灯罩的灯泡，绕着井壁盘上去
  const bulbs = Array.from({ length: 16 }, (_, m) => {
    const r = R0 * Math.pow(K, m * 0.72 + 1.1);
    const a = ((205 + m * 31) * Math.PI) / 180;
    return { x: C + r * Math.cos(a), y: C + r * Math.sin(a), r: Math.max(1.6, r * 0.036) };
  });
  // 梯子上有一个人正往上蹬
  const cr = radii[6] * 0.93;
  const cx = C + cr * Math.cos(la);
  const cy = C + cr * Math.sin(la);
  const cs = cr * 0.05;
  return (
    <svg viewBox="0 0 600 600" role="img" aria-label="图版：从井底往上看，一圈圈青砖收向井口一小片朱红的天，铁梯上有人正往上爬">
      <defs>
        <filter id="shaft-cut" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="11" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" />
        </filter>
        <radialGradient id="shaft-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#efe6d3" stopOpacity="0.55" />
          <stop offset="0.22" stopColor="#efe6d3" stopOpacity="0.1" />
          <stop offset="0.6" stopColor="#efe6d3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="600" height="600" fill="#17130f" />
      <g className="shaft-rings" filter="url(#shaft-cut)">
        <rect x="-200" y="-200" width="1000" height="1000" fill="#17130f" />
        {bricks.map((b, i) => (
          <path key={i} d={b.d} fill="#efe6d3" opacity={b.o.toFixed(2)} />
        ))}
        <g style={{ mixBlendMode: "difference" }} stroke="#d9d0bd" fill="none">
          {radii.map((r, i) => (
            <circle key={i} cx={C} cy={C} r={r.toFixed(1)} strokeWidth={Math.max(0.9, r * 0.011).toFixed(2)} />
          ))}
          {joints.map((j, i) => (
            <path key={i} d={j.d} strokeWidth={j.w.toFixed(2)} />
          ))}
        </g>
        <circle cx={C} cy={C} r="300" fill="url(#shaft-glow)" />
        <g stroke="#efe6d3" fill="none" strokeLinecap="round">
          <path d={`M${pt(R0, la - half)}L${pt(rTop, la - half * 0.6)}`} strokeWidth="2.6" />
          <path d={`M${pt(R0, la + half)}L${pt(rTop, la + half * 0.6)}`} strokeWidth="2.6" />
          {rungs.map((r, i) => (
            <path key={i} d={r.d} strokeWidth={r.w.toFixed(2)} />
          ))}
        </g>
        <path
          d={`M${bulbs.map((b) => `${b.x.toFixed(1)} ${b.y.toFixed(1)}`).join("L")}`}
          stroke="#efe6d3"
          strokeWidth="1"
          fill="none"
          opacity="0.5"
        />
        {bulbs.map((b, i) => (
          <circle key={i} cx={b.x.toFixed(1)} cy={b.y.toFixed(1)} r={b.r.toFixed(1)} fill="#f7efd9" />
        ))}
        <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(11) scale(${cs.toFixed(2)})`} fill="#efe6d3">
          <path d="M-1.5 -1Q0 -2.2 1.5 -1L2.1 3Q0 3.9 -2.1 3Z" />
          <circle cx="0" cy="-2.5" r="1.15" />
          <path d="M-1.5 -0.8L-2.6 -3.4M1.5 -0.8L2.6 -3.4M-1.2 3L-2 5.6M1.2 3L2 5.6" stroke="#efe6d3" strokeWidth="0.8" strokeLinecap="round" />
        </g>
        <circle cx={C} cy={C} r={(radii[N] * 1.02).toFixed(1)} fill="#c0392b" />
      </g>
    </svg>
  );
}

/** 下卷扉页：井底。往下滚，就是往上爬 */
export function PartTwo() {
  const ref = useRef<HTMLElement>(null);
  const part2 = chapters.slice(PART1_COUNT);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (r.bottom < -200 || r.top > vh + 200) return;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="part2" ref={ref} className="part2" aria-labelledby="part2-title">
      <div className="part2-inner">
        <div className="part2-plate">
          <Shaft />
        </div>
        <div className="part2-text">
          <div className="part2-kicker">井底 · −50 m</div>
          <h2 id="part2-title" className="part2-title">
            <span className="part2-vol">下卷</span>
            {part2Title}
          </h2>
          <p className="part2-lead">
            {part2Lead.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </p>
          <nav aria-label="下卷目录">
            <div className="ladder-cap">↑ 地面 · 0 m</div>
            <ol className="ladder">
              {part2.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => jumpTo(c.id)}>
                    <span className="l-num">{c.num}</span>
                    <span className="l-title">{c.title}</span>
                    <span className="l-depth">−{c.depth} m</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="ladder-cap">井底 · −50 m · 你在这里</div>
          </nav>
        </div>
      </div>
    </section>
  );
}
