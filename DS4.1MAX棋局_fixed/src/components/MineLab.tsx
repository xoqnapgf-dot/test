import { useMemo, useState } from "react";
import { FACTIONS, MINES, type FactionId } from "@/data/content";
import { cn } from "@/utils/cn";
import { ArrowDown, ArrowUpRight, Reveal, SectionHead } from "./ui";

const DEFAULT_SELECTION = ["m2", "m3", "m5"];
const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));

function scoreSelection(
  selectedIds: string[],
  story: number,
  control: number,
  speed: number
) {
  const selectedMines = MINES.filter((mine) => selectedIds.includes(mine.id));
  if (!selectedMines.length) {
    return { score: 0, involved: [], avgRisk: 0, cohesion: 0, commonTarget: null };
  }

  const counts = (Object.keys(FACTIONS) as FactionId[]).map((id) => ({
    id,
    count: selectedMines.filter((mine) => mine.targets.includes(id)).length,
  }));
  const involved = counts.filter((item) => item.count > 0);
  const commonTarget = [...counts].sort((a, b) => b.count - a.count)[0];
  const cohesion = selectedMines.length ? commonTarget.count / selectedMines.length : 0;
  const avgRisk = selectedMines.reduce((total, mine) => total + mine.risk, 0) / selectedMines.length;
  const multiFrontPenalty = Math.max(0, involved.length - 1) * 5.2;

  const raw =
    story * 0.3 +
    control * 0.26 +
    (100 - speed) * 0.12 +
    cohesion * 100 * 0.18 +
    (100 - avgRisk) * 0.14 -
    multiFrontPenalty;

  return {
    score: clamp(Math.round(raw)),
    involved,
    avgRisk,
    cohesion,
    commonTarget: involved.length ? commonTarget : null,
  };
}

function verdictFor(score: number, count: number) {
  if (!count) {
    return {
      code: "NO INPUT",
      title: "还没有选择旧账。",
      tone: "quiet",
      body: "在左侧选几笔。不同组合会暴露它们是否共享叙事、共同对手与可承接的损失。",
    };
  }
  if (score >= 68) {
    return {
      code: "SYNCHRONIZED",
      title: "可以尝试一次同频落子。",
      tone: "open",
      body: "这些旧账至少共享一条可被解释的线，而且你保留了让对手必须回来谈的控制点。下一步不是公布更多，而是给某一类执行者一条可验证的退出通道。",
    };
  }
  if (score >= 50) {
    return {
      code: "REPRICE LOCALLY",
      title: "可以局部换价，不足以全盘逆转。",
      tone: "warn",
      body: "把它们分成“可打包”与“必须慢慢偿还”两组。先制造一次清晰的价格信号，再把其余旧账转成有期限、有验证方式的安排。",
    };
  }
  if (score >= 32) {
    return {
      code: "CHAIN RISK",
      title: "这不是总攻，是链式坍塌。",
      tone: "hot",
      body: "多个决策方会在同一秒被唤醒。他们未必彼此信任，但会先完成对你的共同定价。减少卷入方，或先建立共同叙事与承接能力。",
    };
  }
  return {
    code: "DON'T LIGHT IT",
    title: "一起爆，只会被逐个处理。",
    tone: "hot",
    body: "当前组合既没有共同叙事，也没有足够的残余控制。此时最值钱的不是引爆，而是让对手无法判断你是否会引爆，同时逐个修复接口。",
  };
}

