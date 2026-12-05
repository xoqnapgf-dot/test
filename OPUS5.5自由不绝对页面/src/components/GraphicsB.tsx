import { useInView } from "../lib/hooks";
import { Figure } from "./Blocks";

/* ─────────────── 叁 · 自由的剩余（示意曲线） ─────────────── */
export function CurveGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const pts = [
    { x: 6, y: 14, t: "原始时代", d: "完整的绝对自由" },
    { x: 27, y: 50, t: "出于恐惧的社会建构", d: "自我分割、压制并抹杀自由" },
    { x: 52, y: 68, t: "理性高度发达", d: "察觉处境的荒谬与窒息" },
    { x: 72, y: 77, t: "新锁链", d: "法条 · 教义 · 工会 · 投票 · 自然法学说" },
    { x: 94, y: 84, t: "今天", d: "仍在下降，只是更慢" },
  ];
  // 与 pts 对应的 SVG 坐标（viewBox 1000×400）
  const d = "M60 56 C 160 60, 210 150, 270 200 S 420 262, 520 272 S 640 300, 720 308 S 860 330, 940 336";
  return (
    <Figure label="图解 5 · 示意图（非统计数据）" title="文明史：一条只降不升的曲线">
      <div ref={ref} className={inView ? "in" : ""}>
        <div className="relative w-full" style={{ aspectRatio: "1000 / 400" }}>
          <svg viewBox="0 0 1000 400" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--accent)" stopOpacity=".28" />
                <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* 基准线：原始的绝对自由 */}
            <line x1="40" y1="56" x2="980" y2="56" stroke="var(--mute)" strokeDasharray="4 6" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {/* 并未发生的上升 */}
            <path d="M270 200 C 420 170, 600 110, 900 70" fill="none" stroke="var(--mute)" strokeOpacity=".5" strokeDasharray="2 7" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            <path d={`${d} L 940 400 L 60 400 Z`} fill="url(#cv)" className="transition-opacity duration-[2000ms]" style={{ opacity: inView ? 1 : 0 }} />
            <path
              d={d}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="draw"
              style={{ ["--len" as string]: 1100 }}
              vectorEffect="non-scaling-stroke"
            />
            <line x1="40" y1="20" x2="40" y2="380" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            <line x1="40" y1="380" x2="985" y2="380" stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
          </svg>
          {pts.map((p, i) => (
            <span
              key={p.t}
              className="absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent bg-[var(--surface-solid)] font-mono text-[10px] text-accent transition-all duration-700 sm:h-7 sm:w-7 sm:text-[11px]"
              style={{ left: `${p.x}%`, top: `${p.y}%`, opacity: inView ? 1 : 0, transitionDelay: `${600 + i * 250}ms`, boxShadow: "var(--glow)" }}
            >
              {i + 1}
            </span>
          ))}
          <span className="absolute right-[2%] top-[4%] hidden font-serif t-2xs italic text-mute sm:block">原始的绝对自由（基准）</span>
          <span className="absolute left-[58%] top-[17%] hidden -rotate-[8deg] font-serif t-2xs italic text-mute line-through decoration-blood sm:block">
            “文明进步 → 更多自由”
          </span>
          <span className="absolute -left-1 top-1/2 hidden origin-center -translate-x-1/2 -rotate-90 font-mono text-[10px] tracking-widest text-mute md:block">
            自由的剩余
          </span>
        </div>
        <ol className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {pts.map((p, i) => (
            <li key={p.t} className={`node flex gap-2.5 p-3 lg:flex-col lg:gap-1 ${i === 0 ? "hot" : ""}`}>
              <span className="font-mono text-[11px] text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <b className="block t-sm text-ink">{p.t}</b>
                <span className="t-xs leading-relaxed text-mute">{p.d}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-center t-xs text-mute sm:hidden">虚线基准为原始的绝对自由；曲线仅为示意，不代表统计数据。</p>
      </div>
    </Figure>
  );
}

/* ─────────────── 叁 · 五条新锁链 ─────────────── */
export function ChainsGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const links = ["法条", "宗教教义", "工会组织", "民主投票", "自然法学说"];
  return (
    <Figure label="图解 6 · 用理性兜圈子" title="为了缓和奴役的痛苦，人类发明了">
      <div ref={ref} className={inView ? "in" : ""}>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-5 sm:gap-x-0">
          {links.map((l, i) => (
            <div key={l} className="flex items-center">
              <div
                className="reveal relative grid min-h-[64px] min-w-[112px] place-items-center rounded-[999px] px-5 text-center sm:min-w-[132px]"
                style={{
                  ["--d" as string]: `${i * 140}ms`,
                  border: "3px solid var(--ink2)",
                  boxShadow: "inset 0 0 0 4px var(--bg), inset 0 0 0 5px var(--line-strong)",
                  transform: `rotate(${i % 2 ? 4 : -4}deg)`,
                }}
              >
                <span className="font-serif t-sm font-bold tracking-wider text-ink">{l}</span>
              </div>
              {i < links.length - 1 && (
                <span aria-hidden className="mx-[-6px] hidden h-[16px] w-[30px] sm:block rounded-full border-[3px] border-[var(--ink2)] opacity-70" />
              )}
            </div>
          ))}
        </div>
        <div className="mx-auto mt-8 max-w-[560px] text-center">
          <p className="t-sm leading-relaxed text-ink2">
            它们无一例外，都是为了否定和禁锢绝对自由而量身定制的——
          </p>
          <p className="mt-2 font-brush t-xl text-accent">只是在放缓消失的进度</p>
        </div>
      </div>
    </Figure>
  );
}

