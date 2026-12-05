import { useEffect, useState } from "react";
import DuskSky from "./components/DuskSky";
import MythMap from "./components/MythMap";
import GrainLadder from "./components/GrainLadder";
import SandBoard from "./components/SandBoard";
import AfterglowBoard from "./components/AfterglowBoard";
import { Reveal, Section, VerdictBadge, Quote, Pill } from "./components/ui";
import {
  myths,
  connections,
  sandColorNote,
  pigments,
  sandAndStone,
  boneChoice,
  gravesAndBones,
  afterglowFacts,
  scienceVerdict,
  duskConcept,
  tobaNote,
  pun,
  wordNotes,
  settingOptions,
  characters,
  meetings,
  motifs,
  openIssues,
  sources,
} from "./data/content";

const NAV = [
  ["answers", "先回答"],
  ["myths", "四则资料"],
  ["links", "关联"],
  ["field", "沙·石·墓"],
  ["science", "科学性"],
  ["dusk", "暮之墓"],
  ["story", "守暮人"],
  ["notes", "存疑·来源"],
] as const;

const ANSWERS = [
  {
    q: "四则资料有关联吗？",
    a: "有，三层：文献层（《风土记》的地方自述对《记纪》的中央叙事）、地理层（同一条海岸线：日沉宫在西，猪目洞窟在北岸，黄泉比良坂在东）、主题层（出云＝日没之地＝幽世）。合起来讲的是一件事：白天在这里结束，之后的事由出云看守。",
    to: "#links",
  },
  {
    q: "出云海边有沙、矿石、颜料的环境吗？",
    a: "有。稻佐之滨的沙本身就是仪式用的「可携带的神圣」；鹭浦·鹈峠自古采铜（1865年藩命开采）；来待石磨粉做釉是本地产业；岩绘具「越磨越白」的物理可以直接入戏；大田市的琴之滨鸣沙在同县西部。",
    to: "#field",
  },
  {
    q: "日本有「公墓」吗？海边有吗？",
    a: "有公营墓地（岛根县内约85处，出云市最多），但渔村多是地区自管的集落墓地，在村后山坡、面朝海。私人不能随意设墓（墓地埋葬法只认许可墓地），所以老人能做的是照看既有的墓，而不是另建一座。",
    to: "#field",
  },
  {
    q: "沙画要加胶吗？",
    a: "不一定。干撒（西藏沙曼荼罗、纳瓦霍干画）不加胶，靠颗粒堆积与摩擦保形，完成后可以扫起、撒进流水；要长期保存的沙画板，才用胶把色沙粘住；日本画的岩绘具则是矿物粉＋动物胶＋水。沙子（石英）本身几乎无色。",
    to: "#field",
  },
  {
    q: "磨骨之后：放墓地，还是撒海？",
    a: "粉骨本来就是为撒海准备的：指南只要求「粉状、看不出骨的形状」，业界常用 2 毫米以下。放进墓地的焼骨装进骨壶即可，不必磨。故事里的选择：骨进海，墓立在板上。",
    to: "#field",
  },
  {
    q: "颜色为什么会越暗越亮？",
    a: "小说里可以是残光颜料：把白天的光收进去，夜里放出来。材料是真实的——1603年的博洛尼亚石已有同样的现象，现代的铝酸锶可发光数小时（厂商数据）；但红色余辉很弱，「越来越鲜艳」是虚构设定，要如实标注。东方的粉红（金星带）则是真实的黄昏现象。",
    to: "#dusk",
  },
  {
    q: "分解后意识还会留存吗？",
    a: "严格说不会：没有膜就没有信号。但有两件真事可借：①断头后数秒内意识消失、约50秒出现「死亡波」（大鼠实验）；②微米尘粒沉降只有毫米每秒，人形会在原地保持几秒到几分钟。推荐写法：自上而下地磨——星系先散，细胞最后。",
    to: "#science",
  },
  {
    q: "故事背景放在哪？",
    a: "鹭浦（出云市大社町一带的海湾渔村）。它是日本遗产的构成文化财，却几乎无人知晓；有铜山，有「磨」的传统；人口只有百余人。三次见面可以安排在不同季节。",
    to: "#story",
  },
  {
    q: "主角为什么是中国人？",
    a: "因为「守墓／守暮」的谐音只在汉语里成立：日语的「墓守（はかもり）」与「暮れ（くれ）」毫无关系。这个秘密只有一个说中文的译者能听见，而译者的工作——原样搬运、不增不减、守住秘密——本身就是守暮。",
    to: "#story",
  },
];

