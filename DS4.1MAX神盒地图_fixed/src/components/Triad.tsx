import { ArrowUpRight } from "lucide-react";
import { entries, images, triad, triadNotes, type WorldEntry } from "../data/world";
import { Glyph, Reveal, SectionHeading } from "./Primitives";

function OrbitDiagram({ id }: { id: string }) {
  if (id === "x01") {
    return (
      <svg viewBox="0 0 200 200" role="img" aria-label="错位性：两套无法互相指认的坐标结构">
        <circle className="orbit-line" cx="100" cy="100" r="76" />
        <circle className="orbit-line jade" cx="100" cy="100" r="56" strokeDasharray="2 6" />
        <rect x="57" y="57" width="86" height="86" className="orbit-line" transform="rotate(18 100 100)" />
        <rect x="44" y="44" width="112" height="112" className="orbit-line jade" transform="rotate(-8 100 100)" opacity="0.55" />
        <path d="M54 100h92M100 54v92" className="orbit-line" opacity="0.38" />
        <circle className="orbit-node" cx="54" cy="54" r="4.2" />
        <circle className="orbit-node" cx="146" cy="54" r="4.2" />
        <circle className="orbit-node" cx="146" cy="146" r="4.2" />
        <circle className="orbit-dot" cx="100" cy="100" r="2.4" />
        <text x="100" y="196">无共同坐标</text>
      </svg>
    );
  }
  if (id === "x02") {
    return (
      <svg viewBox="0 0 200 200" role="img" aria-label="容纳性：一个更小的层次包住一个更大的层次">
        <circle className="orbit-line" cx="100" cy="100" r="82" />
        <circle className="orbit-line jade" cx="100" cy="100" r="62" />
        <circle className="orbit-line" cx="100" cy="100" r="42" strokeDasharray="3 5" />
        <path
          d="M52 128c-10-25 8-55 38-61 32-6 62 14 64 44 2 26-22 48-51 45-20-2-34-13-43-27"
          className="orbit-line jade"
          strokeWidth="1.2"
        />
        <path
          d="M66 132c-6-18 6-37 28-43 22-6 44 7 48 26 4 21-16 37-38 33-16-3-26-8-33-18"
          className="orbit-line"
          strokeWidth="1.1"
          strokeDasharray="2 4"
        />
        <path d="M100 18v164M18 100h164" className="orbit-line" opacity="0.23" />
        {[0, 60, 120, 240, 300].map((angle) => {
          const a = (angle * Math.PI) / 180;
          return (
            <circle
              key={angle}
              className="orbit-node"
              cx={100 + Math.cos(a) * 82}
              cy={100 + Math.sin(a) * 82}
              r="3.4"
            />
          );
        })}
        <circle className="orbit-dot" cx="100" cy="100" r="3" />
        <text x="100" y="196">吞下更大的世界</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="轮回性：三组互相追赶的轨道">
      <circle className="orbit-line" cx="100" cy="100" r="78" />
      <circle className="orbit-line jade" cx="100" cy="100" r="58" strokeDasharray="3 5" />
      <circle className="orbit-line" cx="100" cy="100" r="38" />
      <g>
        <path className="orbit-dash" d="M24 100a76 76 0 0 1 152 0" />
        <circle className="orbit-node" cx="24" cy="100" r="4" />
      </g>
      <g>
        <path className="orbit-dash reverse" d="M58 100a42 42 0 0 0 84 0" />
        <circle className="orbit-node" cx="142" cy="100" r="4" />
      </g>
      <path d="M100 22v156" className="orbit-line" opacity="0.35" />
      <circle className="orbit-dot" cx="100" cy="100" r="4" />
      <circle className="orbit-node" cx="100" cy="22" r="3.4" />
      <circle className="orbit-node" cx="100" cy="178" r="3.4" />
      <text x="100" y="196">互相超越的轨道</text>
    </svg>
  );
}

export function Triad({ onOpenEntry }: { onOpenEntry: (entry: WorldEntry) => void }) {
  const narrative = entries.find((entry) => entry.id === "s11");
  const triadItems = triad.map((entry) => ({
    entry,
    note: triadNotes[entry.id],
  }));

  return (
    <section className="section triad" id="elements" aria-labelledby="triad-title">
      <div className="container-editorial">
        <Reveal>
          <SectionHeading
            eyebrow="THE ELEMENTS · 三重要素"
            title={
              <>
                不是三种力量，
                <br />
                是三种<span className="gold-text">关系</span>。
              </>
            }
            english="DISLOCATION · CONTAINMENT · RECURRENCE"
            intro={
              <p>
                越过「第一部分」之后，原文的三根支柱才出现。错位性让下层的描述失效，容纳性让更大的世界仍能被装下，轮回性让两者再一次彼此超越。
                它们不是可以直接比较大小的数值，而是让层级得以成立的关系。
              </p>
            }
          />
        </Reveal>

        <div className="triad-grid">
          {triadItems.map(({ entry, note }, index) => (
            <Reveal key={entry.id} delay={index * 100} as="article" className="triad-card">
              <img className="triad-bg" src={images[entry.cover ?? "void"]} alt="" aria-hidden="true" loading="lazy" decoding="async" />
              <span className="glow" aria-hidden="true" />
              <div className="triad-head">
                <span className="triad-idx">{note?.index}</span>
                <span className="triad-latin">
                  {entry.latin}
                  <br />
                  ELEMENT / {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="triad-orbit">
                <OrbitDiagram id={entry.id} />
              </div>
              <h3>{entry.name.replace("要素 · ", "")}</h3>
              <p className="meaning">{note?.metaphor}</p>
              <p className="relation">{note?.relation}</p>
              <button type="button" className="triad-link" onClick={() => onOpenEntry(entry)}>
                打开要素档案 <ArrowUpRight size={12} />
              </button>
            </Reveal>
          ))}
        </div>

        {narrative && (
          <Reveal>
            <div className="narrative-strip">
              <div className="visual">
                <img src={images.archive} alt="AI 生成概念图：一座在黑暗中无限延伸的记忆档案引擎" loading="lazy" decoding="async" />
              </div>
              <div className="copy">
                <div className="eyebrow">ARCHIVE UNDER THE STARS · 叙事与程序</div>
                <h3>世界是一部可以被改写的程序，而程序也只是一层更短的诗。</h3>
                <p>
                  在第十一阶段，原文提出「叙事因子」：只要稍作修改，前文所有程序及其世界观就能被丢进垃圾桶，量产出新的设定；再改一次，新世界又会落回最底层。永恒智脑则不断模拟更高层世界的「大致结构」。
                  这种把世界同时看作叙事与计算的姿态，是本档案选择「档案馆 + 层图」的另一个理由。
                </p>
                <div className="micro-quote">「{narrative.quote}」</div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button type="button" className="btn !min-h-9 !px-4" onClick={() => onOpenEntry(narrative)}>
                    阅读这一阶段 <ArrowUpRight size={12} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost !min-h-9 !px-0"
                    onClick={() => onOpenEntry(entries.find((entry) => entry.id === "e04")!)}
                  >
                    查看永恒智脑 <ArrowUpRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        )}

        <Reveal>
          <div className="mt-8 grid gap-5 border-t border-[rgba(208,191,157,0.12)] pt-6 sm:grid-cols-[auto_1fr] sm:items-start">
            <Glyph variant="triad" className="h-12 w-12 text-[rgba(200,169,110,0.5)]" />
            <p className="m-0 max-w-[840px] text-[11px] leading-[1.95] text-[rgba(154,177,165,0.62)]">
              原文提醒：这三个「要素」之后，还有无数更强的「要素」以及它们之间的组合要素。把它们画成三联，只是为了在同一个平面里看清关系，不意味着它们穷尽了第二部分，
              也不意味着其中任何一个可以被换算成强度。
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