/* ─────────────── 肆 · 秩序的两条路 ─────────────── */
export function ForkGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const reqs = ["起始于客观的物理现实", "建立在人类建构之上", "任何时候都具备绝对的普适性与一致性"];
  return (
    <Figure label="图解 7 · 维持最低限度的秩序" title="要么……要么……">
      <div ref={ref} className={`grid gap-4 md:grid-cols-2 ${inView ? "in" : ""}`}>
        <div className="node p-5">
          <p className="font-brush t-2xl text-mute">要么</p>
          <p className="mt-2 font-serif t-base font-bold text-ink">像原始社会那样</p>
          <p className="mt-2 t-sm leading-relaxed text-ink2">彻底抛弃后天的人类构念，纯粹遵循物理原理进行赤裸裸的掠夺与防卫。</p>
        </div>
        <div className="node hot p-5">
          <p className="font-brush t-2xl text-accent">要么</p>
          <p className="mt-2 font-serif t-base font-bold text-ink">一套能完美处理交错的机制</p>
          <p className="mt-2 t-sm leading-relaxed text-ink2">处理自然物理世界与人类主观构念的相互交错，且必须：</p>
          <ul className="mt-3 space-y-2">
            {reqs.map((r, i) => (
              <li key={r} className="reveal flex items-start gap-2.5" style={{ ["--d" as string]: `${300 + i * 200}ms` }}>
                <span className="mt-[3px] grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent font-mono text-[10px] text-[var(--bg)]">
                  {i + 1}
                </span>
                <span className="t-sm text-ink">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Figure>
  );
}

/* ─────────────── 肆 · 逻辑的双向瓦解 ─────────────── */
export function CollapseGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Figure label="图解 8 · 双向瓦解" title="互相否定，社会的基础便消失">
      <div ref={ref} className={`grid items-center gap-3 md:grid-cols-[1fr_minmax(150px,220px)_1fr] ${inView ? "in" : ""}`}>
        <div className="node p-5 text-center">
          <p className="font-mono t-2xs uppercase tracking-[0.3em] text-mute">物理</p>
          <p className="mt-1 font-serif t-lg font-bold text-ink">切实发生的行为</p>
          <p className="mt-1 t-xs text-mute">包括直接暴力</p>
        </div>

        <div className="relative mx-auto h-[150px] w-[150px] md:h-[200px] md:w-full">
          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full rotate-90 md:rotate-0" aria-hidden>
            <defs>
              <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" />
              </marker>
              <marker id="ah2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="var(--ink2)" />
              </marker>
            </defs>
            <path d="M185 70 C 140 20, 60 20, 15 70" fill="none" stroke="var(--accent)" strokeWidth="1.8" markerEnd="url(#ah)" className="dash-move" />
            <path d="M15 130 C 60 180, 140 180, 185 130" fill="none" stroke="var(--ink2)" strokeWidth="1.8" markerEnd="url(#ah2)" className="dash-move" />
            {/* 裂痕 */}
            <path
              d="M100 62 L92 82 L106 96 L94 116 L104 138"
              fill="none"
              stroke="var(--blood)"
              strokeWidth="2.2"
              strokeLinejoin="round"
              className="draw"
              style={{ ["--len" as string]: 120, ["--d" as string]: "600ms" }}
            />
          </svg>
        </div>

        <div className="node p-5 text-center">
          <p className="font-mono t-2xs uppercase tracking-[0.3em] text-mute">构念</p>
          <p className="mt-1 font-serif t-lg font-bold text-ink">权利观念 · 法定规则</p>
          <p className="mt-1 t-xs text-mute">契约、权利与法律</p>
        </div>
      </div>
      <div className="mt-5 grid gap-2 text-center sm:grid-cols-2">
        <p className="t-xs text-accent">→ 物理行为，可被凭空构建的规则全盘否定</p>
        <p className="t-xs text-ink2">← 规则，同样可被直接暴力的物理行为无情否定</p>
      </div>
      <p className="mt-5 text-center font-brush t-xl text-blood">“社会”的存在基础彻底消失</p>
    </Figure>
  );
}

