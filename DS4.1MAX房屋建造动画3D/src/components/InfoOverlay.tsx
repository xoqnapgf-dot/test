import { useEffect } from "react";
import { CHAPTERS, FILM_DURATION, minutesSeconds } from "../data/chapters";
import { cn } from "../utils/cn";
import { ArrowRight, ArrowUpRight, CloseIcon, PlayIcon } from "./Icons";
import type { InfoSection } from "./Chrome";

const NAV: Array<{ id: Exclude<InfoSection, null>; zh: string; en: string }> = [
  { id: "project", zh: "项目", en: "PROJECT" },
  { id: "tectonics", zh: "构造", en: "TECTONICS" },
  { id: "film", zh: "影片", en: "FILM" },
  { id: "studio", zh: "事务所", en: "STUDIO" },
];

const METRICS = [
  { value: "18,640", unit: "m²", label: "总建筑面积", en: "GROSS FLOOR AREA" },
  { value: "11.74", unit: "m", label: "建筑高度", en: "TO TOP OF ROOF" },
  { value: "5.9", unit: "m", label: "最大悬挑", en: "ROOF CANTILEVER" },
  { value: "24.8", unit: "m", label: "主跨", en: "LONGEST SPAN" },
];

const TECTONIC_SYSTEMS = [
  {
    number: "01",
    zh: "基座与场地",
    en: "PLINTH / SITE",
    metric: "640 mm",
    unit: "板厚",
    body: "27.8 × 22.6 m 的清水混凝土台明将建筑从潮间带轻轻托起。五级踏步嵌入黄铜防滑槽，东侧 1:12 无障碍坡道以无框玻璃栏板与潮池并行。",
    detail: "C40 清水混凝土 · 0.45 m 变形缝 · 石材散水",
  },
  {
    number: "02",
    zh: "主体结构",
    en: "PRIMARY FRAME",
    metric: "6.0 m",
    unit: "柱网",
    body: "6 m 规则柱网承托 24.8 m 大跨楼层梁，核心筒偏置，把最大无柱空间留给面向水面的公共大厅。梁柱交接处保留 20 mm 阴影缝，结构表达保持诚实。",
    detail: "C40 · 500 × 500 mm 柱 · 420 × 620 mm 主梁",
  },
  {
    number: "03",
    zh: "双层幕墙",
    en: "DOUBLE-SKIN",
    metric: "2.28 m",
    unit: "分格模数",
    body: "低铁超白玻璃与阳极氧化铝竖梃构成 2.28 m 模数呼吸幕墙。外片 12 mm 退深 120 mm，内片夹胶 12.52 mm；点支驳接爪与黄铜螺栓节点在近景可见。",
    detail: "Low-iron · U 1.1 W/m²K · IOR 1.52",
  },
  {
    number: "04",
    zh: "悬浮屋面",
    en: "FLOATING ROOF",
    metric: "24",
    unit: "根木肋",
    body: "A 面后张清水混凝土屋面向前悬挑 5.9 m，底面以 24 根柚木肋收束尺度。天窗格栅将热带正午切碎，室内地面成为一枚缓慢移动的日晷。",
    detail: "380 mm 后张板 · 30° 百叶 · 双层采光顶",
  },
  {
    number: "05",
    zh: "室内与楼梯",
    en: "INTERIOR / STAIR",
    metric: "24 × 200",
    unit: "踏步",
    body: "24 级悬浮折跑楼梯由 12 mm 折钢板梁支撑，踏步悬挑自核心筒，玻璃栏板不遮挡任何一条视线。5 m 挑高画廊以暖色灯槽与深色橡木地面收边。",
    detail: "FSC 柚木 · 折板钢梁 · 2700 K 灯槽",
  },
];

