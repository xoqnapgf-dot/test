import { useState } from "react";
import { cn } from "@/utils/cn";
import { KIND_META, type ErrorKind } from "@/data/content";
import { Reveal, SectionHead } from "./ui";

const KINDS: ErrorKind[] = ["信息性", "交易性", "关系性", "结构性"];

function FlipDemo() {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="flip-demo">
      <div className="flip-demo__head">
        <span className="label">图 1 / 为什么棋类比现实更像幻觉</span>
        <button type="button" className="micro-button" onClick={() => setFlipped((value) => !value)}>
          {flipped ? "复位" : "落一手"}
        </button>
      </div>
      <div className={cn("flip-demo__chain", flipped && "is-flipped")} aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => (
          <span
            key={index}
            className={cn("flip-disc", index === 7 && "is-trigger")}
            style={{ transitionDelay: `${index * 45}ms` }}
          >
            <i />
          </span>
        ))}
      </div>
      <div className="flip-demo__foot">
        <span className={cn("flip-demo__state", flipped && "is-active")}>
          {flipped ? "一条链，瞬间归你。" : "你熟悉规则，也拥有所有棋子。"}
        </span>
        <p>
          翻转棋的一手之所以能同时改变很多枚棋子，是因为它们属于同一张棋盘、同一套规则、同一个目标函数。现实对局没有这三样东西。
        </p>
      </div>
    </div>
  );
}

export function Thesis() {
  return (
    <section id="thesis" className="section thesis-section">
      <div className="page-width">
        <Reveal>
          <SectionHead
            index="01"
            eyebrow="先修正问题 / REFRAME"
            title={
              <>
                你问的不是棋法，
                <br />
                是<span className="ink-accent">一次多边债务重组</span>。
              </>
            }
            lead={
              <>
                “逆转”这个词借自棋类。但棋类里，一着可以同时翻转一整条链，因为每枚棋子都服从同一套规则。真实局面里，败笔不是同一种负债，对手也不是同一个意志。
              </>
            }
          />
        </Reveal>

        <div className="thesis-evidence">
          <Reveal className="quote-callout" delay={80}>
            <span className="quote-callout__mark" aria-hidden="true">
              “
            </span>
            <p>
              你想问的是：
              <br />
              <em>有没有一手，可以把所有伏笔一次引爆？</em>
            </p>
            <footer>
              更准确的问题其实是——
              <br />
              有没有一个事件，能让原本分散的人，在同一个窗口里重新计算我？
            </footer>
          </Reveal>
          <Reveal delay={160}>
            <FlipDemo />
          </Reveal>
        </div>

        <div className="kind-grid">
          {KINDS.map((kind, index) => {
            const meta = KIND_META[kind];
            return (
              <Reveal
                as="article"
                key={kind}
                className="kind-card"
                delay={40 + index * 60}
              >
                <div className="kind-card__top">
                  <span className="kind-card__index">0{index + 1}</span>
                  <span className="kind-card__mark" aria-hidden="true">
                    {meta.mark}
                  </span>
                </div>
                <div className="kind-card__title">
                  <h3>{kind}</h3>
                  <span className={cn("reversibility", `reversibility--${index}`)}>
                    {meta.reversible}
                    <small>可逆度</small>
                  </span>
                </div>
                <p className="kind-card__desc">{meta.description}</p>
                <div className="kind-card__action">
                  <span className="label">对应动作</span>
                  <p>{meta.move}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="thesis-conclusion">
          <span className="label">关键区分 / THE DISTINCTION</span>
          <p>
            你的“一瞬”最多能同时处理
            <span className="ink-underline">信息性</span>与
            <span className="ink-underline">交易性</span>的旧账；
            关系性要靠接口，结构性要靠新结构。若把它们都当成同一种雷，一起爆只会让不同的债主同时到场。
          </p>
        </Reveal>
      </div>
    </section>
  );
}
