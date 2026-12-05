import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Globe2, Radio, Satellite, ShieldCheck } from "lucide-react";
import { CEILING, FEED, IMAGES, META, OUTPOSTS, REGIONS, STATS } from "../data/ims";
import Emblem from "./Emblem";
import { CountUp, Reveal, Stamp, Typewriter, useClock } from "./ui";

/* 等距圆柱投影（示意坐标，非精确地图） */
const px = (lon: number) => ((lon + 180) / 360) * 360;
const py = (lat: number) => ((90 - lat) / 180) * 180;

/* 标签排布：避免欧洲密集簇互相压盖 */
const LABEL_CFG: Record<string, { dx: number; dy: number; anchor?: "start" | "end"; hide?: boolean }> = {
  HQ: { dx: 6, dy: 9 },
  EU: { dx: -5, dy: -3, anchor: "end" },
  "OP-12": { dx: 0, dy: 0, hide: true },
  "OP-03": { dx: 4, dy: 10 },
  ME: { dx: 7, dy: -2 },
  AP: { dx: 5, dy: 3 },
  AM: { dx: 5, dy: 3 },
  AF: { dx: 5, dy: 3 },
  "OP-19": { dx: 5, dy: 3 },
  "OP-07": { dx: 5, dy: 3 },
};

function WorldSchematic() {
  const nodes = [
    ...REGIONS.map((r) => ({ ...r, key: r.code, label: `${r.code} · ${r.city}`, hq: r.code === "HQ" })),
    ...OUTPOSTS.map((o) => ({ ...o, key: o.code, label: o.code, hq: false })),
  ];
  return (
    <svg viewBox="0 0 360 180" className="w-full h-auto" aria-label="全球监测网示意图">
      {/* 经纬网 */}
      <g stroke="var(--color-line)" strokeWidth="0.5">
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`v${i}`} x1={i * 36} y1={0} x2={i * 36} y2={180} />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={(i + 1) * 30} x2={360} y2={(i + 1) * 30} />
        ))}
      </g>
      <line x1={0} y1={90} x2={360} y2={90} stroke="var(--color-line2)" strokeWidth="0.7" strokeDasharray="3 3" />
      {/* 总部与各节点的连线 */}
      <g stroke="var(--color-brass)" strokeWidth="0.5" opacity="0.4" fill="none">
        {nodes.filter((n) => !n.hq).map((n) => (
          <path
            key={n.label}
            d={`M ${px(6.14)} ${py(46.2)} Q ${(px(6.14) + px(n.lon)) / 2} ${Math.min(py(46.2), py(n.lat)) - 18} ${px(n.lon)} ${py(n.lat)}`}
            strokeDasharray="2 3"
          />
        ))}
      </g>
      {/* 节点 */}
      {nodes.map((n, i) => (
        <g key={n.label}>
          <circle
            cx={px(n.lon)} cy={py(n.lat)} r={n.hq ? 5 : 3.4}
            fill="none"
            stroke={n.hq ? "var(--color-brass)" : "var(--color-teal)"}
            strokeWidth="0.8"
            className="node-ping"
            style={{ animationDelay: `${i * 0.35}s` }}
          />
          <circle
            cx={px(n.lon)} cy={py(n.lat)} r={n.hq ? 2.6 : 1.7}
            fill={n.hq ? "var(--color-brass)" : "var(--color-teal)"}
          />
          {!LABEL_CFG[n.key]?.hide && (
            <text
              x={px(n.lon) + (LABEL_CFG[n.key]?.dx ?? 5)}
              y={py(n.lat) + (LABEL_CFG[n.key]?.dy ?? 2.5)}
              fontSize="6.5"
              textAnchor={LABEL_CFG[n.key]?.anchor ?? "start"}
              fontFamily="IBM Plex Mono, monospace"
              fill={n.hq ? "var(--color-brass)" : "var(--color-dim)"}
            >
              {n.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

function Radar() {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden>
      <g stroke="var(--color-line2)" fill="none" strokeWidth="0.8">
        <circle cx="50" cy="50" r="46" />
        <circle cx="50" cy="50" r="32" opacity="0.7" />
        <circle cx="50" cy="50" r="18" opacity="0.5" />
        <line x1="4" y1="50" x2="96" y2="50" opacity="0.5" />
        <line x1="50" y1="4" x2="50" y2="96" opacity="0.5" />
      </g>
      <g className="radar-sweep">
        <path d="M 50 50 L 50 4 A 46 46 0 0 1 79 14 Z" fill="var(--color-teal)" opacity="0.16" />
        <line x1="50" y1="50" x2="50" y2="4" stroke="var(--color-teal)" strokeWidth="1.2" opacity="0.85" />
      </g>
      <circle cx="66" cy="34" r="2" fill="var(--color-teal)" className="lamp" />
      <circle cx="35" cy="62" r="1.6" fill="var(--color-brass)" className="lamp" style={{ animationDelay: "2s" }} />
      <circle cx="58" cy="70" r="1.4" fill="var(--color-sky)" className="lamp" style={{ animationDelay: "4s" }} />
    </svg>
  );
}

function PhotoCard({
  src, code, caption, place, delay,
}: {
  src: string; code: string; caption: string; place: string; delay: 1 | 2 | 3;
}) {
  return (
    <Reveal delay={delay} className="group relative">
      <div className="tab-clip inline-block bg-panel2 border border-line border-b-0 px-3 py-1 font-mono text-[10px] tracking-[0.25em] text-brass relative z-10">
        {code}
      </div>
      <div className="relative -mt-px border border-line bg-panel overflow-hidden">
        <div className="aspect-[16/9] overflow-hidden bg-panel2">
          <img
            src={src}
            alt={caption}
            loading="lazy"
            className="w-full h-full object-cover opacity-80 saturate-[0.75] transition-all duration-700 group-hover:opacity-100 group-hover:saturate-100 group-hover:scale-[1.04]"
            onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-abyss/90 via-transparent to-abyss/20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 p-3.5 flex items-end justify-between gap-2">
          <div>
            <div className="font-display font-semibold text-sm text-ink">{caption}</div>
            <div className="font-mono text-[10px] text-dim tracking-wider mt-0.5">{place}</div>
          </div>
          <Satellite size={14} className="text-teal shrink-0 mb-1 opacity-70" />
        </div>
      </div>
    </Reveal>
  );
}

export default function Cover() {
  const { utc, gva, date } = useClock();
  const [feedIdx, setFeedIdx] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setFeedIdx((v) => (v + 1) % FEED.length), 4200);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="cover" className="relative pt-8 md:pt-14">
      {/* 文档抬头 */}
      <Reveal className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] md:text-[11px] tracking-[0.22em] text-faint mb-8 md:mb-12">
        <span className="text-brass">{META.docCode}</span>
        <span>{META.revision}</span>
        <span className="hidden sm:inline">通用基础设定 · 非具体档案</span>
        <span className="flex items-center gap-1.5 text-teal">
          <span className="w-1.5 h-1.5 bg-teal lamp inline-block" />
          内部公开层 L1
        </span>
        <span className="ml-auto hidden md:inline">{date} UTC</span>
      </Reveal>

      <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* 左：名义 */}
        <div className="lg:col-span-7">
          <Reveal className="flex items-start gap-5 md:gap-7">
            <div className="text-brass shrink-0 float-y">
              <Emblem size={104} animated className="hidden sm:block" />
              <Emblem size={72} animated className="sm:hidden" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-brass font-semibold tracking-[0.5em] text-lg md:text-2xl">
                I·M·S
              </div>
              <h1 className="font-display font-bold text-4xl md:text-6xl xl:text-7xl leading-tight tracking-wide mt-1">
                超自然<span className="text-brass">监测</span>学会
              </h1>
              <p className="font-display text-[11px] md:text-sm tracking-[0.18em] text-dim mt-2 uppercase">
                {META.nameEn}
              </p>
            </div>
          </Reveal>

          <Reveal delay={1} className="mt-7 border-l-2 border-brass/70 pl-4 md:pl-5">
            <p className="font-mono text-xs md:text-sm text-brass/90 tracking-[0.14em]">
              {META.mottoLatin}
            </p>
            <p className="font-display text-lg md:text-2xl font-semibold mt-1.5 text-ink min-h-[1.8em]">
              <Typewriter text={META.mottoZh} speed={110} />
            </p>
          </Reveal>

          <Reveal delay={2} className="mt-6 max-w-2xl text-sm md:text-[15px] leading-8 text-dim">
            {META.positioning}
          </Reveal>

          <Reveal delay={3} className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#grading"
              className="panel-cut inline-flex items-center gap-2 bg-brass text-abyss font-display font-bold text-sm px-5 py-2.5 hover:bg-paper transition-colors"
            >
              <ShieldCheck size={16} /> 查阅分级体系
            </a>
            <a
              href="#ledger"
              className="panel-cut inline-flex items-center gap-2 border border-line2 text-ink font-display font-semibold text-sm px-5 py-2.5 hover:border-brass hover:text-brass transition-colors"
            >
              <Globe2 size={16} /> 浏览案例索引
            </a>
            <Stamp text="内部资料" className="ml-1 hidden md:inline-block" />
          </Reveal>

          {/* 统计 */}
          <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-px bg-line border border-line">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={(i + 1) as 1 | 2 | 3 | 4} className="bg-panel p-4 hover:bg-panel2 transition-colors">
                <div className="font-display text-2xl md:text-3xl font-bold text-ink">
                  <CountUp to={s.value} />
                  <span className="text-xs text-brass ml-1 font-semibold">{s.suffix}</span>
                </div>
                <div className="text-xs text-dim mt-1 font-medium">{s.label}</div>
                <div className="text-[10px] text-faint mt-1 leading-4">{s.note}</div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 右：监测台 */}
        <Reveal delay={2} className="lg:col-span-5">
          <div className="border border-line bg-panel/80 backdrop-blur-sm">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-line">
              <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] text-teal">
                <Radio size={12} className="lamp" /> LIVE · 全球监测网
              </span>
              <span className="font-mono text-[10px] text-faint tracking-widest">SCHEMATIC / 示意坐标</span>
            </div>
            <div className="p-3 border-b border-line bg-deep/60">
              <WorldSchematic />
            </div>
            <div className="grid grid-cols-[92px_1fr] border-b border-line">
              <div className="p-3 border-r border-line">
                <Radar />
              </div>
              <div className="p-3.5 flex flex-col justify-center gap-1.5 font-mono text-[11px]">
                <div className="flex justify-between text-dim">
                  <span className="text-faint">UTC</span>
                  <span className="text-ink tracking-widest">{utc}</span>
                </div>
                <div className="flex justify-between text-dim">
                  <span className="text-faint">日内瓦 HQ</span>
                  <span className="text-ink tracking-widest">{gva}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-faint">在册异常告警</span>
                  <span className="text-teal">0 · 常态</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-faint">现役围界</span>
                  <span className="text-brass">3 处 · 稳定</span>
                </div>
              </div>
            </div>
            <div className="px-4 py-3 flex items-start gap-2.5 min-h-[58px]">
              <Activity size={13} className="text-brass mt-0.5 shrink-0" />
              <p key={feedIdx} className="row-in font-mono text-[11px] leading-5 text-dim">
                {FEED[feedIdx]}
              </p>
            </div>
          </div>

          {/* 威胁上限 */}
          <div className="mt-4 border border-alert/40 bg-alert/[0.06] p-4">
            <div className="flex items-center gap-2 text-alert font-display font-bold text-sm tracking-wider">
              <AlertTriangle size={15} />
              {CEILING.title}
              <span className="ml-auto font-mono text-[9px] text-alert/60 tracking-widest hidden sm:inline">HARD LIMIT</span>
            </div>
            <p className="mt-2 font-display font-bold text-lg text-ink">{CEILING.line}</p>
            <p className="mt-1.5 text-xs leading-6 text-dim">{CEILING.detail}</p>
            <p className="mt-2 font-mono text-[9px] tracking-[0.2em] text-alert/50">{CEILING.code}</p>
          </div>
        </Reveal>
      </div>

      {/* 外勤图档 */}
      <div className="mt-14 md:mt-20 grid sm:grid-cols-3 gap-5">
        <PhotoCard delay={1} src={IMAGES.moai} code="CL-SITE-003 / IMG" caption="阿胡汤加里基 · 摩艾石像群" place="拉帕努伊（复活节岛）· OP-07 档案图" />
        <PhotoCard delay={2} src={IMAGES.pyramid} code="EG-SITE-001 / IMG" caption="吉萨金字塔群 · 暮色剪影" place="埃及 · 吉萨高原 · OP-03 档案图" />
        <PhotoCard delay={3} src={IMAGES.fog} code="OP-12 / IMG" caption="温带前哨 · 雾季例巡" place="索尔兹伯里平原外围 · 训练档案图" />
      </div>

      {/* 滚动简报带 */}
      <Reveal className="mt-12 border-y border-line bg-deep/70 overflow-hidden">
        <div className="flex whitespace-nowrap ticker-track w-max py-2.5">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0">
              {FEED.map((f, i) => (
                <span key={i} className="mx-6 font-mono text-[11px] text-faint inline-flex items-center gap-2">
                  <span className="w-1 h-1 bg-brass/70 inline-block" />
                  {f}
                </span>
              ))}
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}