import { useState } from "react";
import { determineEnding, endings, scenarios, type Fate } from "../data/lore";
import { useStoredState } from "../hooks/useStoredState";
import { Icon, Sigil } from "./Icon";
import { SectionHeading } from "./SectionHeading";

const initialFate: Fate = { order: 0, freedom: 0, fire: 0, warmth: 0 };
const dimensions = [
  { key: "order", label: "秩序", icon: "scale" },
  { key: "freedom", label: "自由", icon: "wind" },
  { key: "fire", label: "烈焰", icon: "flame" },
  { key: "warmth", label: "温度", icon: "sun" },
] as const;

export function Simulation() {
  const [choices, setChoices] = useStoredState<number[]>(
    "guixu-fate-choices",
    [],
  );
  const [showHistory, setShowHistory] = useState(false);
  const fate = choices.reduce<Fate>(
    (acc, choice, i) => {
      const effect = scenarios[i]?.choices[choice]?.effect;
      if (effect)
        for (const key of Object.keys(acc) as (keyof Fate)[])
          acc[key] += effect[key];
      return acc;
    },
    { ...initialFate },
  );
  const finished = choices.length >= scenarios.length;
  const step = Math.min(choices.length, scenarios.length - 1);
  const scenario = scenarios[step];
  const ending = endings[determineEnding(fate)];
  const choose = (index: number) => {
    if (!finished) setChoices([...choices, index]);
  };
  return (
    <section id="simulation" className="content-section simulation-section">
      <SectionHeading
        number="07"
        title="命途演算"
        english="CHOOSE YOUR OWN FATE"
        description="不是善恶测验。这里只观察：当你拥有一切力量，你会如何选择？"
      >
        <button className="text-button" onClick={() => setChoices([])}>
          <Icon name="reset" size={15} />
          重新演算
        </button>
      </SectionHeading>
      <div className="simulation-panel panel">
        <div className="simulation-top">
          <span className="eyebrow">
            <i />
            FATE SIMULATION
          </span>
          <div className="simulation-steps">
            {scenarios.map((s, i) => (
              <span
                key={s.id}
                className={
                  i < choices.length ? "done" : i === step ? "current" : ""
                }
              >
                {i < choices.length ? (
                  <Icon name="check" size={12} />
                ) : (
                  String(i + 1).padStart(2, "0")
                )}
              </span>
            ))}
          </div>
          <span className="simulation-save">
            <Icon name="shield" size={13} />
            进度自动保存
          </span>
        </div>
        <div className="simulation-body">
          <div className="scenario-area">
            {!finished ? (
              <>
                <span className="scenario-label">
                  抉择 {String(step + 1).padStart(2, "0")} / 03
                </span>
                <h3>{scenario.title}</h3>
                <p className="scenario-context">{scenario.context}</p>
                <div className="choices">
                  {scenario.choices.map((c, i) => (
                    <button key={c.label} onClick={() => choose(i)}>
                      <span className="choice-number">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <div>
                        <strong>{c.label}</strong>
                        <span>{c.text}</span>
                      </div>
                      <Icon name="arrowUpRight" size={18} />
                    </button>
                  ))}
                </div>
                {choices.length > 0 && (
                  <p className="choice-insight">
                    <Icon name="sparkles" size={15} />
                    {
                      scenarios[choices.length - 1].choices[
                        choices[choices.length - 1]
                      ].insight
                    }
                  </p>
                )}
              </>
            ) : (
              <div className="ending">
                <img src={ending.image} alt={`${ending.name}结局立绘`} />
                <div>
                  <span className="eyebrow">YOUR FATE · {ending.english}</span>
                  <h3>{ending.name}</h3>
                  <span className="ending-form">{ending.form}</span>
                  <p>{ending.text}</p>
                  <button
                    className="button button-gold button-small"
                    onClick={() => setChoices([])}
                  >
                    <Icon name="reset" size={15} />
                    选择另一条命途
                  </button>
                </div>
              </div>
            )}
          </div>
          <aside className="fate-panel">
            <div className="fate-heading">
              <Sigil size={26} />
              <div>
                <h4>命格倾向</h4>
                <span>每一次选择，都留下回响。</span>
              </div>
            </div>
            <div className="fate-dimensions">
              {dimensions.map((d) => (
                <div key={d.key}>
                  <div>
                    <Icon name={d.icon} size={14} />
                    <span>{d.label}</span>
                    <strong>
                      {fate[d.key] > 0 ? "+" : ""}
                      {fate[d.key]}
                    </strong>
                  </div>
                  <div className="fate-track">
                    <i
                      style={{
                        width: `${Math.max(0, Math.min(100, ((fate[d.key] + 3) / 12) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="fate-note">
              没有绝对正确的选择。
              <br />
              但每一种选择，都有它的代价。
            </p>
            <button
              className="text-button"
              onClick={() => setShowHistory(!showHistory)}
              aria-expanded={showHistory}
            >
              <Icon name="book" size={14} />
              {showHistory ? "收起选择记录" : "查看选择记录"}
              <Icon name="chevronDown" size={14} />
            </button>
            {showHistory && (
              <ol className="choice-history">
                {choices.length ? (
                  choices.map((c, i) => (
                    <li key={i}>
                      <span>{i + 1}</span>
                      {scenarios[i].choices[c].label}
                    </li>
                  ))
                ) : (
                  <li>尚未做出选择。</li>
                )}
              </ol>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