function DrawingPlate() {
  return (
    <svg viewBox="0 0 620 390" className="h-full w-full" role="img" aria-label="Architectural cross-section drawing">
      <defs>
        <pattern id="drawing-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="rgba(23,32,27,.055)" strokeWidth=".5" />
        </pattern>
        <pattern id="drawing-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgba(23,32,27,.18)" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="620" height="390" fill="url(#drawing-grid)" />
      <line x1="40" y1="308" x2="580" y2="308" stroke="rgba(23,32,27,.5)" strokeWidth=".8" />
      <line x1="40" y1="316" x2="580" y2="316" stroke="rgba(23,32,27,.2)" strokeWidth=".5" />
      <text x="44" y="334" fill="rgba(23,32,27,.4)" fontSize="7" letterSpacing="1.4">±0.000 SITE / 场地</text>
      <path d="M118 308h84v-25h-20v-38h250v38h-32v25h92" fill="none" stroke="rgba(23,32,27,.7)" strokeWidth="1.1" />
      <path d="M80 250h46v14h-46zM150 250h96v10h-96z" fill="url(#drawing-hatch)" stroke="rgba(23,32,27,.55)" strokeWidth=".7" />
      <path d="M404 250h120v12H404z" fill="url(#drawing-hatch)" stroke="rgba(23,32,27,.55)" strokeWidth=".7" />
      <path d="M200 308V272h72v36M342 308v-38h64v38" fill="none" stroke="rgba(23,32,27,.35)" strokeWidth=".6" strokeDasharray="2 2" />
      <path d="M224 308 292 266" fill="none" stroke="rgba(23,32,27,.58)" strokeWidth=".8" />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={224 + i * 8.4} y1={308 - i * 5.2} x2={232 + i * 8.4} y2={308 - i * 5.2} stroke="rgba(23,32,27,.38)" strokeWidth=".6" />
      ))}
      <path d="M450 245v-40h86v-20" fill="none" stroke="rgba(23,32,27,.6)" strokeWidth=".8" />
      <path d="M536 185v-24M526 185h20" stroke="rgba(23,32,27,.65)" strokeWidth=".8" />
      <text x="489" y="172" fill="rgba(23,32,27,.48)" fontSize="6.5" letterSpacing=".9">ROOF CANTILEVER 5,900</text>
      <line x1="536" y1="193" x2="536" y2="230" stroke="rgba(154,94,41,.7)" strokeWidth=".8" strokeDasharray="2 2" />
      <path d="M118 250v-46M118 204h32M118 188h8" stroke="rgba(23,32,27,.6)" strokeWidth=".8" fill="none" />
      <text x="128" y="186" fill="rgba(23,32,27,.44)" fontSize="6.5" letterSpacing="1">+11.740</text>
      <line x1="118" y1="142" x2="118" y2="308" stroke="rgba(154,94,41,.42)" strokeWidth=".5" strokeDasharray="10 3 2 3" />
      <line x1="490" y1="142" x2="490" y2="308" stroke="rgba(154,94,41,.42)" strokeWidth=".5" strokeDasharray="10 3 2 3" />
      <text x="260" y="352" fill="rgba(23,32,27,.4)" fontSize="6.5" letterSpacing="1.3">CROSS SECTION AA · 1:200</text>
      <g transform="translate(510,44)">
        <circle cx="0" cy="0" r="13" fill="none" stroke="rgba(23,32,27,.2)" strokeWidth=".6" />
        <path d="M0-15V5M0-15l-3 5h6z" fill="rgba(23,32,27,.55)" stroke="none" />
        <text x="20" y="2" fill="rgba(23,32,27,.4)" fontSize="6.5" letterSpacing="1">N</text>
      </g>
      <g transform="translate(40,42)">
        <text fill="rgba(23,32,27,.3)" fontSize="6" letterSpacing="1.4">MERIDIAN ATELIER</text>
        <text y="14" fill="rgba(23,32,27,.55)" fontSize="8" letterSpacing="1.1">TIDELINE CULTURAL PAVILION</text>
      </g>
    </svg>
  );
}

