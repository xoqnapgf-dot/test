import { Glass } from "../glass/Glass";
import { SectionHead, useReveal } from "./common";
import { IMG } from "../assets";

const FACTS = [
  { k: "≈ 100 万字", v: "本文为已成为旧版的《妄想序列》设定内容。" },
  { k: "非完整版本", v: "在新版本未完全公布之前，任何涉及《妄想序列》的小说都并非其完整版本。" },
  { k: "以第二卷为准", v: "前期设定经常修改；有关世界观大小的设定以第二卷为主，第一卷看看就好。" },
];

export function Record() {
  const ref = useReveal<HTMLElement>();
  return (
    <section ref={ref} id="record" data-scene="1" className="relative mx-auto max-w-7xl px-5 py-28 md:px-10 md:py-40">
      <SectionHead
        index="01"
        en="The Recorder's Account"
        title={<>记录者自叙</>}
        sub="这不是一部被“写出来”的作品——至少，作者是这样声称的。"
      />

      <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="reveal">
          <blockquote className="t-serif text-[26px] leading-[1.7] text-white/92 md:text-[34px]">
            <span className="t-display mr-1 align-top text-[64px] leading-none text-white/30">“</span>
            洛晨曦所在的层次比我们高级，我写的妄想序列只是洛晨曦
            <span className="shimmer-text">故意放给我们看的</span>。
          </blockquote>
          <p className="t-serif mt-8 text-[18px] leading-[1.95] text-white/70 md:text-[20px]">
            我只是个高维辛秘的记录者，而且只能记录我能理解的那一部分，而不是编写者。懂？想否定？请证明我不是。
            <span className="text-white/40">（滑稽）</span>
          </p>
          <div className="mt-10 flex items-center gap-4 text-[13px] text-white/45">
            <span className="h-px w-10 bg-white/25" />
            作者自叙 · 《妄想序列》正文
          </div>
        </div>

        <Glass className="reveal overflow-hidden rounded-[34px] p-2.5" glass={{ radius: 34, bezel: 24, refraction: 44, frost: 3.2, order: 5 }}>
          <div className="relative overflow-hidden rounded-[26px]">
            <img src={IMG["luo-chenxi"].full} alt="白衣女子走过由数学公式构成的海面，足下荡开光环" className="img-fade aspect-[16/10] w-full object-cover" onLoad={(e) => e.currentTarget.classList.add("img-in")} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-5 pt-16">
              <div className="t-kicker !text-white/60">Luo Chenxi · 洛晨曦</div>
              <div className="t-serif mt-1 text-[17px]">“当文明将数学与哲学推演到极致”</div>
            </div>
          </div>
          <div className="grid gap-1 p-3 pt-4">
            {FACTS.map((f) => (
              <div key={f.k} className="flex gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-white/[0.06]">
                <div className="t-serif w-28 shrink-0 text-[15px] text-white">{f.k}</div>
                <div className="text-[13.5px] leading-relaxed text-white/65">{f.v}</div>
              </div>
            ))}
          </div>
        </Glass>
      </div>

      <div className="reveal mt-16 grid gap-4 md:grid-cols-3">
        {[
          ["一花一世界", "开篇引佛偈：一花一世界，一草一天堂……一念一清净。"],
          ["有着无限可能的妄想", "“这是纯粹的妄想……孕育着无限希望的妄想。”"],
          ["叠盒子", "作品相关部分“主要就是科普一下叠盒子知识”——层层嵌套，正是此世界观的骨架。"],
        ].map(([a, b]) => (
          <div key={a} className="rounded-3xl border border-white/10 p-6">
            <div className="t-serif text-[20px]">{a}</div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-white/60">{b}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
