interface ImageProps { src: string; alt: string; label: string; caption: string; wide?: boolean }

export function FigureImage({ src, alt, label, caption, wide }: ImageProps) {
  return (
    <figure className={'plate' + (wide ? ' wide' : '')}>
      <img src={src} alt={alt} decoding="async" />
      <figcaption><b>{label}</b>{caption}</figcaption>
    </figure>
  );
}

const TOTAL_1876 = 369;
function seg(v: number) { return (v / TOTAL_1876) * 100; }
const NAMES: Record<string, string> = { tilden: '蒂尔登', hayes: '海斯', disputed: '争议' };

export function Election1876() {
  const rows = [
    { label: '第一轮计票', parts: [['tilden', 184], ['disputed', 20], ['hayes', 165]] as [string, number][] },
    { label: '委员会裁决后', parts: [['tilden', 184], ['hayes', 185]] as [string, number][] },
  ];
  return (
    <figure className="plate interactive">
      <div className="plate-head">
        <span className="ttl">1876 年的 369 张选举人票</span>
        <span className="hint">11 月 7 日投票 · 次年 3 月 2 日裁定</span>
      </div>
      <div className="bars">
        {rows.map((r) => (
          <div className="bar-row" key={r.label}>
            <div className="lab"><span>{r.label}</span><span className="num">{r.parts.map(([k, v]) => `${NAMES[k]} ${v}`).join(' · ')}</span></div>
            <div className="bar-track">
              {r.parts.map(([k, v]) => (
                <div key={k} className={'bar-seg ' + k} style={{ width: `${seg(v)}%` }}>
                  {seg(v) > 8 ? <span>{v}</span> : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="legend">
        <span><i style={{ background: 'var(--slate)' }} />蒂尔登（民主党）</span>
        <span><i style={{ background: 'repeating-linear-gradient(135deg, var(--brass-2) 0 3px, var(--brass-3) 3px 6px)' }} />有争议的 20 张</span>
        <span><i style={{ background: 'var(--ink-2)' }} />海斯（共和党）</span>
      </div>
      <figcaption className="plate-note">
        蒂尔登赢了普选票（50.9%，多约 25 万张），选举人票 184 比 165 领先，另有 20 张有争议。15 人选举委员会以 8 比 7 按党派划线，把 20 张全给了海斯。随后联邦军队撤出南方，重建时期结束。</figcaption>
    </figure>
  );
}

export function Ratio31() {
  const per = Math.round(1_000_000_000 / 31 / 1_000_000); // 约每 3200 万张
  return (
    <figure className="plate interactive">
      <div className="plate-head">
        <span className="ttl">31 比 10 亿</span>
        <span className="hint">美国 · 2000–2014 · 冒名投票</span>
      </div>
      <div className="ratio">
        <div>
          <div className="big">31<small> 例可信的冒名投票</small></div>
        </div>
        <div>
          <div className="big">10 亿+<small> 张选票</small></div>
        </div>
      </div>
      <figcaption className="plate-note">
        平均约每 {per} 万张票里有 1 例。布伦南司法中心 2007 年的报告说，一个美国人被雷劈的概率，都高于他在投票站冒充别人投票。注意范围：这份统计只针对冒名投票这一种舞弊方式。</figcaption>
    </figure>
  );
}

const TIMELINE = [
  ['19 世纪后半叶 — 1914', '欧洲境内旅行大体上不需要护照，护照制度被搁置约三十年。'],
  ['1914', '一战爆发，欧洲各国重启边境护照要求，战后未撤。英国《国籍与外国人地位法》把护照做成小册子。'],
  ['1920 年代', '国际联盟护照会议：起初想全面废除强制护照，后认定“时机未到”，转而统一护照格式。'],
  ['1952', '南非《土著（废除通行证与统一证件）法》：16 岁以上黑人须随身携带“参考簿”。'],
  ['1961.8.13', '柏林墙筑起。1989 年 11 月 9 日开放。'],
  ['1986', '南非通行证法废除。'],
];

export function PassportTimeline() {
  return (
    <figure className="plate interactive">
      <div className="plate-head">
        <span className="ttl">护照的一百年</span>
        <span className="hint">从“不需要”到“人手一本”</span>
      </div>
      <ol className="timeline">
        {TIMELINE.map(([y, t]) => <li key={y}><b>{y}</b><span>{t}</span></li>)}
      </ol>
      <figcaption className="plate-note">
        国界上的栏杆是 1914 年以后才普遍立起来的；国境之内的栏杆——通行证、参考簿、墙——用的是同一个办法。</figcaption>
    </figure>
  );
}

export function StatelessCard() {
  return (
    <figure className="plate interactive">
      <div className="plate-head">
        <span className="ttl">没有项圈的人</span>
        <span className="hint">联合国难民署 · 2023 年底</span>
      </div>
      <div className="stateless">
        <div className="fig">440 万<small>无国籍或国籍未定者</small></div>
        <ul>
          <li>数字只基于 95 个国家的数据，报告说真实数字“很可能高得多”。</li>
          <li>其中约 130 万同时也是流离失所者，大多数是罗兴亚人。</li>
          <li>《世界人权宣言》第十五条（1948）：人人有权享有国籍。</li>
          <li>1954 年《关于无国籍人地位的公约》98 个缔约国；1961 年《减少无国籍状态公约》80 个（2024 年 8 月）。</li>
        </ul>
      </div>
    </figure>
  );
}
