import { hid, sections, sliceFrom, findBlock } from "@/data/doc";
import { Reveal, Rich, SectionHead, SubHead, T } from "@/components/bits";
import { cn } from "@/utils/cn";

const K = 4;
const sec = sections[K];

const H_MOTIVE = "动机是怎么长出来的";
const H_METHOD = "手法";
const H_TL = "二〇一六年五月十三日（星期五）时间线";
const H_BOTTLES = "八瓶水的去向";
const H_WHY = "为什么是五月十三日";
const H_ERASER = "他为什么没有扔掉那块橡皮";

const tables = sec.items.filter((b) => b.t === "table");
const tlHead = tables[0]?.rows?.[0] ?? [];
const tlRows = (tables[0]?.rows ?? []).slice(1);
const btHead = tables[1]?.rows?.[0] ?? [];
const btRows = (tables[1]?.rows ?? []).slice(1);

/** 凶手的四个目标 = 第三节里的那个小团伙 */
const gang = sections[3].items.find((b) => b.t === "h3" && (b.x ?? "").startsWith("贺子航"));
const TARGETS = new Set((gang?.x ?? "").split("、"));

/* ---------- time parsing (drives both the ruler and the list) ---------- */
interface Pt {
  later: boolean;
  a: number;
  b: number | null;
  prefix: string;
  clock: string;
  ev: string;
}
function parseTime(s: string, ev: string): Pt {
  const m = s.match(/^(\D*)(\d{2}):(\d{2})(?:—(\d{2}):(\d{2}))?$/);
  if (!m) return { later: false, a: 0, b: null, prefix: "", clock: s, ev };
  const prefix = m[1];
  return {
    later: prefix.length > 0,
    a: Number(m[2]) * 60 + Number(m[3]),
    b: m[4] ? Number(m[4]) * 60 + Number(m[5]) : null,
    prefix,
    clock: s.slice(prefix.length),
    ev,
  };
}
const pts = tlRows.map((r) => parseTime(r[0], r[1]));

const isDeath = (p: Pt) => p.ev.includes("去世");
const isWindow = (p: Pt) => p.clock === "12:29—12:33";
const isDrop = (p: Pt) => p.clock === "14:23";
const isLie = (p: Pt) => p.ev.includes("唯一的一句谎话");
const isOnset = (p: Pt) => p.clock === "14:36";

