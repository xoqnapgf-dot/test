import { clueRows, cluesByAnchor, cn2num, getChapters, sections, type Block, type Chapter } from "@/data/doc";
import { CircleCross, Reveal, Rich, SectionHead } from "@/components/bits";
import { cn } from "@/utils/cn";

const sec = sections[7];
const intro = sec.items[0];
const ENDING = "第一卷完。";

const all = getChapters(sec.items);
const prologue = all.find((c) => c.kind === "prologue");
const epilogue = all.find((c) => c.kind === "epilogue");
const parts = all.filter((c) => c.kind === "part");
const ending = epilogue?.body.find((b) => b.x === ENDING);

function childrenOf(part: Chapter): Chapter[] {
  const out: Chapter[] = [];
  for (let j = all.indexOf(part) + 1; j < all.length; j++) {
    if (all[j].kind === "part" || all[j].kind === "epilogue") break;
    out.push(all[j]);
  }
  return out;
}

/* ---------- 每一章落在主线二十天（五月十三日—六月一日）的哪几天：从章题括注里的日期读出来 ---------- */
const CN = "[一二三四五六七八九十]+";
const DATE = new RegExp(`(五|六)月(${CN})日(?:[^（）；，]*?至(?:(五|六)月)?(${CN})日)?`);

function dayRange(paren: string): [number, number] | null {
  if (!paren || paren.includes("二〇二六")) return null; // 框架故事不在这二十天里
  const m = paren.match(DATE);
  if (!m) return null;
  const idx = (mon: string, d: number) => (mon === "五" ? d - 13 : 18 + d);
  const a = idx(m[1], cn2num(m[2]));
  const b = m[4] ? idx(m[3] || m[1], cn2num(m[4])) : a;
  return a >= 0 && b <= 19 && b >= a ? [a, b] : null;
}

function Days({ range, dark = false, hideOnMobile = false }: { range: [number, number]; dark?: boolean; hideOnMobile?: boolean }) {
  return (
    <div className={cn("mt-3 flex gap-[2px]", hideOnMobile && "hidden md:flex")} role="img" aria-label="本章在主线二十天里的位置">
      {Array.from({ length: 20 }, (_, i) => {
        const on = i >= range[0] && i <= range[1];
        const fri = i === 0 || i === 7 || i === 14;
        return (
          <span
            key={i}
            className={cn(
              "w-[7px] h-[6px] sm:w-[8px] sm:h-[6px]",
              on ? (dark ? "bg-glow" : "bg-seal") : dark ? (fri ? "bg-white/45" : "bg-white/18") : fri ? "bg-ink/50" : "bg-ink/18"
            )}
          />
        );
      })}
    </div>
  );
}

/* ---------- pieces ---------- */
const isNote = (b: Block) => b.t === "p" && /^(埋线|钩子)：/.test(b.lead ?? "");

function Body({ body, dark = false }: { body: Block[]; dark?: boolean }) {
  return (
    <div className="min-w-0 max-w-[700px]">
      {body
        .filter((b) => b.x !== ENDING)
        .map((b, i) => {
          if (isNote(b)) {
            const lead = b.lead ?? "";
            const hook = lead.startsWith("钩子");
            return (
              <p key={i} className="mt-3.5 flex gap-2 font-song text-[15px] md:text-[15.5px] leading-[1.9]">
                <strong className={cn("font-hei font-bold text-[13px] leading-[2.2] shrink-0", hook ? "text-seal" : "text-pen")}>{lead}</strong>
                <span className={cn("min-w-0", hook ? "text-ink font-semibold" : "text-ink2")}>{(b.x ?? "").slice(lead.length)}</span>
              </p>
            );
          }
          return (
            <p key={i} className={cn("prose-zs font-song text-[16px] md:text-[16.5px]", i > 0 && "mt-4", dark ? "text-white/80" : "text-ink2")}>
              <Rich text={b.x ?? ""} />
            </p>
          );
        })}
    </div>
  );
}

function ClueChips({ anchor }: { anchor: string }) {
  const ns = cluesByAnchor[anchor];
  if (!ns) return null;
  return (
    <p className="mt-4 flex flex-wrap items-center gap-1.5">
      <span className="font-hei text-[12px] tracking-[0.1em] text-faint mr-1.5">线索</span>
      {ns.map((n) => (
        <a key={n} href={`#clue-${n}`} className="clue-chip" title={clueRows[n - 1]?.[0]}>
          {String(n).padStart(2, "0")}
        </a>
      ))}
    </p>
  );
}

