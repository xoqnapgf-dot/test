import type { ReactElement } from "react";
import { Figure, Reveal, SectionHead } from "../components/ui";
import { PHYSICAL } from "../data/archive";

function FeatherDiagram() {
  // stylised technical drawing of a remex: rachis, asymmetric vanes, calamus
  const barbs: ReactElement[] = [];
  for (let i = 0; i < 46; i++) {
    const t = i / 45;
    const y = 300 - t * 250; // from 300 (base of vane) to 50 (tip)
    const wL = 16 + Math.sin(t * Math.PI) * 26 * (1 - t * 0.3);
    const wR = 10 + Math.sin(t * Math.PI) * 15 * (1 - t * 0.3);
    const up = 14 - t * 6;
    barbs.push(<path key={"l" + i} d={`M100 ${y} Q ${100 - wL * 0.5} ${y - up * 0.6} ${100 - wL} ${y - up}`} />);
    barbs.push(<path key={"r" + i} d={`M100 ${y} Q ${100 + wR * 0.5} ${y - up * 0.6} ${100 + wR} ${y - up}`} />);
  }
  return (
    <svg viewBox="0 0 200 360" className="w-full h-auto max-h-[520px]" fill="none" stroke="currentColor">
      <g strokeWidth=".6" opacity=".7">{barbs}</g>
      <path d="M100 340 C 98 300 98 150 100 42" strokeWidth="1.4" />
      <path d="M100 340 C 96 330 96 310 100 300 C 104 310 104 330 100 340 Z" strokeWidth=".8" fill="rgba(255,255,255,.08)" />
      {/* dimension line */}
      <g strokeWidth=".6" opacity=".8">
        <line x1="170" y1="42" x2="170" y2="340" />
        <line x1="165" y1="42" x2="175" y2="42" />
        <line x1="165" y1="340" x2="175" y2="340" />
      </g>
      <text x="180" y="196" fontSize="8" fill="currentColor" stroke="none" fontFamily="IBM Plex Mono, monospace" transform="rotate(90 180 196)" textAnchor="middle">
        ≈ 45 cm
      </text>
      {/* callouts */}
      <g strokeWidth=".6" opacity=".8">
        <line x1="60" y1="120" x2="20" y2="100" />
        <line x1="100" y1="200" x2="150" y2="220" />
        <line x1="100" y1="320" x2="140" y2="330" />
        <line x1="120" y1="80" x2="150" y2="70" />
      </g>
      <g fontSize="7" fill="currentColor" stroke="none" fontFamily="IBM Plex Mono, monospace" letterSpacing="1">
        <text x="4" y="96">外翈 VANE (outer)</text>
        <text x="152" y="224">羽轴 RACHIS</text>
        <text x="142" y="340">羽根 CALAMUS</text>
        <text x="150" y="66">内翈 (inner)</text>
      </g>
    </svg>
  );
}

export default function Physical() {
  return (
    <section id="physical" className="relative mx-auto max-w-[1180px] px-6 md:px-14 py-24 md:py-36">
      <SectionHead num="03" title="物理描述" en="Physical Description" note="LLNL 电镜分析 · 1982" />
      <div className="grid lg:grid-cols-[260px_1fr] gap-10 lg:gap-16">
        <Reveal className="text-ink/80 lg:sticky lg:top-28 self-start">
          <div className="eyebrow mb-4">图 PD-01 · 形态示意</div>
          <FeatherDiagram />
        </Reveal>
        <div>
          <Reveal className="prose-doc">
            <p>{PHYSICAL.p1}</p>
            <p>{PHYSICAL.p2}</p>
          </Reveal>
          <Reveal delay={1} className="mt-10 grid sm:grid-cols-2 gap-px bg-white/8 border hairline">
            {PHYSICAL.specs.map((s) => (
              <div key={s.k} className="bg-void p-4">
                <div className="eyebrow !text-[9.5px]">{s.k}</div>
                <div className="mt-1.5 text-[14px] text-white">{s.v}</div>
              </div>
            ))}
          </Reveal>
          <Reveal delay={2} className="mt-10 grid md:grid-cols-[1fr_1fr] gap-6 items-start">
            <Figure src="images/micrograph.jpg" alt="羽枝微观结构电镜图" aspect="aspect-[4/3]" caption="图 PD-02 · 扫描电镜 ×4,200 · 羽小枝由带棱面的晶态杆件与无定形高分子索构成，未见任何角蛋白钩突结构。LLNL，1982。" />
            <div className="folder p-6 text-[13.5px] leading-[1.9] text-ink/85">
              <div className="eyebrow mb-3">分析备注 · LLNL</div>
              <p>试图用标准金属喷镀制样时，镀层未能附着——样本表面对真空溅射呈现“排斥”。最终采用的是无镀层低压模式成像。</p>
              <p className="mt-3">成分谱：Si 结晶相（主）、C–H–O 骨架的未知聚合物（次）、痕量元素不可识别。未检出 N、S——即不存在任何蛋白质。</p>
              <p className="mt-3 text-ink-dim">结论：这不是羽毛。它只是长得像一根羽毛。</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
