import { Icon } from "./Icons";
import { Dot, Note, Reveal, SectionHead, Stamp } from "./Primitives";
import {
  facts,
  meta,
  readingNotices,
  riskLedger,
  summaryParagraphs,
  threeRules,
} from "@/data/dossier";

export function Overview({ onNavigate }: { onNavigate: (id: string) => void }) {
  return (
    <section className="section content" id="overview" aria-labelledby="overview-title">
      <SectionHead
        num="01"
        eyebrow={`${meta.archiveEn} / ABSTRACT`}
        title={
          <span id="overview-title">
            先把灯打开，<br />
            再谈它是什么。
          </span>
        }
        sub="本卷宗整理自 1944—2026 年间的回收记录、工程验收、影像随访与事故调查。它不提供一个完整的怪物故事，只提供一份尽可能诚实的保管记录。"
        aside="14"
        asideLabel="REVISION"
      />

      <div className="overview-top">
        <Reveal className="overview-copy">
          <p className="lead">
            它看起来像一根被风吹落的羽毛。它是本机构存放过的最安静的东西，也是最难被描述的东西。
          </p>
          <div className="prose stack-18" style={{ marginTop: 20 }}>
            {summaryParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <Note label="档案员的话">
            <p>
              请不要把它读成一个“会发光的怪物”。它从不发光。它做的是更奇怪的事：在黑暗里，让黑暗本身变成一个
              <b>可以被看见的实体</b>。本卷宗保留所有矛盾，因为一个过于完整的解释，比一次未解释的事件更危险。
            </p>
          </Note>
        </Reveal>

        <Reveal className="facts-wrap" delay={90}>
          <div className="facts-panel">
            <div className="panel-head">
              <b>编目摘要</b>
              <span>JCOA / SL-9 / FILE 044</span>
            </div>
            <dl className="facts-list">
              {facts.map((f) => (
                <div className="fact-row" key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>
                    <span>{f.v}</span>
                    <small>{f.note}</small>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="facts-foot">
              <Stamp small="COPY NO. 03">保管级</Stamp>
              <div>
                <div className="mono" style={{ fontSize: 7, color: "var(--subtle)", letterSpacing: ".08em" }}>
                  ARCHIVE HASH
                </div>
                <div className="mono" style={{ fontSize: 8, color: "var(--ink-2)", marginTop: 2 }}>
                  {meta.hash}
                </div>
              </div>
            </div>
          </div>
          <div className="facts-status">
            <span>
              <Dot tone="ok" /> 单元在线
            </span>
            <span className="mono">LIGHT FIRST · 1961</span>
          </div>
        </Reveal>
      </div>

      <Reveal className="dark-band" delay={40}>
        <div className="dark-band-label">CONTAINMENT PRINCIPLE · 1961</div>
        <blockquote className="band-quote">
          “常规暗室隔绝光线，以保护样本。
          <br />
          本单元则在不间断的强光中，隔绝黑暗——以保护其他所有人。”
        </blockquote>
        <div className="band-meta">
          <div>
            <span>来源</span>
            <b>《反照率收容原则》第 3 版</b>
          </div>
          <div>
            <span>现行修订</span>
            <b>2024 · 增补第 9 条</b>
          </div>
          <div>
            <span>页码</span>
            <b>P. 07 / 68</b>
          </div>
          <div className="band-actions">
            <button className="btn ghost" style={{ borderColor: "rgba(243,240,231,.35)", color: "var(--paper-3)" }} onClick={() => onNavigate("containment")} type="button">
              查看收容工程 <Icon name="right" size={12} />
            </button>
          </div>
        </div>
      </Reveal>

      <div className="section-minihead">
        <span className="mono">01 / 03</span>
        <h3>三条红线</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>NOT GUIDELINES</span>
      </div>

      <div className="rule-grid">
        {threeRules.map((rule, i) => (
          <Reveal key={rule.no} className="rule-card" delay={i * 80}>
            <div className="rule-card-top">
              <span className="rule-no">{rule.no}</span>
              <span className="tag signal">{rule.tag}</span>
            </div>
            <h4>{rule.title}</h4>
            <div className="rule-en">{rule.en}</div>
            <p>{rule.body}</p>
            <div className="rule-card-foot">
              <span className="mono">现行条款 · 不得口头豁免</span>
              <Icon name="shield" size={14} />
            </div>
          </Reveal>
        ))}
      </div>

      <div className="risk-grid">
        <Reveal className="risk-panel">
          <div className="panel-head">
            <b>风险台账 / RISK LEDGER</b>
            <span>评估 2026-Q1</span>
          </div>
          <div className="risk-body">
            {riskLedger.map((r) => (
              <div className="risk-row" key={r.label}>
                <div className="risk-row-head">
                  <span>{r.label}</span>
                  <b className={r.value >= 75 ? "hi" : r.value >= 40 ? "mid" : ""}>{r.level}</b>
                </div>
                <div className="risk-scale" aria-hidden="true">
                  <i style={{ width: `${r.value}%` }} />
                  <span style={{ left: "25%" }} />
                  <span style={{ left: "50%" }} />
                  <span style={{ left: "75%" }} />
                </div>
                <p>{r.note}</p>
              </div>
            ))}
          </div>
          <div className="risk-foot mono">
            风险不可相加。认知风险与人身风险在任何情况下分别评估。
          </div>
        </Reveal>

        <Reveal className="notices" delay={90}>
          <div className="notices-head">
            <span className="mono">阅读须知 / READING NOTES</span>
            <span className="tag">适用全部权限</span>
          </div>
          {readingNotices.map((n) => (
            <div className="notice-card" key={n.no}>
              <span className="notice-no">{n.no}</span>
              <div>
                <h4>{n.title}</h4>
                <p>{n.body}</p>
              </div>
            </div>
          ))}
          <div className="notices-sign">
            <div>
              <span className="mono">JCOA / 档案室</span>
              <p>值班档案员 · 2026 年 2 月</p>
            </div>
            <div className="barcode" style={{ width: 110, height: 20 }} aria-hidden="true" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
