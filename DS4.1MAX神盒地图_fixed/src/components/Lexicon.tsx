import { useMemo, useState } from "react";
import { lexicon, source, stageLengths, stages, type LexiconTerm } from "../data/world";
import { Reveal, SectionHeading } from "./Primitives";

const groups: LexiconTerm["group"][] = ["无限族", "关系族", "否定族", "专名", "符号"];
const groupColor: Record<LexiconTerm["group"], string> = {
  无限族: "#d9bc83",
  关系族: "#9fc9ba",
  否定族: "#c98b7a",
  专名: "#e7d6ad",
  符号: "#8ea8a0",
};

export function Lexicon() {
  const [active, setActive] = useState<LexiconTerm["group"] | "全部">("全部");
  const max = lexicon[0].count;
  const shown = useMemo(
    () => lexicon.filter((item) => active === "全部" || item.group === active),
    [active],
  );
  const infinityFamily = lexicon
    .filter((item) => item.group === "无限族")
    .reduce((sum, item) => sum + item.count, 0);
  const negation = lexicon
    .filter((item) => item.group === "否定族")
    .reduce((sum, item) => sum + item.count, 0);
  const maxStage = Math.max(...Object.values(stageLengths));

  return (
    <section className="section lexicon" id="lexicon" aria-labelledby="lexicon-title">
      <div className="container-editorial">
        <Reveal>
          <SectionHeading
            eyebrow="LEXICON · 原文词频"
            title={
              <>
                <span id="lexicon-title">
                  一篇文章用了
                  <br />
                  <span className="gold-text">五百三十七次</span>
                  <span className="nowrap">省略号</span>
                </span>
              </>
            }
            english="COUNTED OVER THE SOURCE FILE · NOT INTERPRETED"
            intro={
              <p>
                下面的数字来自对原文文件（{source.charCount.toLocaleString("en-US")} 字符）的直接子串统计，没有经过分词或去重。它们不能证明任何层级的强弱，但能看出这篇文本是用什么材料搭起来的：无限的同义词、关系动词、以及把句子悬在半空的省略号。
              </p>
            }
          />
        </Reveal>

        <div className="lexicon-layout">
          <Reveal className="lexicon-chart">
            <div className="lexicon-filters" role="group" aria-label="按词族筛选">
              <button type="button" className="chip" aria-pressed={active === "全部"} onClick={() => setActive("全部")}>
                全部
              </button>
              {groups.map((group) => (
                <button
                  key={group}
                  type="button"
                  className="chip"
                  aria-pressed={active === group}
                  onClick={() => setActive(group)}
                >
                  <i className="chip-dot" style={{ background: groupColor[group] }} aria-hidden="true" />
                  {group}
                </button>
              ))}
            </div>
            <ol className="lex-bars" aria-label="原文词频条形图">
              {shown.map((item, i) => (
                <li key={item.term} style={{ "--delay": `${i * 35}ms` } as React.CSSProperties}>
                  <span className="lex-term">
                    <span className="lex-rank">{String(lexicon.indexOf(item) + 1).padStart(2, "0")}</span>
                    {item.term}
                  </span>
                  <span className="lex-track" aria-hidden="true">
                    <span
                      className="lex-fill"
                      style={{
                        width: `${(item.count / max) * 100}%`,
                        background: `linear-gradient(90deg, ${groupColor[item.group]}22, ${groupColor[item.group]})`,
                      }}
                    />
                  </span>
                  <span className="lex-count">{item.count}</span>
                  {item.note && <span className="lex-note">{item.note}</span>}
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={120} className="lexicon-aside">
            <div className="lex-card">
              <div className="eyebrow">读法 / HOW TO READ</div>
              <div className="lex-big">
                <strong>{infinityFamily.toLocaleString("en-US")}</strong>
                <span>
                  次「无限 / 无尽 / 无穷 / 无数 / 永无止境」
                  <br />
                  平均每 {Math.round(source.charCount / infinityFamily)} 个字符出现一次
                </span>
              </div>
              <div className="lex-big">
                <strong>{negation}</strong>
                <span>
                  次「顶点 / 终点 / 至高」
                  <br />
                  几乎全部出现在被否定的语境里
                </span>
              </div>
              <p>
                「世界」出现 464 次，比「无限」还多——这篇文本谈论的终究是世界，而不是数字。符号「＜」出现 178 次，几乎都用于描述相邻层级之间无法弥补的差距。
              </p>
            </div>

            <div className="lex-card">
              <div className="eyebrow">十二阶段篇幅 / LENGTH PER STAGE</div>
              <ol className="stage-lengths" aria-label="每个阶段的原文字符数">
                {stages.map((stage) => {
                  const length = stageLengths[stage.id];
                  return (
                    <li key={stage.id}>
                      <span className="sl-num">{String(stage.order).padStart(2, "0")}</span>
                      <span className="sl-track" aria-hidden="true">
                        <span className="sl-fill" style={{ width: `${(length / maxStage) * 100}%` }} />
                      </span>
                      <span className="sl-val">{length.toLocaleString("en-US")}</span>
                    </li>
                  );
                })}
              </ol>
              <p>
                越往上写得越长：第十二阶段的篇幅是第二阶段的近九倍。作者在最接近「一切」的地方，用了最多的字去否认它是终点。
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
