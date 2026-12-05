import { useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, MapPin, Sparkles, Users } from "lucide-react";
import { episodes, seasonMeta } from "@/data/episodes";
import { m } from "./ui";
import { Reveal, SectionHeader } from "./ui";
import { cn } from "@/utils/cn";

export function Episodes() {
  const [season, setSeason] = useState<1 | 2>(1);
  const [selected, setSelected] = useState(1);
  const list = episodes.filter((ep) => ep.season === season);
  const current = episodes.find((ep) => ep.ep === selected) ?? episodes[0];
  const seasonInfo = seasonMeta.find((s) => s.id === season)!;
  const position = list.findIndex((ep) => ep.ep === selected);

  const changeSeason = (next: 1 | 2) => {
    setSeason(next);
    setSelected(next === 1 ? 1 : 9);
  };

  const step = (dir: -1 | 1) => {
    const next = list[(position + dir + list.length) % list.length];
    setSelected(next.ep);
  };

  return (
    <section id="episodes" className="section">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="02"
            kicker="THE EPISODES / 分集"
            title={
              <>
                <span className="line">十三个章节，</span>
                <span className="line">拆成<em>十六次心跳。</em></span>
              </>
            }
            lead={
              <>
                <p>
                  每一集都有独立的恐怖事件、完整的喜剧节奏与一次人物关系推进；同时沿一条清晰的主线，从“吹牛”走到“先知”。S1 以恶魔教堂收束，S2 以路西法开口收束。
                </p>
                <p className="mt-3 mono text-[var(--gilt)]">
                  02 SEASONS · 16 EPISODES · 1,020 MIN
                </p>
              </>
            }
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="season-tabs" role="tablist" aria-label="季">
            {seasonMeta.map((s) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={season === s.id}
                type="button"
                className={cn("season-tab", season === s.id && "on")}
                onClick={() => changeSeason(s.id as 1 | 2)}
              >
                {s.label} <span className="ml-2 font-sans text-[12px] text-[var(--muted)]">{s.title}</span>
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div className="mb-6 grid grid-cols-2 gap-x-5 gap-y-4 border border-[var(--line)] bg-white/[0.012] p-5 sm:grid-cols-4 lg:grid-cols-6">
            <div>
              <div className="metric-label">季标题</div>
              <div className="mt-1 font-serif text-[14px] text-[var(--bone)]">{seasonInfo.label} · {seasonInfo.title}</div>
            </div>
            <div>
              <div className="metric-label">集数</div>
              <div className="mt-1 font-mono text-[12px] text-[var(--bone)]">{seasonInfo.episodes}</div>
            </div>
            <div>
              <div className="metric-label">成片时长</div>
              <div className="mt-1 font-mono text-[12px] text-[var(--bone)]">{seasonInfo.runtime}</div>
            </div>
            <div>
              <div className="metric-label">直接制作</div>
              <div className="mt-1 font-mono text-[12px] text-[var(--bone)]">{seasonInfo.budget}</div>
            </div>
            <div>
              <div className="metric-label">视效镜头</div>
              <div className="mt-1 font-mono text-[12px] text-[var(--bone)]">{seasonInfo.shots}</div>
            </div>
            <div className="col-span-2 sm:col-span-4 lg:col-span-1">
              <div className="metric-label">季终钩子</div>
              <div className="mt-1 text-[11px] leading-[1.6] text-[var(--bone-dim)]">{seasonInfo.cliffhanger}</div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <article className="episode-layout" aria-live="polite">
            <div className="episode-art">
              <img key={current.ep} src={current.image} alt={`${current.title} 概念氛围图`} loading="lazy" />
              <div className="episode-art-text">
                <div className="mono mb-2 text-[var(--gilt)]">{current.imageNote}</div>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="episode-big-code">{current.code}</div>
                    <h3 className="mt-2 font-serif text-[clamp(1.6rem,3vw,2.4rem)] font-semibold tracking-[-0.03em] text-white">
                      {current.title}
                    </h3>
                    <p className="latin mt-1 text-[17px] italic text-[var(--gilt)]">{current.en}</p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <div className="mono text-[8px] text-white/60">SOURCE</div>
                    <div className="mt-1 font-serif text-[13px] text-white/90">{current.source}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="episode-detail">
              <div className="flex items-start justify-between gap-4">
                <div className="mono text-[var(--red)]">
                  S{current.season}E{String(current.ep).padStart(2, "0")} / {current.source} / {current.runtime} MIN
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="上一集"
                    className="grid h-7 w-7 place-items-center border border-[var(--line)] text-[var(--bone-dim)] transition-colors hover:border-[var(--gilt)] hover:text-[var(--gilt)]"
                  >
                    <ArrowLeft size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="下一集"
                    className="grid h-7 w-7 place-items-center border border-[var(--line)] text-[var(--bone-dim)] transition-colors hover:border-[var(--gilt)] hover:text-[var(--gilt)]"
                  >
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>

              <h3 className="mt-4">{current.title}</h3>
              <div className="en">{current.en}</div>

              <p className="mt-5 text-[13px] leading-[2] text-[var(--bone-dim)]">{current.synopsis}</p>

              <p className="episode-quote">{current.quote}</p>

              <div className="mt-1">
                <div className="mono mb-2 text-[var(--muted)]">KEY BEATS / 保留节点</div>
                <ul className="beat-list">
                  {current.beats.map((beat) => (
                    <li key={beat}>{beat}</li>
                  ))}
                </ul>
              </div>

              <div className="my-5 grid grid-cols-2 gap-x-5 border-y border-[var(--line-soft)] py-3 sm:grid-cols-4">
                <div>
                  <div className="metric-label">时长</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--bone)]">{current.runtime} min</div>
                </div>
                <div>
                  <div className="metric-label">直接预算</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--bone)]">{m(current.budget)}</div>
                </div>
                <div>
                  <div className="metric-label">视效镜头</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--bone)]">{current.vfx}</div>
                </div>
                <div>
                  <div className="metric-label">档期</div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--bone)]">双季连拍</div>
                </div>
              </div>

              <div className="mt-auto space-y-2 text-[11px] leading-[1.8] text-[var(--bone-dim)]">
                <p className="flex gap-2"><MapPin size={12} className="mt-1 shrink-0 text-[var(--gilt)]" /><span><span className="text-[var(--muted)]">地点：</span>{current.locations}</span></p>
                <p className="flex gap-2"><Users size={12} className="mt-1 shrink-0 text-[var(--gilt)]" /><span><span className="text-[var(--muted)]">核心：</span>{current.cast}</span></p>
                <p className="flex gap-2"><Sparkles size={12} className="mt-1 shrink-0 text-[var(--gilt)]" /><span><span className="text-[var(--muted)]">视觉：</span>{current.tone}</span></p>
              </div>
            </div>
          </article>
        </Reveal>

        <Reveal delay={140}>
          <div className="mt-4 flex items-center justify-between">
            <div className="mono text-[var(--muted)]">EPISODE INDEX / S{season}</div>
            <div className="flex items-center gap-1.5 text-[10px] text-[var(--muted)]">
              <Clock3 size={11} /> 全季 {seasonInfo.runtime}
            </div>
          </div>
          <div className="episode-strip" role="tablist" aria-label={`第${season}季分集`}>
            {list.map((ep) => (
              <button
                key={ep.ep}
                type="button"
                role="tab"
                aria-selected={selected === ep.ep}
                className={cn("ep-chip", selected === ep.ep && "on")}
                onClick={() => setSelected(ep.ep)}
              >
                <div className="ep-no">E{String(ep.ep).padStart(2, "0")} · {ep.runtime}′</div>
                <div className="ep-title">{ep.title}</div>
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={160}>
          <div className="mt-10 setpieces">
            <div className="mono mb-3 text-[var(--muted)]">SET PIECES / 本集奇观</div>
            <div className="flex flex-wrap gap-2">
              {current.setpieces.map((piece) => (
                <span className="tag tag-gold" key={piece}>{piece}</span>
              ))}
              <span className="tag">{current.source}</span>
              <span className="tag tag-red">TV-MA / L16 建议</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