function Head({ c, dark = false, frame = false }: { c: Chapter; dark?: boolean; frame?: boolean }) {
  const accent = dark ? "text-glow" : frame ? "text-pen" : "text-seal";
  const range = dayRange(c.paren);
  return (
    <header>
      {c.title ? (
        <>
          <p className={cn("font-hei font-bold text-[13px] tracking-[0.3em]", accent)}>{c.label}</p>
          <h4 className={cn("mt-2 font-song font-black text-[23px] md:text-[26px] leading-tight", dark ? "text-[#f1eee5]" : "text-ink")}>{c.title}</h4>
        </>
      ) : (
        <h4 className={cn("font-song font-black text-[21px] md:text-[23px] leading-tight tracking-[0.1em]", accent)}>{c.label}</h4>
      )}
      {c.paren && <p className={cn("mt-2.5 font-hei text-[12.5px] md:text-[13px] leading-[1.7]", dark ? "text-white/55" : "text-faint")}>{c.paren}</p>}
      {range && <Days range={range} dark={dark} hideOnMobile={c.kind === "interlude"} />}
      <ClueChips anchor={c.anchor} />
    </header>
  );
}

const ROW = "grid lg:grid-cols-[270px_minmax(0,1fr)] gap-x-12 gap-y-5";

/** 框架故事（二〇二六年）：序章、尾声 —— 蓝笔 */
function FrameCard({ c }: { c: Chapter }) {
  return (
    <Reveal>
      <article id={c.anchor} className={cn("jump scroll-mt-20 file-card border-l-[3px] border-l-pen px-5 py-7 md:px-9 md:py-9", ROW)}>
        <Head c={c} frame />
        <Body body={c.body} />
      </article>
    </Reveal>
  );
}

export default function S7Chapters() {
  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />

        <Reveal>
          <p className="prose-zs font-song text-[16px] md:text-[17.5px] text-ink max-w-[760px]">{intro.x}</p>
        </Reveal>

        <div className="mt-12 md:mt-14">{prologue && <FrameCard c={prologue} />}</div>

        {parts.map((part) => (
          <div key={part.anchor}>
            {/* 第X部 */}
            <Reveal>
              <div id={part.anchor} className="scroll-mt-20 mt-16 md:mt-24 flex items-center gap-5 md:gap-8">
                <span className="h-px flex-1 bg-ink/30" />
                <h3 className="text-center">
                  <span className="block font-hei font-bold text-[13px] tracking-[0.5em] pl-[0.5em] text-seal">{part.label}</span>
                  <span className="block mt-3 font-song font-black text-[28px] md:text-[38px] tracking-[0.14em] pl-[0.14em] leading-none text-ink">{part.title}</span>
                </h3>
                <span className="h-px flex-1 bg-ink/30" />
              </div>
            </Reveal>

            <div className="mt-6 md:mt-8 border-t border-line">
              {childrenOf(part).map((c) =>
                c.kind === "interlude" ? (
                  <Reveal key={c.anchor}>
                    <article id={c.anchor} className={cn("jump on-dark scroll-mt-20 bg-night2 my-7 md:my-8 px-5 py-7 md:px-9 md:py-9 border-l-[3px] border-l-glow/70", ROW)}>
                      <Head c={c} dark />
                      <Body body={c.body} dark />
                    </article>
                  </Reveal>
                ) : (
                  <Reveal key={c.anchor}>
                    <article id={c.anchor} className={cn("jump scroll-mt-20 py-8 md:py-10 border-b border-line", ROW)}>
                      <Head c={c} />
                      <Body body={c.body} />
                    </article>
                  </Reveal>
                )
              )}
            </div>
          </div>
        ))}

        <div className="mt-16 md:mt-24">{epilogue && <FrameCard c={epilogue} />}</div>

        {ending && (
          <Reveal className="mt-16 md:mt-24">
            <div className="flex flex-col items-center gap-6">
              <CircleCross size={40} className="text-ink" />
              <p className="font-song font-black text-[26px] md:text-[32px] tracking-[0.24em] pl-[0.24em] text-ink">{ending.x}</p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
