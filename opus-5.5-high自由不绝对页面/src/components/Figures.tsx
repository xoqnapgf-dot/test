import { useRef, type ReactNode } from "react";
import { useInView, useSize } from "../hooks";

function Fig({ no, title, children, foot, className = "" }: { no: string; title: string; children: ReactNode; foot?: ReactNode; className?: string }) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.15 });
  return (
    <figure ref={ref} className={`fig fig-wrap reveal ${inView ? "in" : ""} ${className}`}>
      <div className="fig-head">
        <span className="fig-no">Fig. {no}</span>
        <span className="fig-title">{title}</span>
      </div>
      <div className="fig-body">{children}</div>
      <figcaption className="fig-foot">{foot ?? "图解据本节原文整理 · 引号内为原文原句"}</figcaption>
    </figure>
  );
}

const Q = ({ children }: { children: ReactNode }) => <span className="q">{children}</span>;

function Arrow({ label, dir = "down" }: { label?: ReactNode; dir?: "down" | "up" }) {
  return (
    <div className={`flow-arrow ${dir === "up" ? "is-up" : ""}`}>
      <svg viewBox="0 0 16 44" width="16" height="44" aria-hidden="true">
        <line x1="8" y1="2" x2="8" y2="38" className="flow-arrow-line" />
        <path d="M3 33 L8 40 L13 33" className="flow-arrow-head" />
      </svg>
      {label && <span className="flow-arrow-label">{label}</span>}
    </div>
  );
}

