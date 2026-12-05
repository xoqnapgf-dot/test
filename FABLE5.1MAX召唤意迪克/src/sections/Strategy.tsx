import { useMemo, useState } from "react";
import Section, { Callout, Prose } from "../components/Section";
import { STRATEGIES, type Strategy as S } from "../data/content";

const DIMS: { key: keyof S["scores"]; label: string; goodHigh: boolean }[] = [
  { key: "gain", label: "期望收益", goodHigh: true },
  { key: "exposure", label: "暴露概率", goodHigh: false },
  { key: "casualty", label: "群体伤亡", goodHigh: false },
  { key: "survival", label: "你的长期存活", goodHigh: true },
  { key: "reversible", label: "可逆性", goodHigh: true },
];

const TONE: Record<S["tone"], string> = {
  danger: "border-blood-2/60",
  warn: "border-blood-2/30",
  best: "border-pupil/80 bg-pupil/[0.05]",
  good: "border-pupil/35",
  neutral: "hairline",
};

function Card({ s, idx }: { s: S; idx: number }) {
  return (
    <article className={`flex flex-col border p-5 md:p-6 ${TONE[s.tone]}`} data-reveal>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mono text-mute text-[0.66rem]">{String.fromCharCode(65 + idx)}</div>
          <h3 className="serif text-bone mt-1 text-[1.25rem]">{s.name}</h3>
          <p className="text-mute mt-1 text-[0.82rem]">{s.tagline}</p>
        </div>
        {s.tone === "best" && <span className="mono border-pupil/60 text-pupil border px-2 py-[2px] text-[0.6rem]">推荐</span>}
      </div>
      <div className="mt-5 space-y-2">
        {DIMS.map((d) => {
          const v = s.scores[d.key];
          const bad = d.goodHigh ? v <= 3 : v >= 7;
          const good = d.goodHigh ? v >= 7 : v <= 3;
          const color = good ? "bg-pupil" : bad ? "bg-blood-2" : "bg-bone/50";
          return (
            <div key={d.key} className="grid grid-cols-[6.5em_1fr_1.6em] items-center gap-2">
              <span className="text-mute text-[0.74rem]">{d.label}</span>
              <span className="bg-bone/10 block h-[4px] overflow-hidden">
                <span className={`block h-full ${color}`} style={{ width: `${v * 10}%` }} />
              </span>
              <span className="mono tabular text-bone-2 text-right text-[0.7rem]">{v}</span>
            </div>
          );
        })}
      </div>
      <p className="text-bone-2 mt-5 text-[0.9rem] leading-[1.8]">
        <span className="text-mute">最可能的结局 — </span>
        {s.ending}
      </p>
      <p className="serif text-bone mt-auto pt-4 text-[0.98rem]">{s.verdict}</p>
    </article>
  );
}

