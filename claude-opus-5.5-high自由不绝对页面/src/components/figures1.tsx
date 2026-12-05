import { useLayoutEffect, useRef, useState } from 'react';
import { SECTIONS } from '../content/annotations';
import { pad2 } from '../content/text';
import { Fig, Head, Label } from './kit';

/* ───────── 图 00 · 论证之环（也用作目录） ───────── */
export function Route({ active, onPick }: { active?: number; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ top: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const nodes = el.querySelectorAll<HTMLElement>('.r-node');
      if (nodes.length < 2) return;
      const base = el.getBoundingClientRect().top;
      const a = nodes[0].getBoundingClientRect();
      const b = nodes[nodes.length - 1].getBoundingClientRect();
      const top = a.top + a.height / 2 - base;
      setGeo({ top, h: b.top + b.height / 2 - base - top });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="route" ref={box}>
      {geo && (
        <>
          <span className="r-spine" style={{ top: geo.top, height: geo.h }} />
          <span className="r-arc" style={{ top: geo.top, height: geo.h }}>
            <em>首尾同一句命题</em>
          </span>
        </>
      )}
      <ol>
        {SECTIONS.map((s, i) => (
          <li key={s.id} className={active === i ? 'on' : ''}>
            <button onClick={() => onPick(s.id)}>
              <span className={`r-node ${i === 0 || i === SECTIONS.length - 1 ? 'end' : ''}`} />
              <span className="r-num">{s.num}</span>
              <span className="r-body">
                <span className="r-name">
                  {s.name}
                  <span className="r-range">
                    ¶{pad2(s.from)}–{pad2(s.to)}
                  </span>
                </span>
                <span className="r-gist">{s.gist}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ───────── 图 01 · 原始状态：两条边界重合 ───────── */
export function FigBoundary() {
  return (
    <Fig
      no={1}
      title="原始状态中的两条边界"
      refs={[3, 4, 7]}
      caption={<>赭色粗线是物理能力的边界；在原始状态里，它同时就是自由的边界。“想做”与“能做到”相交之处，即原文所说的绝对自由。</>}
    >
      <svg viewBox="0 0 360 336" role="img" aria-label="示意图：物理能力的边界等于自由的边界，意愿与能力的交集为绝对自由">
        <defs>
          <clipPath id="d1-in">
            <circle cx="165" cy="178" r="118" />
          </clipPath>
          <clipPath id="d1-out">
            <path clipRule="evenodd" d="M-20 -20H380V360H-20Z M47 178 a118 118 0 1 0 236 0 a118 118 0 1 0 -236 0Z" />
          </clipPath>
          <pattern id="d1-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="5" className="cons" strokeWidth="0.9" opacity="0.7" />
          </pattern>
        </defs>
        {/* 交集：颜料 */}
        <g clipPath="url(#d1-in)">
          <circle cx="250" cy="122" r="74" className="f-os" />
          <circle cx="250" cy="122" r="74" className="f-o" opacity="0.32" filter="url(#f-pigment)" />
        </g>
        {/* 超出能力的意愿 */}
        <circle cx="250" cy="122" r="74" fill="url(#d1-hatch)" clipPath="url(#d1-out)" />
        <circle cx="250" cy="122" r="74" className="ink2l" strokeWidth="1.2" strokeDasharray="3 4" />
        {/* 物理能力 = 自由 的边界 */}
        <circle cx="165" cy="178" r="118" className="phys draw" strokeWidth="3.4" filter="url(#f-rough)" pathLength={1} />

        <g className="fade">
          <text x="232" y="140" fontSize="15" textAnchor="middle" className="t-serif t-o" fontWeight="600">绝对自由</text>
          <text x="232" y="157" fontSize="11" textAnchor="middle">确实可以做到，</text>
          <text x="232" y="171" fontSize="11" textAnchor="middle">并且也想要去做</text>

          <text x="331" y="128" fontSize="13" className="t2">想做</text>
          <text x="112" y="238" fontSize="13" className="t2">能做到</text>

          <path d="M300 64 L326 44" className="cons" strokeWidth="1" />
          <text x="358" y="20" fontSize="11.5" textAnchor="end" className="t-s">超出能力的“想做”</text>
          <text x="358" y="36" fontSize="11.5" textAnchor="end" className="t-s">→ 超现实幻想</text>

          <path d="M62 52 L80 92" className="ink2l" strokeWidth="1" />
          <text x="6" y="26" fontSize="12.5" className="t-o" fontWeight="500">物理能力的边界</text>
          <text x="6" y="44" fontSize="12.5">＝ 自由的边界</text>

          <text x="180" y="328" fontSize="11" textAnchor="middle" className="t2">圈外：个体自身生理机能与自然环境的限制</text>
        </g>
      </svg>
    </Fig>
  );
}

/* ───────── 图 02 · 一千米 ───────── */
export function FigRun() {
  const ev = [
    { x: 132, a: '意外', b: '摔跤', mark: 'x' },
    { x: 190, a: '突发', b: '心脏病', mark: 'x' },
    { x: 250, a: '', b: '跑完', mark: 't' },
    { x: 314, a: '查出', b: '兴奋剂', mark: 'x' },
  ];
  return (
    <Fig
      no={2}
      title="起跑线上的自由"
      refs={[6, 7]}
      caption={<>自由在起跑时就已成立；之后的意外与结果属于自然规律，不能倒过来否定它。</>}
    >
      <svg viewBox="0 0 360 226" role="img" aria-label="示意图：一千米的譬喻，起跑时的自由不被后续结果否定">
        <line x1="36" y1="124" x2="346" y2="124" className="cons" strokeWidth="1.2" strokeDasharray="2 4" />
        <line x1="36" y1="106" x2="36" y2="142" className="phys draw" strokeWidth="3.2" filter="url(#f-rough)" pathLength={1} />
        <circle cx="36" cy="124" r="6" className="f-o" />
        <g className="fade">
          <text x="20" y="56" fontSize="14" className="t-serif t-o" fontWeight="600">起跑</text>
          <text x="20" y="76" fontSize="11">确实可以做到，</text>
          <text x="20" y="92" fontSize="11">并且也想要去做</text>

          <path d="M114 72 V65 H342 V72 M228 65 V59" className="cons" strokeWidth="1" />
          <text x="228" y="51" fontSize="12" textAnchor="middle" className="t-s">后续的“结果”与“意外”</text>

          {ev.map((e) => (
            <g key={e.x}>
              {e.a && <text x={e.x} y="94" fontSize="11" textAnchor="middle" className="t2">{e.a}</text>}
              <text x={e.x} y="109" fontSize="11" textAnchor="middle" className="t2">{e.b}</text>
              {e.mark === 'x' ? (
                <path d={`M${e.x - 4} 120 l8 8 m0 -8 l-8 8`} className="cons" strokeWidth="1.4" />
              ) : (
                <line x1={e.x} y1="117" x2={e.x} y2="131" className="inkl" strokeWidth="1.4" />
              )}
            </g>
          ))}
          <text x="346" y="153" fontSize="11" textAnchor="end" className="t-s">自然规律演化的范畴</text>
        </g>
        <path d="M244 166 C 196 206, 84 206, 46 142" className="phys draw" strokeWidth="1.6" pathLength={1} />
        <g className="fade">
          <Head x={45} y={141} a={-121} cls="f-o" s={5} />
          <text x="148" y="219" fontSize="12.5" textAnchor="middle" className="t-o" fontWeight="500">完全无法用来否定</text>
        </g>
      </svg>
    </Fig>
  );
}

/* ───────── 图 03 · 两道关口 ───────── */
function NodeBox({ x, y, w, children, kind = 'phys', dim }: { x: number; y: number; w: number; children: string; kind?: 'phys' | 'cons'; dim?: boolean }) {
  return (
    <g opacity={dim ? 0.62 : 1}>
      <rect
        x={x - w / 2}
        y={y - 13}
        width={w}
        height={26}
        rx="2"
        className={`f-g ${kind}`}
        strokeWidth={kind === 'phys' ? 1.6 : 1.1}
        strokeDasharray={dim ? '3 3' : undefined}
        filter={kind === 'phys' ? 'url(#f-rough)' : undefined}
      />
      <text x={x} y={y + 4.2} fontSize="11.5" textAnchor="middle" className={dim ? 't2' : ''}>
        {children}
      </text>
    </g>
  );
}

export function FigGates() {
  return (
    <Fig
      no={3}
      title="两道关口"
      refs={[9, 10, 11]}
      caption={<>左：原始时代，冲动、能力与结果之间只隔着物理规律。右：后自由时代，在“动机产生”与“能力施展”两处各设一道关口。</>}
    >
      <svg viewBox="0 0 360 540" role="img" aria-label="对照图：原始时代与后自由时代中，从动机到结果的路径">
        <line x1="136" y1="56" x2="136" y2="482" className="cons" strokeWidth="1" strokeDasharray="1 4" />

        {/* 左：原始时代 */}
        <text x="66" y="22" fontSize="14" textAnchor="middle" className="t-serif" fontWeight="600">原始时代</text>
        <text x="66" y="40" fontSize="10.5" textAnchor="middle" className="t2">仅受自然物理规律考验</text>
        <line x1="66" y1="110" x2="66" y2="271" className="phys draw" strokeWidth="2.6" filter="url(#f-rough)" pathLength={1} />
        <line x1="66" y1="300" x2="66" y2="451" className="phys draw" strokeWidth="2.6" filter="url(#f-rough)" pathLength={1} />
        <g className="fade">
          <Head x={66} y={273} a={90} cls="f-o" s={5} />
          <Head x={66} y={453} a={90} cls="f-o" s={5} />
          <text x="71" y="194" fontSize="10" className="t-o">最直接的贯彻</text>
        </g>
        <NodeBox x={66} y={96} w={104}>本能与随性喜好</NodeBox>
        <NodeBox x={66} y={286} w={84}>物理能力</NodeBox>
        <NodeBox x={66} y={466} w={84}>结果</NodeBox>

        {/* 右：后自由时代 */}
        <text x="240" y="22" fontSize="14" textAnchor="middle" className="t-serif" fontWeight="600">后自由时代</text>
        <text x="240" y="40" fontSize="10.5" textAnchor="middle" className="t2">法律与道德的双重审判</text>

        <line x1="240" y1="110" x2="240" y2="176" className="phys draw" strokeWidth="2.6" filter="url(#f-rough)" pathLength={1} />
        <g className="fade">
          <path d="M150 179 H352 M150 185 H352" className="cons" strokeWidth="1.4" />
          <text x="352" y="170" fontSize="11.5" textAnchor="end" className="t-s" fontWeight="500">关口一 · 动机产生</text>
          <text x="148" y="205" fontSize="11" className="t2">法律的威慑 · 道德的谴责 · 良心的拷问</text>
          <text x="148" y="223" fontSize="11" className="t-o">权衡利弊 → 多在萌芽阶段自我否定</text>

          <line x1="240" y1="238" x2="240" y2="270" className="phys" strokeWidth="1.4" strokeDasharray="3 3" />
          <Head x={240} y={273} a={90} cls="f-o" s={4.5} />
          <text x="232" y="259" fontSize="10.5" textAnchor="end" className="t2">冲破道德防线</text>
        </g>
        <NodeBox x={240} y={286} w={110}>物理能力完全具备</NodeBox>
        <line x1="240" y1="300" x2="240" y2="366" className="phys draw" strokeWidth="2.6" filter="url(#f-rough)" pathLength={1} />
        <g className="fade">
          <path d="M150 369 H352 M150 375 H352" className="cons" strokeWidth="1.4" />
          <text x="352" y="360" fontSize="11.5" textAnchor="end" className="t-s" fontWeight="500">关口二 · 能力施展</text>
          <text x="148" y="395" fontSize="11" className="t2">无形的规则网络</text>
          <path d="M231 411 l18 18 m0 -18 l-18 18" className="cons" strokeWidth="1.8" />
          <text x="257" y="424" fontSize="11" className="t-s">切断</text>
          <line x1="240" y1="437" x2="240" y2="451" className="cons" strokeWidth="1" strokeDasharray="2 3" opacity="0.6" />
          <text x="146" y="507" fontSize="11" className="t2">例：即便拥有充足的资金和健全的四肢，</text>
          <text x="146" y="524" fontSize="11" className="t2">也无法在商店里直接购买到一把普通的菜刀</text>
        </g>
        <NodeBox x={240} y={466} w={84} kind="cons" dim>结果</NodeBox>
        <NodeBox x={240} y={96} w={104}>原始冲动</NodeBox>
      </svg>
    </Fig>
  );
}

/* ───────── 图 04 · 嫁接 ───────── */
export function FigGraft() {
  const lx = (y: number) => 46 - (22 * (y - 70)) / 68;
  const rx = (y: number) => 336 - (22 * (y - 70)) / 68;
  return (
    <Fig
      no={4}
      title="抽象规则如何落到物理世界"
      refs={[12]}
      caption={<>细线网格是“非切实的抽象概念”；它要干预真实世界，必须经由警察、法院、监狱这些切实的物理实体。</>}
    >
      <svg viewBox="0 0 360 330" role="img" aria-label="示意图：抽象构念经由物理执行实体嫁接到物理世界">
        <g className="fade">
          {[
            [62, '统治阶级的需要', 84],
            [180, '特定群体的偏好', 180],
            [298, '理性互动中妥协', 276],
          ].map(([x, t, tx]) => (
            <g key={t as string}>
              <rect x={(x as number) - 54} y="10" width="108" height="24" className="f-g cons" strokeWidth="1" />
              <text x={x as number} y="26.5" fontSize="11" textAnchor="middle" className="t-s">{t as string}</text>
              <line x1={x as number} y1="35" x2={tx as number} y2="62" className="cons" strokeWidth="1" />
              <Head x={tx as number} y={64} a={(Math.atan2(29, (tx as number) - (x as number)) * 180) / Math.PI} cls="f-s" s={4} />
            </g>
          ))}
        </g>
        <path d="M46 70 H336 L314 138 H24 Z" className="f-ss cons" strokeWidth="1.2" />
        <g opacity="0.5">
          {Array.from({ length: 9 }, (_, i) => (
            <line key={'v' + i} x1={46 + 29 * (i + 1)} y1="70" x2={24 + 29 * (i + 1)} y2="138" className="cons" strokeWidth="0.7" />
          ))}
          {[87, 104, 121].map((y) => (
            <line key={'h' + y} x1={lx(y)} y1={y} x2={rx(y)} y2={y} className="cons" strokeWidth="0.7" />
          ))}
        </g>
        <Label x={180} y={100} size={14} w={86} cls="t-serif" weight={600}>后天抽象构念</Label>
        <Label x={180} y={122} size={11} w={124} cls="t-s">法律 · 道德 · 伦理观念</Label>

        {[150, 225, 300].map((x, i) => (
          <g key={x}>
            <rect x={x - 6} y="138" width="12" height="112" className="f-g ink2l" strokeWidth="1.2" />
            <Label x={x} y={200} size={12} w={26} cls="t-serif">{['警察', '法院', '监狱'][i]}</Label>
          </g>
        ))}
        <g className="fade">
          <text x="10" y="176" fontSize="12.5" className="t-o" fontWeight="500">强行嫁接</text>
          <text x="10" y="198" fontSize="11" className="t2">切实的物理</text>
          <text x="10" y="214" fontSize="11" className="t2">执行实体</text>
        </g>

        <path
          d="M10 250 C 80 242, 150 256, 210 248 S 320 244, 350 252 L 350 286 C 280 292, 200 282, 120 290 S 40 284, 10 288 Z"
          className="f-o"
          opacity="0.3"
          filter="url(#f-pigment)"
        />
        <path d="M10 250 C 80 242, 150 256, 210 248 S 320 244, 350 252" className="phys draw" strokeWidth="2.6" filter="url(#f-rough)" pathLength={1} />
        <text x="180" y="316" fontSize="12.5" textAnchor="middle" className="t-serif fade">真实的物理事件与人类整体</text>
      </svg>
    </Fig>
  );
}
