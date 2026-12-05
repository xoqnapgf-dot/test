import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  FileSearch,
  FolderOpen,
  Gavel,
  Lock,
  NotebookPen,
  RotateCcw,
  Scale,
  X,
} from "lucide-react";
import {
  evidenceById,
  verdictOptions,
  deductions as allDeductions,
} from "../data/caseData";
import { scenes } from "../data/scenes";
import { useGame } from "../state/GameContext";
import type { ViewId } from "../types";
import { cn } from "../utils/cn";
import { Modal, ProgressRing, Stamp } from "./ui";

export function NotebookView({
  onNavigate,
  onHome,
  showToast,
}: {
  onNavigate: (view: ViewId) => void;
  onHome: () => void;
  showToast: (text: string) => void;
}) {
  const {
    save,
    collectedEvidence,
    totalEvidence,
    correctDeductions,
    correctTotal,
    deductionAnswered,
    caseReady,
    caseClosed,
    selectDeduction,
    setNotes,
    openScene,
    isSceneUnlocked,
    reset,
  } = useGame();
  const [resetOpen, setResetOpen] = useState(false);
  const completeScenes = scenes.filter(
    (scene) => save.sceneStates[scene.id]?.completed,
  ).length;
  const progressValue = Math.round(
    (completeScenes / scenes.length) * 65 +
      (collectedEvidence.length / totalEvidence) * 20 +
      (correctDeductions / correctTotal) * 15,
  );

  const scrollToDeductions = () => {
    document
      .getElementById("deduction-area")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <div className="view-head">
        <div>
          <div className="view-kicker">Reader's Notebook / 审阅手记</div>
          <h1 className="view-title">写下你不愿意忘记的部分</h1>
          <p className="view-sub">
            事实会被归档，人的感觉不会。你可以在这里留下自己的批注，也可以用五张推演卡检验证据链是否真的闭合。
          </p>
        </div>
        <div className="view-meta">
          <span>
            <NotebookPen size={11} />
            批注自动保存
          </span>
          <span>
            <Scale size={11} />
            推演 {correctDeductions}/{correctTotal}
          </span>
        </div>
      </div>

      <div className="section-body">
        <div className="notebook-grid">
          <div className="notebook-main">
            <div className="case-brief">
              <div className="case-brief-top">
                <div>
                  <div className="mono">CASE 001 / SECTION 001—008</div>
                  <h2>五一三 · 蕴德中学投毒案</h2>
                </div>
                <ProgressRing value={progressValue} label={`卷宗完整度 ${progressValue}%`} />
              </div>
              <p className="brief-lead">
                二〇一六年五月十三日，一台售货机在十九秒里吐出八瓶毒水。三名学生死亡，两人重伤。
                警方用一个五十二岁的补货员结案；一周后，一个十三岁的班长在教室里交出了一块缺角的鸭子橡皮。
              </p>
              <div className="brief-fields">
                <div className="brief-field">
                  <label>发案地点</label>
                  <span>渡州市 · 蕴德中学操场东北角 · 7号货道</span>
                </div>
                <div className="brief-field">
                  <label>承办人</label>
                  <span>金延辉 / 金延煦 · 见证人：洪亦贤、傅天勤</span>
                </div>
                <div className="brief-field">
                  <label>我的判断</label>
                  <span>
                    {caseClosed
                      ? "证据链闭合。齐昭以调换整条货道的方式实施投毒，作案时未满十四周岁。"
                      : caseReady
                        ? "案发经过已知。尚需完成至少三张推演卡，才能签署结案报告。"
                        : "仍在阅读卷宗。先把现场、物证与证词分开，再决定相信谁。"}
                  </span>
                </div>
              </div>
              <div className="progress-snapshot">
                <div className="progress-details">
                  <div className="progress-detail-row">
                    <span>卷宗已阅</span>
                    <b>
                      {completeScenes}/{scenes.length}
                    </b>
                  </div>
                  <div className="mini-bar">
                    <i
                      style={{
                        width: `${(completeScenes / scenes.length) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="progress-detail-row" style={{ marginTop: 9 }}>
                    <span>物证归档</span>
                    <b>
                      {collectedEvidence.length}/{totalEvidence}
                    </b>
                  </div>
                  <div className="mini-bar">
                    <i
                      style={{
                        width: `${(collectedEvidence.length / totalEvidence) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="progress-detail-row" style={{ marginTop: 9 }}>
                    <span>推演成立</span>
                    <b>
                      {correctDeductions}/{correctTotal}
                    </b>
                  </div>
                  <div className="mini-bar">
                    <i
                      style={{
                        width: `${(correctDeductions / correctTotal) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="deduction-mini-list">
                {allDeductions.map((deduction) => {
                  const selected = save.deductions[deduction.id];
                  const solved = selected === deduction.answer;
                  const locked = (deduction.needs ?? []).some(
                    (need) => !save.evidence.includes(need),
                  );
                  return (
                    <button
                      type="button"
                      key={deduction.id}
                      className={cn(
                        "deduction-mini",
                        solved && "correct",
                        selected && !solved && "wrong",
                        locked && "locked",
                      )}
                      onClick={scrollToDeductions}
                    >
                      <span className="no">{deduction.no.slice(-1)}</span>
                      <span className="title">{deduction.title}</span>
                      <span className="state">
                        {solved
                          ? "成立"
                          : locked
                            ? "待物证"
                            : selected
                              ? "待修正"
                              : "未做"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div id="deduction-area" style={{ paddingTop: 23 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: 10,
                  marginBottom: 11,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div className="view-kicker" style={{ fontSize: 7.5 }}>
                    Deductions / 推演
                  </div>
                  <h2
                    className="serif"
                    style={{
                      margin: "5px 0 0",
                      fontSize: 21,
                      fontWeight: 500,
                      letterSpacing: ".06em",
                      color: "var(--ink)",
                    }}
                  >
                    让证据替你说话
                  </h2>
                </div>
                <span
                  className="mono"
                  style={{ fontSize: 7, color: "#8d806c" }}
                >
                  已作 {deductionAnswered} 次推演 · 成立 {correctDeductions} /{" "}
                  {correctTotal}
                </span>
              </div>
              <div className="deduction-layout">
                {allDeductions.map((deduction, index) => {
                  const selected = save.deductions[deduction.id];
                  const solved = selected === deduction.answer;
                  const attempted = Boolean(selected);
                  const locked = (deduction.needs ?? []).some(
                    (need) => !save.evidence.includes(need),
                  );
                  if (locked) {
                    return (
                      <div className="deduction-locked-box" key={deduction.id}>
                        <Lock />
                        <div>
                          <b style={{ color: "#665f50", fontWeight: 500 }}>
                            {deduction.no} · {deduction.title}
                          </b>
                          <br />
                          还缺：
                          {(deduction.needs ?? [])
                            .filter((need) => !save.evidence.includes(need))
                            .map((need) => evidenceById(need)?.name ?? need)
                            .join("、")}
                          。继续审阅或在现场勘验，推演卡会自动解锁。
                        </div>
                      </div>
                    );
                  }
                  return (
                    <article
                      className={cn(
                        "deduction-card",
                        solved && "solved",
                        attempted && !solved && "attempted",
                      )}
                      key={deduction.id}
                    >
                      <div className="deduction-card-top">
                        <div className="deduction-number">
                          <b>{String(index + 1).padStart(2, "0")}</b>
                          <span>DEDUCE</span>
                        </div>
                        <div className="deduction-content">
                          <h3>{deduction.title}</h3>
                          <p className="deduction-context">{deduction.context}</p>
                          <p className="deduction-question">
                            {deduction.question}
                          </p>
                        </div>
                        <span className="deduction-status">
                          {solved
                            ? "推演成立"
                            : attempted
                              ? "重新检查"
                              : "未作答"}
                        </span>
                      </div>
                      <div className="deduction-options">
                        {deduction.options.map((option, idx) => {
                          const isSelected = selected === option.id;
                          const showCorrect = solved && isSelected;
                          const showWrong = attempted && !solved && isSelected;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              className={cn(
                                "deduction-option",
                                isSelected && "selected",
                                showCorrect && "correct",
                                showWrong && "wrong",
                              )}
                              disabled={solved}
                              onClick={() => {
                                selectDeduction(deduction.id, option.id);
                                if (option.id === deduction.answer) {
                                  showToast(`${deduction.no} 成立：${deduction.title}`);
                                }
                              }}
                            >
                              <span className="letter">
                                {showCorrect ? (
                                  <Check size={9} />
                                ) : showWrong ? (
                                  <X size={9} />
                                ) : (
                                  String.fromCharCode(65 + idx)
                                )}
                              </span>
                              <span>
                                <b>{option.label}</b>
                                <small>{option.detail}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {attempted ? (
                        <div className="deduction-explanation">
                          <div className="ex-head">
                            {solved ? <Check size={10} /> : <CircleHelp size={10} />}
                            {solved ? "证据链成立" : "这个方向无法解释全部证据"}
                          </div>
                          <p>
                            {solved
                              ? deduction.explanation
                              : "你的选择与卷宗里的至少一件物证相冲突。回到现场或物证页，再核对一次时间、批号与位置，然后重新作答。"}
                          </p>
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
              <div className="deduction-footer">
                <p>
                  {caseReady ? (
                    <>
                      第六章已阅毕。已成立 <b>{correctDeductions}</b> /{" "}
                      {correctTotal} 张推演卡。
                      {correctDeductions >= 3
                        ? "可以签署结案报告。"
                        : "至少需要三张成立，才能在报告上签字。"}
                    </>
                  ) : (
                    <>
                      读完第六章「一步之遥」后，才可进入结案推演。推演卡可以随时回来重做。
                    </>
                  )}
                </p>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    if (caseReady && correctDeductions < 3) {
                      showToast("请先让至少三张推演卡成立，再进入结案推演。");
                      return;
                    }
                    onNavigate(caseClosed ? "verdict" : "verdict");
                  }}
                >
                  {caseReady ? "查看结案页" : "查看结案条件"}
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>

          <aside className="notebook-side">
            <div className="note-paper">
              <h3>我的批注</h3>
              <textarea
                value={save.notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={
                  "写下一个你还不明白的细节。\n比如：为什么齐昭在那一刻往后退？\n或者：如果傅天勤那天没有喊，我会不会已经喝下去了？"
                }
                aria-label="我的批注"
              />
              <div className="note-byline">
                <span>批注仅存于本机</span>
                <span>{save.notes.length} 字</span>
              </div>
              <div className="reading-flags">
                {save.readingFlags.length ? (
                  save.readingFlags.map((flag) => (
                    <span className="reading-flag" key={flag}>
                      {flag}
                    </span>
                  ))
                ) : (
                  <span
                    className="mono"
                    style={{ fontSize: 6.5, color: "#a39783" }}
                  >
                    尚未留下选择
                  </span>
                )}
              </div>
            </div>

            <div
              className={cn(
                "verdict-cta",
                caseClosed && "verdict-incomplete",
                !caseReady && "verdict-incomplete",
              )}
            >
              <h3>
                {caseClosed
                  ? "卷一 · 已结案"
                  : caseReady && correctDeductions >= 3
                    ? "可以签署结案报告"
                    : "结案条件尚未满足"}
              </h3>
              <p>
                {caseClosed
                  ? "真相已归档。但卷宗没有结束，二〇二六年六月一日的附卷还在等你们。"
                  : caseReady
                    ? correctDeductions >= 3
                      ? "你已经完成了案发经过与三张以上推演。现在告诉卷宗：谁、怎样做的、为了什么。"
                      : "第六章已阅毕，但推演卡尚未成立三张。结案报告需要一条站得住的证据链。"
                    : "继续审阅卷宗，完成第六章后，才能在结案报告上签字。"}
              </p>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  if (!caseReady) {
                    showToast("先读完第六章「一步之遥」。");
                    return;
                  }
                  onNavigate("verdict");
                }}
                disabled={!caseReady}
              >
                <Gavel size={13} />
                <span style={{ color: "var(--ink)" }}>
                  {caseClosed ? "查看最终卷宗" : "进入结案准备"}
                </span>
              </button>
            </div>

            <div className="case-toc">
              <div className="case-toc-head">
                <span>卷宗目录 / SECTIONS</span>
                <span>{completeScenes}/{scenes.length} 已阅</span>
              </div>
              {scenes.map((scene) => {
                const state = save.sceneStates[scene.id];
                const unlocked = isSceneUnlocked(scene.id);
                return (
                  <button
                    key={scene.id}
                    type="button"
                    className={cn(
                      "case-toc-row",
                      state?.completed && "done",
                      !unlocked && "locked",
                    )}
                    disabled={!unlocked}
                    onClick={() => {
                      openScene(scene.id);
                      onNavigate("archive");
                    }}
                  >
                    <span className="no">{scene.numeral}</span>
                    <span className="name">
                      {unlocked ? scene.title : "尚未解封"}
                    </span>
                    <span className="date">{scene.date.slice(5)}</span>
                  </button>
                );
              })}
            </div>

            <div className="danger-zone">
              <p>
                本机保存着你读过的页、做过的判断与写下的字。清除后将重新开始。
              </p>
              <button
                type="button"
                className="text-button"
                onClick={() => setResetOpen(true)}
              >
                <RotateCcw
                  size={9}
                  style={{ display: "inline", marginRight: 3 }}
                />
                清空
              </button>
            </div>
          </aside>
        </div>
      </div>

      <Modal open={resetOpen} onClose={() => setResetOpen(false)} labelledBy="notebook-reset-title">
        <div className="modal-header">
          <div className="modal-eyebrow">清除卷宗 / ERASE FILE</div>
          <h2 className="modal-title" id="notebook-reset-title">
            确定要忘掉这一切吗？
          </h2>
          <p className="modal-subtitle">
            本次审阅的物证、推演、手记与批注都会被清除，无法恢复。
          </p>
        </div>
        <div className="modal-body">
          <div className="confirm-danger">
            <b>注意：</b>你将失去 {collectedEvidence.length} 件物证、{correctDeductions}{" "}
            张已成立的推演，以及 {save.notes.length} 字的批注。如果只是回到开头重读，请使用卷宗内的「重读本章」。
          </div>
          <div className="confirm-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setResetOpen(false)}
            >
              保留
            </button>
            <button
              type="button"
              className="btn btn-red btn-sm"
              onClick={() => {
                reset();
                setResetOpen(false);
                onHome();
              }}
            >
              清空并回到封面
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   VERDICT                                  */
/* -------------------------------------------------------------------------- */

function formatAnswer(key?: string) {
  return key ?? "—";
}

export function VerdictView({
  onNavigate,
  onHome,
  showToast,
}: {
  onNavigate: (view: ViewId) => void;
  onHome: () => void;
  showToast: (text: string) => void;
}) {
  const {
    save,
    caseReady,
    caseClosed,
    correctDeductions,
    correctTotal,
    setVerdict,
    confirmVerdict,
    openScene,
    setEpilogueChoice,
    collectedEvidence,
    totalEvidence,
  } = useGame();
  const [error, setError] = useState<string | null>(null);
  const selected = save.verdict;
  const completeChoices = Boolean(
    selected.suspect && selected.method && selected.motive,
  );
  const epilogueComplete = Boolean(save.sceneStates.epilogue?.completed);

  const handleConfirm = () => {
    if (!caseReady) {
      setError("第六章尚未读完。你还没有看见齐昭拿出那块橡皮。");
      return;
    }
    if (!completeChoices) {
      setError("结案报告需要三栏都签字：嫌疑人、作案方式、动机。");
      return;
    }
    if (correctDeductions < 3) {
      setError(
        `你的推演卡只有 ${correctDeductions} 张成立。至少三张成立的证据链，才足以支持这份报告。`,
      );
      return;
    }
    const success = confirmVerdict();
    if (success) {
      setError(null);
      showToast("结案报告已签署。卷宗状态：已结案。");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      if (selected.suspect !== "qizhao") {
        setError(
          "这个名字无法解释补货四分钟里的“在场、懂机器、知时间”三项条件。再看一遍现场。",
        );
      } else if (selected.method !== "swap") {
        setError(
          "售货机里那枚卡在簧片底下的白色三角，还没有被你的作案方式解释。",
        );
      } else if (selected.motive !== "silence") {
        setError(
          "他只准备了八瓶水，放在一个每周只卖一瓶的角落。他要的不是“更多”，而是“具体的人”。",
        );
      } else {
        setError(
          "证据链未闭合。请回到手记，完成至少三张推演卡，并重新核对你在现场看见的细节。",
        );
      }
    }
  };

  if (caseClosed) {
    const scoreEvidence = Math.round(
      (collectedEvidence.length / totalEvidence) * 100,
    );
    return (
      <div className="verdict-view">
        <header className="verdict-banner">
          <div className="kicker">
            <Gavel size={12} />
            CASE CLOSED / 渡公刑字〔2016〕0513号
          </div>
          <h1>结案报告</h1>
          <p>
            渡州市蕴德中学“五一三”投毒案，现已查明。卷宗副本交还承办人金延辉。
          </p>
          <span className="seal-watermark" aria-hidden="true">
            结
          </span>
        </header>
        <div className="verdict-content">
          <div className="closure-doc">
            <div className="closure-head">
              <div>
                <h2>关于“五一三”案的情况说明</h2>
                <div className="mono">
                  制作：洪亦贤 / 复核：傅天勤 / 承办：金延辉、金延煦
                  <br />
                  二〇一六年五月二十七日 · 渡州市公安局
                </div>
              </div>
              <Stamp className="closure-stamp" sub="ARCHIVED">
                已结案
              </Stamp>
            </div>

            <div className="closure-section">
              <div className="label">01 / 认定</div>
              <h3>齐昭 · 七年三班班长</h3>
              <p>
                齐昭利用邱建国补货时离开机器的四分钟，调换七号货道整条八瓶矿泉水；此前在陈小满奶奶家柴房取得“三步倒”，在江北超市购入同款矿泉水，从校生物实验室取得两支注射器与五〇二胶水，于五月十二日夜间逐瓶注毒封口。五月十三日下午，他从自己画有草帽的橡皮上切下一角，卡入机器开关键簧片，迫使弹簧连续转动。八瓶水全部落入当日下午聚集于售货机旁的几名同学手中。
              </p>
            </div>

            <div className="closure-section">
              <div className="label">02 / 证据链</div>
              <div className="closure-chain">
                <div className="closure-chain-item">
                  <span>EXHIBIT 03</span>
                  <b>七号货道空置一周，当日中午补满八瓶</b>
                </div>
                <div className="closure-chain-item">
                  <span>EXHIBIT 06</span>
                  <b>补货四分钟，齐昭在场并了解机器结构</b>
                </div>
                <div className="closure-chain-item">
                  <span>EXHIBIT 17</span>
                  <b>缺角的鸭子橡皮，切口自顶边至侧边</b>
                </div>
                <div className="closure-chain-item">
                  <span>EXHIBIT 18</span>
                  <b>机器白色三角与橡皮系同一整体分离</b>
                </div>
              </div>
            </div>

            <div className="closure-section">
              <div className="label">03 / 动机与后果</div>
              <p>
                动机源于二〇一五年十二月十一日陈小满坠亡事件，以及此后学校、家庭与班级对事件的沉默。齐昭并非无差别投毒，而是在特定地点、特定时间、面向特定人群实施报复。林小溪的死亡超出其预设，但他在知情后未中止行为，亦未阻止她饮下毒水。三名同学死亡，一人生还但留下永久损伤。作案时齐昭未满十四周岁。
              </p>
            </div>

            <div className="closure-quote">
              <p>这个案子里，凶手是故事讲得最好的那个人。</p>
              <span>金延煦 · 二〇一六年五月二十七日</span>
            </div>

            <div className="closure-reflection">
              <h3>阅卷人：洪亦贤</h3>
              <p>
                我写这份报告的时候，把缺角的橡皮放在左手边。草帽已经缺了一角，鸭子还歪着脑袋。齐昭说，鸭子是他，草帽是我。我不知道他送我橡皮的那一天，心里是不是已经有了后来的那个下午。
                <br />
                <br />
                二〇二一年三月一日，刑法修正案（十一）开始施行，已满十二周岁不满十四周岁的人，在特定条件下经最高人民检察院核准追诉，应当负刑事责任。同一年，“收容教养”被“专门矫治教育”取代。第一次看见那条新闻时，我想到的是市公安局门口一个死了女儿的母亲，和她抓住警察袖子的手。她没有等到一个足够好的答案。
              </p>
            </div>

            <div className="closure-section" style={{ borderBottom: 0 }}>
              <div className="label">04 / 你如何处理这块橡皮</div>
              <div
                className="closure-chain"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <button
                  type="button"
                  className="closure-chain-item"
                  style={{
                    textAlign: "left",
                    cursor: "pointer",
                    borderColor:
                      save.verdict.epilogueChoice === "publish"
                        ? "rgba(124,41,31,.5)"
                        : undefined,
                    background:
                      save.verdict.epilogueChoice === "publish"
                        ? "rgba(168,59,42,.06)"
                        : undefined,
                  }}
                  onClick={() => {
                    setEpilogueChoice("publish");
                    showToast("你选择让卷宗见光。");
                  }}
                >
                  <span>OPTION A</span>
                  <b>让真相被看见：把卷宗副本交给调查组。</b>
                </button>
                <button
                  type="button"
                  className="closure-chain-item"
                  style={{
                    textAlign: "left",
                    cursor: "pointer",
                    borderColor:
                      save.verdict.epilogueChoice === "keep"
                        ? "rgba(124,41,31,.5)"
                        : undefined,
                    background:
                      save.verdict.epilogueChoice === "keep"
                        ? "rgba(168,59,42,.06)"
                        : undefined,
                  }}
                  onClick={() => {
                    setEpilogueChoice("keep");
                    showToast("你把橡皮留在了证物袋里。");
                  }}
                >
                  <span>OPTION B</span>
                  <b>把橡皮留在袋里：让证据说话，不添一句猜测。</b>
                </button>
              </div>
              {save.verdict.epilogueChoice ? (
                <p style={{ marginTop: 10 }}>
                  {save.verdict.epilogueChoice === "publish"
                    ? "你把附有完整证据链的副本交给调查组。次日，旧案复核程序重新启动。"
                    : "你把缺角的橡皮封回袋里，只提交事实与时间线。有些真相不需要被叙述得更响。"}
                </p>
              ) : null}
            </div>

            <div className="verdict-score">
              <div className="score-box">
                <span>证据归档</span>
                <b>
                  {collectedEvidence.length}
                  <small> / {totalEvidence}</small>
                </b>
              </div>
              <div className="score-box">
                <span>推演成立</span>
                <b>
                  {correctDeductions}
                  <small> / {correctTotal}</small>
                </b>
              </div>
              <div className="score-box">
                <span>证据完整度</span>
                <b>
                  {scoreEvidence}
                  <small>%</small>
                </b>
              </div>
              <div className="score-box">
                <span>结案尝试</span>
                <b>
                  {save.verdict.attempted ?? 0}
                  <small> 次</small>
                </b>
              </div>
            </div>

            {!epilogueComplete ? (
              <div className="epilogue-promo">
                <img src="images/garage-scene.jpg" alt="吉苑路十七号地下停车场" />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="mono">附卷 002 · 二〇二六.〇六.〇一</div>
                  <h4>吉苑路十七号</h4>
                  <p>
                    二十三岁的贺子航死在自己的车旁。地上立着一瓶没开封的澄源水，粉笔圈里画着一个十字。
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-red btn-sm"
                  onClick={() => {
                    openScene("epilogue");
                    onNavigate("archive");
                  }}
                >
                  继续
                  <ArrowRight size={12} />
                </button>
              </div>
            ) : (
              <div className="closure-quote" style={{ marginTop: 18 }}>
                <p>我们一前一后，走进了那片灯光里。</p>
                <span>卷一 · 完 / 二〇二六年六月一日 · 儿童节</span>
              </div>
            )}

            <div className="closure-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate("evidence")}
              >
                <FileSearch size={12} />
                复核全部物证
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => onNavigate("notebook")}
              >
                <NotebookPen size={12} />
                回到手记
              </button>
              {!epilogueComplete ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    openScene("epilogue");
                    onNavigate("archive");
                  }}
                >
                  <BookOpen size={12} />
                  阅读附卷
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onHome}
                >
                  <FolderOpen size={12} />
                  合上卷一 · 回到封面
                </button>
              )}
            </div>
            <p
              className="mono"
              style={{
                marginTop: 17,
                fontSize: 6.5,
                color: "#9a8c76",
                lineHeight: 1.9,
              }}
            >
              本报告为虚构作品中的文书。真实案件的司法结论应以生效裁判为准。
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="verdict-view">
      <header className="verdict-banner">
        <div className="kicker">
          <Scale size={12} />
          FINAL DEDUCTION / 结案推演
        </div>
        <h1>请签下你的结论</h1>
        <p>
          结案报告上只有三个空：谁、怎么做的、为了什么。证据不会替你写字，但你可以让证据替你说话。
        </p>
        <span className="seal-watermark" aria-hidden="true">
          判
        </span>
      </header>
      <div className="verdict-content">
        {!caseReady ? (
          <div className="verdict-warning">
            <AlertTriangle size={15} />
            <span>
              第六章「一步之遥」尚未阅毕。你可以在现在还填写这三栏，但无法签署报告。回到卷宗，先看齐昭拿出那块橡皮。
            </span>
          </div>
        ) : correctDeductions < 3 ? (
          <div className="verdict-warning">
            <AlertTriangle size={15} />
            <span>
              目前只有 {correctDeductions} 张推演卡成立。需要至少三张成立的证据链，才能在结案报告上签字。你可以先去手记完成推演，再回来。
            </span>
          </div>
        ) : null}

        {error ? (
          <div className="verdict-wrong" role="alert">
            <h4>
              <AlertTriangle size={14} />
              报告无法闭合
            </h4>
            <p>{error}</p>
          </div>
        ) : null}

        <div className="verdict-steps">
          <section className="verdict-step">
            <div className="verdict-step-label">
              <div className="step-no">SIGN 01 / SUSPECT</div>
              <h3>写下嫌疑人</h3>
              <p>谁在五月十三日下午两点二十三分之前，知道那条货道里有什么？</p>
            </div>
            <div className="verdict-options" role="radiogroup" aria-label="嫌疑人">
              {verdictOptions.suspects.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected.suspect === option.id}
                  className={cn(
                    "verdict-option",
                    selected.suspect === option.id && "selected",
                  )}
                  onClick={() => {
                    setVerdict("suspect", option.id);
                    setError(null);
                  }}
                >
                  <span className="mark" />
                  <span>
                    <b>{option.label}</b>
                    <small>{option.detail}</small>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="verdict-step">
            <div className="verdict-step-label">
              <div className="step-no">SIGN 02 / METHOD</div>
              <h3>写下作案方式</h3>
              <p>八瓶毒水怎样进入一台三个月没有出错的售货机？</p>
            </div>
            <div className="verdict-options" role="radiogroup" aria-label="作案方式">
              {verdictOptions.methods.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected.method === option.id}
                  className={cn(
                    "verdict-option",
                    selected.method === option.id && "selected",
                  )}
                  onClick={() => {
                    setVerdict("method", option.id);
                    setError(null);
                  }}
                >
                  <span className="mark" />
                  <span>
                    <b>{option.label}</b>
                    <small>{option.detail}</small>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="verdict-step">
            <div className="verdict-step-label">
              <div className="step-no">SIGN 03 / MOTIVE</div>
              <h3>写下动机</h3>
              <p>他真正想惩罚的，是哪一个名字、哪一种沉默？</p>
            </div>
            <div className="verdict-options" role="radiogroup" aria-label="动机">
              {verdictOptions.motives.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected.motive === option.id}
                  className={cn(
                    "verdict-option",
                    selected.motive === option.id && "selected",
                  )}
                  onClick={() => {
                    setVerdict("motive", option.id);
                    setError(null);
                  }}
                >
                  <span className="mark" />
                  <span>
                    <b>{option.label}</b>
                    <small>{option.detail}</small>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>

        <div className="verdict-actions">
          <div className="verdict-ready">
            <CircleHelp size={13} />
            <span>
              已填写 {[selected.suspect, selected.method, selected.motive].filter(Boolean).length}
              /3 · 推演成立 {correctDeductions}/{correctTotal}
              {correctDeductions < 3 ? " · 至少需要 3 张" : " · 可签署"}
            </span>
          </div>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate("notebook")}
            >
              <NotebookPen size={12} />
              回到推演
            </button>
            <button
              type="button"
              className="btn btn-red btn-sm"
              onClick={handleConfirm}
            >
              <Gavel size={13} />
              确认并盖章
            </button>
          </div>
        </div>

        <div className="timeline-note" style={{ marginTop: 17 }}>
          <strong style={{ fontWeight: 500 }}>阅卷提示：</strong>{" "}
          你可能已经知道答案，也可能仍然不确定。这个案子允许重来；现实里不一定。选错不会终止审阅，只会让证据再问你一次。
        </div>
        <div className="verdict-report-summary">
          {allDeductions.map((deduction) => (
            <span
              key={deduction.id}
              className={cn(
                "tag",
                save.deductions[deduction.id] === deduction.answer && "tag-gold",
              )}
            >
              {deduction.no} ·{" "}
              {save.deductions[deduction.id] === deduction.answer
                ? "成立"
                : "未成立"}
            </span>
          ))}
          <span className="tag tag-red">
            当前选择：{formatAnswer(selected.suspect)} /{" "}
            {formatAnswer(selected.method)} / {formatAnswer(selected.motive)}
          </span>
        </div>
      </div>
    </div>
  );
}