function RiskCalculator() {
  const [p, setP] = useState(2); // percent
  const [n, setN] = useState(20);
  const prob = p / 100;
  const cum = 1 - Math.pow(1 - prob, n);
  const nFor = (q: number) => Math.ceil(Math.log(1 - q) / Math.log(1 - prob));

  const curve = useMemo(() => {
    const W = 560;
    const H = 220;
    const pad = { l: 40, r: 14, t: 14, b: 30 };
    const x = (k: number) => pad.l + ((k - 1) / 99) * (W - pad.l - pad.r);
    const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
    let d = "";
    for (let k = 1; k <= 100; k++) {
      const v = 1 - Math.pow(1 - prob, k);
      d += `${k === 1 ? "M" : "L"}${x(k).toFixed(1)},${y(v).toFixed(1)} `;
    }
    return { W, H, pad, x, y, d };
  }, [prob]);

  const pct = (v: number, min: number, max: number) => `${((v - min) / (max - min)) * 100}%`;

  return (
    <div className="hairline bg-ink-2 border" data-reveal>
      <div className="hairline flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4 md:px-7">
        <div className="kicker">累积风险计算器 · P(至少一次灾难) = 1 − (1 − p)ⁿ</div>
        <div className="mono text-mute text-[0.62rem]">拖动滑块</div>
      </div>
      <div className="grid gap-8 px-5 py-6 md:grid-cols-[1fr_1.2fr] md:px-7 md:py-8">
        <div className="space-y-7">
          <label className="block">
            <div className="flex items-baseline justify-between">
              <span className="text-bone-2 text-[0.9rem]">单次召唤的灾难概率 p</span>
              <span className="mono tabular text-pupil text-[0.95rem]">{p.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={15}
              step={0.1}
              value={p}
              onChange={(e) => setP(parseFloat(e.target.value))}
              className="slider mt-3"
              style={{ ["--pct" as string]: pct(p, 0.1, 15) }}
            />
            <div className="text-mute mt-2 text-[0.74rem] leading-[1.7]">
              「灾难」= 有人伤亡 / 被观测 / 它违反核心规则 / 你出现持续精神症状。文本里一次召唤就包含了前三项。
            </div>
          </label>
          <label className="block">
            <div className="flex items-baseline justify-between">
              <span className="text-bone-2 text-[0.9rem]">一生中召唤的次数 n</span>
              <span className="mono tabular text-pupil text-[0.95rem]">{n}</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={n}
              onChange={(e) => setN(parseInt(e.target.value, 10))}
              className="slider mt-3"
              style={{ ["--pct" as string]: pct(n, 1, 100) }}
            />
          </label>
          <div className="hairline border-t pt-6">
            <div className="text-mute text-[0.78rem]">至少发生一次灾难的概率</div>
            <div className={`serif tabular mt-1 text-[3rem] leading-none ${cum > 0.5 ? "text-blood-2" : cum > 0.2 ? "text-pupil-2" : "text-bone"}`}>
              {(cum * 100).toFixed(1)}%
            </div>
            <div className="mono text-mute mt-4 grid grid-cols-3 gap-2 text-[0.66rem]">
              <div>
                ≥10% 于
                <br />
                <span className="text-bone text-[0.85rem]">n = {nFor(0.1)}</span>
              </div>
              <div>
                ≥25% 于
                <br />
                <span className="text-bone text-[0.85rem]">n = {nFor(0.25)}</span>
              </div>
              <div>
                ≥50% 于
                <br />
                <span className="text-bone text-[0.85rem]">n = {nFor(0.5)}</span>
              </div>
            </div>
          </div>
        </div>
        <div>
          <svg viewBox={`0 0 ${curve.W} ${curve.H}`} className="h-auto w-full" role="img" aria-label="累积灾难概率随召唤次数上升的曲线">
            {[0.25, 0.5, 0.75, 1].map((v) => (
              <g key={v}>
                <line x1={curve.pad.l} x2={curve.W - curve.pad.r} y1={curve.y(v)} y2={curve.y(v)} stroke="rgba(233,227,215,0.07)" />
                <text x={curve.pad.l - 6} y={curve.y(v) + 4} textAnchor="end" fontSize="10" fill="#857d71" fontFamily="JetBrains Mono, Menlo, Consolas, monospace">
                  {Math.round(v * 100)}%
                </text>
              </g>
            ))}
            {[1, 25, 50, 75, 100].map((k) => (
              <text key={k} x={curve.x(k)} y={curve.H - 10} textAnchor="middle" fontSize="10" fill="#857d71" fontFamily="JetBrains Mono, Menlo, Consolas, monospace">
                {k}
              </text>
            ))}
            <path d={curve.d} fill="none" stroke="#d9b44a" strokeWidth="2" />
            <line x1={curve.x(n)} x2={curve.x(n)} y1={curve.pad.t} y2={curve.H - curve.pad.b} stroke="rgba(193,58,44,0.6)" strokeDasharray="3 4" />
            <circle cx={curve.x(n)} cy={curve.y(cum)} r="4.5" fill="#0a0908" stroke="#f1d67e" strokeWidth="2" />
          </svg>
          <p className="text-mute mt-3 text-[0.78rem] leading-[1.7]">
            横轴：召唤次数；纵轴：至少一次灾难的累积概率。曲线的形状说明了为什么「批量问、少召唤」不是风格偏好，而是算术。
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Strategy() {
  return (
    <Section
      id="strategy"
      n="06"
      kicker="五种策略，放在同一张表里比"
      title="短期收益最高的路线，长期存活率最低；而「不召唤」比其中两条都好"
      thesis="下面的评分是主观估计（0–10），依据是前四节的推演。它们不精确，但足够回答一个问题：在哪条路线上，你既能拿到大部分收益，又不会在四周内被识别？"
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {STRATEGIES.map((s, i) => (
          <Card key={s.key} s={s} idx={i} />
        ))}
        <div className="hairline text-bone-2 flex flex-col justify-center border border-dashed p-6 text-[0.9rem] leading-[1.85]" data-reveal>
          <div className="kicker mb-3">读表说明</div>
          <p>「暴露概率」与「群体伤亡」越低越好，其余越高越好。颜色只表示好坏方向，不表示精度。</p>
          <p className="mt-3">C 与 D 之间怎么选，取决于一个你现在还不知道的数：<strong className="text-bone">单次召唤的灾难概率 p</strong>。这正是第一次召唤应该测量的东西，见第七节。</p>
        </div>
      </div>

      <div className="mt-16">
        <RiskCalculator />
      </div>

      <Prose className="mt-12">
        <p>
          再加一条更朴素的规则：设一次召唤的期望增益为 g，灾难的损失为 L（≈ 你拥有的一切，包括自由）。当 <em>p × L &gt; g</em> 时就该停。
          随着你积累得越多，L 越大、g 的边际越小——这意味着<strong>越成功，越早该停</strong>。这与直觉相反，但与算术一致。
        </p>
      </Prose>

      <Callout label="为什么「不召唤」排在 A、B 前面">
        A 和 B 的共同点是让它<strong>行动</strong>。只要它行动，E03、E04、E07 三条特征就一定上场——光环、反射、走神——而这三条没有一条受你的指令控制。于是 A、B 的期望值里有一大块是负无穷：你自己的终结。什么都不做至少保住了基线。
      </Callout>
    </Section>
  );
}