/* ─────────────── 肆 · 断裂的天平 ─────────────── */
export function ScaleGraphic({ onTerm }: { onTerm: (id: string) => void }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Figure label="图解 9 · 一致性检验" title="奥地利经济学派 · 安那其资本主义">
      <div ref={ref} className={inView ? "in" : ""}>
        <div className="relative mx-auto w-full max-w-[560px]" style={{ aspectRatio: "560 / 250" }}>
          <svg viewBox="0 0 560 250" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            {/* 支柱 */}
            <path d="M280 70 L280 232 M220 238 L340 238" stroke="var(--ink2)" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="280" cy="64" r="7" fill="var(--accent)" />
            {/* 横梁：左右两段，在中点断开 */}
            <g
              style={{
                transformOrigin: "280px 64px",
                transform: inView ? "rotate(-7deg)" : "rotate(0deg)",
                transition: "transform 2.2s cubic-bezier(.3,1.5,.4,1) .4s",
              }}
            >
              <path d="M70 64 L272 64" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
              <path d="M70 64 L40 140 M70 64 L100 140" stroke="var(--mute)" strokeWidth="1" />
              <path d="M30 140 Q 70 165, 110 140 Z" fill="var(--accent-soft)" stroke="var(--ink2)" strokeWidth="1.5" />
            </g>
            <g
              style={{
                transformOrigin: "280px 64px",
                transform: inView ? "rotate(11deg)" : "rotate(0deg)",
                transition: "transform 2.2s cubic-bezier(.3,1.5,.4,1) .4s",
              }}
            >
              <path d="M288 64 L490 64" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
              <path d="M490 64 L460 140 M490 64 L520 140" stroke="var(--mute)" strokeWidth="1" />
              <path d="M450 140 Q 490 165, 530 140 Z" fill="var(--accent-soft)" stroke="var(--ink2)" strokeWidth="1.5" />
            </g>
            <path
              d="M280 40 L274 52 L286 60 L276 76 L284 90"
              fill="none"
              stroke="var(--blood)"
              strokeWidth="2.4"
              strokeLinejoin="round"
              className="draw"
              style={{ ["--len" as string]: 70, ["--d" as string]: "1600ms" }}
            />
          </svg>
          <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-full whitespace-nowrap font-serif t-xs text-blood">逻辑断裂</span>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5">
          <div className="node p-3.5 sm:p-5">
            <p className="font-mono t-2xs uppercase tracking-[0.24em] text-mute">一方面</p>
            <ul className="mt-2 space-y-1.5 t-sm leading-relaxed text-ink">
              <li>✓ 激烈地承认物理实在性</li>
              <li>✓ 抗拒任何公权力的强制干预</li>
            </ul>
          </div>
          <div className="node p-3.5 sm:p-5" style={{ borderColor: "var(--blood)" }}>
            <p className="font-mono t-2xs uppercase tracking-[0.24em] text-mute">另一方面</p>
            <ul className="mt-2 space-y-1.5 t-sm leading-relaxed text-ink">
              <li>
                ✕ 引入{" "}
                <button type="button" className="term" onClick={() => onTerm("nap")} style={{ font: "inherit" }}>
                  互不侵犯原则
                </button>
              </li>
              <li>
                ✕ 以及{" "}
                <button type="button" className="term" onClick={() => onTerm("self")} style={{ font: "inherit" }}>
                  自我所有权
                </button>
              </li>
              <li className="t-xs text-mute">带有主观偏好的后天构念</li>
            </ul>
          </div>
        </div>
        <p className="mx-auto mt-6 max-w-[620px] text-center t-sm leading-relaxed text-ink2">
          作者的判断：以某些人的特定主观喜好确立全社会的运行原则，
          <b className="text-accent">在实质上与其所批判的国家主义强权别无二致</b>。
        </p>
      </div>
    </Figure>
  );
}

