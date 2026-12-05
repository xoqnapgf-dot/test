import { useEffect, useState } from 'react';
import { Fig, Head, Label, useInView } from './kit';

const BRAKES = ['法条', '宗教教义', '工会组织', '民主投票', '自然法学说'];

/* ───────── 图 05 · 失去自由的曲线（宽版 + 竖版） ───────── */
export function FigLoss() {
  const wb = [
    [395, 205.5],
    [501, 227],
    [607, 246],
    [713, 261],
    [817, 274],
  ];
  const nb = [
    [202, 206],
    [167, 302],
    [139, 390],
    [116, 472],
    [98, 544],
  ];
  const nEdge =
    'M340 44 L338 72 C 330 130, 250 170, 206 186 L198 226 C 190 252, 182 270, 170 282 L164 322 C 156 346, 150 360, 142 370 L137 410 C 130 432, 124 444, 118 452 L114 492 C 108 510, 104 520, 100 528 L97 560';
  return (
    <Fig
      no={5}
      wide
      title="一部不断交出自由的历史"
      refs={[13, 14, 15]}
      caption={
        <>
          原文：“人类并没有通过文明的进步获得更多的自由”。曲线只有升降的方向，不代表具体年代或数值；五种机制按原文列举的顺序排列，每一处都只是让下降放缓。
        </>
      }
    >
      {/* 宽版 */}
      <svg className="loss-wide" viewBox="0 0 1000 352" role="img" aria-label="示意曲线：自由自原始时代起单调下降，五种保障机制只放缓下降">
        <line x1="70" y1="318" x2="962" y2="318" className="cons" strokeWidth="1.2" />
        <line x1="70" y1="318" x2="70" y2="40" className="cons" strokeWidth="1.2" />
        <Head x={968} y={318} a={0} cls="f-s" s={5} />
        <Head x={70} y={34} a={-90} cls="f-s" s={5} />
        <text x="58" y="50" fontSize="15" textAnchor="end" className="t-serif">自由</text>
        <text x="72" y="343" fontSize="14" className="t2">原始时代</text>
        <text x="520" y="343" fontSize="14" textAnchor="middle" className="t2">文明史</text>
        <text x="968" y="343" fontSize="14" textAnchor="end" className="t2">后自由时代</text>

        <path
          d="M80 66 C 120 64, 150 66, 172 74 C 205 88, 230 168, 300 186 C 330 194, 350 200, 372 204 L 418 207 C 440 212, 455 222, 478 226 L 524 228 C 546 234, 560 242, 584 245 L 630 247 C 652 252, 666 258, 690 260 L 736 262 C 756 266, 770 271, 794 273 L 840 275"
          className="phys draw"
          strokeWidth="3.4"
          filter="url(#f-rough)"
          pathLength={1}
        />
        <path d="M840 275 C 880 282, 920 294, 958 304" className="phys" strokeWidth="2" strokeDasharray="4 6" opacity="0.7" />
        <g className="fade">
          <text x="84" y="50" fontSize="15" className="t-serif t-o" fontWeight="600">完整的绝对自由</text>
          <text x="246" y="100" fontSize="13">出于对绝对混乱与不确定性的极度恐惧</text>
          <text x="246" y="119" fontSize="13" className="t2">→ 主动进行各种社会建构</text>

          <path d="M372 160 V152 H840 V160 M606 152 V146" className="cons" strokeWidth="1.1" />
          <text x="606" y="116" fontSize="13.5" textAnchor="middle" className="t-s">为了缓和绝对奴役的痛苦</text>
          <text x="606" y="136" fontSize="13.5" textAnchor="middle" className="t-o" fontWeight="500">只是在放缓人类自由彻底消失的进度</text>

          {wb.map(([x, y], i) => (
            <g key={i}>
              <line x1={x} y1={y - 10} x2={x} y2={y + 10} className="cons" strokeWidth="2.2" />
              <text x={x} y={y - 18} fontSize="13.5" textAnchor="middle" className="t2">{BRAKES[i]}</text>
            </g>
          ))}
          <text x="968" y="268" fontSize="13" textAnchor="end" className="t2">趋于彻底消失</text>
        </g>
      </svg>

      {/* 竖版：宽度即自由 */}
      <svg className="loss-narrow" viewBox="0 0 360 626" role="img" aria-label="示意图：自由的宽度自原始时代起逐步收窄，五种机制只放缓收窄">
        <line x1="24" y1="34" x2="24" y2="596" className="cons" strokeWidth="1.2" />
        <Head x={24} y={602} a={90} cls="f-s" s={5} />
        <text x="34" y="24" fontSize="12" className="t2">原始时代</text>
        <text x="34" y="620" fontSize="12" className="t2">后自由时代</text>

        <path d={`${nEdge} L44 560 L44 44 Z`} className="f-os" />
        <path d={`${nEdge} L44 560 L44 44 Z`} className="f-o" opacity="0.22" filter="url(#f-pigment)" />
        <path d={nEdge} className="phys draw" strokeWidth="3" filter="url(#f-rough)" pathLength={1} />
        <path d="M97 560 C 90 576, 72 588, 56 596" className="phys" strokeWidth="1.8" strokeDasharray="3 5" opacity="0.7" />
        <line x1="44" y1="44" x2="44" y2="560" className="phys" strokeWidth="1.2" opacity="0.5" />

        <g className="fade">
          <text x="58" y="68" fontSize="14" className="t-serif t-o" fontWeight="600">完整的绝对自由</text>
          <text x="58" y="114" fontSize="12">出于对绝对混乱与</text>
          <text x="58" y="131" fontSize="12">不确定性的极度恐惧</text>
          <text x="58" y="149" fontSize="12" className="t2">→ 主动进行各种社会建构</text>
          {nb.map(([x, y], i) => (
            <g key={i}>
              <line x1={x - 9} y1={y} x2={x + 9} y2={y} className="cons" strokeWidth="2.2" />
              <text x={x + 16} y={y + 4.5} fontSize="12.5" className="t2">{BRAKES[i]}</text>
            </g>
          ))}
          <path d="M330 206 H338 V548 H330" className="cons" strokeWidth="1.1" />
          <text x="352" y="572" fontSize="12" textAnchor="end" className="t-s">为了缓和绝对奴役的痛苦</text>
          <text x="352" y="590" fontSize="12" textAnchor="end" className="t-o" fontWeight="500">只是在放缓人类自由彻底消失的进度</text>
          <text x="70" y="604" fontSize="11" className="t2">趋于彻底消失</text>
        </g>
      </svg>
    </Fig>
  );
}

