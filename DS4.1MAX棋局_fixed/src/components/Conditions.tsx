import { useState } from "react";
import { CONDITIONS } from "@/data/content";
import { cn } from "@/utils/cn";
import { ArrowUpRight, Reveal, SectionHead } from "./ui";

function verdictFor(count: number) {
  if (count === 6) {
    return {
      title: "可考虑一次受控重组。",
      body: "六项只是允许你进入房间，不是保证你能赢。现在最该做的是按“局部引爆 + 并表重组”执行，避免把全部底牌在同一秒耗尽。",
      tag: "条件成立 / CONDITIONAL",
      tone: "open",
    };
  }
  if (count >= 4) {
    return {
      title: "具备局部换价条件。",
      body: "你已经能让一部分人重新计算，但还不足以让所有人都坐下来。先处理缺项里最不可替代的那一个，不要用更激烈的动作掩盖工程缺口。",
      tag: "局部可行 / PARTIAL",
      tone: "warn",
    };
  }
  if (count >= 2) {
    return {
      title: "仍然是多线挨打。",
      body: "此时齐爆，更像把不同对手同时叫醒。先减少战场：只保留共享同一接口的旧账，把其余转为单独偿付。",
      tag: "高风险 / FRAGMENTED",
      tone: "hot",
    };
  }
  return {
    title: "并不存在那个瞬间。",
    body: "不是因为你不够狠，而是结构条件还没有出现。先建立可核验事实与承接能力，再谈是否引爆。此刻更值得做的是修复接口。",
    tag: "不具备 / NOT YET",
    tone: "quiet",
  };
}

export function Conditions() {
  const [checked, setChecked] = useState<Set<string>>(new Set(["c1"]));
  const count = checked.size;
  const verdict = verdictFor(count);

  const toggle = (id: string) => {
    setChecked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section id="conditions" className="section conditions-section">
      <div className="page-width">
        <Reveal>
          <SectionHead
            index="05"
            eyebrow="六根引信 / THE FUSE CONDITIONS"
            title={
              <>
                一场“齐爆”要成立，
                <br />
                需要六根引信<span className="ink-accent">同时点燃</span>。
              </>
            }
            lead="它们不是愿望清单，而是工程条件。少一根，所谓的总清算，就会从“同时改变多人的定价”退化成“同时被多个对手处理”。勾选你已经真正具备的项。"
          />
        </Reveal>

        <Reveal className="conditions-layout" delay={60}>
          <div className="fuse-list">
            <div className="fuse-progress" aria-hidden="true">
              {CONDITIONS.map((condition, index) => (
                <span key={condition.id} className={checked.has(condition.id) ? "is-on" : ""}>
                  <i>{String(index + 1).padStart(2, "0")}</i>
                </span>
              ))}
            </div>

            {CONDITIONS.map((condition, index) => {
              const active = checked.has(condition.id);
              return (
                <div key={condition.id} className={cn("fuse-item", active && "is-checked")}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    onClick={() => toggle(condition.id)}
                    className="fuse-item__toggle"
                  >
                    <span className="fuse-item__number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="fuse-item__check" aria-hidden="true">
                      <i />
                    </span>
                    <span className="fuse-item__heading">
                      <b>{condition.title}</b>
                      <em>{condition.english}</em>
                    </span>
                    <span className="fuse-item__state">{active ? "已核验" : "未核验"}</span>
                  </button>
                  <div className="fuse-item__body">
                    <p>{condition.detail}</p>
                    <div>
                      <span className="label">验核动作</span>
                      <p>{condition.test}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className={cn("condition-console", `condition-console--${verdict.tone}`)} aria-live="polite">
            <div className="condition-console__head">
              <span className="label">同步起爆可行性</span>
              <span>{verdict.tag}</span>
            </div>

            <div className="condition-count">
              <strong>{String(count).padStart(2, "0")}</strong>
              <div>
                <span>/ 06 根引信</span>
                <div className="condition-bar">
                  <i style={{ width: `${(count / 6) * 100}%` }} />
                </div>
              </div>
            </div>

            <h3>{verdict.title}</h3>
            <p className="condition-console__body">{verdict.body}</p>

            <div className="condition-missing">
              <span className="label">当前缺口</span>
              {count === 6 ? (
                <p className="condition-missing__done">无工程缺口。仍然需要承担现实后果。</p>
              ) : (
                <ul>
                  {CONDITIONS.filter((condition) => !checked.has(condition.id)).map((condition) => (
                    <li key={condition.id}>
                      <button type="button" onClick={() => toggle(condition.id)}>
                        {condition.title}
                        <span>补上 +</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="condition-warning">
              <span className="label">硬约束 / HARD RULE</span>
              <p>
                如果“承接能力”没有通过，前五项全部作废。无法约束爆炸范围的行动，不是策略，是把后果交给运气。
              </p>
            </div>

            <div className="condition-console__actions">
              <button
                type="button"
                className="button button--primary button--small"
                onClick={() => setChecked(new Set(CONDITIONS.map((item) => item.id)))}
              >
                <span>查看全条件</span>
                <ArrowUpRight />
              </button>
              <button
                type="button"
                className="button button--text button--small"
                onClick={() => setChecked(new Set())}
              >
                复位核验
                <ArrowUpRight />
              </button>
            </div>

            <p className="condition-console__foot">
              六项全满也不等于胜利。它只意味着：你终于有资格把旧账放到同一张桌子上，而不是让它们在任何一张桌子上同时爆炸。
            </p>
          </aside>
        </Reveal>
      </div>
    </section>
  );
}