function ExplodedPlate() {
  return (
    <svg viewBox="0 0 560 470" className="h-full w-full" role="img" aria-label="Exploded tectonic assembly">
      <defs>
        <linearGradient id="layer-tint" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(23,32,27,.03)" />
          <stop offset="100%" stopColor="rgba(23,32,27,.11)" />
        </linearGradient>
      </defs>
      <g transform="translate(280 34)">
        <ellipse cx="0" cy="54" rx="158" ry="40" fill="none" stroke="rgba(23,32,27,.16)" strokeWidth=".7" strokeDasharray="3 3" />
      </g>
      <g transform="translate(280 50)">
        <path d="M-132 0 0-56 132 0 0 42Z" fill="url(#layer-tint)" stroke="rgba(23,32,27,.68)" strokeWidth=".9" />
        <path d="M-112-2 0-40 112-2 0 28Z" fill="none" stroke="rgba(23,32,27,.22)" strokeWidth=".5" />
        {Array.from({ length: 11 }).map((_, i) => (
          <path key={i} d={`M${-100 + i * 20} ${-6 - Math.abs(i - 5) * 3} ${-24 + i * 4.2} ${-26 + Math.abs(i - 5) * 1.6}`} stroke="rgba(23,32,27,.25)" strokeWidth=".5" />
        ))}
        <text x="142" y="4" fill="rgba(23,32,27,.45)" fontSize="6.4" letterSpacing="1.2">ROOF / 11.74 M</text>
      </g>
      <g transform="translate(280 142)">
        <path d="M-126 4 0-48 126 4 0 51Z" fill="rgba(255,255,255,.2)" stroke="rgba(23,32,27,.55)" strokeWidth=".8" />
        <path d="M-84 1 0-29 84 1 0 26Z" fill="none" stroke="rgba(23,32,27,.25)" strokeWidth=".5" />
        {Array.from({ length: 15 }).map((_, i) => (
          <path key={i} d={`M${-76 + i * 10.8} ${-2} ${-76 + i * 10.8} ${-20 + Math.abs(7 - i) * 1.25}`} stroke="rgba(23,32,27,.35)" strokeWidth=".65" />
        ))}
        <text x="134" y="16" fill="rgba(23,32,27,.45)" fontSize="6.4" letterSpacing="1.2">TIMBER FIN / 182</text>
      </g>
      <g transform="translate(280 225)">
        <path d="M-120 2 0-43 120 2 0 45Z" fill="rgba(169,194,183,.17)" stroke="rgba(23,32,27,.54)" strokeWidth=".8" />
        <path d="M-94-4 0-38 94-4 0 27Z" fill="none" stroke="rgba(23,32,27,.28)" strokeWidth=".5" />
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={i} x1={-88 + i * 25} y1={-1 - Math.abs(3.5 - i) * 4.2} x2={-88 + i * 25} y2={18 - Math.abs(3.5 - i) * 2} stroke="rgba(23,32,27,.28)" strokeWidth=".55" />
        ))}
        <text x="126" y="8" fill="rgba(23,32,27,.45)" fontSize="6.4" letterSpacing="1.2">GLASS SKIN / 2.28</text>
      </g>
      <g transform="translate(280 308)">
        <path d="M-109 0 0-48 109 0 0 43Z" fill="rgba(255,255,255,.1)" stroke="rgba(23,32,27,.65)" strokeWidth=".9" />
        <path d="M-76 0 0-32 76 0 0 29Z" fill="none" stroke="rgba(23,32,27,.34)" strokeWidth=".6" />
        {[-76, -40, 0, 40, 76].map((x) => (
          <line key={x} x1={x} y1={-2 - Math.abs(x) * 0.2} x2={x} y2={20 - Math.abs(x) * 0.12} stroke="rgba(23,32,27,.4)" strokeWidth=".8" />
        ))}
        <text x="115" y="10" fill="rgba(23,32,27,.45)" fontSize="6.4" letterSpacing="1.2">FRAME / 6.0 M</text>
      </g>
      <g transform="translate(280 382)">
        <path d="M-100-8 0 8 100-8 0-25Z" fill="rgba(23,32,27,.08)" stroke="rgba(23,32,27,.5)" strokeWidth=".8" />
        <path d="M-100-8v14L0 22l100-16V-8" fill="none" stroke="rgba(23,32,27,.65)" strokeWidth="1" />
        <text x="117" y="4" fill="rgba(23,32,27,.45)" fontSize="6.4" letterSpacing="1.2">PLINTH / ±0.000</text>
      </g>
      <line x1="72" y1="60" x2="72" y2="390" stroke="rgba(154,94,41,.35)" strokeWidth=".5" strokeDasharray="12 3 2 3" />
      <text x="42" y="238" fill="rgba(154,94,41,.6)" fontSize="6" letterSpacing="1.2" transform="rotate(-90 42 238)">TECTONIC HIERARCHY · 1:150</text>
    </svg>
  );
}