/* ───────── 图 06 · 两条出路 ───────── */
export function FigFork() {
  return (
    <Fig
      no={6}
      title="维持秩序的两种可能"
      refs={[16, 18]}
      caption={<>原文的“要么……要么”：左侧回到纯粹的物理原理；右侧须同时满足三项条件，其底层框架还要对物理接触做出清晰、一致的界定。</>}
    >
      <svg viewBox="0 0 360 296" role="img" aria-label="分叉图：维持最低限度秩序的两种方式">
        <text x="180" y="22" fontSize="13.5" textAnchor="middle" className="t-serif" fontWeight="600">维持最低限度的秩序</text>
        <path d="M180 32 V42 M180 42 L92 82 M180 42 L270 82" className="inkl draw" strokeWidth="1.2" pathLength={1} />
        <g className="fade">
          <Label x={126} y={64} size={11} w={24} cls="t2">要么</Label>
          <Label x={234} y={64} size={11} w={24} cls="t2">要么</Label>
        </g>

        <rect x="8" y="86" width="164" height="112" rx="2" className="f-g phys" strokeWidth="1.8" filter="url(#f-rough)" />
        <text x="20" y="110" fontSize="12.5" className="t-o" fontWeight="500">像原始社会那样</text>
        <text x="20" y="134" fontSize="11">彻底抛弃后天的人类构念</text>
        <text x="20" y="154" fontSize="11">纯粹遵循物理原理</text>
        <text x="20" y="174" fontSize="11">赤裸裸的掠夺与防卫</text>

        <rect x="188" y="86" width="164" height="138" rx="2" className="f-g cons" strokeWidth="1.1" />
        <text x="200" y="110" fontSize="12.5" className="t-s" fontWeight="500">一套处理机制，必须</text>
        <text x="200" y="134" fontSize="11">· 起始于客观的物理现实</text>
        <text x="200" y="154" fontSize="11">· 建立在人类建构之上</text>
        <text x="200" y="174" fontSize="11">· 在任何时候都具备</text>
        <text x="210" y="192" fontSize="11">绝对的普适性与一致性</text>

        <g className="fade">
          <line x1="270" y1="226" x2="270" y2="244" className="cons" strokeWidth="1" />
          <Head x={270} y={248} a={90} cls="f-s" s={4} />
          <text x="190" y="266" fontSize="11" className="t2">对人与人之间发生物理接触的</text>
          <text x="190" y="284" fontSize="11" className="t2">具体内容，做出清晰、一致界定</text>
        </g>
      </svg>
    </Fig>
  );
}

