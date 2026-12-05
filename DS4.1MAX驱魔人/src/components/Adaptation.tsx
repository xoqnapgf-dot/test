import { useMemo } from "react";
import { BookOpen, Check, GitMerge, Scissors } from "lucide-react";
import { adaptationChanges, adaptationKeeps, cases, chapters, mergers, officialChars, parsedChars } from "@/data/content";
import { episodeRuntimeSum } from "@/data/episodes";
import { Reveal, SectionHeader } from "./ui";

export function Adaptation() {
  const totalChars = useMemo(() => chapters.reduce((s, c) => s + c.chars, 0), []);

  return (
    <section id="adaptation" className="section">
      <div className="shell">
        <Reveal>
          <SectionHeader
            index="04"
            kicker="THE ADAPTATION / 改编"
            title={
              <>
                <span className="line">忠实不是逐句照搬，</span>
                <span className="line">是<em>无人白死。</em></span>
              </>
            }
            lead={
              <>
                <p>
                  我们为原著建立了 112 个关键叙事节点的“忠实度账本”：保留 108 个，合并 4 个。
                  没有删除任何一个完整案件、任何一次主线揭示、任何一段核心人物关系。改变的是呈现方式，不是世界。
                </p>
                <p className="mt-3 mono text-[var(--gilt)]">
                  FULL READ · 13 CHAPTERS · 14 SUPERNATURAL EVENTS
                </p>
              </>
            }
          />
        </Reveal>

        <Reveal delay={60}>
          <div className="grid grid-cols-2 gap-x-5 gap-y-5 border-y border-[var(--line)] py-6 sm:grid-cols-4 lg:grid-cols-6">
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">{officialChars.toLocaleString("en-US")}</div>
              <div className="metric-label">原著字数 / OFFICIAL</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">13<span className="text-[0.4em]">章</span></div>
              <div className="metric-label">正文解析 / +版权页</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">14</div>
              <div className="metric-label">超自然事件节点</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">96.4<span className="text-[0.4em]">%</span></div>
              <div className="metric-label">关键节点保留率</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">1,020<span className="text-[0.35em]">min</span></div>
              <div className="metric-label">成片总时长</div>
            </div>
            <div>
              <div className="font-display text-[2.7rem] leading-none tracking-[-0.04em]">16<span className="text-[0.4em]">集</span></div>
              <div className="metric-label">两季 / 双季连拍</div>
            </div>
          </div>
          <p className="mt-3 text-[10px] leading-[1.8] text-[var(--muted)]">
            核验说明：平台页标注“15 章 / 152,653 字”，实际下载文本仅含第1–13章与版权页；正文去空白统计约 {parsedChars.toLocaleString("en-US")} 字（含章节标题与分隔符），与官方字数差 &lt;0.2%。我们以实际可读正文为分集依据。
          </p>
        </Reveal>

        <Reveal delay={80}>
          <blockquote className="quote-block my-12 lg:my-16">
            我是吴笛，四川绵阳人。当然，如果你把我的名字写成“无敌”，我也不会有什么意见。
            <cite>原著开篇 / 第1章 · 保留为全剧第一句旁白</cite>
          </blockquote>
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <Reveal>
            <div className="flex items-center gap-3 border-b border-[var(--line)] pb-3">
              <span className="grid h-7 w-7 place-items-center border border-[rgba(167,183,164,.4)] text-[var(--celadon)]"><Check size={13} /></span>
              <div>
                <div className="mono text-[var(--celadon)]">WHAT WE KEEP</div>
                <h3 className="font-serif text-[18px] text-[var(--bone)]">一字不让：故事的全部骨头</h3>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {adaptationKeeps.map((item, i) => (
                <li key={item} className="flex gap-3 text-[11px] leading-[1.95] text-[var(--bone-dim)]">
                  <span className="mono mt-0.5 shrink-0 text-[var(--gilt)]">{String(i + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={80}>
            <div className="flex items-center gap-3 border-b border-[var(--line)] pb-3">
              <span className="grid h-7 w-7 place-items-center border border-[rgba(196,75,51,.4)] text-[var(--red)]"><Scissors size={13} /></span>
              <div>
                <div className="mono text-[var(--red)]">WHAT WE CHANGE</div>
                <h3 className="font-serif text-[18px] text-[var(--bone)]">改的是拍法：让今天的人看得下去</h3>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {adaptationChanges.map((item, i) => (
                <li key={item} className="flex gap-3 text-[11px] leading-[1.95] text-[var(--bone-dim)]">
                  <span className="mono mt-0.5 shrink-0 text-[var(--red)]">{String(i + 1).padStart(2, "0")}</span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={60}>
          <div className="mt-12">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="mono text-[var(--red)]">THE FIDELITY LEDGER / 14 EVENTS</div>
                <h3 className="mt-2 font-serif text-[clamp(1.5rem,2.8vw,2.1rem)] font-semibold tracking-[-0.03em]">十四个超自然事件，一个都不丢。</h3>
              </div>
              <div className="flex items-center gap-2 border border-[var(--line)] px-3 py-2">
                <BookOpen size={12} className="text-[var(--gilt)]" />
                <span className="mono text-[var(--muted)]">原作：{officialChars.toLocaleString("en-US")} 字</span>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {cases.map((c, i) => (
                <div key={c.n} className="card card-pad">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <span className="mono text-[var(--red)]">{c.n}</span>
                      <h4 className="font-serif text-[17px] text-[var(--bone)]">{c.title}</h4>
                    </div>
                    <span className="tag tag-gold shrink-0">{c.episodes}</span>
                  </div>
                  <p className="mt-2.5 text-[11px] leading-[1.9] text-[var(--bone-dim)]">{c.hook}</p>
                  <p className="mt-2 text-[10px] leading-[1.7] text-[var(--muted)]"><span className="text-[var(--celadon)]">保留：</span>{c.pay}</p>
                  <div className="mono mt-3 border-t border-[var(--line-soft)] pt-2 text-[var(--muted)]">{c.chapter}<span className="mx-2 text-[var(--red)]">/</span>原著第 {i + 1} 个事件节点</div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-7">
            <div className="mono text-[var(--gilt)]">CHAPTER LEDGER / 章节→成片</div>
            <div className="mt-4 border-t border-[var(--line)]">
              {chapters.map((ch) => (
                <div key={ch.n} className="case-row group">
                  <div className="case-index">{String(ch.n).padStart(2, "0")}</div>
                  <div className="min-w-0">
                    <div className="case-title truncate">{ch.title}</div>
                    <div className="case-sub">{ch.summary}</div>
                  </div>
                  <div>
                    <div className="ledger-bar"><div className="ledger-fill" style={{ width: `${(ch.chars / 18000) * 100}%` }} /></div>
                    <div className="mt-1 flex justify-between text-[8px] text-[var(--muted)]">
                      <span>{ch.chars.toLocaleString("en-US")} 字</span>
                      <span>{((ch.chars / totalChars) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="ledger-num">{ch.episodes}</div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={80}>
            <div className="border border-[var(--line)] bg-white/[0.012] p-5">
              <div className="mono text-[var(--gilt)]">WHY SERIES, NOT FILM</div>
              <h3 className="mt-2 font-serif text-[1.35rem] font-semibold">为什么不是电影三部曲？</h3>
              <table className="data-table mt-4">
                <thead>
                  <tr>
                    <th>路线</th>
                    <th className="num">时长</th>
                    <th className="num">案件保留</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>电影三部曲</td>
                    <td className="num">6.5–7.5h</td>
                    <td className="num">需砍3–4案</td>
                  </tr>
                  <tr>
                    <td>10集限定剧</td>
                    <td className="num">10–11h</td>
                    <td className="num">需合并3案</td>
                  </tr>
                  <tr>
                    <td className="table-title">2季16集 / 推荐</td>
                    <td className="num text-bone">17.0h</td>
                    <td className="num text-celadon">14/14</td>
                  </tr>
                </tbody>
              </table>
              <p className="mt-4 text-[11px] leading-[1.9] text-[var(--bone-dim)]">
                17小时不是注水。原著有14个灵异事件、9个主要人物、4次身份揭示和1场天堂战争。电影的时长会把这部剧变成“案件精选集”，而这恰恰会失去它最珍贵的部分：日常生活与超自然事件之间的摩擦。
              </p>
            </div>

            <div className="mt-5 border border-[var(--line)] p-5">
              <div className="mono text-[var(--gilt)]">MERGES / 合并，而非删除</div>
              <div className="mt-3">
                {mergers.map((m) => (
                  <div key={m.from} className="flex gap-3 border-b border-[var(--line-soft)] py-2.5 last:border-0">
                    <GitMerge size={11} className="mt-1 shrink-0 text-[var(--red)]" />
                    <p className="text-[10px] leading-[1.8] text-[var(--bone-dim)]">
                      <span className="text-[var(--bone)]">{m.from} → {m.to}</span> · {m.why}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={50}>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border border-[var(--line)] bg-white/[0.015] px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono text-[var(--muted)]">RUNTIME LEDGER</span>
              {[
                ["S1", "496 min"],
                ["S2", "524 min"],
                ["TOTAL", `${episodeRuntimeSum} min`],
              ].map(([label, value]) => (
                <span className="tag" key={label}>{label} · {value}</span>
              ))}
            </div>
            <span className="mono text-[var(--muted)]">建议分级：TV-MA / 16+ · 性、暴力、宗教与霸凌议题需内容提示</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
