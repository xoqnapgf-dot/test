import { Quote, Reveal } from "./ui";
import { cn } from "@/utils/cn";

type Item = { tag: string; title: string; body: React.ReactNode; warn?: boolean };

const ITEMS: Item[] = [
  {
    tag: "北境 · 崛起",
    title: "一统北境，抬高灰云",
    body: "他曾携众降临、逆天改道，把这一带的灰云抬高许多——人人都说云后朦胧的光线已刺穿稀薄的灰云。那是北境唯一一次“好像有光”的时刻。",
  },
  {
    tag: "北境 · 律法",
    title: "杀恶人、救好人；修为升上天空监视众生",
    body: "严格律法，乃至把自己的修为升入天空监视众生心思。起手是理想主义：在这个善恶无报的世界里，亲手造一个「有报」出来。",
  },
  {
    tag: "北境 · 滑坡",
    title: "祸端：被杀者的亲友来讨伐 → 不得不杀好人和普通人",
    body: "因为恶是刻在骨头里的，杀恶人的逻辑必然滑向杀“与恶人有关的人”，再滑向杀好人与普通人。他做的好事多，坏事也多，说不清哪些是本意。",
    warn: true,
  },
  {
    tag: "北境 · 灭亡",
    title: "众生怀疑他要炼化苍生 → 群起讨伐 → 最信任的武将将他杀死",
    body: "异象纷纷，天下以为他在拿苍生做实验。最终动手的，是他最信任的武将——在“人人皆鬼”的世界里，信任本身就是奢侈，背叛是结构性的。",
    warn: true,
  },
  {
    tag: "地下 · 地府",
    title: "发现地府：邪修拘禁亡魂、演化轮回；掀翻地府，重回人间",
    body: "地下有人造了「反」，想演轮回、改血灵、求永生——井然有序，却比他一统之前更邪恶。他又在地下造反，掀翻地府。",
  },
  {
    tag: "章程之辩",
    title: "他说：我一辈子打的都是「章程底下的东西」",
    body: "人间按章程烂，地府按章程烂，他也按章程烂；杀一万个恶人，还会长出第一万零一个。他终于明白：要改的不是章程下的人，是定章程的人。",
  },
  {
    tag: "战天",
    title: "率众战天 —— 满天雷光中消失，话未说完",
    body: "「我打了一辈子仗，没有一仗是先晓得能赢才打的。」「我这点人马够不够填它一道门槛，我也不晓得。」「我这个人，就是——」话音未落，消失在天际。",
    warn: true,
  },
];

export default function EmperorTimeline() {
  return (
    <Reveal className="my-10">
      <ol className="relative border-l border-line pl-8 md:pl-10">
        {ITEMS.map((it, i) => (
          <li key={it.title} className="relative pb-9 last:pb-0">
            <span
              className={cn(
                "absolute -left-[41px] top-1 h-[11px] w-[11px] rounded-full border md:-left-[47px]",
                it.warn ? "border-blood bg-blood" : "border-ink-faint bg-bg",
              )}
              aria-hidden
            />
            <p className="font-mono text-[12px] tracking-[0.25em] text-blood">{it.tag}</p>
            <p className="mt-1.5 text-[17px] font-semibold leading-relaxed text-ink">{it.title}</p>
            <p className="mt-2 text-[14.5px] leading-[1.95] text-ink-dim">{it.body}</p>
            {i === 3 && (
              <div className="mt-4">
                <Quote source="卷二 · 穆小七与帝君的「亡灵(?)」对话">
                  你手里的人命，你认吗？—— 认账，但不认罪。
                </Quote>
              </div>
            )}
            {i === 5 && (
              <div className="mt-4">
                <Quote source="同上 · 关于「章程」">
                  定章程的，你知道它是什么？在哪儿？—— 不知道。没见过，没人见过。……也许上去了才发现什么都没有，就是一堆自个儿运转的规矩。那更好。没人看的东西，改起来省事。
                </Quote>
              </div>
            )}
          </li>
        ))}
      </ol>
    </Reveal>
  );
}

/** 战天横幅 —— 满天雷光中，带领众人离开 */
export function EmperorBanner() {
  return (
    <Reveal className="my-10">
      <figure className="relative overflow-hidden rounded-md border border-line">
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/8] md:aspect-[21/10]">
          <img
            src="./images/emperor-ascent.jpg"
            alt="雷光漫天，一列人影沿着山脊向天攀登，最前方的人已站在山巅"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[58%_40%] transition-transform duration-[2400ms] ease-out hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-bg/60 via-transparent to-transparent" aria-hidden />
        </div>
        <figcaption className="absolute inset-x-0 bottom-0 p-5 md:p-8">
          <p className="max-w-[27em] text-balance text-[clamp(1.05rem,2.1vw,1.4rem)] leading-[1.8] text-ink [text-shadow:0_2px_18px_rgba(0,0,0,0.9)]">
            <span className="text-blood">「</span>我打了一辈子仗，没有一仗是先晓得能赢才打的。要先算赢了再动手，我这辈子一步都动不了。
            <span className="text-blood">」</span>
          </p>
          <p className="mt-2 font-mono text-[12px] tracking-wider text-ink-dim">卷二 · 帝君 —— 最终在满天雷光中带领众人离开</p>
        </figcaption>
      </figure>
    </Reveal>
  );
}

/** 「我这个人，就是——」 一个永远写不完的句子 */
export function Unfinished() {
  return (
    <Reveal className="my-10">
      <figure className="rounded-md border border-line bg-panel/60 px-6 py-8 text-center md:py-10">
        <p className="font-mono text-[12px] tracking-[0.35em] text-ink-faint">话音未落 · 消失在天际</p>
        <blockquote className="mt-5 text-[clamp(1.5rem,4.2vw,2.2rem)] leading-tight text-ink">
          <span className="text-blood">「</span>
          <span className="unfinished" aria-label="我这个人，就是——">
            我这个人，就是——
          </span>
          <span className="caret" aria-hidden />
        </blockquote>
        <figcaption className="mx-auto mt-5 max-w-[26em] text-[14px] leading-[1.9] text-ink-dim">
          右引号永远不会来。句子不完成，因为他这个人本来就是一个未完成的动作。
        </figcaption>
      </figure>
    </Reveal>
  );
}
