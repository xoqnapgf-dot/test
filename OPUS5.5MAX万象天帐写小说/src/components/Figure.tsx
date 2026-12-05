/* 三格图：尺 · 路 · 时 —— 只画三本簿里有凭的东西 */

const Y = (chi: number) => 430 - 40 * chi; // 尺 → y

function Chip({ x, y, text, kind }: { x: number; y: number; text: string; kind: 'gauge' | 'sluice' | 'shop' }) {
  const w = text.length * 13 + 14;
  return (
    <g className={`chip chip-${kind}`}>
      <rect x={x} y={y - 12} width={w} height={19} rx={3} />
      <text x={x + 7} y={y + 2}>{text}</text>
    </g>
  );
}

function PanelGauge() {
  const nums = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  const minor: number[] = [];
  for (let i = 1; i < 100; i++) if (i % 10 !== 0) minor.push(i);
  return (
    <svg viewBox="0 0 300 460" role="img" aria-labelledby="fg1t fg1d" className="fig-svg">
      <title id="fg1t">水尺：朱线七尺，桥面六尺三寸</title>
      <desc id="fg1d">五月十七夜三更一点，水及七尺朱线，高出半篙桥面七寸；腊月水位只有二尺一寸。</desc>
      {/* 洪水 */}
      <rect className="f-flood" x="176" y={Y(7)} width="120" height={430 - Y(7)} />
      <path className="f-wave" d={`M176 ${Y(7)} q8 -4 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0`} />
      {/* 半篙桥 */}
      <rect className="f-slab" x="214" y={Y(6.3)} width="80" height="7" />
      <rect className="f-pier" x="222" y={Y(6.3) + 7} width="6" height={430 - Y(6.3) - 7} />
      <rect className="f-pier" x="282" y={Y(6.3) + 7} width="6" height={430 - Y(6.3) - 7} />
      <text className="f-small f-on-water" x="254" y={Y(6.3) + 26} textAnchor="middle">半篙桥面</text>
      {/* 七寸 */}
      <path className="f-bracket" d={`M200 ${Y(7) + 2} h6 v${Y(6.3) - Y(7) - 4} h-6`} />
      <text className="f-zhu f-mid" x="211" y={Y(6.65) + 5}>没桥七寸</text>
      {/* 腊月水面 */}
      <line className="f-winter" x1="176" x2="296" y1={Y(2.1)} y2={Y(2.1)} />
      {/* 尺身 */}
      <rect className="f-ebony" x="150" y="26" width="26" height="408" rx="2" />
      {minor.map((i) => (
        <line key={i} className="f-tick" x1="170" x2="176" y1={430 - i * 4} y2={430 - i * 4} />
      ))}
      {nums.map((n, i) => (
        <g key={n}>
          <line className="f-tick-major" x1="162" x2="176" y1={Y(i + 1)} y2={Y(i + 1)} />
          <text className="f-num" x="163" y={Y(i + 1) + 13} textAnchor="middle">{n}</text>
        </g>
      ))}
      {[5, 6, 7].map((c) => (
        <line key={c} className="f-redline" x1="142" x2="184" y1={Y(c)} y2={Y(c)} />
      ))}
      {/* 刀刻「桥」 */}
      <line className="f-carve" x1="150" x2="162" y1={Y(6.3)} y2={Y(6.3)} />
      {/* 左侧注 */}
      <text className="f-zhu f-strong" x="138" y={Y(7) + 5} textAnchor="end">七尺 · 朱线</text>
      <text className="f-small" x="138" y={Y(7) + 22} textAnchor="end">五月十七夜三更一点</text>
      <text className="f-ink f-strong" x="138" y={Y(6.3) + 21} textAnchor="end">六尺三寸 刻「桥」</text>
      <text className="f-small" x="138" y={Y(6.3) + 38} textAnchor="end">埠规：水过六尺三，</text>
      <text className="f-small" x="138" y={Y(6.3) + 54} textAnchor="end">桥不走人</text>
      <text className="f-ink f-strong" x="138" y={Y(2.1) + 5} textAnchor="end">二尺一寸</text>
      <text className="f-small" x="138" y={Y(2.1) + 22} textAnchor="end">腊月夜夜如此</text>
    </svg>
  );
}

