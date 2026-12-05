import { useState } from "react";
import { PHASES } from "@/data/content";
import { cn } from "@/utils/cn";
import { ArrowDown, ArrowUpRight, Reveal, SectionHead } from "./ui";

const PRINCIPLES = [
  "没有承接，不要引爆。",
  "找接口，不要找阵营。",
  "短、准、只讲一个事实。",
  "惩罚决策者，豁免执行者。",
  "让秩序比情绪更可信。",
  "把旧账变成可执行的条款。",
  "把一次逆转，锁进制度。",
];

const REDLINES = [
  {
    title: "不要同时威胁所有人",
    body: "当所有决策者同时感到被威胁，他们会先暂时联合，再处理彼此的分歧。你亲手把多个对手变成了一个联盟。",
  },
  {
    title: "不要在没有承接时引爆",
    body: "无法约束爆炸范围的行动，不是勇气，是把自己的后续交给对手决定。",
  },
  {
    title: "不要把阵营当作一个人",
    body: "执行者、继任者与主决策者的收益函数并不相同。绕过接口，直奔全体，只会得到最整齐的反击。",
  },
  {
    title: "不要把隐私或传闻当武器",
    body: "可核验的公共事实能改变谈判，隐私、恐吓与未经核验的指控会把问题变成新的伤害。涉及法律或人身安全，先找专业支持。",
  },
];

export function Protocol() {
  const [active, setActive] = useState(2);
  const phase = PHASES[active];

  const go = (next: number) => {
    setActive(Math.min(PHASES.length - 1, Math.max(0, next)));
  };

  return (
    <section id="protocol" className="section protocol-section">
      <div className="page-width">
        <Reveal>
          <SectionHead
            index="06"
            eyebrow="落子序列 / THE SYNCHRONIZED WINDOW"
            title={
              <>
                如果只给你一个瞬间，
                <br />
                不要只做<span className="ink-accent">一个动作</span>。
              </>
            }
            lead="所谓“一手逆转”，其实是一个高度压缩的序列：先保留承接，再给出接口，然后才让一个可核验的事实成为共同知识。顺序错了，力度越大，反噬越快。"
          />
        </Reveal>

        <Reveal className="protocol-layout" delay={60}>
          <div className="protocol-index">
            <div className="protocol-index__head">
              <span className="label">时序带 / TIMELINE</span>
              <span className="protocol-index__window">72H + 90D</span>
            </div>
            <ol className="protocol-list">
              {PHASES.map((item, index) => (
                <li key={item.time}>
                  <button
                    type="button"
                    className={cn("protocol-step", index === active && "is-active", index < active && "is-past")}
                    onClick={() => setActive(index)}
                    aria-current={index === active ? "step" : undefined}
                  >
                    <span className="protocol-step__dot">
                      <i />
                    </span>
                    <span className="protocol-step__time">{item.time}</span>
                    <span className="protocol-step__label">{item.label}</span>
                    <span className="protocol-step__marker">{item.marker}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="protocol-index__note">
              <span className="label">注意 / NOTE</span>
              <p>这是一套降低误判的原则，不是操控他人的脚本。任何涉及隐私、威胁或安全的现实处境，优先寻求专业帮助。</p>
            </div>
          </div>

          <div className="protocol-stage">
            <div className="protocol-stage__top">
              <span className="label">第 {String(active + 1).padStart(2, "0")} / 07 阶段</span>
              <div className="stage-nav">
                <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="上一阶段">
                  ←
                </button>
                <button type="button" onClick={() => go(active + 1)} disabled={active === PHASES.length - 1} aria-label="下一阶段">
                  →
                </button>
              </div>
            </div>

            <div className="protocol-stage__body" key={phase.time}>
              <div className="protocol-stage__kicker">
                <span className="stage-time">{phase.time}</span>
                <span className="stage-marker">{phase.marker}</span>
              </div>
              <h3>{phase.title}</h3>
              <p className="protocol-stage__lead">{phase.body}</p>

              <div className="protocol-actions">
                <span className="label">在此时段要做的 / ACTIONS</span>
                <ol>
                  {phase.actions.map((action, index) => (
                    <li key={action}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{action}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="protocol-principle">
                <span className="label">这一阶段只需记住</span>
                <p>{PRINCIPLES[active]}</p>
                <i aria-hidden="true">“</i>
              </div>
            </div>

            <div className="protocol-stage__foot">
              <span className="label">推进 / ADVANCE</span>
              <button
                type="button"
                className="text-link"
                onClick={() => go(active === PHASES.length - 1 ? 0 : active + 1)}
              >
                {active === PHASES.length - 1 ? "回到预置阶段" : "进入下一阶段"}
                {active === PHASES.length - 1 ? <ArrowUpRight /> : <ArrowDown />}
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal className="one-instant" delay={80}>
          <div className="one-instant__title">
            <span className="label">如果必须压缩成一瞬 / THE 30 SECONDS</span>
            <h3>
              一个事实，
              <br />
              一句规则，
              <br />
              一条退路。
            </h3>
          </div>
          <div className="one-instant__items">
            <div>
              <span>01</span>
              <b>事实</b>
              <p>只够解释，不够定罪。可被第三方核验，且与共同风险有关。</p>
            </div>
            <div>
              <span>02</span>
              <b>规则</b>
              <p>只够开始，不够结束。明确下一步、期限与由谁承担后果。</p>
            </div>
            <div>
              <span>03</span>
              <b>退路</b>
              <p>只够分化，不够收买。给承担执行成本的人一条可以走的路。</p>
            </div>
          </div>
          <p className="one-instant__note">
            这不是“让所有人瞬间原谅你”。这是让局面在同一个窗口里，从“逐个清算”变成“共同重新定价”。
          </p>
        </Reveal>

        <div className="redline-grid">
          {REDLINES.map((item, index) => (
            <Reveal key={item.title} className="redline" delay={index * 55}>
              <span className="redline__index">{String(index + 1).padStart(2, "0")}</span>
              <h4>{item.title}</h4>
              <p>{item.body}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