export function InfoOverlay({
  section,
  currentChapter,
  onClose,
  onNavigate,
  onPlayChapter,
  onPlayFromStart,
}: {
  section: InfoSection;
  currentChapter: number;
  onClose: () => void;
  onNavigate: (section: Exclude<InfoSection, null>) => void;
  onPlayChapter: (index: number) => void;
  onPlayFromStart: () => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!section) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-stretch justify-center bg-[#030908]/65 p-0 backdrop-blur-[14px] sm:items-center sm:p-5 lg:p-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Project dossier"
    >
      <div className="dossier-paper relative flex h-[100dvh] w-full max-w-[1360px] flex-col overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,.45)] sm:h-auto sm:max-h-[90vh]">
        <header className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#17201b]/14 px-5 sm:h-[72px] sm:px-8">
          <button type="button" onClick={() => onNavigate("project")} className="flex items-center gap-3 text-left" aria-label="Project home">
            <svg viewBox="0 0 34 30" className="h-6 w-7" fill="none" aria-hidden>
              <path d="M4 4.2h26M6.5 9.4h21" stroke="currentColor" strokeWidth="1" />
              <path d="M9.5 15 3 26h8.7L17 15H9.5Zm14.8 0L17.8 26H26l6.6-11h-8.3Z" stroke="currentColor" strokeWidth=".8" />
              <path d="M12.8 20.4h8.4" stroke="#9b6a39" strokeWidth=".9" />
            </svg>
            <span>
              <span className="block text-[9px] font-medium tracking-[.25em]">MERIDIAN</span>
              <span className="mt-[3px] block text-[6px] tracking-[.19em] text-[#17201b]/45">ARCHITECTURE / FILM</span>
            </span>
          </button>
          <nav className="hidden items-center gap-8 md:flex" aria-label="Dossier sections">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "relative flex items-baseline gap-1.5 pb-1 text-[9px] tracking-[.08em] transition-opacity",
                  section === item.id ? "text-[#17201b]" : "text-[#17201b]/40 hover:text-[#17201b]/75",
                )}
              >
                {item.zh}
                <span className="text-[5.5px] tracking-[.16em] opacity-60">{item.en}</span>
                {section === item.id && <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#17201b]" />}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onPlayFromStart}
              className="hidden items-center gap-2 border border-[#17201b]/22 px-3 py-2 text-[7px] uppercase tracking-[.16em] text-[#17201b]/70 transition-colors hover:border-[#17201b]/60 hover:text-[#17201b] sm:flex"
            >
              <PlayIcon className="h-2.5 w-2.5" /> PLAY FILM
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center border border-[#17201b]/16 text-[#17201b]/65 transition-colors hover:border-[#17201b]/55 hover:text-[#17201b]"
              aria-label="Close dossier"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div className="dossier-scroll min-h-0 flex-1 overflow-y-auto">
          {section === "project" && (
            <div>
              <div className="grid border-b border-[#17201b]/14 lg:grid-cols-[1.08fr_.92fr]">
                <div className="flex flex-col justify-between px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="h-[5px] w-[5px] rounded-full bg-[#9b6a39]" />
                      <span className="text-[7px] uppercase tracking-[.22em] text-[#17201b]/52">PROJECT DOSSIER · 2026 · 07</span>
                    </div>
                    <h2 className="font-display mt-7 max-w-[580px] text-[clamp(44px,5vw,74px)] font-light leading-[.9] tracking-[-.025em]">
                      A building shaped
                      <br />
                      <span className="italic">by the tide.</span>
                    </h2>
                    <div className="mt-6 flex items-center gap-5">
                      <span className="font-display text-[20px] tracking-[.18em]">潮汐之间</span>
                      <span className="h-px w-12 bg-[#17201b]/30" />
                      <span className="text-[7px] uppercase tracking-[.18em] text-[#17201b]/48">HAINAN · CHINA</span>
                    </div>
                    <p className="mt-7 max-w-[480px] text-[11px] font-light leading-[2.05] tracking-[.03em] text-[#17201b]/67">
                      汐岸艺术中心位于海南岛东南海岸的潮间带边缘。建筑将公共大厅抬升至最高潮位之上，以一道 5.9 m 悬挑的屋顶回应海风与太阳；镜面水池不是景观的装饰，而是建筑的第二立面。
                    </p>
                    <p className="mt-4 max-w-[480px] text-[9px] leading-[1.95] tracking-[.03em] text-[#17201b]/45">
                      设计以“结构即空间”为原则：6 m 柱网、偏置核心筒、双层呼吸幕墙与悬浮折跑楼梯共同构成可被阅读的建筑躯体。从清晨第一束低角度光，到蓝调时刻室内暖光逐层点亮，建筑在同一天里完成四次性格转变。
                    </p>
                  </div>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={onPlayFromStart}
                      className="group flex items-center gap-3 bg-[#17201b] px-4 py-3 text-[7px] uppercase tracking-[.18em] text-[#eee9dd] transition-colors hover:bg-[#2d3a31]"
                    >
                      <PlayIcon className="h-2.5 w-2.5" /> EXPERIENCE THE FILM
                      <span className="h-3 w-px bg-white/25" />
                      <span className="text-white/45">{minutesSeconds(FILM_DURATION)}</span>
                    </button>
                    <button type="button" onClick={() => onNavigate("tectonics")} className="group flex items-center gap-2 text-[7px] uppercase tracking-[.16em] text-[#17201b]/55 hover:text-[#17201b]">
                      EXPLORE TECTONICS <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
                <div className="relative min-h-[300px] border-t border-[#17201b]/14 bg-[#e3ddcf] p-3 lg:min-h-[510px] lg:border-l lg:border-t-0">
                  <div className="absolute left-4 top-4 z-10 flex items-center gap-2">
                    <span className="text-[6px] uppercase tracking-[.18em] text-[#17201b]/40">DRAWING 01 / SECTION AA</span>
                  </div>
                  <div className="h-full min-h-[280px] w-full">
                    <DrawingPlate />
                  </div>
                  <div className="absolute bottom-3 right-4 text-right text-[6px] uppercase leading-[1.8] tracking-[.15em] text-[#17201b]/33">
                    REALTIME GEOMETRY
                    <br />
                    NOT A RENDER
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 border-b border-[#17201b]/14 md:grid-cols-4">
                {METRICS.map((metric, index) => (
                  <div key={metric.en} className={cn("px-5 py-6 sm:px-8", index < 3 && "border-r border-[#17201b]/12")}>
                    <div className="flex items-baseline gap-1">
                      <span className="font-display text-[34px] font-light leading-none tracking-[-.02em]">{metric.value}</span>
                      <span className="text-[9px] tracking-[.04em] text-[#17201b]/48">{metric.unit}</span>
                    </div>
                    <div className="mt-3 text-[8px] tracking-[.1em] text-[#17201b]/65">{metric.label}</div>
                    <div className="mt-1 text-[5.5px] uppercase tracking-[.18em] text-[#17201b]/31">{metric.en}</div>
                  </div>
                ))}
              </div>
              <div className="grid gap-8 px-5 py-8 sm:px-8 md:grid-cols-3 lg:px-10">
                <div>
                  <div className="text-[7px] uppercase tracking-[.19em] text-[#17201b]/38">01 / SITE</div>
                  <h3 className="mt-3 font-display text-2xl font-light">两水之间</h3>
                  <p className="mt-3 text-[9px] leading-[1.9] text-[#17201b]/52">建筑坐落于潮池与陆地的交界处，入口台明、缓坡与湿生植物带形成一条连续的公共岸线。</p>
                </div>
                <div>
                  <div className="text-[7px] uppercase tracking-[.19em] text-[#17201b]/38">02 / LIGHT</div>
                  <h3 className="mt-3 font-display text-2xl font-light">光作为材料</h3>
                  <p className="mt-3 text-[9px] leading-[1.9] text-[#17201b]/52">5.9 m 悬挑屋面把热带高角度阳光引入室内深处，木肋将光切成有节律的横向条纹。</p>
                </div>
                <div>
                  <div className="text-[7px] uppercase tracking-[.19em] text-[#17201b]/38">03 / CRAFT</div>
                  <h3 className="mt-3 font-display text-2xl font-light">可阅读的细节</h3>
                  <p className="mt-3 text-[9px] leading-[1.9] text-[#17201b]/52">从对拉螺栓孔、石材拼缝到驳接爪与排水斗，每一处构造都在实时的几何中被保留。</p>
                </div>
              </div>
            </div>
          )}

          {section === "tectonics" && (
            <div className="grid lg:grid-cols-[1.03fr_.97fr]">
              <div className="border-b border-[#17201b]/14 px-5 py-8 sm:px-8 lg:border-b-0 lg:border-r lg:px-10 lg:py-10">
                <div className="text-[7px] uppercase tracking-[.22em] text-[#17201b]/42">TECTONIC ARCHIVE / 构造档案</div>
                <h2 className="font-display mt-5 text-[clamp(38px,4.4vw,60px)] font-light leading-[.92] tracking-[-.02em]">
                  Structure,
                  <br />
                  <span className="italic">honestly expressed.</span>
                </h2>
                <p className="mt-5 max-w-[440px] text-[10px] leading-[2] text-[#17201b]/55">
                  五个构造系统在剖面上发生关系：重量、围护、透气与光的进入。以下参数均为场景中的真实建模尺度，而非后期标注。
                </p>
                <div className="mt-7">
                  {TECTONIC_SYSTEMS.map((system) => (
                    <div key={system.number} className="grid grid-cols-[28px_1fr_auto] gap-3 border-t border-[#17201b]/14 py-4">
                      <span className="text-[7px] tabular-nums tracking-[.09em] text-[#9b6a39]">{system.number}</span>
                      <div>
                        <div className="flex items-baseline gap-2">
                          <h3 className="text-[10px] tracking-[.08em]">{system.zh}</h3>
                          <span className="text-[5.5px] uppercase tracking-[.16em] text-[#17201b]/30">{system.en}</span>
                        </div>
                        <p className="mt-2 max-w-[380px] text-[8px] leading-[1.85] text-[#17201b]/50">{system.body}</p>
                        <div className="mt-2 text-[6px] uppercase tracking-[.14em] text-[#17201b]/34">{system.detail}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-display text-[19px] leading-none">{system.metric}</div>
                        <div className="mt-1 text-[5.5px] tracking-[.12em] text-[#17201b]/34">{system.unit}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative min-h-[400px] bg-[#e3ddcf] p-4 lg:min-h-[660px]">
                <div className="absolute left-5 top-5 z-10 text-[6px] uppercase tracking-[.18em] text-[#17201b]/38">AXONOMETRIC EXPLODED VIEW / 01:150</div>
                <ExplodedPlate />
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between border-t border-[#17201b]/15 pt-2 text-[5.5px] uppercase tracking-[.14em] text-[#17201b]/33">
                  <span>ROOF · 640 MM PT CONCRETE</span>
                  <span>SKIN · LOW-IRON / ALUMINIUM</span>
                  <span>FRAME · C40</span>
                </div>
              </div>
            </div>
          )}

          {section === "film" && (
            <div className="grid lg:grid-cols-[.82fr_1.18fr]">
              <div className="border-b border-[#17201b]/14 px-5 py-8 sm:px-8 lg:border-b-0 lg:border-r lg:px-10 lg:py-10">
                <div className="text-[7px] uppercase tracking-[.22em] text-[#17201b]/42">A REALTIME FILM · 01:58</div>
                <h2 className="font-display mt-5 text-[clamp(44px,5vw,68px)] font-light leading-[.9] tracking-[-.025em]">
                  Seven chapters,
                  <br />
                  <span className="italic">one continuous light.</span>
                </h2>
                <p className="mt-6 max-w-[380px] text-[10px] leading-[2] text-[#17201b]/58">
                  影片由一条连续的样条摄影机路径构成，没有生硬切镜。从地景到构造，从正午到蓝调，建筑在七分钟的时间里完成一次完整的呼吸。
                </p>
                <div className="mt-7 border-y border-[#17201b]/14 py-4">
                  <div className="flex justify-between text-[6px] uppercase tracking-[.16em] text-[#17201b]/36">
                    <span>CAMERA</span>
                    <span>SPLINE / CINEMATIC</span>
                  </div>
                  <div className="mt-2 flex justify-between text-[6px] uppercase tracking-[.16em] text-[#17201b]/36">
                    <span>CAPTURE</span>
                    <span>REAL-TIME WEBGL</span>
                  </div>
                  <div className="mt-2 flex justify-between text-[6px] uppercase tracking-[.16em] text-[#17201b]/36">
                    <span>SOUND</span>
                    <span>GENERATIVE WEBAUDIO</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onPlayFromStart}
                  className="group mt-7 flex items-center gap-3 bg-[#17201b] px-4 py-3 text-[7px] uppercase tracking-[.18em] text-[#eee9dd]"
                >
                  <PlayIcon className="h-2.5 w-2.5" /> PLAY FROM PROLOGUE
                  <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              </div>
              <div className="px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-[7px] uppercase tracking-[.18em] text-[#17201b]/38">SCREENING INDEX / 放映序列</span>
                  <span className="text-[7px] tabular-nums tracking-[.12em] text-[#17201b]/30">{minutesSeconds(FILM_DURATION)}</span>
                </div>
                <div>
                  {CHAPTERS.map((chapter) => {
                    const active = chapter.index === currentChapter;
                    return (
                      <button
                        key={chapter.index}
                        type="button"
                        onClick={() => onPlayChapter(chapter.index)}
                        className={cn(
                          "group grid w-full grid-cols-[28px_1fr_auto] items-center gap-3 border-t border-[#17201b]/14 py-4 text-left transition-colors last:border-b",
                          active ? "text-[#17201b]" : "text-[#17201b]/70 hover:text-[#17201b]",
                        )}
                      >
                        <span className={cn("text-[7px] tabular-nums tracking-[.08em]", active ? "text-[#9b6a39]" : "text-[#17201b]/30")}>{chapter.number}</span>
                        <span>
                          <span className="flex items-center gap-2">
                            <span className="text-[11px] tracking-[.06em]">{chapter.zh}</span>
                            <span className="text-[5.5px] uppercase tracking-[.16em] text-[#17201b]/30">{chapter.en}</span>
                            {active && <span className="h-[3px] w-[3px] rounded-full bg-[#9b6a39]" />}
                          </span>
                          <span className="mt-1 block text-[8px] text-[#17201b]/37">{chapter.subtitle}</span>
                        </span>
                        <span className="flex items-center gap-3 text-[7px] tabular-nums text-[#17201b]/34">
                          {minutesSeconds(chapter.end - chapter.start)}
                          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#17201b]/18 transition-colors group-hover:border-[#17201b]/55 group-hover:bg-[#17201b] group-hover:text-[#eee9dd]">
                            <PlayIcon className="ml-px h-2 w-2" />
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-6 grid grid-cols-2 gap-5">
                  <div>
                    <div className="text-[6px] uppercase tracking-[.16em] text-[#17201b]/32">CAMERA MOTION</div>
                    <p className="mt-2 text-[8px] leading-[1.8] text-[#17201b]/48">连续 Catmull-Rom 样条 · 稳定器级微漂移 · 35 mm 等效视角。</p>
                  </div>
                  <div>
                    <div className="text-[6px] uppercase tracking-[.16em] text-[#17201b]/32">TIME OF DAY</div>
                    <p className="mt-2 text-[8px] leading-[1.8] text-[#17201b]/48">从日出 05:54 到夜幕 20:21，太阳位置与灯光同步过渡。</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === "studio" && (
            <div className="grid lg:grid-cols-[1fr_.8fr]">
              <div className="border-b border-[#17201b]/14 px-5 py-8 sm:px-8 lg:border-b-0 lg:border-r lg:px-10 lg:py-10">
                <div className="text-[7px] uppercase tracking-[.22em] text-[#17201b]/42">MERIDIAN ATELIER · PRACTICE</div>
                <h2 className="font-display mt-5 max-w-[520px] text-[clamp(42px,4.8vw,64px)] font-light leading-[.92] tracking-[-.02em]">
                  Between matter
                  <br />
                  <span className="italic">and atmosphere.</span>
                </h2>
                <p className="mt-6 max-w-[450px] text-[10px] leading-[2] text-[#17201b]/58">
                  Meridian 是一个以建筑、景观与数字影像交叉实践为背景的虚构设计事务所。我们相信，一件建筑作品最诚实的图像，是让观者能够读懂它的重量、节点与光线。
                </p>
                <div className="mt-8 grid grid-cols-[1fr_1fr] gap-x-8 gap-y-5">
                  {[
                    ["设计", "Architecture / Interiors", "建筑、室内与场地一体化"],
                    ["表现", "Realtime Visualisation", "WebGL、GLSL、实时摄影机"],
                    ["研究", "Material & Light", "材料、气候与日照性能"],
                    ["地点", "Hainan / Copenhagen", "18°15′N — 55°40′N"],
                  ].map(([zh, en, desc]) => (
                    <div key={en} className="border-t border-[#17201b]/14 pt-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-[9px] tracking-[.08em]">{zh}</span>
                        <span className="text-[5.5px] uppercase tracking-[.14em] text-[#17201b]/33">{en}</span>
                      </div>
                      <p className="mt-2 text-[8px] leading-[1.8] text-[#17201b]/42">{desc}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-9 max-w-[480px] border-y border-[#17201b]/14 py-4">
                  <div className="text-[6px] uppercase tracking-[.18em] text-[#17201b]/34">CREDITS / 虚构项目</div>
                  <div className="mt-2 grid grid-cols-2 gap-y-1 text-[8px] leading-[1.9] text-[#17201b]/55">
                    <span>Architecture & Environment</span><span className="text-right">Meridian Atelier</span>
                    <span>Realtime / Interaction</span><span className="text-right">Meridian Digital Craft</span>
                    <span>Soundscape</span><span className="text-right">Generative WebAudio System</span>
                  </div>
                </div>
              </div>
              <div className="bg-[#e3ddcf] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
                <div className="text-[7px] uppercase tracking-[.18em] text-[#17201b]/38">TECHNICAL NOTE / 技术说明</div>
                <div className="mt-5 space-y-4">
                  <h3 className="font-display text-3xl font-light leading-none">Everything here is generated, not downloaded.</h3>
                  <p className="text-[9px] leading-[1.95] text-[#17201b]/54">
                    建筑、地形、植被、水纹、天空、石材与木纹均由程序化几何和 Canvas/GLSL 材质在浏览器中生成。没有外部模型、贴图或 HDRI。画面完全可离线加载。
                  </p>
                </div>
                <div className="mt-6 border-t border-[#17201b]/14 pt-4">
                  {[
                    ["渲染", "Three.js · WebGL2"],
                    ["水面", "实时平面反射 + 多层法线"],
                    ["天空", "Rayleigh/Mie 近似程序化散射"],
                    ["结构", "构件级程序化建模"],
                    ["植物", "程序化分枝 + 叶簇卡片"],
                    ["音频", "WebAudio 合成器"],
                    ["后期", "ACES · Bloom · FXAA"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-baseline justify-between border-b border-[#17201b]/10 py-2 last:border-0">
                      <span className="text-[7px] uppercase tracking-[.15em] text-[#17201b]/40">{label}</span>
                      <span className="text-[8px] tracking-[.04em]">{value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-7 border border-[#17201b]/15 p-4">
                  <div className="flex items-center gap-2">
                    <span className="h-[4px] w-[4px] rounded-full bg-[#57755e]" />
                    <span className="text-[6px] uppercase tracking-[.16em] text-[#17201b]/42">PRESENTATION STATUS</span>
                  </div>
                  <p className="mt-2 text-[9px] leading-[1.8] text-[#17201b]/56">Fictional architectural study · 2026. 本站不是工程图纸或可施工文件。</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="flex h-[46px] shrink-0 items-center justify-between border-t border-[#17201b]/14 px-5 sm:px-8">
          <div className="flex items-center gap-3 text-[6px] uppercase tracking-[.16em] text-[#17201b]/34">
            <span>© 2026 MERIDIAN ATELIER</span>
            <span className="hidden h-2 w-px bg-[#17201b]/18 sm:block" />
            <span className="hidden sm:block">FICTIONAL ARCHITECTURAL STUDY</span>
          </div>
          <div className="flex items-center gap-4 md:hidden">
            {NAV.map((item) => (
              <button key={item.id} type="button" onClick={() => onNavigate(item.id)} className={cn("text-[7px] tracking-[.08em]", section === item.id ? "text-[#17201b]" : "text-[#17201b]/35")}>
                {item.zh}
              </button>
            ))}
          </div>
          <span className="hidden text-[6px] uppercase tracking-[.16em] text-[#17201b]/31 md:block">ALL MATERIALS GENERATED IN-BROWSER · 100% OFFLINE</span>
        </footer>
      </div>
    </div>
  );
}
