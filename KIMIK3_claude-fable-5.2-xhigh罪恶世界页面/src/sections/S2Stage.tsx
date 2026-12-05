import { hid, sections, sliceFrom, type Block } from "@/data/doc";
import { Reveal, SectionHead, SubHead, T } from "@/components/bits";
import { cn } from "@/utils/cn";

const K = 2;
const sec = sections[K];

const H_CITY = "城市与学校";
const H_MACHINE = "二〇一六年的售货机（手法的物理基础）";
const H_TIME = "时间";
const H_LAW = "法律与医学背景（均已检索核实，写作时照此执行）";

/* ---------- 七号货道机件（纯图形，文字放在图例里） ---------- */
function coilPath(x0: number, x1: number, y: number, r: number, loops: number): string {
  const w = (x1 - x0) / loops;
  let d = `M ${x0} ${y}`;
  for (let i = 0; i < loops; i++) {
    const x = x0 + i * w;
    const dir = i % 2 === 0 ? -1 : 1;
    d += ` C ${x + w * 0.3} ${y + dir * r * 2}, ${x + w * 0.7} ${y + dir * r * 2}, ${x + w} ${y}`;
  }
  return d;
}

function MachineDiagram() {
  const INK = "#23262b";
  const bottles = [86, 150, 214, 278, 342];
  return (
    <svg viewBox="0 0 640 330" className="w-full h-auto" role="img" aria-label="七号货道：弹簧货道、凸轮、微动开关与卡住它的橡皮三角">
      {/* shelf */}
      <line x1="24" y1="170" x2="470" y2="170" stroke={INK} strokeWidth="2" />
      <line x1="470" y1="170" x2="470" y2="186" stroke={INK} strokeWidth="2" />

      {/* bottles waiting in the lane */}
      {bottles.map((x, i) => (
        <g key={x} opacity={0.35 + i * 0.13}>
          <rect x={x} y="78" width="40" height="80" rx="9" fill="rgba(42,68,148,0.07)" stroke={INK} strokeWidth="1.6" />
          <rect x={x + 10} y="62" width="20" height="14" rx="3" fill="none" stroke={INK} strokeWidth="1.6" />
          <rect x={x + 9} y="52" width="22" height="10" rx="2" fill={INK} />
        </g>
      ))}

      {/* spiral coil in front */}
      <path d={coilPath(64, 448, 132, 17, 12)} fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />

      {/* motor + shaft */}
      <line x1="24" y1="132" x2="64" y2="132" stroke={INK} strokeWidth="3" />
      <rect x="10" y="108" width="30" height="48" rx="4" fill="#f7f5ee" stroke={INK} strokeWidth="2.4" />
      <circle cx="25" cy="132" r="4" fill={INK} />

      {/* the bottle that has just been pushed off */}
      <g transform="rotate(24 520 150)">
        <rect x="500" y="118" width="40" height="80" rx="9" fill="rgba(42,68,148,0.07)" stroke={INK} strokeWidth="1.8" />
        <rect x="510" y="102" width="20" height="14" rx="3" fill="none" stroke={INK} strokeWidth="1.8" />
        <rect x="509" y="92" width="22" height="10" rx="2" fill={INK} />
      </g>
      <path d="M 560 214 v 54" stroke={INK} strokeWidth="1.8" strokeDasharray="2 7" strokeLinecap="round" />
      <path d="M 553 262 l 7 11 l 7 -11" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* linkage from motor shaft down to the cam */}
      <path d="M 25 156 V 262 H 150" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="5 5" />

      {/* cam */}
      <circle cx="186" cy="262" r="36" fill="#f7f5ee" stroke={INK} strokeWidth="2.4" />
      <path d="M 186 262 L 205 220 A 46 46 0 0 1 231 252 Z" fill={INK} fillOpacity="0.85" />
      <circle cx="186" cy="262" r="5" fill={INK} />
      {/* rotation arrow */}
      <path d="M 138 240 A 52 52 0 0 1 170 212" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 163 208 l 9 3 l -4 9" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

      {/* microswitch body + spring lever */}
      <rect x="282" y="232" width="70" height="46" rx="5" fill="#f7f5ee" stroke={INK} strokeWidth="2.4" />
      <circle cx="298" cy="255" r="3.5" fill={INK} />
      <circle cx="336" cy="255" r="3.5" fill={INK} />
      <rect x="291" y="222" width="12" height="10" rx="2" fill={INK} />
      <path d="M 348 232 L 246 204" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />

      {/* the eraser triangle wedged between cam and lever */}
      <path d="M 236 214 L 262 221 L 240 240 Z" fill="#b03a2c" stroke="#8f2b20" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="246" cy="225" r="20" fill="none" stroke="#b03a2c" strokeWidth="1.2" strokeDasharray="3 4" />
    </svg>
  );
}

