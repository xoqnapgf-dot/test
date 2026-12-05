import { Icon } from "./Icons";
import { Note, Reveal, SectionHead, Tag } from "./Primitives";
import { people, rosterRules, witnesses } from "@/data/dossier";
import { cn } from "@/utils/cn";

const exposureLedger = [
  { year: "2019", hours: 214, note: "灯改完成，进入频次上升" },
  { year: "2020", hours: 282, note: "人员缩减；封控期轮班延长" },
  { year: "2021", hours: 265, note: "年度上限内" },
  { year: "2022", hours: 314, note: "超限 14 h；程序偏差，已整改" },
  { year: "2023", hours: 188, note: "研究随访；限制进入" },
  { year: "2024", hours: 242, note: "灯板更换；双人监护" },
  { year: "2025", hours: 197, note: "暴雨事件后停止非必要进入" },
];

export function People() {
  const max = 320;
  return (
    <section className="section content" id="people" aria-labelledby="people-title">
      <SectionHead
        num="06"
        eyebrow="CUSTODY / PERSONNEL"
        title={
          <span id="people-title">
            真正值守的，<br />
            是记得把灯打开的人。
          </span>
        }
        sub="SL-9 没有看守怪物的人。它有一组照明工程师、一名光度量学校准员、一位医师、一位伦理官和一份始终没有填上的岗位空缺。"
        aside="7"
        asideLabel="POSITIONS / 1 VACANT"
      />

      <div className="people-lead">
        <Reveal>
          <blockquote className="staff-quote">
            “真正的风险不是它醒来，
            <br />
            是我们习惯了它睡着。”
            <span className="mono">
              艾莉丝·沃特兰 · 站点主任 / P-01
            </span>
          </blockquote>
        </Reveal>
        <Reveal className="people-lead-copy" delay={70}>
          <p className="lead">
            一个反直觉的事实：在这里工作最久的人，见到项目的次数最少。
          </p>
          <p>
            进入 SL-9 需要两位值班人员、一次镜具核对、一次机械互锁确认与一个不可省略的 90 分钟窗口。
            因此大多数值守发生在观测廊、配电间和档案室。工程人员把大部分时间花在替换灯板、复核照度计与检查墙角，而不是盯着那根羽毛。
          </p>
          <p>
            这也是本委员会最脆弱的地方：让系统持续正确的，不是敬畏，而是习惯。而习惯会疲劳。
          </p>
        </Reveal>
      </div>

      <div className="staff-grid">
        {people.map((p, i) => (
          <Reveal key={p.id} className={cn("staff-card", p.state === "空缺" && "is-vacant")} delay={i < 3 ? i * 60 : 0}>
            <div className="staff-top">
              <span className="staff-initials">{p.initials}</span>
              <span className="mono staff-id">{p.id}</span>
              <Tag tone={p.state === "空缺" ? "signal" : "green"}>{p.state}</Tag>
            </div>
            <div className="staff-name">
              <h3>{p.name}</h3>
              <span>{p.zh}</span>
            </div>
            <div className="staff-role">
              <b>{p.role}</b>
              <span className="mono">{p.en}</span>
            </div>
            <dl className="staff-meta">
              <div>
                <dt>任期</dt>
                <dd>{p.tenure}</dd>
              </div>
              <div>
                <dt>权限</dt>
                <dd>{p.clearance}</dd>
              </div>
              <div>
                <dt>累计暴露</dt>
                <dd className={p.exposure !== "—" && p.exposure !== "未进入收容区" ? "mono" : undefined}>{p.exposure}</dd>
              </div>
            </dl>
            <blockquote className="staff-say">“{p.quote}”</blockquote>
            <p className="staff-note">{p.note}</p>
          </Reveal>
        ))}
      </div>

      <div className="people-bottom">
        <Reveal className="rules-panel">
          <div className="panel-head">
            <b>值守原则 / DUTY RULES</b>
            <span>2026 版</span>
          </div>
          <ol className="duty-list">
            {rosterRules.map((r, i) => (
              <li key={r}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <p>{r}</p>
              </li>
            ))}
          </ol>
          <Note label="医师附注">
            <p>
              年度暴露上限是行政工具，不是医学安全阈值。我们不知道安全剂量。
              任何把这个数字当作“安全”的人，都应该被暂停进入。
            </p>
          </Note>
        </Reveal>

        <Reveal className="exposure-panel" delay={80}>
          <div className="panel-head">
            <b>年度累计暴露 / TEAM HOURS</b>
            <span>上限 300 h</span>
          </div>
          <div className="exposure-body">
            {exposureLedger.map((e) => (
              <div className={cn("exposure-row", e.hours > 300 && "is-over")} key={e.year}>
                <span className="mono">{e.year}</span>
                <div className="exposure-track">
                  <i style={{ width: `${(e.hours / max) * 100}%` }} />
                  <span style={{ left: `${(300 / max) * 100}%` }} aria-hidden="true" />
                </div>
                <b className="mono">{e.hours}</b>
                <small>{e.note}</small>
              </div>
            ))}
          </div>
          <div className="exposure-foot">
            <span className="mono">2022 年偏差：314 h</span>
            <p>
              一名夜班工程师连续三次申请延长进入，理由是“想确认它没有变暗”。心理评估后调离，未作纪律处分。
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal className="vacancy-band">
        <div className="vacancy-left">
          <span className="mono">POSITION P-07 / RETAINED VACANCY</span>
          <h3>空缺不是缺人，<br />是一个不再被重复的决定。</h3>
        </div>
        <div className="vacancy-right">
          <p>
            1991 年电梯事件之后，委员会保留了“夜班运输工程师”这一岗位与办公桌，却没有再安排任何人承担样本转运。
            桌面上现在放的是值班记录与一盒没有拆封的备用镜具。
          </p>
          <div className="vacancy-actions">
            <span className="mono">岗位状态：空缺</span>
            <span className="mono">保留至：编目结束</span>
          </div>
        </div>
      </Reveal>

      <div className="people-quotes">
        {witnesses.map((w) => (
          <Reveal className="people-quote" key={w.code}>
            <p>“{w.quote}”</p>
            <div>
              <span className="mono">{w.code}</span>
              <b>{w.role}</b>
            </div>
          </Reveal>
        ))}
        <Reveal className="people-quote is-contact" delay={80}>
          <div className="contact-head mono">
            <Icon name="shield" size={15} />
            值班表 / 本周
          </div>
          <div className="contact-rows">
            <div>
              <span>周一·周四</span>
              <b>P-02 / P-03</b>
            </div>
            <div>
              <span>周二·周五</span>
              <b>P-01 / P-04</b>
            </div>
            <div>
              <span>周三·周六</span>
              <b>P-03 / P-05</b>
            </div>
            <div>
              <span>周日</span>
              <b>远程 · 不进入</b>
            </div>
          </div>
          <div className="contact-note mono">心理与伦理官 P-06 不参加日常轮值，保留独立否决权。</div>
        </Reveal>
      </div>
    </section>
  );
}
