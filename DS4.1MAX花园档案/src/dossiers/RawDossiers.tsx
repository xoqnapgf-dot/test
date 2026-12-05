import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  AlertTriangle,
  Bookmark,
  FolderOpen,
  Paperclip,
  PenLine,
  Save,
  VolumeX,
} from "lucide-react";
import type { Character } from "../data/archive";
import { useLocalStorage } from "../lib/hooks";

/* --------------------------------------------------------------------------
   FEISHU — interdiction dossier
   -------------------------------------------------------------------------- */

const screams = [
  "花园！",
  "花———园———！",
  "花园。",
  "花 园",
  "花———园",
  "花！！园！！",
  "花园？",
];

export function FeishuDossier({ character }: { character: Character }) {
  const [count, setCount] = useState(0);
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    []
  );

  const trigger = () => {
    setCount((current) => current + 1);
    setShaking(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setShaking(false), 760);
  };

  return (
    <article className={`fs-root ${shaking ? "is-shaking" : ""}`}>
      <div className="fs-noise" aria-hidden="true" />
      <div className="fs-crack" aria-hidden="true" />
      <div className="fs-inner">
        <header className="fs-head">
          <span className="fs-warning-label">
            <AlertTriangle size={12} strokeWidth={1.3} aria-hidden="true" />
            INTERDICTION / 禁止靠近
          </span>
          <span>FILE 003 — ANOMALY</span>
          <span>CONTAINMENT: FAILED</span>
        </header>

        <div className="fs-hero">
          <div className="fs-title-wrap">
            <span className="fs-no">003</span>
            <h1 className="fs-title">
              <span>非</span>
              <span>树</span>
            </h1>
            <span className="fs-en">THE NON-TREE</span>
            <span className="fs-brush" aria-hidden="true">它不是树</span>
          </div>
          <figure className="fs-figure">
            <img src={character.image} alt="非树的概念重构像：从玛瑙石祭坛生长的黑色枯树与一只金色巨眼。" />
            <div className="fs-tape fs-tape-a" aria-hidden="true" />
            <div className="fs-tape fs-tape-b" aria-hidden="true" />
            <figcaption>
              <span>FIG. 03 / 档案复原像</span>
              <br />
              <span>DO NOT READ ALOUD</span>
            </figcaption>
          </figure>
          <div className="fs-side-note">
            <span>OBSERVED AT</span>
            <strong>玛瑙石平台</strong>
            <span>NOISE LEVEL</span>
            <strong>∅ / 领域碎裂</strong>
            <span>RECORDED BY</span>
            <strong>梁学超等</strong>
          </div>
        </div>

        <div className="fs-dossiers">
          <div className="fs-scrap fs-scrap--wide">
            <span className="fs-scrap-label">SPECIMEN NOTE / 001</span>
            <p>{character.summary}</p>
            <div className="fs-properties">
              {character.facts.slice(0, 4).map((fact) => (
                <div key={fact.label}>
                  <span>{fact.label}</span>
                  <strong>{fact.value}</strong>
                </div>
              ))}
            </div>
          </div>
          <div className="fs-scrap fs-scrap--rotated">
            <span className="fs-scrap-label">CAUTION</span>
            <p>
              它喊出的不是自己的名字，而是整个花园的名字。喊声过后，在场者与他们所在的“领域”同时失去完整性。
            </p>
          </div>
        </div>

        <div className="fs-scream-stage">
          <div className="fs-slip-field" aria-hidden="true">
            {screams.slice(0, Math.min(screams.length, 4 + count)).map((text, index) => (
              <span
                key={`${text}-${index}`}
                className="fs-slip"
                style={
                  {
                    "--x": `${7 + ((index * 23) % 78)}%`,
                    "--y": `${14 + ((index * 31) % 62)}%`,
                    "--r": `${(index % 2 ? 1 : -1) * (3 + index * 1.3)}deg`,
                    "--d": `${index * 0.16}s`,
                  } as CSSProperties
                }
              >
                {text}
              </span>
            ))}
          </div>
          <div className="fs-trigger">
            <span className="fs-trigger-label">AUDIO-FREE VISUAL SIMULATION / 静默演示</span>
            <button className="fs-scream-btn" onClick={trigger}>
              <span>唤它一声</span>
              <small>MAKE IT SCREAM</small>
            </button>
            <p aria-live="polite">
              {count === 0
                ? "此处不会有声音。只有纸张、树影和你自己的呼吸。"
                : `领域扰动次数：${String(count).padStart(2, "0")} / 原文记录：一次尖叫，已足以让领域炸裂。`}
            </p>
            <span className="fs-mute">
              <VolumeX size={11} strokeWidth={1.3} aria-hidden="true" />
              不含音频 / NO AUDIO
            </span>
          </div>
        </div>

        <div className="fs-notes">
          {character.sections.map((section, index) => (
            <div key={section.title} className={`fs-note fs-note--${index + 1}`}>
              <span className="fs-note-num">0{index + 1}</span>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </div>
          ))}
        </div>

        <div className="fs-quotes">
          {character.quotes.map((quote, index) => (
            <figure key={quote.source}>
              <span className="fs-quote-mark" aria-hidden="true">{index === 0 ? "!!!" : "“"}</span>
              <blockquote>{quote.text}</blockquote>
              <figcaption>
                {quote.source}
                {quote.note && <em>{quote.note}</em>}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="fs-reconstruction">
          <span>IMAGE PROTOCOL</span>
          <p>{character.reconstruction}</p>
        </div>

        <footer className="fs-foot">
          <span>END OF INTERDICTION RECORD / 003</span>
          <span>IF IT IS STILL READING, LOOK AWAY.</span>
        </footer>
      </div>
    </article>
  );
}

/* --------------------------------------------------------------------------
   LIANG XUECHAO — field note dossier
   -------------------------------------------------------------------------- */

const tabs = [
  { id: "record", label: "现场记录", en: "FIELD RECORD", icon: FolderOpen },
  { id: "evidence", label: "证据卡", en: "EVIDENCE", icon: Paperclip },
  { id: "memo", label: "我的批注", en: "MARGINALIA", icon: PenLine },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function LiangDossier({ character }: { character: Character }) {
  const [tab, setTab] = useState<TabId>("record");
  const [memo, setMemo] = useLocalStorage("garden-archive:memo:liang:v1", "");

  return (
    <article className="li-root">
      <div className="li-desk-grain" aria-hidden="true" />
      <div className="li-inner">
        <header className="li-head">
          <span>CASE FILE / 现场卷宗</span>
          <span>GD—004 · 未结案</span>
          <span>FIELD DESK / 02:14 CST</span>
        </header>

        <div className="li-paper">
          <span className="li-hole h1" aria-hidden="true" />
          <span className="li-hole h2" aria-hidden="true" />
          <span className="li-hole h3" aria-hidden="true" />
          <div className="li-paper-head">
            <div>
              <span className="li-kicker">SUBJECT / PERSON OF INTEREST</span>
              <h1>梁学超</h1>
              <span className="li-en">LIANG XUECHAO / 追问者</span>
            </div>
            <div className="li-stamp">
              <span>UNRESOLVED</span>
              <small>ACCESS Ⅲ</small>
            </div>
          </div>

          <div className="li-layout">
            <aside className="li-aside">
              <figure className="li-photo">
                <span className="li-tape" aria-hidden="true" />
                <img src={character.image} alt="梁学超的概念复原肖像：夜间档案桌前握笔的调查者。" />
                <figcaption>
                  <span>RECONSTRUCTION</span>
                  <span>NO ORIGINAL PHOTO ON FILE</span>
                </figcaption>
              </figure>
              <div className="li-registry">
                <span className="li-label">登记项 / REGISTRY</span>
                {character.facts.map((fact) => (
                  <div key={fact.label}>
                    <span>{fact.label}</span>
                    <strong>{fact.value}</strong>
                  </div>
                ))}
              </div>
              <div className="li-coffee" aria-hidden="true" />
            </aside>

            <main className="li-main">
              <div className="li-summary">
                <span className="li-question">“谁是莫哲？”</span>
                <p>{character.summary}</p>
              </div>

              <div className="li-tabs" role="tablist" aria-label="梁学超卷宗栏目">
                {tabs.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      aria-selected={tab === item.id}
                      className={tab === item.id ? "is-active" : ""}
                      onClick={() => setTab(item.id)}
                    >
                      <Icon size={13} strokeWidth={1.4} aria-hidden="true" />
                      <span>
                        {item.label}
                        <small>{item.en}</small>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="li-tab-content" aria-live="polite">
                {tab === "record" && (
                  <div className="li-record">
                    <span className="li-label">FIELD NOTES / 三则</span>
                    {character.sections.map((section, index) => (
                      <div className="li-card" key={section.title}>
                        <span className="li-card-index">NOTE {String(index + 1).padStart(2, "0")}</span>
                        <h2>{section.title}</h2>
                        <p>{section.body}</p>
                        {section.source && <small>{section.source}</small>}
                      </div>
                    ))}
                    <div className="li-reconstruction">
                      <Bookmark size={12} strokeWidth={1.3} aria-hidden="true" />
                      <span>{character.reconstruction}</span>
                    </div>
                  </div>
                )}

                {tab === "evidence" && (
                  <div className="li-evidence">
                    <span className="li-label">EVIDENCE CARDS / 原文摘录</span>
                    {character.quotes.map((quote, index) => (
                      <figure className="li-evidence-card" key={quote.source}>
                        <span className="li-evidence-tag">EXHIBIT {String.fromCharCode(65 + index)}</span>
                        <blockquote>{quote.text}</blockquote>
                        <figcaption>
                          {quote.source}
                          {quote.note && <em>{quote.note}</em>}
                        </figcaption>
                      </figure>
                    ))}
                    <div className="li-card li-card--open">
                      <span className="li-card-index">OPEN QUESTION</span>
                      <h2>调查员仍未获得回答</h2>
                      <p>
                        “莫哲”是一个尚未被确认的人，还是已经与花园合一的那个位置？在原典中，问题被保留，而非解决。
                        这使本卷无法以“已查明”结案。
                      </p>
                    </div>
                  </div>
                )}

                {tab === "memo" && (
                  <div className="li-memo">
                    <span className="li-label">MARGINALIA / 你的批注</span>
                    <div className="li-memo-head">
                      <h2>在证物旁写下你的判断</h2>
                      <span>
                        <Save size={11} strokeWidth={1.4} aria-hidden="true" />
                        自动保存在本机
                      </span>
                    </div>
                    <textarea
                      className="li-textarea"
                      value={memo}
                      onChange={(event) => setMemo(event.target.value)}
                      maxLength={2400}
                      placeholder="例：莫哲的“人味”是否是花园为自我设立的接口？……"
                      aria-label="给梁学超卷宗添加个人批注"
                    />
                    <div className="li-memo-foot">
                      <span>{memo.length} / 2400 字</span>
                      <span>{memo ? "已写入本地档案" : "空白批注将保持空白"}</span>
                    </div>
                    <p className="li-memo-note">
                      此批注只保存在当前浏览器，不会上传，也不会出现在其他人的档案里。
                    </p>
                  </div>
                )}
              </div>

              <div className="li-desk-note">
                <Paperclip size={13} strokeWidth={1.3} aria-hidden="true" />
                <span>
                  档案科提示：本页是调查视角，不等于作者的第三人称全知。梁学超本人并未被原典授予完整身份说明。
                </span>
              </div>
            </main>
          </div>

          <footer className="li-paper-foot">
            <span>FORM GD—004 / REV. 03</span>
            <span>NO SIGNATURE REQUIRED</span>
            <span>PAGE 01 / 01</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