/* ---------- 二十天，全部落在「十四岁那条线」之前 ---------- */
function DayStrip() {
  const days: number[] = [];
  for (let d = 13; d <= 31; d++) days.push(d);
  days.push(1, 2);
  const FRI = new Set([0, 7, 14]); // 13 / 20 / 27
  const cols = "repeat(20, minmax(0, 1fr)) 11px minmax(0, 1fr)";
  return (
    <figure className="mt-9 select-none">
      <div className="grid" style={{ gridTemplateColumns: cols }} aria-hidden>
        <span style={{ gridColumn: "1 / span 19", gridRow: 1 }} className="pb-1.5 font-hei text-[11.5px] md:text-[10.5px] tracking-[0.4em] md:tracking-[0.5em] text-faint">
          五月
        </span>
        <span style={{ gridColumn: "20 / span 3", gridRow: 1 }} className="pb-1.5 font-hei text-[11.5px] md:text-[10.5px] tracking-[0.2em] md:tracking-[0.3em] text-faint">
          六月
        </span>

        {days.map((d, i) => {
          const col = i < 20 ? i + 1 : 22;
          const fri = FRI.has(i);
          const first = i === 0;
          const birthday = i === 19;
          const after = i === 20;
          return (
            <span
              key={i}
              style={{ gridColumn: col, gridRow: 2 }}
              className={cn(
                "text-center font-mono2 text-[11.5px] sm:text-[12px] pt-[8px] pb-[6px] border-t-[3px] md:border-t-2 leading-none tracking-[-0.03em]",
                first || birthday ? "border-seal text-seal font-medium" : fri ? "border-ink text-ink font-medium" : after ? "border-ink/15 text-faint" : "border-ink/20 text-ink2"
              )}
            >
              {d}
            </span>
          );
        })}

        {/* Fridays */}
        {days.map((_, i) =>
          FRI.has(i) ? (
            <span key={`f${i}`} style={{ gridColumn: i + 1, gridRow: 3 }} className="justify-self-center w-[6px] h-[6px] md:w-[5px] md:h-[5px] rotate-45 bg-ink" />
          ) : null
        )}

        {/* the line */}
        <span style={{ gridColumn: 21, gridRow: "2 / span 4" }} className="justify-self-center w-[2.5px] md:w-[2px] bg-seal" />

        {/* 十三天：五月十三日 → 二十六日 */}
        <span style={{ gridColumn: "1 / span 14", gridRow: 4, margin: "9px calc(100% / 28) 0" }} className="h-[6px] border-x border-b border-ink/70" />
        {/* 共二十天 */}
        <span style={{ gridColumn: "1 / span 20", gridRow: 5, margin: "6px calc(100% / 40) 0" }} className="h-[6px] border-x border-b border-ink/30" />
      </div>

      <figcaption className="mt-5 grid grid-cols-2 gap-x-5 md:gap-x-8 gap-y-2.5 font-hei text-[12px] md:text-[11.5px] leading-relaxed text-ink2">
        <span className="flex items-center gap-2.5">
          <i className="w-[5px] h-[5px] rotate-45 bg-ink inline-block shrink-0" />
          星期五
        </span>
        <span className="flex items-center gap-2.5">
          <i className="w-[2px] h-3.5 bg-seal inline-block shrink-0" />
          十四岁那条线 · 六月二日才“已满十四周岁”
        </span>
        <span className="flex items-center gap-2.5">
          <i className="w-4 h-[5px] border-x border-b border-ink/70 inline-block shrink-0" />
          十三天 · 五月十三—二十六日
        </span>
        <span className="flex items-center gap-2.5">
          <i className="w-4 h-[5px] border-x border-b border-ink/30 inline-block shrink-0" />
          主线合计二十天
        </span>
      </figcaption>
    </figure>
  );
}

