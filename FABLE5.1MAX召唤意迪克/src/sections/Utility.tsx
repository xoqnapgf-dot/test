import Section, { Callout, Prose } from "../components/Section";

function IncomeChart() {
  // schematic reproduction of the qualitative 2023 result; no units on y
  const W = 640;
  const H = 300;
  const pad = { l: 44, r: 20, t: 24, b: 44 };
  const xs = [15, 30, 60, 120, 240, 480]; // k USD, log-spaced
  const x = (k: number) => {
    const lo = Math.log(15);
    const hi = Math.log(480);
    return pad.l + ((Math.log(k) - lo) / (hi - lo)) * (W - pad.l - pad.r);
  };
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);

  const majority: [number, number][] = [
    [15, 0.3],
    [30, 0.4],
    [60, 0.5],
    [120, 0.6],
    [240, 0.71],
    [480, 0.84],
  ];
  const unhappy: [number, number][] = [
    [15, 0.06],
    [30, 0.15],
    [60, 0.24],
    [100, 0.3],
    [120, 0.305],
    [240, 0.31],
    [480, 0.31],
  ];
  const path = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(" ");

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="收入与情绪幸福感的示意曲线：多数人群持续上升，最不快乐的约两成在约 10 万美元处趋平">
      {/* grid */}
      {[0.2, 0.4, 0.6, 0.8].map((v) => (
        <line key={v} x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="rgba(233,227,215,0.07)" />
      ))}
      {xs.map((k) => (
        <g key={k}>
          <line x1={x(k)} x2={x(k)} y1={H - pad.b} y2={H - pad.b + 5} stroke="rgba(233,227,215,0.3)" />
          <text x={x(k)} y={H - pad.b + 20} textAnchor="middle" fontSize="11" fill="#857d71" fontFamily="JetBrains Mono, Menlo, Consolas, monospace">
            {k}k
          </text>
        </g>
      ))}
      <text x={W - pad.r} y={H - 8} textAnchor="end" fontSize="10" fill="#857d71" fontFamily="JetBrains Mono, Menlo, Consolas, monospace">
        家庭年收入（美元，对数轴）
      </text>
      <text x={pad.l - 6} y={pad.t + 6} textAnchor="end" fontSize="10" fill="#857d71" fontFamily="JetBrains Mono, Menlo, Consolas, monospace">
        幸福
      </text>
      {/* 100k marker */}
      <line x1={x(100)} x2={x(100)} y1={pad.t} y2={H - pad.b} stroke="rgba(193,58,44,0.6)" strokeDasharray="3 4" />
      <text x={x(100) + 6} y={pad.t + 12} fontSize="11" fill="#c13a2c" fontFamily="JetBrains Mono, Menlo, Consolas, monospace">
        ≈ $100k
      </text>
      {/* lines */}
      <path d={path(majority)} fill="none" stroke="#d9b44a" strokeWidth="2.2" />
      <path d={path(unhappy)} fill="none" stroke="#bdb5a7" strokeWidth="2" />
      <text x={x(480) - 4} y={y(0.84) - 10} textAnchor="end" fontSize="12" fill="#f1d67e">
        较快乐的多数（约 80%）：持续上升
      </text>
      <text x={x(480) - 4} y={y(0.31) - 10} textAnchor="end" fontSize="12" fill="#bdb5a7">
        最不快乐的约 20%：在 10 万美元后趋平
      </text>
    </svg>
  );
}

export default function Utility() {
  return (
    <Section
      id="utility"
      n="05"
      kicker="「利益」到底是什么"
      title="如果目标函数写错了，后面所有优化都是在精确地走向错误的地方"
      thesis="「利益最大化」四个字里，最不该跳过的是定义。绝大多数人会默认它等于「钱最大化」。而关于钱的边际效用，我们恰好有相当好的数据。"
    >
      <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div className="hairline bg-ink-2/50 border p-4 md:p-6" data-reveal>
          <div className="flex items-center justify-between">
            <div className="kicker">收入 × 情绪幸福感 · 示意</div>
            <div className="mono text-mute text-[0.62rem]">定性复现 · 纵轴无单位</div>
          </div>
          <div className="mt-4">
            <IncomeChart />
          </div>
        </div>
        <Prose>
          <p>
            2010 年 Kahneman 与 Deaton 发现情绪幸福感在年收入约 7.5 万美元处趋平；2021 年 Killingsworth 用经验采样数据发现没有平台。
            2023 年两人加上仲裁者 Mellers 做了一次「对抗性合作」，用 33,391 人的数据给出调和结论：<strong>平台只出现在最不快乐的约 20% 人群，位置约在 10 万美元</strong>；其余人群的幸福感随收入的<em>对数</em>继续上升。
          </p>
          <p>两个推论对本题至关重要：</p>
          <ul>
            <li>钱确实有用，但按对数增长：<strong>十倍的钱只多买一个台阶</strong>。从一千万到一亿，和从一百万到一千万，对幸福的贡献差不多。</li>
            <li>如果你的不快乐来自疾病、丧失、关系，钱救不了——<strong>而这恰恰是「那种存在」可能救得了的领域</strong>。</li>
          </ul>
        </Prose>
      </div>

      {/* objective */}
      <div className="mt-16 grid gap-6 md:grid-cols-[1fr_1fr]">
        <div className="hairline bg-ink-2 border p-6 md:p-8" data-reveal>
          <div className="kicker">本备忘录采用的目标函数</div>
          <p className="serif text-bone mt-5 text-[1.25rem] leading-[1.7] md:text-[1.4rem]">
            最大化 <span className="text-pupil-2">健康寿命 × 自主性 × 亲近之人的安全</span>
            <br />
            <span className="text-bone-2 text-[1rem] md:text-[1.1rem]">以财富为工具变量，而不是目标</span>
          </p>
          <div className="mono text-mute mt-6 text-[0.7rem] leading-[1.9]">
            约束条件：
            <br />
            暴露概率 → 0　　群体伤亡 = 0　　它的自主行动次数 → 0
          </div>
        </div>
        <div className="grid gap-6">
          <div className="hairline border p-6" data-reveal>
            <div className="kicker text-[0.64rem]">它能给、而钱买不到的</div>
            <ul className="text-bone-2 mt-3 space-y-2 text-[0.93rem] leading-[1.75]">
              <li>· 超出人类前沿的<strong className="text-bone">知识</strong>（医学、能源、材料）</li>
              <li>· <strong className="text-bone">预知</strong>——避开灾难性的错误决策</li>
              <li>· <strong className="text-bone">撤销</strong>——三分钟的回溯（但由它决定）</li>
            </ul>
          </div>
          <div className="border-blood-2/40 border p-6" data-reveal>
            <div className="kicker text-blood-2 text-[0.64rem]">它能给、但你不该拿的</div>
            <ul className="text-bone-2 mt-3 space-y-2 text-[0.93rem] leading-[1.75]">
              <li>· 武力（任何尺度）</li>
              <li>· 对你身体的改造（它造身体的材料是飞蛾和盲鱼）</li>
              <li>· 名声、威慑、统治——全部等于暴露</li>
            </ul>
          </div>
        </div>
      </div>

      <Callout label="「够了」必须在第一次召唤之前写下来">
        否则每一次成功都会把阈值往上推——这不是性格问题，是所有赌徒与所有创始人的共同机制。一个可操作的锚点：按 4% 法则，<strong>年支出 × 25</strong> 的可投资资产 ≈ 不再需要工作收入；再加上「健康问题清单清零」与「亲人安全方案到位」，三项达成即停。
      </Callout>
    </Section>
  );
}