/* ───────── 图 07 · 双向瓦解 ───────── */
export function FigCollapse() {
  return (
    <Fig no={7} title="逻辑的双向瓦解" refs={[17]} caption={<>任一方向的否定一旦成立，另一方向同样成立。</>}>
      <svg viewBox="0 0 360 252" role="img" aria-label="示意图：物理行为与权利规则互相否定，社会基础消失">
        <rect x="8" y="64" width="144" height="60" rx="2" className="f-os" />
        <rect x="8" y="64" width="144" height="60" rx="2" className="phys" strokeWidth="2" filter="url(#f-rough)" />
        <text x="80" y="90" fontSize="12.5" textAnchor="middle">物理上切实发生的</text>
        <text x="80" y="109" fontSize="12.5" textAnchor="middle">行为</text>

        <rect x="208" y="64" width="144" height="60" rx="2" className="f-ss cons" strokeWidth="1.1" />
        <text x="280" y="90" fontSize="12.5" textAnchor="middle">权利观念 · 法定规则</text>
        <text x="280" y="109" fontSize="12.5" textAnchor="middle">契约 · 法律</text>

        <path d="M272 58 C 240 20, 122 20, 90 56" className="cons draw" strokeWidth="1.4" pathLength={1} />
        <path d="M90 130 C 122 170, 240 170, 272 132" className="phys draw" strokeWidth="1.8" pathLength={1} />
        <g className="fade">
          <Head x={89} y={58} a={131} cls="f-s" s={5} />
          <Head x={273} y={130} a={-49} cls="f-o" s={5} />
          <text x="180" y="16" fontSize="12" textAnchor="middle" className="t-s">全盘否定</text>
          <text x="180" y="186" fontSize="12" textAnchor="middle" className="t-o">无情否定</text>
          <line x1="180" y1="194" x2="180" y2="206" className="ink2l" strokeWidth="1" />
          <rect x="54" y="210" width="252" height="34" rx="2" className="ink2l" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M286 210 l6 9 l-5 7 l6 9 l-3 9" className="ink2l" strokeWidth="1" />
          <text x="180" y="232" fontSize="12.5" textAnchor="middle" className="t2">整个“社会”的存在基础彻底消失</text>
        </g>
      </svg>
    </Fig>
  );
}