function PanelRoute() {
  return (
    <svg viewBox="0 0 300 460" role="img" aria-labelledby="fg2t fg2d" className="fig-svg">
      <title id="fg2t">路：图上一里，脚下五里</title>
      <desc id="fg2d">埠与平流坊隔着汊子。直走过半篙桥只一里，但桥在水下；只能沿堤上行二里过上闸，再从对岸下行三里，经澜江桩到坊后门，共五里。</desc>
      {/* 澜江 */}
      <path className="f-river" d="M0 396 C60 388 120 402 180 394 C230 388 270 398 300 392 L300 460 L0 460 Z" />
      <text className="f-on-river" x="70" y="432" textAnchor="middle">澜江</text>
      {/* 回水湾 */}
      <path className="f-swirl" d="M246 424 a10 7 0 1 1 18 2 a6 4 0 1 1 -10 -2" />
      <text className="f-on-river f-small" x="252" y="450" textAnchor="middle">回水湾</text>
      {/* 汊子 */}
      <path className="f-channel" d="M140 72 C138 160 144 250 140 396 L164 396 C160 250 166 160 162 72 Z" />
      <text className="f-on-river f-small f-vert" x="151" y="190">汊子</text>
      {/* 上闸 */}
      <rect className="f-sluice" x="126" y="64" width="50" height="12" rx="2" />
      <circle className="f-lamp" cx="182" cy="62" r="4" />
      <text className="f-ink f-strong" x="151" y="50" textAnchor="middle">上闸</text>
      {/* 绕道 */}
      <path className="f-detour" d="M98 330 C104 300 112 280 112 250 L112 96 C112 84 120 78 132 76 L172 76 C184 78 190 86 190 98 L190 280 C190 300 198 314 212 322" />
      <path className="f-arrow" d="M106 182 l6 -10 l6 10" />
      <path className="f-arrow" d="M184 196 l6 10 l6 -10" />
      <text className="f-zhu f-strong" x="100" y="176" textAnchor="end">二里</text>
      <text className="f-zhu f-strong" x="202" y="196">三里</text>
      <text className="f-zhu f-small" x="202" y="214">绕上闸，共五里</text>
      {/* 澜江桩 */}
      <rect className="f-stake" x="196" y="270" width="5" height="18" />
      <text className="f-small" x="208" y="284">澜江桩</text>
      {/* 半篙桥（水下） */}
      <line className="f-bridge" x1="104" y1="338" x2="208" y2="334" />
      <path className="f-wave-s" d="M130 330 q5 -4 10 0 t10 0 t10 0 t10 0" />
      <text className="f-small f-ink" x="156" y="362" textAnchor="middle">半篙桥 · 一里（没水）</text>
      {/* 埠 / 坊 */}
      <rect className="f-place" x="84" y="326" width="22" height="22" />
      <line className="f-gauge-mark" x1="95" y1="314" x2="95" y2="326" />
      <text className="f-ink f-strong" x="64" y="342" textAnchor="end">埠</text>
      <rect className="f-place" x="208" y="320" width="26" height="22" />
      <text className="f-ink f-strong" x="242" y="336">平流坊</text>
    </svg>
  );
}

function PanelTime() {
  const ev: { y: number; t: string; chip: string; k: 'gauge' | 'sluice' | 'shop' }[] = [
    { y: 40, t: '三班未至，交不出班', chip: '水位簿', k: 'gauge' },
    { y: 136, t: '水及七尺朱线', chip: '水位簿', k: 'gauge' },
    { y: 184, t: '孩子过上闸，赤一足', chip: '闸簿', k: 'sluice' },
    { y: 232, t: '吕七船出坊', chip: '坊簿', k: 'shop' },
    { y: 328, t: '背话至坊，已不及', chip: '坊簿', k: 'shop' },
    { y: 520, t: '三班到埠，一交一接', chip: '水位簿', k: 'gauge' }
  ];
  const ticks = [
    { y: 40, l: '三更' },
    { y: 136, l: '一点' },
    { y: 232, l: '二点' },
    { y: 328, l: '三点' },
    { y: 424, l: '四点' },
    { y: 520, l: '四更' }
  ];
  return (
    <svg viewBox="0 0 300 560" role="img" aria-labelledby="fg3t fg3d" className="fig-svg">
      <title id="fg3t">时：三本簿各记各的</title>
      <desc id="fg3d">三更一点水及朱线（水位簿）；一点过半孩子过上闸（闸簿）；二点吕七船出坊、三点背话至坊（坊簿）；四更三班到埠交接（水位簿）。一点到三点相隔两点，正是五里路。</desc>
      <line className="f-axis" x1="74" x2="74" y1="40" y2="520" />
      {ticks.map((k) => (
        <g key={k.l}>
          <line className="f-tick-major" x1="68" x2="80" y1={k.y} y2={k.y} />
          <text className="f-small f-ink" x="62" y={k.y + 5} textAnchor="end">{k.l}</text>
        </g>
      ))}
      {/* 两点 = 五里 */}
      <path className="f-bracket-zhu" d="M30 138 h-6 v188 h6" />
      <text className="f-zhu f-strong f-vert" x="12" y="186">两点</text>
      <text className="f-zhu f-small f-vert" x="12" y="240">＝五里路</text>
      {ev.map((e) => (
        <g key={e.t}>
          <circle className={`f-dot f-dot-${e.k}`} cx="74" cy={e.y} r="5" />
          <text className="f-ink f-mid" x="90" y={e.y + 2}>{e.t}</text>
          <Chip x={90} y={e.y + 22} text={e.chip} kind={e.k} />
        </g>
      ))}
      {/* 核单所设 */}
      <g className="f-struck">
        <text className="f-small" x="90" y="398">核单所设：埠距坊一里，</text>
        <text className="f-small" x="90" y="416">童子奔走，不过半刻</text>
        <line x1="88" x2="252" y1="393" y2="393" />
        <line x1="88" x2="214" y1="411" y2="411" />
      </g>
    </svg>
  );
}

export function Figure() {
  return (
    <figure className="fig" aria-label="三格图：尺、路、时">
      <div className="fig-head">
        <span className="fig-mark">图</span>
        <span>许留白摊在一处的三本簿</span>
      </div>
      <div className="fig-grid">
        <div className="fig-panel">
          <h4><b>一</b>尺<span>七尺之水，没过桥面</span></h4>
          <PanelGauge />
        </div>
        <div className="fig-panel">
          <h4><b>二</b>路<span>图上一里，脚下五里</span></h4>
          <PanelRoute />
        </div>
        <div className="fig-panel">
          <h4><b>三</b>时<span>两个时刻，都是真的</span></h4>
          <PanelTime />
        </div>
      </div>
      <figcaption>
        水位簿、闸簿、坊簿各记各的，谁也没抄过谁。路图只示意，不作方位、道里凭据；读数与时刻悉依三簿。
      </figcaption>
    </figure>
  );
}
