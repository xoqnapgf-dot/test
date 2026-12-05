import { Field, Reveal, SectionHead, Stamp } from "../components/ui";
import { META, OVERVIEW } from "../data/archive";

export default function Overview() {
  return (
    <section id="overview" className="relative mx-auto max-w-[1180px] px-6 md:px-14 py-24 md:py-36">
      <SectionHead num="01" title="项目概览" en="Project Overview" note="FORM 9-CS/01" />
      <div className="grid lg:grid-cols-[1fr_320px] gap-10 lg:gap-16 items-start">
        <Reveal className="folder corner p-6 md:p-10">
          <div className="flex items-start justify-between gap-6 mb-6">
            <div>
              <div className="eyebrow">Dossier</div>
              <div className="doc-title text-2xl mt-1">{META.codename}</div>
            </div>
            <Stamp className="rotate-[-6deg] mt-2">Classified</Stamp>
          </div>
          <dl>
            {OVERVIEW.map((row) => (
              <Field key={row.k} k={row.k} v={row.v} />
            ))}
          </dl>
        </Reveal>

        <div className="space-y-6">
          <Reveal delay={1} className="folder p-6">
            <div className="eyebrow mb-3">归档单位</div>
            <div className="serif text-[15px] leading-relaxed">{META.agency}</div>
            <div className="text-[13px] text-ink-dim mt-1">{META.dept}</div>
            <div className="rule my-5" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="eyebrow !text-[9.5px]">密级</div>
                <div className="mono text-[12px] text-seal mt-1">{META.clearance}</div>
              </div>
              <div>
                <div className="eyebrow !text-[9.5px]">处理</div>
                <div className="mono text-[12px] mt-1">{META.handling}</div>
              </div>
              <div>
                <div className="eyebrow !text-[9.5px]">当前状态</div>
                <div className="mono text-[12px] mt-1 flex items-center gap-2">
                  <span className="led led--ok" />
                  {META.status}
                </div>
              </div>
              <div>
                <div className="eyebrow !text-[9.5px]">收容科</div>
                <div className="mono text-[12px] mt-1">09-CS</div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={2} className="border hairline p-5 text-[12.5px] leading-relaxed text-ink-dim">
            <span className="text-amber mono text-[10px] tracking-[.2em] block mb-2">阅读提示</span>
            本页所有黑色色块为依据《非放射性高危物品管理条例》作出的删节。悬停可查看删节原因。删节内容不得被推测、还原或口头转述。
          </Reveal>
        </div>
      </div>
    </section>
  );
}