/* ───────── 图 08 · 断裂 ───────── */
export function FigCritique() {
  return (
    <Fig
      no={8}
      title="一致性的断裂"
      refs={[19]}
      caption={<>原文的批评：一边承认物理实在、拒绝强制，一边又引入带主观偏好的原则；这样一来，它与所批判的对象在实质上相同。</>}
    >
      <svg viewBox="0 0 360 338" role="img" aria-label="示意图：奥地利经济学派与安那其资本主义的逻辑断裂">
        <text x="180" y="20" fontSize="13" textAnchor="middle" className="t-serif" fontWeight="600">奥地利经济学派 · 安那其资本主义阵营</text>

        <text x="10" y="50" fontSize="11" className="t2">一方面</text>
        <rect x="8" y="58" width="160" height="78" rx="2" className="f-g phys" strokeWidth="1.8" filter="url(#f-rough)" />
        <text x="20" y="84" fontSize="11.5">激烈地承认物理实在性</text>
        <text x="20" y="104" fontSize="11.5">抗拒任何公权力的</text>
        <text x="20" y="122" fontSize="11.5">强制干预</text>

        <text x="194" y="50" fontSize="11" className="t2">另一方面</text>
        <rect x="192" y="58" width="160" height="78" rx="2" className="f-ss cons" strokeWidth="1.1" />
        <text x="204" y="84" fontSize="11.5">强行引入</text>
        <text x="204" y="105" fontSize="13" className="t-serif" fontWeight="600">“互不侵犯原则”</text>
        <text x="204" y="124" fontSize="11" className="t-s">主观偏好 · 后天构念</text>

        <path d="M180 56 l-5 12 l7 9 l-6 11 l6 10 l-5 12 l5 10 l-3 18" className="inkl draw" strokeWidth="1.5" pathLength={1} />
        <g className="fade">
          <text x="180" y="156" fontSize="11.5" textAnchor="middle" className="t2">逻辑断裂与不一致性</text>
          <line x1="272" y1="140" x2="272" y2="198" className="cons" strokeWidth="1" />
          <Head x={272} y={202} a={90} cls="f-s" s={4} />
          <text x="86" y="198" fontSize="11" textAnchor="middle" className="t2">他们所猛烈批判的</text>
        </g>

        <rect x="14" y="206" width="144" height="44" rx="2" className="f-ss cons" strokeWidth="1.1" />
        <text x="86" y="233" fontSize="13" textAnchor="middle" className="t-serif">国家主义强权</text>
        <rect x="202" y="206" width="144" height="44" rx="2" className="f-ss cons" strokeWidth="1.1" />
        <text x="274" y="233" fontSize="13" textAnchor="middle" className="t-serif">互不侵犯原则</text>
        <text x="180" y="236" fontSize="20" textAnchor="middle" className="t-o">＝</text>
        <g className="fade">
          <text x="180" y="272" fontSize="12" textAnchor="middle" className="t-o" fontWeight="500">实质上别无二致</text>
          <text x="180" y="296" fontSize="11" textAnchor="middle" className="t2">同样是以抽象概念对个人物理自由的变相侵害</text>
          <text x="180" y="318" fontSize="11" textAnchor="middle" className="t2">“自我所有权”“互不侵犯” → 私人口味与道德偏见的强加</text>
        </g>
      </svg>
    </Fig>
  );
}

/* ───────── 图 09 · 追求，还是恢复 ───────── */
export function FigRestore() {
  return (
    <Fig
      no={9}
      title="“追求”与“恢复”"
      refs={[22]}
      caption={<>两个词指向相反的方向：“追求”向前，指向一种有待批准的新东西；“恢复”向后，指向人类最初就有的状态。</>}
    >
      <svg viewBox="0 0 360 286" role="img" aria-label="示意图：追求指向社会赐予的新权利，恢复指回与生俱来的状态">
        <line x1="36" y1="150" x2="118" y2="150" className="phys draw" strokeWidth="4" filter="url(#f-rough)" pathLength={1} />
        <path d="M124 142 l12 16 m0 -16 l-12 16" className="cons" strokeWidth="1.6" />
        <line x1="142" y1="150" x2="300" y2="150" className="cons" strokeWidth="1.1" />
        <circle cx="36" cy="150" r="11" className="f-o" filter="url(#f-pigment)" />
        <circle cx="36" cy="150" r="6" className="f-o" />
        <circle cx="300" cy="150" r="4.5" className="f-s" />

        <g className="fade">
          <text x="16" y="112" fontSize="11.5" className="t2">与生俱来的</text>
          <text x="16" y="128" fontSize="11.5" className="t2">物理实然状态</text>
          <text x="130" y="182" fontSize="11.5" textAnchor="middle" className="t-s">被夺走</text>
          <text x="312" y="168" fontSize="11.5" className="t2">如今</text>

          <path d="M302 140 C 306 116, 300 100, 296 90" className="cons" strokeWidth="1.2" strokeDasharray="3 3" />
          <Head x={296} y={88} a={-104} cls="f-s" s={4.5} />
          <rect x="236" y="34" width="118" height="50" rx="2" className="cons" strokeWidth="1.1" strokeDasharray="4 3" />
          <text x="295" y="55" fontSize="11" textAnchor="middle" className="t-s">有待社会赐予、</text>
          <text x="295" y="72" fontSize="11" textAnchor="middle" className="t-s">有待契约批准</text>
          <text x="222" y="56" fontSize="14" textAnchor="end" className="t-serif" fontWeight="600">追求 · 争取</text>
          <text x="222" y="75" fontSize="11" textAnchor="end" className="t2">承认了统治与奴役的先在性</text>
        </g>
        <path d="M300 160 C 284 246, 72 250, 40 168" className="phys draw" strokeWidth="2.2" pathLength={1} />
        <g className="fade">
          <Head x={39} y={166} a={-112} cls="f-o" s={5.5} />
          <text x="170" y="262" fontSize="17" textAnchor="middle" className="t-serif t-o" fontWeight="900">恢复</text>
          <text x="170" y="280" fontSize="11" textAnchor="middle" className="t2">一种事实宣告</text>
        </g>
      </svg>
    </Fig>
  );
}