/* ───────────────────────── 1.1 非 / 是 ───────────────────────── */
export function FigNotIs() {
  const nots = ["一句空洞的口号", "某种特定的情境", "刻板的教条"];
  const iss = ["一种根本性的东西", "一种不妥协的态度", "一种方向"];
  return (
    <Fig no="1.1" title="它不是什么，它是什么">
      <div className="notis">
        <div className="notis-col notis-not">
          <p className="notis-h">
            <span className="notis-glyph">非</span>
            <span>它并非 · 亦非 · 更不是</span>
          </p>
          <ul>
            {nots.map((t, i) => (
              <li key={t} style={{ ["--d" as string]: `${0.3 + i * 0.25}s` }}>
                <span className="strike">{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="notis-col notis-is">
          <p className="notis-h">
            <span className="notis-glyph">是</span>
            <span>它代表着</span>
          </p>
          <ul>
            {iss.map((t, i) => (
              <li key={t} style={{ ["--d" as string]: `${1 + i * 0.2}s` }}>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="notis-dir">
        <span className="notis-dir-tag">方向</span>
        <p>
          <Q>指引人类应当如何去对待自由、恢复自由，并认识自由与秩序之间复杂而隐秘的关系</Q>
        </p>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 2.1 想做 ∩ 能做 ───────────────────────── */
export function FigVenn() {
  return (
    <Fig no="2.1" title="绝对自由的构成">
      <div className="venn">
        <svg viewBox="0 0 600 340" className="venn-svg" aria-hidden="true">
          <defs>
            <clipPath id="venn-lens">
              <circle cx="240" cy="170" r="128" />
            </clipPath>
            <radialGradient id="venn-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.55" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0.12" />
            </radialGradient>
          </defs>
          <circle cx="300" cy="170" r="164" className="venn-ring" />
          <circle cx="240" cy="170" r="128" className="venn-c venn-c1" />
          <circle cx="360" cy="170" r="128" className="venn-c venn-c2" />
          <circle cx="360" cy="170" r="128" clipPath="url(#venn-lens)" fill="url(#venn-glow)" className="venn-lens" />
        </svg>
        <span className="venn-l venn-l1">
          想要
          <br />
          去做
        </span>
        <span className="venn-l venn-l2">
          确实
          <br />
          可以做到
        </span>
        <span className="venn-l venn-l3">
          绝对
          <br />
          自由
        </span>
        <span className="venn-l venn-l4">物理后果</span>
      </div>
      <div className="venn-keys">
        <div>
          <b>主观意愿</b>
          <p>
            <Q>只要是个体的意愿所致</Q>
          </p>
        </div>
        <div>
          <b>物理能力</b>
          <p>
            <Q>其力量足以支撑这一意愿的达成</Q>
          </p>
        </div>
        <div className="is-accent">
          <b>交集 · 核心</b>
          <p>
            <Q>确实可以做到，并且也想要去做</Q>
          </p>
        </div>
        <div className="is-ring">
          <b>外环 · 后果</b>
          <p>
            <Q>物理世界规律在人类互动中的直接映射，而非对自由本身的逻辑否定</Q>
          </p>
        </div>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 2.2 一千米 ───────────────────────── */
export function FigRunner() {
  const steps: { m: string; tone: "free" | "risk" | "end" | "verdict"; title: string; body: ReactNode }[] = [
    {
      m: "0 m",
      tone: "free",
      title: "起跑",
      body: (
        <>
          <span className="chip">想要去跑一千米</span> <span className="chip">有相应的体力去跑</span>
          <p className="mt-2">
            ＝ <Q>主观目的与客观现实相统一的绝对自由</Q>
          </p>
        </>
      ),
    },
    {
      m: "途中",
      tone: "risk",
      title: "意外",
      body: (
        <p>
          <Q>他可能因为意外摔跤，或者突发心脏病而未能完成目标</Q>
        </p>
      ),
    },
    {
      m: "1000 m",
      tone: "risk",
      title: "跑完之后",
      body: (
        <p>
          <Q>被查出使用了兴奋剂</Q>，<Q>导致最终的结局与他最初的目的产生了巨大的偏差</Q>
        </p>
      ),
    },
    {
      m: "∴",
      tone: "verdict",
      title: "结论",
      body: (
        <p>
          这些后续的“结果”与“意外”，<Q>完全无法用来否定</Q>起跑时的绝对自由。
        </p>
      ),
    },
  ];
  return (
    <Fig no="2.2" title="一千米：结果不能否定起点">
      <div className="runner">
        <span className="runner-track" aria-hidden="true">
          <i className="runner-fill" />
          <i className="runner-dot" />
        </span>
        <ol>
        {steps.map((s, i) => (
          <li key={i} className={`runner-step tone-${s.tone}`} style={{ ["--d" as string]: `${0.2 + i * 0.22}s` }}>
            <span className="runner-m">{s.m}</span>
            <span className="runner-node" aria-hidden="true" />
            <div className="runner-card">
              <b>{s.title}</b>
              <div>{s.body}</div>
            </div>
          </li>
        ))}
        </ol>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 3.1 双重规训 ───────────────────────── */
function KnifeIcon() {
  return (
    <svg viewBox="0 0 64 40" width="64" height="40" aria-hidden="true" className="knife-ico">
      <path d="M4 8 H38 V30 Q20 33 6 28 Q3 20 4 8 Z" className="knife-blade" />
      <circle cx="32" cy="13" r="2.4" className="knife-hole" />
      <rect x="38" y="15" width="22" height="7" rx="3" className="knife-handle" />
      <line x1="2" y1="36" x2="62" y2="4" className="knife-x" />
    </svg>
  );
}

export function FigTwoDims() {
  return (
    <Fig no="3.1" title="两个维度的规训">
      <div className="twodim">
        <section className="dim">
          <header>
            <span className="dim-no">维度一</span>
            <h4>动机产生</h4>
            <p>
              <Q>思想预检与自我阉割</Q>
            </p>
          </header>
          <div className="dim-flow">
            <div className="dim-start">
              <span className="impulse" aria-hidden="true" />
              原始冲动
              <small>例如杀人或夺取他人财产</small>
            </div>
            <div className="walls">
              {["法律的威慑", "道德的谴责", "自我良心的拷问"].map((w, i) => (
                <div key={w} className="wall" style={{ ["--d" as string]: `${0.4 + i * 0.2}s` }}>
                  {w}
                </div>
              ))}
            </div>
            <div className="weigh">
              <span className="weigh-t">权衡利弊</span>
              <span className="chip">对稳定生活的依恋</span>
              <span className="chip">对漫长刑期的恐惧</span>
              <span className="chip">不愿亡命天涯</span>
            </div>
            <div className="dim-end">
              <Q>在萌芽阶段就达成了自我否定</Q>
            </div>
          </div>
        </section>

        <section className="dim">
          <header>
            <span className="dim-no">维度二</span>
            <h4>能力施展</h4>
            <p>
              <Q>切断了物理能力与现实结果之间的联系</Q>
            </p>
          </header>
          <div className="dim-flow">
            <ul className="checks">
              {["充足的资金", "健全的四肢", "物理行走能力", "语言沟通能力"].map((c, i) => (
                <li key={c} style={{ ["--d" as string]: `${0.3 + i * 0.15}s` }}>
                  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
                    <path d="M3 8.5 L6.5 12 L13 4.5" className="check-path" />
                  </svg>
                  {c}
                </li>
              ))}
            </ul>
            <div className="barrier">
              <span>抽象法律秩序</span>
              <small>
                <Q>人类后天凭空捏造出的</Q>
              </small>
            </div>
            <div className="dim-end dim-knife">
              <KnifeIcon />
              <span>
                <Q>无法在商店里直接购买到一把普通的菜刀</Q>
              </span>
            </div>
          </div>
        </section>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 3.2 抽象 → 实体 ───────────────────────── */
function IcoShield() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path d="M16 3 L27 7 V15 C27 22 22 27 16 29 C10 27 5 22 5 15 V7 Z" />
      <path d="M11 16 L15 20 L22 12" />
    </svg>
  );
}
function IcoCourt() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path d="M4 12 L16 4 L28 12 Z" />
      <path d="M7 14 V25 M12.5 14 V25 M19.5 14 V25 M25 14 V25" />
      <path d="M4 28 H28" />
    </svg>
  );
}
function IcoPrison() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <rect x="5" y="5" width="22" height="22" rx="2" />
      <path d="M11 5 V27 M16 5 V27 M21 5 V27" />
    </svg>
  );
}

export function FigAbstract() {
  return (
    <Fig no="3.2" title="抽象构念如何落地">
      <div className="abs">
        <div className="abs-row abs-ghost">
          {["法律", "道德", "伦理观念"].map((t) => (
            <span key={t} className="ghost-box">
              {t}
            </span>
          ))}
        </div>
        <p className="abs-cap">
          后天抽象构念 · <Q>并非物理世界天然存在的实体</Q>
        </p>
        <div className="abs-src">
          <span className="label-sm">来源</span>
          <span className="chip">统治阶级的需要</span>
          <span className="chip">特定群体的偏好</span>
          <span className="chip">理性互动中妥协产出</span>
        </div>
        <Arrow label={<Q>为了让这些非切实的抽象概念干预真实的物理世界</Q>} />
        <div className="abs-row abs-solid">
          <span className="solid-box">
            <IcoShield />
            警察
          </span>
          <span className="solid-box">
            <IcoCourt />
            法院
          </span>
          <span className="solid-box">
            <IcoPrison />
            监狱
          </span>
        </div>
        <p className="abs-cap">
          <Q>切实的物理执行实体</Q>
        </p>
        <Arrow label="强行嫁接" />
        <div className="abs-ground">
          <Q>真实的物理事件与人类整体</Q>
        </div>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 4.1 收窄的河道 ───────────────────────── */
export function FigFunnel() {
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const rows: { tag: string; body: ReactNode; chips?: string[] }[] = [
    { tag: "原始时代", body: <Q>完整的绝对自由</Q> },
    { tag: "恐惧", body: <Q>伴随绝对自由而来的绝对混乱与不确定性</Q> },
    { tag: "社会建构", body: <Q>开始自我分割、压制并抹杀自由</Q> },
    { tag: "理性觉察", body: <>察觉到<Q>自身处境的荒谬与窒息</Q>，却<Q>创造新锁链</Q></> },
    { tag: "保障机制", body: <>为了缓和绝对奴役的痛苦，人类发明了：</>, chips: ["法条", "宗教教义", "工会组织", "民主投票", "自然法学说"] },
    { tag: "趋势", body: <Q>只是在放缓人类自由彻底消失的进度</Q> },
  ];
  // 河道宽度函数：早期骤降，机制阶段放缓但从不回升
  const bw = Math.max(40, Math.min(w * (w < 480 ? 0.27 : 0.34), 210));
  const cx = bw / 2 + 4;
  const widthAt = (t: number) => {
    if (t <= 0.55) return 1 - 0.62 * (1 - Math.pow(1 - t / 0.55, 2.2));
    return 0.38 * (1 - 0.8 * Math.pow((t - 0.55) / 0.45, 1.1));
  };
  let pathL = "",
    pathR = "";
  const N = 60;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const y = t * h;
    const half = (widthAt(t) * bw) / 2;
    pathL += `${i === 0 ? "M" : "L"}${(cx - half).toFixed(1)} ${y.toFixed(1)} `;
    pathR = `L${(cx + half).toFixed(1)} ${y.toFixed(1)} ` + pathR;
  }
  const band = `${pathL}${pathR}Z`;
  return (
    <Fig no="4.1" title="不断收窄的自由" foot="示意图：表现原文论述的走向，并非量化数据 · 引号内为原文原句">
      <div ref={ref} className="funnel" style={{ ["--bw" as string]: `${bw + 8}px` }}>
        {h > 0 && (
          <svg className="funnel-svg" width={bw + 8} height={h} aria-hidden="true">
            <defs>
              <linearGradient id="funnel-g" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--accent)" stopOpacity="0.85" />
                <stop offset="0.5" stopColor="var(--accent)" stopOpacity="0.45" />
                <stop offset="1" stopColor="var(--ink-3)" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <path d={band} fill="url(#funnel-g)" className="funnel-band" />
            <line x1={cx} y1="0" x2={cx} y2={h} className="funnel-flow" />
          </svg>
        )}
        <ol className="funnel-rows">
          {rows.map((r, i) => (
            <li key={i} style={{ ["--d" as string]: `${0.25 + i * 0.18}s` }}>
              <span className="funnel-tick" aria-hidden="true" />
              <div>
                <b>{r.tag}</b>
                <p>{r.body}</p>
                {r.chips && (
                  <div className="funnel-chips">
                    {r.chips.map((c) => (
                      <span key={c} className="chip chain-chip">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 5.1 两条路与三层地基 ───────────────────────── */
export function FigFoundation() {
  return (
    <Fig no="5.1" title="维持秩序的两条路">
      <div className="found">
        <div className="found-top">
          <Q>维持最低限度的秩序</Q>
        </div>
        <div className="fork" aria-hidden="true">
          <span />
        </div>
        <div className="found-paths">
          <div className="found-path is-a">
            <span className="found-or">要么</span>
            <p>
              <Q>彻底抛弃后天的人类构念，纯粹遵循物理原理进行赤裸裸的掠夺与防卫</Q>
            </p>
          </div>
          <div className="found-path is-b">
            <span className="found-or">要么</span>
            <p>
              <Q>包含一套能够完美处理自然物理世界与人类主观构念相互交错的机制</Q>
            </p>
            <div className="layers">
              <div className="layer l3">
                <i>③</i>
                <Q>在任何时候都具备绝对的普适性与一致性</Q>
              </div>
              <div className="layer l2">
                <i>②</i>
                <Q>建立在人类建构之上</Q>
              </div>
              <div className="layer l1">
                <i>①</i>
                <Q>起始于客观的物理现实</Q>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 5.2 双向瓦解 ───────────────────────── */
export function FigCollapse() {
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const topRef = useRef<HTMLDivElement | null>(null);
  const botRef = useRef<HTMLDivElement | null>(null);
  const tEl = topRef.current;
  const bEl = botRef.current;
  const top = tEl ? tEl.offsetTop + tEl.offsetHeight / 2 : 40;
  const bot = bEl ? bEl.offsetTop + bEl.offsetHeight / 2 : h - 40;
  const xl = 10,
    xr = w - 10;
  const r = Math.max(8, Math.min(60, (bot - top) / 2 - 4));
  const mid = (top + bot) / 2;
  const left = `M ${w / 2} ${top} H ${xl + r} Q ${xl} ${top} ${xl} ${top + r} V ${bot - r} Q ${xl} ${bot} ${xl + r} ${bot} H ${w / 2}`;
  const right = `M ${w / 2} ${bot} H ${xr - r} Q ${xr} ${bot} ${xr} ${bot - r} V ${top + r} Q ${xr} ${top} ${xr - r} ${top} H ${w / 2}`;
  return (
    <Fig no="5.2" title="逻辑的双向瓦解">
      <div ref={ref} className="cloop">
        {w > 0 && h > 0 && (
          <svg className="cloop-svg" width={w} height={h} aria-hidden="true">
            <path d={left} className="loop loop-a" />
            <path d={right} className="loop loop-b" />
            <path d={`M ${xl - 6} ${mid - 5} L ${xl} ${mid + 4} L ${xl + 6} ${mid - 5}`} className="loop-head" stroke="var(--accent-2)" />
            <path d={`M ${xr - 6} ${mid + 5} L ${xr} ${mid - 4} L ${xr + 6} ${mid + 5}`} className="loop-head" stroke="var(--accent)" />
          </svg>
        )}
        <div ref={topRef} className="cnode cnode-top">
          <b>物理行为</b>
          <small>
            <Q>在物理上切实发生的行为</Q>
          </small>
        </div>
        <div className="clabel clabel-r">
          可被<Q>全盘否定</Q>
        </div>
        <div className="ccore">
          <span className="ccore-crack" aria-hidden="true" />
          <b>“社会”的存在基础</b>
          <small>
            <Q>彻底消失</Q>
          </small>
        </div>
        <div className="clabel clabel-l">
          <Q>同样可以</Q>被直接暴力否定
        </div>
        <div ref={botRef} className="cnode cnode-bot">
          <b>凭空构建的规则</b>
          <small>
            <span className="q-plain">“权利观念”或“法定规则”</span> · 契约 · 法律
          </small>
        </div>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 5.3 断裂 ───────────────────────── */
export function FigRift() {
  return (
    <Fig no="5.3" title="一致性的断裂">
      <div className="rift-head">
        <span className="chip">奥地利经济学派</span>
        <span className="chip">安那其资本主义</span>
      </div>
      <div className="rift">
        <div className="rift-half rift-a">
          <span className="label-sm">一方面</span>
          <p>
            <Q>激烈地承认物理实在性，抗拒任何公权力的强制干预</Q>
          </p>
        </div>
        <div className="rift-crack" aria-hidden="true">
          <svg viewBox="0 0 20 200" preserveAspectRatio="none" className="crack-v">
            <path pathLength={100} d="M10 0 L6 22 L13 40 L7 62 L14 84 L5 106 L12 128 L7 150 L13 172 L9 200" />
          </svg>
          <svg viewBox="0 0 200 20" preserveAspectRatio="none" className="crack-h">
            <path pathLength={100} d="M0 10 L22 6 L40 13 L62 7 L84 14 L106 5 L128 12 L150 7 L172 13 L200 9" />
          </svg>
        </div>
        <div className="rift-half rift-b">
          <span className="label-sm">另一方面</span>
          <p>
            <Q>强行引入了带有强烈主观偏好和人类后天构念的规则</Q>
          </p>
          <div className="rift-chips">
            <span className="chip">互不侵犯原则</span>
            <span className="chip">自我所有权</span>
          </div>
        </div>
      </div>
      <div className="rift-verdict">
        <span className="label-sm">原文判断</span>
        <p>
          <Q>沦为一种私人口味与道德偏见的强加</Q>，<Q>与他们所猛烈批判的国家主义强权别无二致</Q>
        </p>
      </div>
    </Fig>
  );
}

/* ───────────────────────── 6.1 追求 vs 恢复 ───────────────────────── */
export function FigRestore() {
  return (
    <Fig no="6.1" title="“追求”与“恢复”">
      <div className="restore">
        <div className="rs rs-seek">
          <span className="rs-word">
            <s>追求</s>
            <s>争取</s>
          </span>
          <p>
            暗示着自由是<Q>一种有待社会赐予、有待契约批准的后天建构物</Q>
          </p>
          <Arrow />
          <p className="rs-out">
            <Q>在无形中承认了统治与奴役的先在性</Q>
          </p>
        </div>
        <div className="rs rs-restore">
          <span className="rs-word rs-big">恢复</span>
          <p>
            <Q>一种事实宣告</Q>
          </p>
          <Arrow />
          <p className="rs-out">
            <Q>绝对自由是每一个自然个体与生俱来的、最基本的物理实然状态</Q>
          </p>
        </div>
      </div>
    </Fig>
  );
}
