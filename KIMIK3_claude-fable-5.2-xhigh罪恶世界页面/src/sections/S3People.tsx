import { hid, sections, type Block } from "@/data/doc";
import { Duck, Reveal, SectionHead, SubHead, T } from "@/components/bits";
import { cn } from "@/utils/cn";

const K = 3;
const sec = sections[K];

interface Person {
  full: string; // original heading
  name: string;
  paren: string; // incl. （）
  items: Block[];
}
interface Group {
  title: string;
  people: Person[];
}

function parse(items: Block[]): Group[] {
  const out: Group[] = [];
  let g: Group | null = null;
  let p: Person | null = null;
  for (const b of items) {
    if (b.t === "h2") {
      g = { title: b.x ?? "", people: [] };
      out.push(g);
      p = null;
    } else if (b.t === "h3") {
      const h = b.x ?? "";
      const p0 = h.indexOf("（");
      p = { full: h, name: p0 > 0 ? h.slice(0, p0) : h, paren: p0 > 0 ? h.slice(p0) : "", items: [] };
      g?.people.push(p);
    } else if (p) {
      p.items.push(b);
    }
  }
  return out;
}

const groups = parse(sec.items);

/** `cols`: responsive multi-column classes for the list, so that a card's width follows how much it has to say */
function Card({ p, duck = false, cols = "" }: { p: Person; duck?: boolean; cols?: string }) {
  const culprit = p.paren === "（真凶）";
  const narrator = p.paren === "（叙述者）";
  const dead = p.paren === "（已故）";
  return (
    <article
      id={hid(K, p.full)}
      className={cn("jump scroll-mt-20 file-card flex flex-col h-full", culprit && "border-t-2 border-t-seal", narrator && "border-t-2 border-t-pen")}
    >
      <header className={cn("relative px-5 md:px-6 pt-5 pb-4 border-b border-line flex items-baseline gap-1 flex-wrap", duck && "pr-28")}>
        <h4 className="font-song font-black text-[20px] md:text-[22px] text-ink leading-tight">{p.name}</h4>
        {p.paren && (
          <span className={cn("font-hei font-bold text-[13px]", culprit ? "text-seal" : narrator ? "text-pen" : dead ? "text-faint" : "text-ink2")}>
            {p.paren}
          </span>
        )}
        {duck && <Duck className="absolute right-4 -top-3 rotate-[7deg]" size={92} />}
      </header>
      <ul className={cn("px-5 md:px-6 pt-5 pb-2 grow [&>li]:mb-3.5 [&>li]:break-inside-avoid md:gap-x-9", cols)}>
        {p.items.map((b, i) => (
          <li key={i} className="flex gap-2.5">
            <span className={cn("mt-[0.8em] w-[5px] h-[5px] shrink-0 rotate-45", culprit ? "bg-seal/70" : "bg-ink/35")} aria-hidden />
            <T b={b} className="prose-zs font-song text-[14.5px] md:text-[15px] leading-[1.9] text-ink2 [&_strong]:text-ink [&_strong]:text-[0.93em]" />
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function S3People() {
  const [leads, casePeople] = groups;
  const L = leads.people;
  const C = casePeople.people;

  return (
    <section id={sec.id} className="scroll-mt-16">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 pt-20 md:pt-28">
        <SectionHead num={sec.num} title={sec.title} />

        {/* 主角 */}
        <SubHead id={hid(K, leads.title)}>{leads.title}</SubHead>
        <div className="mt-7 grid md:grid-cols-2 lg:grid-cols-6 gap-5">
          <Reveal className="md:col-span-2 lg:col-span-4">
            <Card p={L[0]} cols="md:columns-2" />
          </Reveal>
          <Reveal className="lg:col-span-2" delay={80}>
            <Card p={L[1]} />
          </Reveal>
          {/* 双胞胎 */}
          <Reveal className="lg:col-span-2">
            <Card p={L[2]} />
          </Reveal>
          <Reveal className="lg:col-span-2" delay={80}>
            <Card p={L[3]} />
          </Reveal>
          {/* 李御、段叔：两张小卡叠成一列 */}
          <div className="lg:col-span-2 grid gap-5 grid-rows-[auto_1fr]">
            <Reveal delay={120}>
              <Card p={L[4]} />
            </Reveal>
            <Reveal delay={160}>
              <Card p={L[5]} />
            </Reveal>
          </div>
        </div>

        {/* 案件人物 */}
        <div className="mt-16 md:mt-20">
          <SubHead id={hid(K, casePeople.title)}>{casePeople.title}</SubHead>
        </div>
        <div className="mt-7 grid md:grid-cols-2 lg:grid-cols-6 gap-5">
          {/* 两个十三岁的孩子：凶手与死者 */}
          <Reveal className="md:col-span-2 lg:col-span-6">
            <div className="grid md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] gap-5">
              <Card p={C[0]} />
              <figure className="relative overflow-hidden border border-line group">
                <img src="./images/desk-ducks.jpg" alt="" className="h-full min-h-[230px] w-full object-cover" loading="lazy" />
                <figcaption className="absolute left-3 top-3 bg-night/75 backdrop-blur-sm px-2.5 py-1.5 font-hei font-bold text-[11px] tracking-[0.22em] text-[#f1eee9]">
                  第二章 · 那张桌子
                </figcaption>
              </figure>
            </div>
          </Reveal>
          {/* 陈小满：单独一整行；桌面分三栏，平板分两栏 */}
          <Reveal className="md:col-span-2 lg:col-span-6" delay={80}>
            <Card p={C[1]} duck cols="md:columns-2 lg:columns-3" />
          </Reveal>
          <Reveal className="lg:col-span-2">
            <Card p={C[2]} />
          </Reveal>
          <Reveal className="lg:col-span-2" delay={60}>
            <Card p={C[3]} />
          </Reveal>
          <Reveal className="md:col-span-2 lg:col-span-2" delay={120}>
            <Card p={C[4]} cols="md:columns-2 lg:columns-1" />
          </Reveal>
          <Reveal className="md:col-span-2 lg:col-span-2">
            <Card p={C[5]} cols="md:columns-2 lg:columns-1" />
          </Reveal>
          <Reveal className="md:col-span-2 lg:col-span-4" delay={80}>
            <Card p={C[6]} cols="md:columns-2" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