function Bullets({ items, link = false }: { items: Block[]; link?: boolean }) {
  return (
    <ul className="mt-6 space-y-5">
      {items.map((b, i) => (
        <Reveal key={i} delay={i * 50}>
          <li className="flex gap-3">
            <span className="mt-[0.8em] w-[6px] h-[6px] shrink-0 bg-ink/45 rotate-45" aria-hidden />
            <T b={b} link={link} className="prose-zs font-song text-[15.5px] md:text-[16px] text-ink2 [&_strong]:text-ink [&_strong]:text-[0.94em]" />
          </li>
        </Reveal>
      ))}
    </ul>
  );
}

export default function S2Stage() {
  const city = sliceFrom(sec.items, H_CITY);
  const machine = sliceFrom(sec.items, H_MACHINE);
  const time = sliceFrom(sec.items, H_TIME);
  const law = sliceFrom(sec.items, H_LAW);
  const p0 = H_LAW.indexOf("（");

  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />

        {/* 城市与学校 */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] gap-x-14 gap-y-9 items-start">
          <div>
            <SubHead id={hid(K, H_CITY)}>{H_CITY}</SubHead>
            <Bullets items={city} />
          </div>
          <Reveal delay={100}>
            <div className="border border-line p-2 bg-card shadow-[0_18px_34px_-24px_rgba(35,38,43,0.45)] lg:rotate-[0.6deg]">
              <img src="./images/playground-dusk.jpg" alt="" className="w-full aspect-[3/2] object-cover" loading="lazy" />
            </div>
          </Reveal>
        </div>

        {/* 售货机 */}
        <div className="mt-16 md:mt-24 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] gap-x-14 gap-y-9 items-start">
          <div>
            <SubHead id={hid(K, H_MACHINE)}>{H_MACHINE}</SubHead>
            <Bullets items={machine} />
          </div>
          <Reveal delay={100}>
            <figure className="file-card">
              <div className="px-4 pt-6 pb-2 md:px-7 md:pt-8">
                <MachineDiagram />
              </div>
              <figcaption className="px-5 md:px-7 py-4 border-t border-line grid grid-cols-2 gap-x-5 gap-y-2 font-hei text-[11.5px] text-ink2">
                <span className="flex items-center gap-2.5">
                  <svg width="22" height="10" viewBox="0 0 22 10" fill="none" aria-hidden>
                    <path d="M1 5 C3 -1 6 -1 8 5 C10 11 13 11 15 5 C17 -1 20 -1 21 5" stroke="#23262b" strokeWidth="1.6" />
                  </svg>
                  弹簧货道
                </span>
                <span className="flex items-center gap-2.5">
                  <i className="w-3.5 h-3.5 rounded-full border-2 border-ink inline-block shrink-0" />
                  凸轮
                </span>
                <span className="flex items-center gap-2.5">
                  <i className="w-4 h-3 rounded-[2px] border-2 border-ink inline-block shrink-0" />
                  微动开关与簧片
                </span>
                <span className="flex items-center gap-2.5 text-seal">
                  <i className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[10px] border-l-transparent border-r-transparent border-b-seal inline-block shrink-0" />
                  一小块橡皮
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>

        {/* 时间 */}
        <div className="mt-16 md:mt-24 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] gap-x-14 gap-y-4 items-start">
          <div>
            <SubHead id={hid(K, H_TIME)}>{H_TIME}</SubHead>
            <Bullets items={time} />
          </div>
          <Reveal delay={100}>
            <DayStrip />
          </Reveal>
        </div>

        {/* 法律与医学背景 */}
        <div className="mt-16 md:mt-24">
          <SubHead id={hid(K, H_LAW)}>
            {H_LAW.slice(0, p0)}
            <span className="font-hei font-medium text-[12px] md:text-[13px] tracking-[0.06em] text-faint ml-1">{H_LAW.slice(p0)}</span>
          </SubHead>
          <div className="mt-7 lg:columns-2 lg:gap-x-14 border-t border-ink/25 lg:border-t-0">
            {law.map((b, i) => {
              const key = (b.x ?? "").includes("关键细节");
              return (
                <Reveal key={i} className="break-inside-avoid">
                  <div className={cn("flex gap-4 py-5 border-b border-line lg:border-t lg:border-b-0", key && "lg:border-t-seal")}>
                    <span className={cn("font-mono2 text-[11px] pt-[7px] shrink-0 w-6", key ? "text-seal font-medium" : "text-faint")}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <T
                      b={b}
                      link
                      className={cn("prose-zs font-song text-[15px] md:text-[15.5px] [&_strong]:text-ink [&_strong]:text-[0.94em]", key ? "text-ink" : "text-ink2")}
                    />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
