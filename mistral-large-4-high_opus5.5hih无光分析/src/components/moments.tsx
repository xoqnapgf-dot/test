import { Reveal } from "./ui";
import { cn } from "@/utils/cn";

type M = { quote: string; src: string; note: string };

const MOMENTS: M[] = [
  {
    quote: "他们不是作恶的人，他们就是恶本身。",
    src: "卷一 · 三岁小孩举起镰刀之后，穆小七第一次看见人皮下的鬼面",
    note: "恶从「行为」降格为「本体」，全篇哲学一句话落地。",
  },
  {
    quote: "多哭点，我蘸点味。",
    src: "卷一 · 净灵道人蘸着小七脸上的眼泪鼻涕吃馒头",
    note: "他不安慰——在这世界安慰是谎言；他告诉你：哭也得活，苦难有味道也得吃下去。",
  },
  {
    quote: "酒楼内已是一地尸体。",
    src: "卷一 · 好心老板娘一家收留了他；他平静付钱离开后，旁白才揭示真相",
    note: "温暖比残酷更伤人：善良是这世界里不该存在的东西。屠杀如何发生，刻意留白。",
  },
  {
    quote: "死的好啊……这世上第一件身不由己的事就是出生，往后的一切罪孽都是由此开始。",
    src: "卷一 · 黑耳听说小七家人遇难之后",
    note: "出生是第一宗罪，死了反而「结了帐」——冷酷，但自洽。",
  },
  {
    quote: "我们焚烧典籍照亮前路，却质疑黑夜为何永不终结。",
    src: "卷二 · 不识字的人烧帝君的兵法文献取暖",
    note: "文明在无光之世的荒诞；旁白一针见血。",
  },
  {
    quote: "污泥啊，血肉啊，石头和大地也是你啊，莫要哭，莫要怕，翻过了北岭就到家。",
    src: "卷一 · 童谣",
    note: "前半句万物同源同罪；后半句「翻过了北岭就到家」是众生唯一的精神麻醉剂——北岭后面没有家。",
  },
  {
    quote: "世界上根本没有鬼。—— 世界上哪来的人。",
    src: "卷三 · 写下「杀光所有鬼」传说的古人，与穆小七的对照",
    note: "互文点破全篇：没有人，只有自作自受的鬼；而小七「不是人也不是鬼」。",
  },
  {
    quote: "你是想死，还是不想活？—— 区别可大了。",
    src: "卷一 · 鬼仙二老与穆小七下棋时",
    note: "全篇最短的禅机：在这世界，活着与不想死，是两条不同的刑。",
  },
];

function Card({ m, delay }: { m: M; delay: number }) {
  return (
    <Reveal delay={delay}>
      <figure className="flex h-full flex-col rounded-md border border-line bg-panel/70 p-5 transition-colors duration-300 hover:border-blood/40 md:p-6">
        <blockquote className="text-[17px] leading-[1.95] text-ink">
          <span className="text-blood">「</span>
          {m.quote}
          <span className="text-blood">」</span>
        </blockquote>
        <p className="mt-3 font-mono text-[12px] leading-relaxed tracking-wide text-blood/90">{m.src}</p>
        <figcaption className="mt-auto pt-3 text-[13.5px] leading-relaxed text-ink-dim">{m.note}</figcaption>
      </figure>
    </Reveal>
  );
}

const BALLAD = ["污泥啊，血肉啊，", "石头和大地也是你啊，", "莫要哭，莫要怕，", "翻过了北岭就到家。"];

export default function Moments() {
  const feature = MOMENTS[0];
  const ballad = MOMENTS.find((m) => m.src.includes("童谣"))!;
  const rest = MOMENTS.filter((m) => m !== feature && m !== ballad);
  return (
    <div className="space-y-4">
      {/* feature: the line that grounds the whole philosophy */}
      <Reveal>
        <figure className="relative overflow-hidden rounded-md border border-blood/30 bg-gradient-to-br from-blood/[0.10] via-panel/80 to-panel/80 px-6 py-9 md:px-10 md:py-12">
          <span className="pointer-events-none absolute -right-4 -top-10 select-none font-brush text-[11rem] leading-none text-blood/[0.07]" aria-hidden>
            恶
          </span>
          <blockquote className="relative max-w-[20em] text-balance text-[clamp(1.45rem,3.6vw,2.1rem)] font-semibold leading-[1.6] text-ink">
            <span className="text-blood">「</span>
            {feature.quote}
            <span className="text-blood">」</span>
          </blockquote>
          <p className="relative mt-4 font-mono text-[12px] leading-relaxed tracking-wide text-blood/90">{feature.src}</p>
          <figcaption className="relative mt-2 max-w-[32em] text-[14px] leading-relaxed text-ink-dim">{feature.note}</figcaption>
        </figure>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2">
        {rest.slice(0, 2).map((m, i) => (
          <Card key={m.quote} m={m} delay={i * 60} />
        ))}
      </div>

      {/* the nursery rhyme, set vertically like a sung verse */}
      <Reveal>
        <figure className="grid gap-6 rounded-md border border-line bg-panel/70 p-6 md:grid-cols-[auto_1fr] md:items-center md:gap-10 md:p-8">
          <div className="flex justify-center md:justify-start">
            <p className="ballad h-[13.4em] text-[18px] text-ink md:text-[20px]" lang="zh-CN">
              {BALLAD.map((l, i) => (
                <span key={l} className={cn("block", i === BALLAD.length - 1 && "text-blood")}>
                  {l}
                </span>
              ))}
            </p>
          </div>
          <div>
            <p className="font-brush text-[22px] text-ink">童谣</p>
            <p className="mt-1 font-mono text-[12px] tracking-wide text-blood/90">{ballad.src}</p>
            <p className="mt-4 text-[14.5px] leading-[1.95] text-ink-dim">
              前半段用最天真的口吻道出万物同源同罪；后半段
              <span className="text-blood">「翻过了北岭就到家」</span>
              是众生唯一的精神麻醉剂，也很可能是穆小七追寻「永昼之地」的原始动机。
            </p>
            <p className="mt-3 text-[14.5px] leading-[1.95] text-ink-dim">北岭后面没有家。可所有人都还在往北走。</p>
          </div>
        </figure>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2">
        {rest.slice(2).map((m, i) => (
          <Card key={m.quote} m={m} delay={(i % 2) * 60} />
        ))}
      </div>
    </div>
  );
}