/* ───────── 图 10 · 樊笼的缺口（洞壁手印 + 被撕开的网格） ───────── */
const JIT = Array.from({ length: 72 }, (_, i) => {
  // 低频起伏 + 细碎抖动：像被撕开的纸边，而不是规则的星形
  const t = (i / 72) * Math.PI * 2;
  const n = Math.sin(i * 12.9898) * 43758.5453;
  const fine = (n - Math.floor(n)) * 7 - 3.5;
  return Math.sin(t * 3 + 0.8) * 9 + Math.sin(t * 5 + 2.1) * 5 + fine;
});
function tearPoints(k: number) {
  return JIT.map((j, i) => {
    const a = (i / JIT.length) * Math.PI * 2;
    const r = (104 + j) * k;
    return `${(218 + Math.cos(a) * r * 0.96).toFixed(1)},${(198 + Math.sin(a) * r * 1.05).toFixed(1)}`;
  }).join(' ');
}

export function FigHand() {
  const lines = Array.from({ length: 21 }, (_, i) => i * 20);
  const [ref, inView] = useInView<HTMLDivElement>(0.45);
  const [k, setK] = useState(0.08);
  useEffect(() => {
    if (!inView) return;
    if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setK(1);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + 350;
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 2000));
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      setK(0.08 + 0.92 * e);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView]);
  const pts = tearPoints(k);
  return (
    <Fig
      no={10}
      title="樊笼的缺口"
      refs={[3, 23]}
      caption={<>负形手印是身体自身的轮廓，对应原文所说自由与物理能力同一边界；网格为后天构念，缺口对应末段“撕裂那些虚妄的樊笼”。图像由 AI 生成，并非真实考古照片。</>}
    >
      <div className="hand" ref={ref}>
        <img src="./images/hand-detail.jpg" alt="洞壁上的赭石负形手印" loading="lazy" decoding="async" width={860} height={860} />
        <svg viewBox="0 0 400 400" aria-hidden className="hand-grid">
          <defs>
            <clipPath id="tear-clip">
              <polygon points={pts} />
            </clipPath>
          </defs>
          <g className="grid-lines">
            {lines.map((v) => (
              <g key={v}>
                <line x1={v} y1="0" x2={v} y2="400" />
                <line x1="0" y1={v} x2="400" y2={v} />
              </g>
            ))}
          </g>
          {/* 缺口：同一张岩面从网格下“露出来” */}
          <image href="./images/hand-detail.jpg" x="0" y="0" width="400" height="400" preserveAspectRatio="xMidYMid slice" clipPath="url(#tear-clip)" />
          <polygon points={pts} className="tear-edge" />
        </svg>
      </div>
    </Fig>
  );
}
