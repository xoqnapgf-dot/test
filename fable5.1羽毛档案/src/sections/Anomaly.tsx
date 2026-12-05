import { Reveal, SectionHead } from "../components/ui";
import { ANOMALY } from "../data/archive";
import ShadowDemo from "./ShadowDemo";

export default function Anomaly() {
  return (
    <section id="anomaly" className="relative mx-auto max-w-[1180px] px-6 md:px-14 py-24 md:py-36">
      <SectionHead num="04" title="异常性质描述" en="Anomalous Properties" note="分类 · 光子置换 / 暗物质湮灭" />

      <div className="grid lg:grid-cols-[1fr_1fr] gap-10 lg:gap-16 items-start">
        <Reveal className="prose-doc">
          <p className="serif !text-[1.25rem] md:!text-[1.4rem] !leading-[1.7] text-white">{ANOMALY.intro}</p>
          <p>{ANOMALY.p1}</p>
        </Reveal>
        <Reveal delay={1} className="folder p-6 md:p-8 grid grid-cols-3 gap-4">
          <div>
            <div className="eyebrow !text-[9.5px]">激活阈值</div>
            <div className="mono num text-[26px] text-seal mt-2 leading-none">&lt;10</div>
            <div className="mono text-[10px] text-ink-dim mt-1">lx</div>
          </div>
          <div>
            <div className="eyebrow !text-[9.5px]">作用半径</div>
            <div className="mono num text-[26px] text-white mt-2 leading-none">15–200</div>
            <div className="mono text-[10px] text-ink-dim mt-1">m · 取决于环境暗度</div>
          </div>
          <div>
            <div className="eyebrow !text-[9.5px]">自身发光 / 产热</div>
            <div className="mono num text-[26px] text-white mt-2 leading-none">0 / 0</div>
            <div className="mono text-[10px] text-ink-dim mt-1">不发光 · 无热辐射</div>
          </div>
          <div className="col-span-3 rule mt-2" />
          <p className="col-span-3 text-[13px] leading-[1.8] text-ink-dim">
            注意术语：档案中的“燃烧”并非氧化反应。所有测得的能量读数均为<span className="text-white">光压</span>而非温度。被燃烧的物质是“光线的缺失”本身。
          </p>
        </Reveal>
      </div>

      <div className="mt-14 md:mt-20 grid md:grid-cols-3 gap-5">
        {ANOMALY.items.map((it, i) => (
          <Reveal key={it.title} delay={i as 0 | 1 | 2} className="relative border hairline p-6 md:p-7">
            <span className="absolute -top-3 left-6 bg-void px-2 mono text-[10px] tracking-[.3em] text-ink-faint">0{i + 1}</span>
            <h3 className="doc-title text-[1.35rem]">{it.title}</h3>
            <p className="mt-4 text-[14px] leading-[1.9] text-ink/90">{it.body}</p>
          </Reveal>
        ))}
      </div>

      <Reveal delay={1} className="mt-14 md:mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <div className="eyebrow">图 AP-03 · 观测悖论对照</div>
            <h3 className="doc-title text-xl mt-1">同一个遮挡物，两种“光”</h3>
          </div>
          <p className="text-[12.5px] text-ink-dim max-w-md leading-relaxed">
            左：光自光源向外辐射，被遮挡处留下阴影。右：项目不发光，原本应为阴影的空间自行坍缩为白光——没有方向，没有阴影，也没有可以躲藏的地方。
          </p>
        </div>
        <ShadowDemo />
      </Reveal>
    </section>
  );
}