function useActiveSection() {
  const [active, setActive] = useState<string>("");
  useEffect(() => {
    const els = NAV.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

export default function App() {
  const active = useActiveSection();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <div className="grain relative min-h-screen bg-ink text-sand">
      {/* 顶部导航 */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-sand/10 bg-ink/70 backdrop-blur-md" : "bg-transparent"}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <a href="#top" className="flex items-baseline gap-3">
            <span className="text-lg font-semibold tracking-[0.3em] text-sand">守暮人</span>
            <span className="hidden text-[11px] tracking-[0.3em] text-fog sm:inline">出云 · 考据与故事设计</span>
          </a>
          <nav className="hidden gap-1 lg:flex">
            {NAV.map(([id, t]) => (
              <a
                key={id}
                href={`#${id}`}
                className={`rounded-full px-3 py-1 text-xs tracking-[0.2em] transition ${active === id ? "bg-gold/15 text-gold" : "text-ash/80 hover:text-sand"}`}
              >
                {t}
              </a>
            ))}
          </nav>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-px bg-sand/5">
          <div
            className="h-full bg-gradient-to-r from-ember via-gold to-sand transition-[width] duration-150"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        {/* 小屏：横向可滚动导航 */}
        <nav
          className={`flex gap-1 overflow-x-auto px-4 pb-2 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${scrolled ? "" : "pointer-events-none opacity-0"} transition-opacity`}
        >
          {NAV.map(([id, t]) => (
            <a
              key={id}
              href={`#${id}`}
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] tracking-[0.2em] transition ${active === id ? "bg-gold/15 text-gold" : "text-ash/80"}`}
            >
              {t}
            </a>
          ))}
        </nav>
      </header>

      {/* 英雄区 */}
      <section id="top" className="relative flex min-h-[100svh] items-end overflow-hidden">
        <DuskSky />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_55%_at_18%_78%,rgba(11,10,18,0.66),transparent_72%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink/95 via-ink/60 to-transparent md:hidden" />
        {/* 右侧竖排敕文 */}
        <div className="pointer-events-none absolute right-6 top-28 hidden xl:flex xl:gap-6 2xl:right-12">
          <p lang="ja" className="vertical prose-jp text-sm text-sand/70 drop-shadow">
            出雲の日御碕清江の浜に日沈宮を建て日の本の夜を守らん
          </p>
          <p lang="ja" className="vertical prose-jp text-xs text-sand/45">
            伊勢大神宮は日の本の昼の守り
          </p>
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-32 sm:px-8 md:pb-28">
          <Reveal>
            <p className="mb-5 flex flex-wrap items-center gap-3 text-xs tracking-[0.35em] text-sand/80">
              <span>日が沈む聖地、出雲</span>
              <span className="h-px w-10 bg-sand/40" />
              <span>日御碕 · 稻佐之滨 · 国引 · 黄泉比良坂</span>
            </p>
            <h1 className="text-[clamp(3rem,10vw,8.5rem)] font-semibold leading-[0.95] tracking-[0.08em] text-white drop-shadow-[0_8px_40px_rgba(0,0,0,.45)]">
              守<span className="text-gold">暮</span>人
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-sand/95 [text-shadow:0_1px_14px_rgba(0,0,0,0.6)] md:text-lg md:leading-9">
              出云是太阳落下的地方。每个黄昏，老人守着这座由暮色筑成的墓：颜色越暗，画越亮；终焉之后，东方白む。
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-ash md:text-[15px]">
              四则出云资料的逐条核实、它们之间的三层关联、海边的沙·矿石·墓地考据、颜料与粉骨的原理、「一切化作最细的尘埃而意识仍在」的科学性检验，以及一个跨越三十二年、三次见面的故事设计。
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Pill tone="verd">多来源核实</Pill>
              <Pill tone="gold">保留处明确标注</Pill>
              <Pill tone="rose">推算 / 创作分开</Pill>
            </div>
          </Reveal>
          <div className="scroll-hint absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] tracking-[0.4em] text-sand/60">
            向下
          </div>
        </div>
      </section>

      {/* 先回答 */}
      <Section
        id="answers"
        num="〇"
        kicker="先回答"
        title="你的问题，先给结论"
        jp="結論から"
        intro="下面每一条在后文都有展开与来源。确定的说确定，拿不准的写明拿不准。"
      >
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {ANSWERS.map((it, i) => (
            <Reveal key={it.q} delay={(i % 3) * 70}>
              <a href={it.to} className="card card-hover block h-full rounded-2xl p-6 md:p-7">
                <div className="mb-3 flex items-center gap-3">
                  <span className="text-xs tracking-[0.3em] text-gold">问</span>
                  <h3 className="text-lg font-semibold leading-snug text-sand">{it.q}</h3>
                </div>
                <p className="text-[15px] leading-8 text-ash">{it.a}</p>
                <span className="mt-4 inline-block text-xs tracking-[0.3em] text-gold/70">展开 →</span>
              </a>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* 四则资料 */}
      <Section
        id="myths"
        num="一"
        kicker="四则资料"
        title="逐条详解"
        jp="日御碕 · 国引き · 稲佐の浜 · 黄泉比良坂"
        intro={
          <>
            每一则列出：原文或传承句、来源、核实情况、与「守暮人」故事的接口。标注说明：
            <span className="mx-1 inline-flex align-middle">
              <VerdictBadge v="verified" />
            </span>
            多来源一致；
            <span className="mx-1 inline-flex align-middle">
              <VerdictBadge v="caution" />
            </span>
            单一来源或说法不一；
            <span className="mx-1 inline-flex align-middle">
              <VerdictBadge v="mine" />
            </span>
            本人推算或创作建议。
          </>
        }
      >
        <div className="space-y-24">
          {myths.map((m, i) => (
            <article key={m.id} id={m.id} className="grid items-start gap-8 lg:grid-cols-12">
              <Reveal className={`lg:col-span-6 ${i % 2 ? "lg:order-2" : ""}`}>
                <figure className="img-frame rounded-2xl">
                  <img src={m.image} alt={m.imageAlt} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                  <figcaption className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-xs tracking-[0.25em] text-sand/80">
                    <span>{m.kicker}</span>
                    <span className="prose-jp">{m.jp}</span>
                  </figcaption>
                </figure>
                <div className="mt-6 rounded-2xl border border-gold/20 bg-gold/5 p-5">
                  <div className="mb-1 text-[11px] tracking-[0.3em] text-gold">与故事的接口</div>
                  <p className="text-[15px] leading-8 text-sand/90">{m.hook}</p>
                </div>
              </Reveal>
              <Reveal className={`lg:col-span-6 ${i % 2 ? "lg:order-1" : ""}`} delay={120}>
                <h3 className="text-2xl font-semibold tracking-wide text-sand md:text-3xl">{m.title}</h3>
                <p className="mt-2 text-xs tracking-[0.25em] text-fog">{m.source}</p>
                <Quote text={m.quote} note={m.quoteNote} />
                <ul className="mt-4 space-y-4">
                  {m.facts.map((f, j) => (
                    <li key={j} className="flex gap-3">
                      <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold/70" />
                      <div className="flex-1">
                        <p className="text-[15px] leading-8 text-ash">{f.text}</p>
                        <div className="mt-1">
                          <VerdictBadge v={f.verdict} />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </article>
          ))}
        </div>
      </Section>

      {/* 关联 */}
      <Section
        id="links"
        num="二"
        kicker="关联"
        title="一条海岸线，两扇黄泉门"
        jp="西は日沉宮、東は黄泉比良坂"
        intro="把几处地点放回地图上，就清楚了：它们不是孤立的景点，而是一条海岸与两扇门。地图为示意，不是等比地图；悬停或点击地图上的点。"
      >
        <Reveal>
          <MythMap />
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {connections.map((c, i) => (
            <Reveal key={c.title} delay={i * 90}>
              <div className="card h-full rounded-2xl p-6">
                <div className="mb-3 text-xs tracking-[0.3em] text-gold">{["文献", "地理", "主题"][i]}</div>
                <h3 className="text-lg font-semibold text-sand">{c.title}</h3>
                <p className="mt-3 text-[15px] leading-8 text-ash">{c.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10">
          <figure className="img-frame rounded-2xl">
            <img
              src="./images/urokogumo.jpg"
              alt="黄昏的鳞云铺满海上的天空，像某种巨物的鳞片"
              loading="lazy"
              className="aspect-[3/1] w-full object-cover"
            />
            <figcaption className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-xs tracking-[0.25em] text-sand/80">
              <span>鳞云（うろこぐも）· 鳞片般的云阵</span>
              <span>「数一数，比上次多了一排。」</span>
            </figcaption>
          </figure>
        </Reveal>
      </Section>

      {/* 沙 · 石 · 墓 */}
      <Section
        id="field"
        num="三"
        kicker="沙 · 石 · 墓"
        title="颜料怎么来，骨怎么去"
        jp="砂・鉱石・岩絵具・胡粉・墓地・粉骨"
        intro="你问的几件事——沙画要不要加胶、磨完的骨去哪里、海边有没有墓地、有没有可以磨的矿石——答案都在这一节。"
      >
        {/* 颜料原理 */}
        <Reveal>
          <h3 className="text-xl font-semibold text-sand">沙画的三种原理</h3>
          <p className="mt-3 max-w-3xl text-[15px] leading-8 text-ash">{sandColorNote}</p>
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {pigments.map((p, i) => (
            <Reveal key={p.title} delay={i * 80}>
              <div className="card card-hover h-full rounded-2xl p-6">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-lg font-semibold text-sand">{p.title}</h4>
                  <VerdictBadge v={p.verdict} />
                </div>
                <p className="mt-1 text-xs tracking-wider text-gold/80">{p.who}</p>
                <p className="mt-4 text-[14.5px] leading-7 text-ash">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* 沙与石 */}
        <div className="mt-16 grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <figure className="img-frame rounded-2xl">
              <img
                src="./images/mortar.jpg"
                alt="老人的双手在乳钵中研磨灰白色碎块，旁边是绿、蓝、黄、白的颜料罐"
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
              <figcaption className="absolute bottom-4 left-5 text-xs tracking-[0.25em] text-sand/80">
                「我以为那是石头。」
              </figcaption>
            </figure>
          </Reveal>
          <div className="lg:col-span-7">
            <h3 className="mb-4 text-xl font-semibold text-sand">沙与石</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {sandAndStone.map((s, i) => (
                <Reveal key={s.title} delay={i * 60}>
                  <div className="card card-hover h-full rounded-xl p-5">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sand">{s.title}</h4>
                      <VerdictBadge v={s.verdict} />
                    </div>
                    <p className="text-[14px] leading-7 text-ash">{s.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* 骨的去向 */}
        <div className="mt-16">
          <Reveal>
            <h3 className="text-xl font-semibold text-sand">磨骨之后：放墓地，还是撒海？</h3>
            <p className="mt-3 max-w-3xl text-[15px] leading-8 text-ash">
              粉骨是「撒海」的准备工序；墓地里放的是焼骨。两条路都合法，但条件不同。故事里的选择是：
              <span className="text-gold">骨进海，墓立在板上</span>。
            </p>
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {[boneChoice.sea, boneChoice.grave].map((opt, i) => (
              <Reveal key={opt.title} delay={i * 90}>
                <div className={`card h-full rounded-2xl p-6 ${i === 0 ? "border-gold/35 bg-gold/[0.04]" : ""}`}>
                  <h4 className={`text-lg font-semibold ${i === 0 ? "text-gold" : "text-sand"}`}>{opt.title}</h4>
                  <ul className="mt-4 space-y-3">
                    {opt.points.map((pt) => (
                      <li key={pt} className="flex gap-3 text-[14.5px] leading-7 text-ash">
                        <span className="mt-[11px] h-1 w-1 shrink-0 rounded-full bg-gold/70" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 墓与骨 */}
        <div className="mt-16 grid gap-8 lg:grid-cols-12">
          <div className="lg:order-2 lg:col-span-5">
            <Reveal>
              <figure className="img-frame rounded-2xl">
                <img
                  src="./images/sandpainting.jpg"
                  alt="木板上的沙画：黄昏天空与鳞云，越上层越白"
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover"
                />
                <figcaption className="absolute bottom-4 left-5 text-xs tracking-[0.25em] text-sand/80">
                  最上面一层，白番。
                </figcaption>
              </figure>
            </Reveal>
          </div>
          <div className="lg:order-1 lg:col-span-7">
            <h3 className="mb-4 text-xl font-semibold text-sand">墓与骨</h3>
            <div className="space-y-4">
              {gravesAndBones.map((g, i) => (
                <Reveal key={g.title} delay={i * 60}>
                  <div className="card rounded-xl p-5">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sand">{g.title}</h4>
                      <VerdictBadge v={g.verdict} />
                    </div>
                    <p className="text-[14px] leading-7 text-ash">{g.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* 科学性 */}
      <Section
        id="science"
        num="四"
        kicker="科学性"
        title="磨到多细，意识才停"
        jp="粒径 · 沈降 · 意識の持続"
        intro="拖动滑块：从粉骨的 2 毫米一路磨到原子。每一级标出身体会怎样、意识是否还可能存在。"
      >
        <Reveal>
          <GrainLadder />
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h3 className="text-xl font-semibold text-sand">老实话</h3>
            <ul className="mt-4 space-y-4">
              {scienceVerdict.honest.map((h, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-rose/80" />
                  <p className="text-[15px] leading-8 text-ash">{h}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <div className="space-y-4 lg:col-span-7">
            <h3 className="text-xl font-semibold text-sand">三种写法</h3>
            {scienceVerdict.options.map((o, i) => (
              <Reveal key={o.tag} delay={i * 80}>
                <div
                  className={`card card-hover rounded-2xl p-6 ${i === 1 ? "border-gold/40 bg-gold/[0.06]" : ""}`}
                >
                  <div className="mb-2 flex flex-wrap items-center gap-3">
                    <span className={`text-xs tracking-[0.3em] ${i === 1 ? "text-gold" : "text-fog"}`}>{o.tag}</span>
                    <h4 className="text-lg font-semibold text-sand">{o.title}</h4>
                  </div>
                  <p className="text-[15px] leading-8 text-ash">{o.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 残光：哪些是真的 */}
        <Reveal className="mt-16">
          <div className="card rounded-2xl p-6 md:p-8">
            <h3 className="text-xl font-semibold text-sand">残光颜料：哪些是真的</h3>
            <p className="mt-2 max-w-3xl text-[15px] leading-8 text-ash">
              「暮色越暗，画越亮」这一条，要靠一种真实存在的材料来撑：长余辉荧光粉。它把白天的光收进去，夜里再放出来。下面每一条都标了强度。
            </p>
            <ul className="mt-6 space-y-4">
              {afterglowFacts.map((f, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold/70" />
                  <p className="min-w-0 flex-1 text-[15px] leading-8 text-ash">{f.text}</p>
                  <VerdictBadge v={f.verdict} />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Section>

      {/* 暮之墓（新核心） */}
      <Section
        id="dusk"
        num="五"
        kicker="暮之墓"
        title="暮色是墓，颜色越暗越亮"
        jp="暮れの墓・残光・白む"
        intro="你的新设定可以拆成四句话，逐句核实：出云为何是终点；暮色为何是墓；颜色为何越暗越亮；终焉之后为何是黎明。最后用一块可以拖动的木板，把它演一遍。"
      >
        <Reveal>
          <figure className="img-frame rounded-2xl">
            <img
              src="./images/dawn.jpg"
              alt="左侧是沉下的暮色，右侧东方升起白金色的晓光，破碎的微粒在光里重新排列成鳞片状的云"
              loading="lazy"
              className="aspect-[2/1] w-full object-cover"
            />
            <figcaption className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-xs tracking-[0.25em] text-sand/85">
              <span>西（左）：暮色沉下 · 东（右）：晓光升起</span>
              <span>「被打碎的，重新排列成黎明。」</span>
            </figcaption>
          </figure>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {duskConcept.map((c, i) => (
            <Reveal key={c.k} delay={i * 80}>
              <div className="card card-hover h-full rounded-2xl p-6">
                <div className="mb-2 flex items-start justify-between gap-3">
                  <span className="text-xs tracking-[0.3em] text-gold">第 {["一", "二", "三", "四"][i]} 句</span>
                  <VerdictBadge v={c.verdict} />
                </div>
                <h3 className="text-xl font-semibold text-sand">{c.k}</h3>
                <p className="mt-3 text-[15px] leading-8 text-ash">{c.v}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-16">
          <h3 className="mb-2 text-xl font-semibold text-sand">拖动木板：一个黄昏的完整过程</h3>
          <p className="mb-6 max-w-3xl text-[15px] leading-8 text-ash">
            点「播放一夜」，或者自己拖动时辰。注意三件事：环境变暗的同时，画中的颜色变得清楚；东方先泛起粉红；画面松散之后，光从东边重新排出图样。
          </p>
          <AfterglowBoard />
        </Reveal>

        <Reveal className="mt-12">
          <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-stretch">
            <div className="card rounded-2xl p-6">
              <div className="mb-2 flex items-start justify-between gap-3">
                <span className="text-xs tracking-[0.3em] text-gold">墓的形制</span>
                <VerdictBadge v={tobaNote.verdict} />
              </div>
              <h3 className="text-lg font-semibold text-sand">{tobaNote.title}</h3>
              <p className="mt-3 text-[15px] leading-8 text-ash">{tobaNote.body}</p>
            </div>
            <div className="card rounded-2xl p-6">
              <div className="mb-2 text-xs tracking-[0.3em] text-gold">为什么是「白」</div>
              <p className="text-[15px] leading-8 text-ash">
                胡粉（日本画的白）由贝壳研成；白番是最细的白；东方的天空叫「白む」。所以老人最后撒下的那一罐，颜色同时是墓的白、骨的白与黎明的白——同一个字。
              </p>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* 故事 */}
      <Section
        id="story"
        num="六"
        kicker="故事设计"
        title="守暮人"
        jp="墓守 · 暮れを守る人"
        intro="你给的骨架都保留了：三次见面、第二次磨骨、遗孀道谢、「我以为那是石头／我以为你会先问的」、译者身份、第三次因信而去、最后一次正逢终焉。新的核心——暮色是墓、残光、东方的白——穿在每一次见面里。"
      >
        {/* 谐音 */}
        <Reveal>
          <div className="card rounded-2xl p-6 md:p-10">
            <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
              <div className="flex items-center justify-center gap-4 md:gap-6">
                <span className="vertical text-4xl font-semibold text-fog md:text-6xl">守墓人</span>
                <span className="text-gold">⇄</span>
                <span className="vertical text-4xl font-semibold text-gold md:text-6xl">守暮人</span>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-sand md:text-2xl">{pun.title}</h3>
                <p className="prose-jp mt-2 text-sm leading-7 text-fog">{pun.jp}</p>
                <p className="mt-4 text-[15px] leading-8 text-ash">{pun.body}</p>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {wordNotes.map((w, i) => (
            <Reveal key={w.w} delay={i * 80}>
              <div className="card h-full rounded-xl p-5">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-gold">{w.w}</h4>
                  <VerdictBadge v={w.verdict} />
                </div>
                <p className="text-[14px] leading-7 text-ash">{w.v}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* 地点 */}
        <div className="mt-14">
          <h3 className="mb-6 text-xl font-semibold text-sand">地点：为什么是鹭浦</h3>
          <div className="grid gap-5 lg:grid-cols-3">
            {settingOptions.map((s, i) => (
              <Reveal key={s.name} delay={i * 80}>
                <div
                  className={`card h-full rounded-2xl p-6 ${i === 0 ? "border-ember/40 bg-ember/[0.06]" : ""}`}
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <h4 className="text-lg font-semibold text-sand">{s.name}</h4>
                    <Pill tone={i === 0 ? "gold" : "fog"}>{s.tag}</Pill>
                  </div>
                  <ul className="space-y-2">
                    {s.pros.map((p) => (
                      <li key={p} className="flex gap-2 text-[14px] leading-7 text-ash">
                        <span className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-verdigris" />
                        {p}
                      </li>
                    ))}
                    {s.cons.map((p) => (
                      <li key={p} className="flex gap-2 text-[14px] leading-7 text-fog">
                        <span className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-rose" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-6">
            <figure className="img-frame rounded-2xl">
              <img
                src="./images/sagiura.jpg"
                alt="鹭浦示意：山坡上的墓石、废弃矿口、挤在海湾里的红瓦屋顶、夏日落日"
                loading="lazy"
                className="aspect-[21/9] w-full object-cover object-[center_60%]"
              />
              <figcaption className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-2 text-xs tracking-[0.25em] text-sand/80">
                <span>鹭浦 · 出云市 · 示意插图</span>
                <span>并非实景照片</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>

        {/* 人物 */}
        <div className="mt-14">
          <h3 className="mb-6 text-xl font-semibold text-sand">人物</h3>
          <div className="grid gap-5 md:grid-cols-3">
            {characters.map((c, i) => (
              <Reveal key={c.role} delay={i * 80}>
                <div className="card h-full rounded-2xl p-6">
                  <div className="text-xs tracking-[0.3em] text-gold">{c.role}</div>
                  <h4 className="mt-1 text-lg font-semibold text-sand">{c.name}</h4>
                  <p className="mt-3 text-[14px] leading-7 text-ash">{c.note}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 三次见面 */}
        <div className="mt-16">
          <h3 className="mb-2 text-xl font-semibold text-sand">三次见面</h3>
          <p className="mb-8 max-w-3xl text-[15px] leading-8 text-ash">
            两次见面之间相隔六年，第三次又隔二十六年。前两次的细节（换沙、磨骨、遗孀道谢、对白）来自你的设定，我只是把它们放进出云的习俗里；第三次的「结束」是创作段，相关之处已在条目里标注。
          </p>
          <div className="relative">
            <div className="timeline-line absolute bottom-0 left-4 top-0 w-px md:left-1/2" />
            <div className="space-y-14">
              {meetings.map((m, i) => (
                <Reveal key={m.n} className="relative" delay={60}>
                  <div className="absolute left-4 top-2 -translate-x-1/2 md:left-1/2">
                    <span className="dot-pulse flex h-8 w-8 items-center justify-center rounded-full border border-gold/60 bg-ink text-sm text-gold">
                      {m.n}
                    </span>
                  </div>
                  <div className={`ml-12 md:ml-0 md:w-[calc(50%-2.5rem)] ${i % 2 ? "md:ml-auto" : ""}`}>
                    <div className="card rounded-2xl p-6 md:p-7">
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] tracking-[0.25em] text-fog">
                        <span>{m.when}</span>
                        <span>{m.where}</span>
                      </div>
                      <h4 className="mt-2 text-2xl font-semibold text-sand">{m.title}</h4>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-ash/80">
                        <Pill tone="fog">{m.season}</Pill>
                        <Pill tone="fog">{m.age}</Pill>
                      </div>
                      <ol className="mt-5 space-y-3">
                        {m.beats.map((b, j) => (
                          <li key={j} className="flex gap-3 text-[14.5px] leading-7 text-ash">
                            <span className="mt-[2px] shrink-0 text-xs tabular-nums text-gold/70">
                              {String(j + 1).padStart(2, "0")}
                            </span>
                            <span className={b.startsWith("「") ? "text-sand" : ""}>{b}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* 意象 */}
        <div className="mt-16">
          <h3 className="mb-6 text-xl font-semibold text-sand">可反复使用的意象</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {motifs.map((m, i) => (
              <Reveal key={m.k} delay={(i % 3) * 50}>
                <div className="card card-hover h-full rounded-xl p-5">
                  <div className="text-lg font-semibold text-gold">{m.k}</div>
                  <p className="mt-2 text-[14px] leading-7 text-ash">{m.v}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* 沙画板 */}
        <div className="mt-16">
          <h3 className="mb-2 text-xl font-semibold text-sand">老人的木板（干撒）</h3>
          <p className="mb-6 max-w-3xl text-[15px] leading-8 text-ash">
            这是不加胶的沙板，和西藏僧人、纳瓦霍人的做法同理：颗粒靠堆积与摩擦保形，可以吹散。选一种矿物色，把番手推到白，再倒一遍同样的颜色；最后按「吹散」——与收沙、撒水的动作相同。
          </p>
          <Reveal>
            <SandBoard />
          </Reveal>
        </div>
      </Section>

      {/* 存疑与来源 */}
      <Section
        id="notes"
        num="七"
        kicker="存疑 · 来源"
        title="没核实到的，和查过的"
        jp="未確認事項と出典"
        intro="做完一轮回头看，这些地方我没有把握，或者只是我自己算的。写进小说没问题，引用前请再查。"
      >
        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h3 className="mb-4 text-lg font-semibold text-sand">存疑清单</h3>
            <ul className="space-y-3">
              {openIssues.map((o, i) => (
                <li key={i} className="flex gap-3 text-[14px] leading-7 text-ash">
                  <span className="mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold/70" />
                  {o}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="lg:col-span-7" delay={100}>
            <h3 className="mb-4 text-lg font-semibold text-sand">主要来源</h3>
            <ol className="space-y-2">
              {sources.map((s, i) => (
                <li key={s.u} className="flex gap-3 text-[13.5px] leading-7">
                  <span className="shrink-0 tabular-nums text-fog">{String(i + 1).padStart(2, "0")}</span>
                  <a
                    href={s.u}
                    target="_blank"
                    rel="noreferrer"
                    className="text-ash underline decoration-sand/20 underline-offset-4 transition hover:text-gold hover:decoration-gold/60"
                  >
                    {s.t}
                  </a>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </Section>

      <footer className="relative border-t border-sand/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-end">
          <div>
            <div className="text-2xl font-semibold tracking-[0.3em] text-sand">守暮人</div>
            <p className="prose-jp mt-2 text-xs tracking-[0.25em] text-fog">
              伊勢は昼を、日御碕は夜を。そのあいだの数十分を、ひとりの老人が。黎明は、東から。
            </p>
          </div>
          <p className="max-w-md text-xs leading-6 text-fog">
            插图为按主题生成的示意图，不是实景照片；动画中的残光为艺术处理。文字内容中的事实部分均附来源，创作部分已分别标注。
          </p>
        </div>
      </footer>
    </div>
  );
}
