import { Quote } from "lucide-react";
import { images, readingGuide, source } from "../data/world";
import { Reveal, SectionHeading } from "./Primitives";

export function Prologue() {
  return (
    <section className="section prologue" id="prologue" aria-labelledby="prologue-title">
      <div className="container-editorial">
        <Reveal>
          <SectionHeading
            eyebrow="PROLOGUE · 阅读之前"
            title={
              <>
                这不是一部
                <br />
                关于<span className="gold-text">「最强」</span>
                <span className="nowrap">的设定。</span>
              </>
            }
            english="BEFORE YOU DESCEND"
            intro={
              <p>
                原文自述其主旨，是让「顶点」与「终极」的概念崩塌：无论向上、向下，还是朝任何一个方向延伸，都永远还有更多未被写出的内容。
                这份视觉档案不试图替你排出一个胜负顺序，它只负责把那些层层叠叠的门，摆到眼前。
              </p>
            }
          />
        </Reveal>

        <div className="prologue-grid">
          <Reveal>
            <p className="lede-copy">
              如果把《旧神盒世界》当成一张战力排行榜来读，会立刻错过它最锋利的地方。
              <br />
              <br />
              它真正反复追问的，不是「谁比谁强」，而是——
              <em>当任何描述都被下一层世界超越时，描述本身还能做什么？</em>
              <br />
              <br />
              于是，宇宙之上有多元宇宙，多元宇宙的每一个点里又压缩着多元宇宙；无限之上还有「另一种无限」；
              连「永无止境」也不能被当作最完美的表达。文章不断为自己制造反例，再把这些反例收进更深的底层。
            </p>
          </Reveal>
          <Reveal delay={120} className="prologue-aside">
            <figure className="prologue-plate">
              <img src={images.abyss} alt="概念图版 009：向下延伸的深渊阶梯" loading="lazy" decoding="async" />
              <figcaption>
                <span>PLATE 009</span>
                深渊：向上没有顶点，向下也没有底。
              </figcaption>
            </figure>
            <div className="aside-block">
              <div className="aside-index">01 / 文本属性</div>
              <p>
                原文是一篇「抽象世界观延伸层次的目录和基本介绍」，不是学术论文，也不是完整小说。它使用大量自造层级、数学记号和哲学词汇，
                并明确要求读者不要套用学术或小说的阅读标准。
              </p>
            </div>
            <div className="aside-block">
              <div className="aside-index">02 / 本页做法</div>
              <p>
                所有带“原文摘录”标记的文字都逐字取自原文；所有“编者按”与版块导言，都是本档案为了导航而写的释义。
                视觉层图按原文叙述顺序编排，不代表可计算的强弱值。
              </p>
            </div>
            <div className="aside-block">
              <div className="aside-index">03 / 阅读方向</div>
              <p>
                不必从第一阶段逐字读到终末。你可以从「永无止境」「错位性」「？」，或任何一扇吸引你的门进入，然后再回到层图看它所在的位置。
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="pull-quote">
            <Quote
              size={18}
              strokeWidth={1}
              aria-hidden="true"
              style={{ position: "absolute", right: 26, top: 28, opacity: 0.28, color: "#c8a96e" }}
            />
            <blockquote>
              如果这个世界存在唯一的主题，那就必然是永无止境。你若想在此处开启你的旅程，就必须丢弃所有关于‘至高’与‘最大’的理念，因为在这永恒延伸的道路面前，一切‘终点’都必将被旅行者抛在脑后
            </blockquote>
            <footer>
              引路人 · 致全体读者
              <span style={{ opacity: 0.45 }}>｜原文开篇</span>
            </footer>
          </div>
        </Reveal>

        <div className="guide-grid">
          {readingGuide.map((guide, index) => (
            <Reveal key={guide.index} delay={index * 100} className="guide-cell">
              <span className="num">{guide.index}</span>
              <h3>{guide.title}</h3>
              <p>{guide.body}</p>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="mt-8 text-[10px] leading-[1.9] tracking-[0.04em] text-[rgba(143,165,153,0.46)]">
            数据核对：本地原文 {source.byteCount.toLocaleString("en-US")} 字节 /{" "}
            {source.charCount.toLocaleString("en-US")} 字符 / {source.lineCount} 行。
            {source.authorLine}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