/* ---------- 一天的形状：按分钟比例的标尺 ---------- */
function DayRuler() {
  const T0 = 6 * 60;
  const T1 = 19.5 * 60;
  const pos = (t: number) => ((t - T0) / (T1 - T0)) * 100;
  const today = pts.filter((p) => !p.later);
  const later = pts.filter((p) => p.later);
  return (
    <div className="mt-9 select-none" aria-hidden>
      <div className="flex items-end gap-2.5 md:gap-4">
        <div className="relative flex-1 h-[52px]">
          <span className="absolute left-0 right-0 bottom-0 h-px bg-white/30" />
          {[6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((h) => (
            <span key={h} className="absolute bottom-0 w-px h-[5px] bg-white/30" style={{ left: `${pos(h * 60)}%` }} />
          ))}
          {today.map((p, i) => {
            if (p.b !== null) {
              const win = isWindow(p);
              return (
                <span
                  key={i}
                  className={cn("absolute bottom-0", win ? "h-[34px] bg-glow" : "h-[12px] bg-white/30")}
                  style={{ left: `${pos(p.a)}%`, width: `max(2px, ${pos(p.b) - pos(p.a)}%)` }}
                />
              );
            }
            return (
              <span
                key={i}
                className={cn(
                  "absolute bottom-0",
                  isDeath(p) ? "w-[2px] h-[44px] bg-seal" : isDrop(p) ? "w-[2px] h-[44px] bg-glow" : isLie(p) ? "w-[2px] h-[26px] bg-amber" : "w-px h-[20px] bg-white/60"
                )}
                style={{ left: `${pos(p.a)}%` }}
              />
            );
          })}
        </div>
        <span className="font-mono2 text-[11px] text-white/35 pb-[1px]">//</span>
        <div className="flex items-end gap-0">
          {later.map((_, i) => (
            <span key={i} className="w-[52px] md:w-[64px] flex justify-center">
              <span className="w-[2px] h-[44px] bg-seal" />
            </span>
          ))}
        </div>
      </div>
      <div className="flex gap-2.5 md:gap-4 mt-2">
        <div className="relative flex-1 h-8">
          {[6, 9, 12, 15, 18].map((h) => (
            <span key={h} className={cn("absolute font-mono2 text-[10px] md:text-[11px] text-white/45", h !== 6 && "-translate-x-1/2")} style={{ left: `${pos(h * 60)}%` }}>
              {String(h).padStart(2, "0")}:00
            </span>
          ))}
        </div>
        <span className="font-mono2 text-[11px] invisible">//</span>
        <div className="flex">
          {later.map((p, i) => (
            <span key={i} className="w-[52px] md:w-[64px] text-center leading-tight">
              <span className="block font-hei text-[9.5px] md:text-[10px] text-white/45 whitespace-nowrap">{p.prefix}</span>
              <span className="block font-mono2 text-[10px] md:text-[11px] text-[#e08a7b]">{p.clock}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 时间线 ---------- */
function Timeline({ note }: { note?: string }) {
  return (
    <div className="mt-8 max-w-[820px]">
      <div className="flex gap-4 md:gap-6 pb-3 border-b border-white/25">
        <span className="w-[88px] md:w-[124px] shrink-0 text-right font-hei font-bold text-[11.5px] tracking-[0.3em] text-white/50">{tlHead[0]}</span>
        <span className="w-4 shrink-0" />
        <span className="font-hei font-bold text-[11.5px] tracking-[0.3em] text-white/50">{tlHead[1]}</span>
      </div>
      <ol>
        {pts.map((p, i) => {
          const death = isDeath(p);
          const win = isWindow(p);
          const drop = isDrop(p);
          const lie = isLie(p);
          const last = i === pts.length - 1;
          return (
            <Reveal key={i}>
              <li className={cn("relative flex gap-4 md:gap-6", win && "bg-white/[0.05]")}>
                <span
                  className={cn(
                    "tl-time w-[88px] md:w-[124px] shrink-0 text-right pt-[19px] md:pt-[20px] text-[12px] md:text-[14px] leading-snug",
                    death ? "text-[#e08a7b] font-medium" : drop || win ? "text-glow font-medium" : lie ? "text-amber font-medium" : "text-white/60"
                  )}
                >
                  {p.prefix && <span className="block font-hei text-[10.5px] md:text-[11.5px] opacity-85 mb-0.5">{p.prefix}</span>}
                  {p.clock}
                </span>
                <span className="relative w-4 shrink-0 flex justify-center" aria-hidden>
                  <span className={cn("absolute w-px bg-white/15", i === 0 ? "top-[26px]" : "top-0", last ? "h-[26px]" : "bottom-0")} />
                  <span
                    className={cn(
                      "relative z-10 rotate-45",
                      death
                        ? "mt-[23px] w-[9px] h-[9px] bg-seal"
                        : drop
                          ? "mt-[23px] w-[9px] h-[9px] border-2 border-glow bg-night"
                          : win
                            ? "mt-[23px] w-[9px] h-[9px] bg-glow"
                            : lie
                              ? "mt-[23px] w-[9px] h-[9px] bg-amber"
                              : "mt-[25px] w-[6px] h-[6px] bg-[#5b606b]"
                    )}
                  />
                </span>
                <div className="min-w-0 flex-1 py-[14px] md:py-[15px] pr-2">
                  <p className={cn("prose-zs font-song text-[15px] md:text-[16px]", death ? "text-[#f1eee5] font-semibold" : drop || win || lie ? "text-[#ece8dc]" : "text-white/75")}>
                    {p.ev}
                  </p>
                </div>

                {/* 桌面端：把括注放在它所注的那几行旁边 */}
                {isOnset(p) && note && (
                  <aside className="hidden xl:block absolute left-[calc(100%+36px)] top-[18px] w-[250px] border-l-2 border-glow/60 pl-4 font-hei text-[12.5px] leading-[1.9] text-white/55">
                    {note}
                  </aside>
                )}
              </li>
            </Reveal>
          );
        })}
      </ol>

      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-hei text-[11.5px] text-white/50" aria-hidden>
        <span className="flex items-center gap-2.5">
          <i className="w-[8px] h-[8px] rotate-45 bg-glow inline-block" />
          换瓶的四分钟
        </span>
        <span className="flex items-center gap-2.5">
          <i className="w-[8px] h-[8px] rotate-45 bg-amber inline-block" />
          全案唯一的一句谎话
        </span>
        <span className="flex items-center gap-2.5">
          <i className="w-[8px] h-[8px] rotate-45 border-[1.5px] border-glow inline-block" />
          八瓶水全部掉出
        </span>
        <span className="flex items-center gap-2.5">
          <i className="w-[8px] h-[8px] rotate-45 bg-seal inline-block" />
          去世
        </span>
      </div>

      {note && (
        <Reveal className="xl:hidden">
          <p className="mt-7 border-l-2 border-glow/60 pl-4 font-hei text-[12.5px] md:text-[13px] leading-[1.9] text-white/55">{note}</p>
        </Reveal>
      )}
    </div>
  );
}

/* ---------- 八瓶水 ---------- */
type Status = "dead" | "severe" | "safe";
function statusOf(result: string): Status {
  if (result.includes("死亡")) return "dead";
  if (result.includes("重症")) return "severe";
  return "safe";
}
function fillOf(result: string): number {
  if (result.includes("未开封")) return 1;
  if (result.includes("大半")) return 0.26;
  if (result.includes("半瓶多")) return 0.42;
  if (result.includes("几口")) return 0.72;
  if (result.includes("一口")) return 0.88;
  return 1;
}

const BODY = "M21.5 18 C21.5 25 10 26 10 37 V104 Q10 112 18 112 H38 Q46 112 46 104 V37 C46 26 34.5 25 34.5 18 Z";

function Bottle({ id, fill, status }: { id: string; fill: number; status: Status }) {
  const stroke = status === "dead" ? "#c9503f" : status === "severe" ? "#c9954a" : "rgba(236,232,220,0.5)";
  const top = 31 + (1 - fill) * 76;
  return (
    <svg viewBox="0 0 56 116" className="w-[46px] md:w-[52px] h-auto" aria-hidden>
      <defs>
        <clipPath id={id}>
          <path d={BODY} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x="8" y={top} width="40" height={114 - top} fill="rgba(169,207,223,0.34)" />
        <rect x="8" y={top} width="40" height="1.6" fill="rgba(169,207,223,0.95)" />
      </g>
      <path d={BODY} fill="none" stroke={stroke} strokeWidth="1.8" />
      <rect x="21.5" y="11.5" width="13" height="6.5" fill="none" stroke={stroke} strokeWidth="1.6" />
      <rect x="20" y="2" width="16" height="9" rx="2" fill={stroke} />
      {[52, 66, 80].map((y) => (
        <line key={y} x1="13" y1={y} x2="43" y2={y} stroke={stroke} strokeWidth="1" strokeOpacity="0.35" />
      ))}
    </svg>
  );
}

function TargetMark({ className }: { className?: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <circle cx="8" cy="8" r="4.6" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 0.8v4M8 11.2v4M0.8 8h4M11.2 8h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function BottleGrid() {
  return (
    <div className="mt-8">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 md:gap-3">
        {btRows.map((r, i) => {
          const status = statusOf(r[2]);
          const target = TARGETS.has(r[1]);
          return (
            <Reveal key={i} delay={(i % 8) * 60} className="h-full">
              <div
                className={cn(
                  "relative h-full border px-2.5 pt-4 pb-5 flex flex-col items-center text-center bg-white/[0.035]",
                  status === "dead" ? "border-seal/70" : status === "severe" ? "border-amber/55" : "border-white/15"
                )}
              >
                {target && <TargetMark className="absolute right-2 top-2 text-[#ece8dc]" />}
                <span className="font-song font-black text-[17px] text-white/55 leading-none">{r[0]}</span>
                <span className="mt-3.5">
                  <Bottle id={`bt-${i}`} fill={fillOf(r[2])} status={status} />
                </span>
                <span className="balance mt-3.5 font-song font-semibold text-[14.5px] md:text-[15px] lg:text-[14.5px] text-[#ece8dc] leading-snug">{r[1]}</span>
                <span
                  className={cn(
                    "balance mt-2 font-hei text-[12px] leading-[1.7]",
                    status === "dead" ? "text-[#e08a7b]" : status === "severe" ? "text-amber" : "text-white/55"
                  )}
                >
                  {r[2]}
                </span>
              </div>
            </Reveal>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 font-hei text-[11.5px] text-white/50">
        <span className="flex items-center gap-2 text-white/40 tracking-[0.12em]">
          {btHead.map((h, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <i className="w-3 h-px bg-white/25 inline-block" />}
              {h}
            </span>
          ))}
        </span>
        <span className="flex items-center gap-2" aria-hidden>
          <TargetMark className="text-[#ece8dc]" />
          凶手的四个目标
        </span>
      </div>
    </div>
  );
}

/* ---------- 「六月二日之前的某个星期五」：三个星期五，他选了最早的那一个 ---------- */
function FridayLine() {
  // 五月十三日 → 六月二日，共二十天；按天数比例定位
  const later = [
    { left: 35, label: "二十日" },
    { left: 70, label: "二十七日" },
  ];
  return (
    <div className="mt-10 select-none" aria-hidden>
      <div className="relative h-[70px] ml-[7px] mr-[2px]">
        <span className="absolute left-0 right-0 top-[30px] h-px bg-white/25" />
        <span className="absolute left-0 top-0 -translate-x-[7px] font-hei text-[12px] tracking-[0.1em] text-glow whitespace-nowrap">最早的那一个</span>
        <span className="absolute left-0 top-[24px] w-[12px] h-[12px] -translate-x-1/2 rotate-45 bg-glow" />
        <span className="absolute left-0 top-[49px] -translate-x-[7px] font-hei text-[12px] text-[#ece8dc] whitespace-nowrap">五月十三日</span>
        {later.map((p) => (
          <span key={p.label} className="absolute top-[25px] flex flex-col items-center -translate-x-1/2" style={{ left: `${p.left}%` }}>
            <i className="w-[10px] h-[10px] rotate-45 border border-white/55 bg-night" />
            <span className="mt-[14px] font-hei text-[12px] text-white/50 whitespace-nowrap">{p.label}</span>
          </span>
        ))}
        <span className="absolute right-0 top-[10px] h-[40px] w-[2px] bg-seal" />
        <span className="absolute right-0 top-[49px] translate-x-[2px] font-hei text-[12px] text-[#e08a7b] whitespace-nowrap">六月二日</span>
      </div>
    </div>
  );
}

/* ---------- 第四节 ---------- */
export default function S4Truth() {
  const motive = sliceFrom(sec.items, H_MOTIVE);
  const method = sliceFrom(sec.items, H_METHOD);
  const tlNote = findBlock(sec.items, "（毒鼠强潜伏期");
  const fourTargets = findBlock(sec.items, "凶手的四个目标");
  const why = sliceFrom(sec.items, H_WHY);
  const eraser = sliceFrom(sec.items, H_ERASER);
  const p0 = H_TL.indexOf("（");
  const p1 = H_TL.indexOf("）") + 1;

  return (
    <section id={sec.id} className="scroll-mt-16 mt-24 md:mt-32 bg-night text-[#ece8dc] on-dark relative">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 py-20 md:py-28">
        <SectionHead num={sec.num} title={sec.title} dark />

        {/* 动机 */}
        <div className="grid lg:grid-cols-[minmax(0,690px)_minmax(0,1fr)] gap-x-14 gap-y-10 items-start">
          <div>
            <SubHead dark id={hid(K, H_MOTIVE)}>
              {H_MOTIVE}
            </SubHead>
            <div className="mt-7 space-y-5">
              {motive.map((b, i) => (
                <Reveal key={i} delay={i * 40}>
                  <p className="prose-zs font-song text-[16px] md:text-[17px] text-white/80">
                    <Rich text={b.x ?? ""} />
                  </p>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal className="lg:sticky lg:top-24" delay={120}>
            <figure className="border border-white/15 p-1.5">
              <img src="./images/desk-ducks.jpg" alt="" className="w-full h-[220px] sm:h-[300px] lg:h-auto lg:aspect-[4/5] object-cover object-[50%_50%]" loading="lazy" />
              <figcaption className="px-2 pt-2.5 pb-1 font-hei text-[11px] leading-relaxed text-white/45">
                陈小满的课桌：桌肚里，全是鸭子。
              </figcaption>
            </figure>
          </Reveal>
        </div>

        {/* 手法 */}
        <div className="mt-16 md:mt-24">
          <SubHead dark id={hid(K, H_METHOD)}>
            {H_METHOD}
          </SubHead>
          <div className="mt-7 lg:columns-2 lg:gap-x-14 border-t border-white/20 lg:border-t-0">
            {method.map((b, i) => (
              <Reveal key={i} className="break-inside-avoid">
                <div className="py-5 border-b border-white/12 lg:border-b-0 lg:border-t lg:border-white/20 flex gap-4">
                  <span className="font-mono2 text-[11px] text-glow/70 pt-[7px] shrink-0 w-6">{String(i + 1).padStart(2, "0")}</span>
                  <T b={b} className="prose-zs font-song text-[15px] md:text-[15.5px] text-white/75 [&_strong]:text-glow [&_strong]:text-[0.94em]" />
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 时间线 */}
        <div className="mt-16 md:mt-24">
          <SubHead dark id={hid(K, H_TL)}>
            {H_TL.slice(0, p0)}
            <span className="text-glow">{H_TL.slice(p0, p1)}</span>
            {H_TL.slice(p1)}
          </SubHead>
          <Reveal>
            <DayRuler />
          </Reveal>
          <Timeline note={tlNote?.x} />
        </div>

        {/* 八瓶水的去向 */}
        <div className="mt-16 md:mt-24">
          <SubHead dark id={hid(K, H_BOTTLES)}>
            {H_BOTTLES}
          </SubHead>
          <BottleGrid />
          {fourTargets && (
            <Reveal>
              <p className="prose-zs mt-10 md:mt-12 border-l-2 border-seal pl-5 md:pl-7 font-song font-semibold text-[17px] md:text-[21px] leading-[1.95] text-[#f1eee5] max-w-[860px]">
                {fourTargets.x}
              </p>
            </Reveal>
          )}
        </div>

        {/* 两个「为什么」 */}
        <div className="mt-16 md:mt-24 grid lg:grid-cols-2 gap-x-16 gap-y-16 items-start">
          <div>
            <SubHead dark id={hid(K, H_WHY)}>
              {H_WHY}
            </SubHead>
            {why.map((b, i) => (
              <Reveal key={i}>
                <p className="prose-zs mt-6 font-song text-[16px] md:text-[17px] text-white/80">
                  <Rich text={b.x ?? ""} link />
                </p>
              </Reveal>
            ))}
            <Reveal delay={120}>
              <FridayLine />
            </Reveal>
          </div>
          <div>
            <SubHead dark id={hid(K, H_ERASER)}>
              {H_ERASER}
            </SubHead>
            {eraser.map((b, i) => (
              <Reveal key={i}>
                <p className="prose-zs mt-6 font-song font-semibold text-[17.5px] md:text-[20px] leading-[1.95] text-[#f1eee5]">{b.x}</p>
              </Reveal>
            ))}
            <Reveal delay={120}>
              <div className="mt-7 border border-white/15 p-1.5 bg-paper">
                <img src="./images/eraser-desk.jpg" alt="" className="w-full aspect-[4/3] object-cover" loading="lazy" />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