/* ─────────────── 伍 · 追求 vs 恢复 ─────────────── */
export function RestoreGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Figure label="图解 10 · 词义之辨" title="不是“追求”，而是“恢复”">
      <div ref={ref} className={`grid gap-4 md:grid-cols-2 ${inView ? "in" : ""}`}>
        <div className="node relative p-5 sm:p-6">
          <p className="relative inline-block font-brush t-2xl text-mute">
            追求 · 争取
            <span className="strike-line absolute left-0 top-[55%] h-[3px] w-full bg-blood" style={{ ["--d" as string]: "700ms" }} />
          </p>
          <ul className="mt-4 space-y-3 t-sm leading-relaxed text-ink2">
            <li>暗示自由是一种 <b className="text-ink">有待社会赐予、有待契约批准</b> 的后天建构物</li>
            <li>无形中承认了 <b className="text-ink">统治与奴役的先在性</b></li>
          </ul>
        </div>
        <div className="node hot relative overflow-hidden p-5 sm:p-6">
          <p className="font-brush t-2xl text-accent" style={{ textShadow: "var(--glow)" }}>
            恢复
          </p>
          <ul className="mt-4 space-y-3 t-sm leading-relaxed text-ink2">
            <li>一种 <b className="text-ink">事实宣告</b></li>
            <li>
              绝对自由是每一个自然个体 <b className="text-ink">与生俱来的、最基本的物理实然状态</b>
            </li>
          </ul>
          <span
            className="stamp seal absolute right-4 top-4 grid h-14 w-14 place-items-center text-xl leading-tight sm:h-16 sm:w-16 sm:text-2xl"
            style={{ ["--d" as string]: "900ms" }}
          >
            实然
          </span>
        </div>
      </div>
    </Figure>
  );
}

/* ─────────────── 终章 · 樊笼撕裂 ─────────────── */
export function CageBreak({ src }: { src: string }) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.3 });
  const bars = Array.from({ length: 9 });
  return (
    <div ref={ref} className="relative mx-auto max-w-[1180px] px-4 sm:px-8">
      <div className="plate-frame relative overflow-hidden rounded-[4px]" style={{ aspectRatio: "3 / 2" }}>
        <img
          src={src}
          alt="被撕开的铁栏与断裂的锁链，一个人走向地平线上升起的太阳（铜版画风格插图）"
          loading="lazy"
          decoding="async"
          className="plate-img h-full w-full object-cover transition-transform duration-[3000ms] ease-out"
          style={{ transform: inView ? "scale(1)" : "scale(1.08)" }}
        />
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 55%, var(--bg) 100%)" }} />
        {/* 前景樊笼：进入视口后向两侧弯折撕开 */}
        <div className="pointer-events-none absolute inset-0 flex justify-between px-[4%]">
          {bars.map((_, i) => {
            const c = i - (bars.length - 1) / 2;
            const dir = Math.sign(c);
            return (
              <span
                key={i}
                className="block h-full w-[3px] rounded-full sm:w-[5px]"
                style={{
                  background: "linear-gradient(180deg, transparent, var(--ink) 12%, var(--ink) 88%, transparent)",
                  opacity: inView ? 0 : 0.75,
                  transform: inView ? `translateX(${dir * (120 + Math.abs(c) * 40)}%) rotate(${dir * (6 + Math.abs(c) * 3)}deg) scaleY(1.1)` : "none",
                  transition: `transform 2.4s cubic-bezier(.7,0,.2,1) ${300 + Math.abs(c) * 90}ms, opacity 2s ease ${900 + Math.abs(c) * 90}ms`,
                  transformOrigin: i % 2 ? "top center" : "bottom center",
                }}
              />
            );
          })}
        </div>
      </div>
      <p className="mt-4 text-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">Plate VI</span>
        <span className="ml-3 font-serif text-[13px] tracking-wider text-mute">撕裂虚妄的樊笼</span>
      </p>
    </div>
  );
}
