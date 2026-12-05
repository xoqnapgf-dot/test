import { volumes } from "../data";
import { Arrow, SectionHead } from "./ui";

export function Volumes({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section id="volumes" className="border-t border-[var(--line)] py-20 md:py-28" aria-labelledby="volumes-title">
      <div className="shell">
        <SectionHead
          index="03"
          kicker="三卷 / STRUCTURE"
          title={<span id="volumes-title">一个案子，<br className="hidden md:block" />三次换气。</span>}
          lede={
            <p>
              卷一保留原案与凶手，只重写每一章内部的动机与代价；卷二把旧案变成一本书，让“读者”成为共谋；卷三把宇宙收进一间档案室，让人在洪水里做一次不能两全的选择。
            </p>
          }
          aside={
            <div className="border-t border-[var(--line-strong)] pt-3">
              <p className="folio text-[8px] text-[var(--copper)]">阅读路径</p>
              <p className="mt-2 text-[12px] leading-[1.9] text-[var(--muted)]">三卷可以独立读；连读时，物证会从一卷穿到下一卷：橡皮、水瓶、草帽纹、一把钥匙。</p>
            </div>
          }
        />

        <div className="mt-14 grid gap-px border border-[var(--line-strong)] bg-[var(--line)] md:grid-cols-3">
          {volumes.map((v) => (
            <article key={v.id} className="group flex flex-col bg-[var(--paper)]">
              <div className="relative h-48 overflow-hidden bg-[var(--ink)] md:h-56 lg:h-64">
                <img
                  src={v.image}
                  alt=""
                  className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-[1.035]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(12,17,14,.82),rgba(12,17,14,.08)_65%)]" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-[var(--cream)]">
                  <span className="folio text-[9px] text-[rgba(242,236,223,.62)]">{v.years}</span>
                  <span className="serif text-4xl font-bold leading-none text-[rgba(242,236,223,.8)]">{v.order.slice(-1)}</span>
                </div>
                <div className="absolute left-4 top-4 border border-[rgba(242,236,223,.35)] bg-[rgba(12,17,14,.35)] px-2 py-1 backdrop-blur-sm">
                  <span className="folio text-[8px] text-[var(--cream)]">{v.order} / {v.chapters.length} 单元</span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5 md:p-6" style={{ borderTop: `3px solid ${v.accent}` }}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="serif text-[26px] font-bold leading-tight tracking-tight md:text-[30px]">{v.title}</h3>
                    <p className="mt-1 text-[12px] leading-[1.7] text-[var(--muted)]">{v.subtitle}</p>
                  </div>
                  <span className="folio mt-1 shrink-0 text-[8px] text-[var(--copper)]">{v.place.split(" / ")[0]}</span>
                </div>

                <p className="serif mt-5 border-l border-[var(--line-strong)] pl-3 text-[14px] leading-[1.8]">{v.tagline}</p>

                <dl className="mt-5 space-y-2.5 text-[11.5px] leading-[1.8]">
                  <div className="grid grid-cols-[3rem_1fr] gap-2 border-t border-[var(--line)] pt-2.5">
                    <dt className="text-[var(--muted)]">主题</dt>
                    <dd>{v.theme}</dd>
                  </div>
                  <div className="grid grid-cols-[3rem_1fr] gap-2 border-t border-[var(--line)] pt-2.5">
                    <dt className="text-[var(--muted)]">本卷问题</dt>
                    <dd>{v.question}</dd>
                  </div>
                  <div className="grid grid-cols-[3rem_1fr] gap-2 border-t border-[var(--line)] pt-2.5">
                    <dt className="text-[var(--muted)]">规模</dt>
                    <dd>{v.length}</dd>
                  </div>
                </dl>

                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => onOpen(v.id)}
                    className="link-arrow text-[var(--copper)]"
                    aria-label={`打开${v.order}《${v.title}》细纲`}
                  >
                    打开本卷细纲 <Arrow />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-4 border-t border-[var(--line)] pt-5 md:grid-cols-3 md:gap-10">
          <p className="text-[12px] leading-[1.9]"><span className="folio mr-2 text-[var(--copper)]">卷一</span>不换凶手，换掉叙述者的清白。</p>
          <p className="text-[12px] leading-[1.9]"><span className="folio mr-2 text-[var(--copper)]">卷二</span>不换死者，换掉“谁是作者”。</p>
          <p className="text-[12px] leading-[1.9]"><span className="folio mr-2 text-[var(--copper)]">卷三</span>不换宇宙，换掉那间档案室的门。</p>
        </div>
      </div>
    </section>
  );
}