export function MineLab() {
  const [selected, setSelected] = useState<string[]>([...DEFAULT_SELECTION]);
  const [story, setStory] = useState(54);
  const [control, setControl] = useState(46);
  const [speed, setSpeed] = useState(68);

  const result = useMemo(
    () => scoreSelection(selected, story, control, speed),
    [selected, story, control, speed]
  );
  const verdict = verdictFor(result.score, selected.length);
  const selectedMines = MINES.filter((mine) => selected.includes(mine.id));

  const toggleMine = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  };

  const reset = () => {
    setSelected([...DEFAULT_SELECTION]);
    setStory(54);
    setControl(46);
    setSpeed(68);
  };

  const exportNote = () => {
    if (!selectedMines.length) return;
    const date = new Date().toLocaleDateString("zh-CN");
    const lines = [
      "逆势推演室 / THE REVERSAL FIELD",
      `推演日期：${date}`,
      "",
      "【选入的旧账】",
      ...selectedMines.map((mine) => `- ${mine.index} ${mine.title}（${mine.kind}｜风险 ${mine.risk}｜连向 ${mine.targets.map((id) => FACTIONS[id].char).join("、")}）`),
      "",
      "【参数】",
      `共同归因：${story} / 100`,
      `残余控制：${control} / 100`,
      `对手协调速度：${speed} / 100（越高越不利）`,
      "",
      `【结构读数】${result.score} / 100（示意模型，不是胜率）`,
      `【判读】${verdict.title}`,
      verdict.body,
      "",
      "【下一步】",
      "选一笔最有解释力、且你能承受其后果的旧账；先建立事实核验、承接能力与一个真实的谈判接口。",
      "",
      "注：这是一份战略推演，不构成法律、投资、心理或人身安全建议。不要将隐私、威胁或未经核验的信息当作筹码。请优先考虑安全与专业支持。",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "reversal-field-simulation.txt";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="lab" className="section lab-section">
      <div className="page-width">
        <Reveal>
          <SectionHead
            index="03"
            eyebrow="引爆实验室 / FUSE LAB"
            title={
              <>
                把旧账放进同一个窗口，
                <br />
                看看它们会不会<span className="ink-accent">先炸你</span>。
              </>
            }
            lead={
              <>
                选入你想“一起解决”的旧账，再调整三项结构条件。读数只描述结构可行性，不是胜率，也不会替你决定真实人生。
              </>
            }
          />
        </Reveal>

        <Reveal className="lab" delay={60}>
          <div className="lab__mines">
            <div className="lab__toolbar">
              <div>
                <span className="label">旧账池 / SEVEN DEBTS</span>
                <p>
                  已选 <b>{selected.length}</b> / 7
                </p>
              </div>
              <div className="lab__toolbar-actions">
                <button
                  type="button"
                  className="micro-button"
                  onClick={() => setSelected(MINES.map((mine) => mine.id))}
                >
                  全部选入
                </button>
                <button type="button" className="micro-button" onClick={() => setSelected([])}>
                  清空
                </button>
              </div>
            </div>

            <div className="mine-grid">
              {MINES.map((mine) => {
                const active = selected.includes(mine.id);
                return (
                  <button
                    key={mine.id}
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    className={cn("mine-card", active && "is-selected")}
                    onClick={() => toggleMine(mine.id)}
                  >
                    <div className="mine-card__head">
                      <span className="mine-card__index">{mine.index}</span>
                      <span className="mine-card__kind">{mine.kind}</span>
                      <span className="mine-card__check" aria-hidden="true">
                        {active ? "×" : "+"}
                      </span>
                    </div>
                    <h3>{mine.title}</h3>
                    <p className="mine-card__note">{mine.note}</p>
                    <div className="mine-card__meta">
                      <span>
                        <i>{mine.year}</i>
                        {mine.reach}
                      </span>
                      <span className="mine-card__targets" aria-label={`连向 ${mine.targets.map((id) => FACTIONS[id].char).join("、")}`}>
                        {mine.targets.map((id) => (
                          <b key={id} style={{ borderColor: FACTIONS[id].color, color: FACTIONS[id].color }}>
                            {FACTIONS[id].char}
                          </b>
                        ))}
                      </span>
                    </div>
                    <div className="mine-card__risk">
                      <span>外溢风险</span>
                      <i>
                        <b style={{ width: `${mine.risk}%` }} />
                      </i>
                      <em>{mine.risk}</em>
                    </div>
                    <div className="mine-card__reprice">
                      <span className="label">可做的转换</span>
                      <p>{mine.reprice}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lab__current">
              <span className="label">当前选入</span>
              <div className="lab__chips">
                {selectedMines.length ? (
                  selectedMines.map((mine) => (
                    <button key={mine.id} type="button" onClick={() => toggleMine(mine.id)} title={`移除：${mine.title}`}>
                      {mine.index} · {mine.title} <i>×</i>
                    </button>
                  ))
                ) : (
                  <span className="lab__empty">尚未选入旧账。</span>
                )}
              </div>
            </div>
          </div>

          <aside className={cn("lab-console", `lab-console--${verdict.tone}`)} aria-live="polite">
            <div className="lab-console__head">
              <span className="label">结构读数 / STRUCTURAL READOUT</span>
              <span className="lab-console__code">{verdict.code}</span>
            </div>

            <div className="lab-score">
              <div className="lab-score__ring">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="52" className="score-track" />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    className="score-fill"
                    strokeDasharray={`${(result.score / 100) * 326.7} 326.7`}
                  />
                </svg>
                <div className="lab-score__value">
                  <strong>{result.score}</strong>
                  <span>/ 100</span>
                </div>
              </div>
              <div className="lab-score__copy">
                <span className="label">同步重组指数</span>
                <h3>{verdict.title}</h3>
                <p>{verdict.body}</p>
              </div>
            </div>

            <div className="lab-sliders">
              <label>
                <span>
                  共同归因 <em>{story}</em>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={story}
                  onChange={(event) => setStory(Number(event.target.value))}
                  aria-label="共同归因程度"
                />
                <small>
                  <i>十套说辞</i>
                  <i>同一句话</i>
                </small>
              </label>
              <label>
                <span>
                  残余控制 <em>{control}</em>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={control}
                  onChange={(event) => setControl(Number(event.target.value))}
                  aria-label="残余控制程度"
                />
                <small>
                  <i>没人需要你</i>
                  <i>仍需你承接</i>
                </small>
              </label>
              <label>
                <span>
                  对手协调速度 <em>{speed}</em>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={speed}
                  onChange={(event) => setSpeed(Number(event.target.value))}
                  aria-label="对手协调速度，越高越不利"
                />
                <small>
                  <i>比他们快</i>
                  <i>比他们慢</i>
                </small>
              </label>
            </div>

            <div className="lab-readouts">
              <div>
                <span className="label">卷入决策方</span>
                <strong>{result.involved.length} <small>/ 4</small></strong>
              </div>
              <div>
                <span className="label">共同指向</span>
                <strong>
                  {result.commonTarget ? FACTIONS[result.commonTarget.id].char : "—"}
                  <small>{result.commonTarget ? ` × ${result.commonTarget.count}` : ""}</small>
                </strong>
              </div>
              <div>
                <span className="label">平均外溢</span>
                <strong>{Math.round(result.avgRisk) || "—"}</strong>
              </div>
            </div>

            <div className="lab-reactions">
              <span className="label">各方可能的反应 / NOT A PREDICTION</span>
              <div>
                {(Object.keys(FACTIONS) as FactionId[]).map((id) => {
                  const meta = FACTIONS[id];
                  const hits = selectedMines.filter((mine) => mine.targets.includes(id)).length;
                  let state = "暂不介入";
                  let tone = "quiet";
                  if (hits > 0) {
                    if (result.score >= 64 && hits >= 2) {
                      state = "出现接口";
                      tone = "open";
                    } else if (result.avgRisk >= 56) {
                      state = "联合锁定";
                      tone = "hot";
                    } else {
                      state = "提高要价";
                      tone = "warn";
                    }
                  }
                  return (
                    <div key={id} className={`reaction reaction--${tone}`}>
                      <b style={{ color: meta.color, borderColor: meta.color }}>{meta.char}</b>
                      <span>{meta.title}</span>
                      <em>{state}</em>
                      <small>{hits ? `被 ${hits} 笔旧账波及` : "未被这一秒卷入"}</small>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="lab-console__disclaimer">
              此读数为结构示意：它奖励共同叙事与残余控制，惩罚多线外溢，不衡量证据质量、道德责任或现实中的暴力风险。
            </p>

            <div className="lab-console__buttons">
              <button type="button" className="button button--primary button--small" onClick={exportNote} disabled={!selected.length}>
                <span>导出这次推演</span>
                <ArrowDown />
              </button>
              <button type="button" className="button button--text button--small" onClick={reset}>
                复位参数
                <ArrowUpRight />
              </button>
            </div>
          </aside>
        </Reveal>

        <Reveal className="lab-note" delay={100}>
          <span className="label">操作建议 / WHAT TO NOTICE</span>
          <p>
            试着把选入数量减到两笔，让它们共享同一个对手，再把“共同归因”和“残余控制”调高。观察读数如何变化。你会看到：关键不是总共有多少笔账，而是有多少笔能被同一个人、在同一条叙事里同时理解。
          </p>
        </Reveal>
      </div>
    </section>
  );
}
