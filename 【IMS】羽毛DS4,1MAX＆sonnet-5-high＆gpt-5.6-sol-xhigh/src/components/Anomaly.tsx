import { useState } from "react";
import { Icon } from "./Icons";
import { Figure, Note, Reveal, SectionHead, Tag } from "./Primitives";
import fmriPlate from "@/assets/img/fmri.jpg";
import {
  activationTrials,
  effects,
  hypotheses,
  modelsNote,
  nomenclature,
  witnessFull,
  witnesses,
} from "@/data/dossier";
import { formatLux, luxToPct } from "@/lib/light";
import { cn } from "@/utils/cn";

const plotTrials = [
  { year: "1962", lux: 6, radius: 38, label: "BEDTIME", at: "top" },
  { year: "1974", lux: 0.4, radius: 0.9 },
  { year: "1976", lux: 7, radius: 0.001, label: "未激活", outlier: true },
  { year: "1991", lux: 1.2, radius: 12 },
  { year: "2003", lux: 8, radius: 27, label: "局部阴影", at: "right" },
  { year: "2014", lux: 0.8, radius: 31 },
  { year: "2025", lux: 8900, radius: 4.2, label: "平均 8.9k", at: "left" },
];

function ScatterChart() {
  const W = 560;
  const H = 292;
  const pad = { l: 52, r: 22, t: 30, b: 50 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const x = (lux: number) => pad.l + (luxToPct(lux) / 100) * innerW;
  const y = (radius: number) => pad.t + innerH - Math.sqrt(Math.max(0, radius) / 40) * innerH;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="scatter" role="img" aria-label="历史激活事件散点图：横轴为平均照度，纵轴为白化半径。1976 年事件是一个异常点，在低照度下未激活；2025 年事件在较高平均照度下因局部阴影激活。">
      <rect x={pad.l} y={pad.t} width={innerW} height={innerH} fill="none" stroke="#e2ddcf" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={pad.l}
          x2={pad.l + innerW}
          y1={pad.t + (i / 4) * innerH}
          y2={pad.t + (i / 4) * innerH}
          stroke="#e2ddcf"
          strokeDasharray="2 5"
        />
      ))}
      {[10, 1000, 80000].map((v) => (
        <g key={v}>
          <line
            x1={x(v)}
            x2={x(v)}
            y1={pad.t}
            y2={pad.t + innerH}
            stroke={v === 10 ? "var(--signal)" : "#e2ddcf"}
            strokeDasharray={v === 10 ? "3 4" : "2 5"}
          />
          <text x={x(v) + 4} y={pad.t + innerH + 15} className="svg-micro" fill={v === 10 ? "var(--signal)" : "#8f8b7c"}>
            {v === 80000 ? "80k" : formatLux(v)}
          </text>
        </g>
      ))}
      <text x={pad.l - 8} y={pad.t + 6} textAnchor="end" className="svg-micro">
        40 m
      </text>
      <text x={pad.l - 8} y={pad.t + innerH + 2} textAnchor="end" className="svg-micro">
        0
      </text>
      <text x={pad.l - 34} y={pad.t + innerH / 2} transform={`rotate(-90 ${pad.l - 34} ${pad.t + innerH / 2})`} textAnchor="middle" className="svg-micro">
        白化半径 / BLOOM RADIUS
      </text>
      <text x={pad.l + innerW / 2} y={H - 8} textAnchor="middle" className="svg-micro">
        平均环境照度（lx，对数刻度）
      </text>
      {plotTrials.map((t) => (
        <g key={t.year}>
          <circle
            cx={x(t.lux)}
            cy={y(t.radius)}
            r={t.outlier ? 6 : 5}
            fill={t.outlier ? "#f3f0e7" : "var(--ink)"}
            stroke={t.outlier ? "var(--signal)" : "var(--ink)"}
            strokeWidth={t.outlier ? 1.6 : 1}
          />
          {t.outlier ? (
            <circle cx={x(t.lux)} cy={y(t.radius)} r="11" fill="none" stroke="var(--signal)" strokeDasharray="2 3" />
          ) : null}
          <text
            x={x(t.lux) + (t.at === "left" ? -9 : 9)}
            y={y(t.radius) + (t.at === "top" ? -12 : t.at === "right" ? 4 : t.at === "left" ? 4 : -9)}
            textAnchor={t.at === "left" ? "end" : "start"}
            className="svg-micro"
            fill={t.outlier ? "var(--signal)" : "#33332a"}
          >
            {t.year}
          </text>
          {t.label ? (
            <text
              x={x(t.lux) + (t.at === "left" ? -9 : 9)}
              y={y(t.radius) + (t.at === "top" ? -3 : t.at === "right" ? 15 : t.at === "left" ? 15 : 2)}
              textAnchor={t.at === "left" ? "end" : "start"}
              className="svg-micro"
              fill="#8f8b7c"
            >
              {t.label}
            </text>
          ) : null}
        </g>
      ))}
      <path
        d={`M${x(7) - 3} ${y(0.001) - 7} C ${x(7) + 14} ${y(0.001) - 70}, ${x(7) + 18} ${y(0.001) - 118}, ${x(7) + 40} ${y(0.001) - 134}`}
        fill="none"
        stroke="var(--signal)"
        strokeWidth="0.7"
        strokeDasharray="1.5 2.5"
      />
      <text x={x(7) + 44} y={y(0.001) - 138} className="svg-micro" fill="#b53f25">
        <tspan x={x(7) + 44} dy="0">1976：均匀 7 lx</tspan>
        <tspan x={x(7) + 44} dy="9">300 秒，无反应</tspan>
      </text>
      <text x={x(8900) - 9} y={y(4.2) - 22} textAnchor="end" className="svg-micro" fill="#8f8b7c">
        2025：平均照度很高，但存在局部暗域
      </text>
    </svg>
  );
}

function WitnessReader() {
  const [active, setActive] = useState(0);
  const w = witnessFull[active];
  return (
    <div className="witness-reader">
      <div className="witness-tabs" role="tablist" aria-label="选择受访者转写">
        {witnessFull.map((item, i) => (
          <button
            key={item.code}
            type="button"
            role="tab"
            id={`wtab-${item.code}`}
            aria-selected={active === i}
            aria-controls="witness-panel"
            className={cn("witness-tab", active === i && "is-active")}
            onClick={() => setActive(i)}
          >
            <span className="mono">{item.code}</span>
            <span>{witnesses[i]?.role.split(" · ")[0]}</span>
          </button>
        ))}
      </div>
      <div className="witness-panel" id="witness-panel" role="tabpanel" aria-labelledby={`wtab-${w.code}`}>
        <div className="witness-panel-head">
          <div>
            <span className="mono">{w.code} / 转写副本</span>
            <p>{w.meta}</p>
          </div>
          <Icon name="volume" size={17} />
        </div>
        <ol className="transcript">
          {w.lines.map((line, i) => (
            <li key={i}>
              <span className="mono">{String(i + 1).padStart(2, "0")}</span>
              <p className={line.startsWith("（") ? "stage" : ""}>{line}</p>
            </li>
          ))}
        </ol>
        <div className="witness-panel-foot mono">
          <span>转录已脱敏</span>
          <span>不得作为临床证据引用</span>
          <span>JCOA / ORAL HISTORY</span>
        </div>
      </div>
    </div>
  );
}

export function Anomaly() {
  return (
    <section className="section content" id="anomaly" aria-labelledby="anomaly-title">
      <SectionHead
        num="03"
        eyebrow="BEHAVIOUR / UNRESOLVED"
        title={
          <span id="anomaly-title">
            它不是发光。<br />
            它是在偿还黑暗。
          </span>
        }
        sub="当黑暗被当作燃料，白光就不再是照明。以下记录来自 8 次受监测的暗场事件（其中 6 次发生白偿、2 次异常未激活）、3 种互相矛盾的模型，以及 3 段不愿意被再次播放的访谈。"
        aside="3"
        asideLabel="OPEN CONTRADICTIONS"
      />

      <div className="anomaly-top">
        <Reveal>
          <p className="lead">
            项目在静置态不辐射、不发热、不产生可测粒子。它唯一稳定的行为，是在其附近的照明缺失时，把缺失本身替换成白色。
          </p>
          <div className="prose stack-18" style={{ marginTop: 18 }}>
            <p>
              这种反应在档案中被称为“白偿”。它不是一次发光事件：没有方向，没有光源，没有可以被遮挡的投影。
              在事件中，房间的所有表面同时属于亮部；人转身、闭眼、换一台相机，白色都不会消失。
            </p>
            <p>
              影响范围在历史记录中从 0.9 米到约 38 米不等。1962 年以前使用“半径”这个词，是因为当时的人仍然把它想象成一种从样本发出的东西。
              现在我们知道这不够准确：边界常常在一堵墙、一块地板或一条走廊处突然停止，像一条被划定的界线。
            </p>
            <p>
              最令人不安的不是它的烈度，而是它的条件性。同样的黑暗，有时会引发反应，有时不会。
              委员会花了十四年才勉强接受：决定它是否“燃烧”的，可能不是一个亮度数值，而是黑暗中是否存在一个可以被闭合的几何形状。
            </p>
          </div>
          <div className="anomaly-facts">
            <div>
              <span className="mono">触发阈值</span>
              <b>&lt; 10 lx</b>
              <small>但非充分条件</small>
            </div>
            <div>
              <span className="mono">反应延迟</span>
              <b>0.04–0.3 s</b>
              <small>历史观测中位值</small>
            </div>
            <div>
              <span className="mono">热输出</span>
              <b>未测到</b>
              <small>与本底不可区分</small>
            </div>
            <div>
              <span className="mono">质量变化</span>
              <b>&lt; 0.1%</b>
              <small>低于仪器分辨率</small>
            </div>
          </div>
        </Reveal>

        <Reveal className="inverse-def" delay={80}>
          <div className="inverse-def-head">
            <span className="mono">DEFINITION / 非正式</span>
            <Tag tone="signal">影债</Tag>
          </div>
          <h3>影子不是空的。</h3>
          <p>
            在收容区，一道阴影不只是一块较暗的区域。它是样本附近一个“可被闭合”的光缺席体积。
            现场把它粗略折算成<span className="term-strong">阴影积分</span>：面积 × 深度 × 与样本的距离权重。
          </p>
          <p>
            这个量没有物理单位，也没有经过验证。但它解释了一个工程师不愿承认的事实：把平均照度提高到 84,000 lx，
            并不会让每个角落都变得一样安全。
          </p>
          <div className="inverse-diagram" aria-hidden="true">
            <div className="id-room">
              <span className="id-lamp" />
              <span className="id-lamp" />
              <span className="id-lamp" />
              <span className="id-object" />
              <span className="id-shadow" />
              <span className="id-label mono">单点阴影 = 影债 +1</span>
            </div>
            <div className="id-note">
              <span className="mono">并非能量单位</span>
              <span className="mono">仅用于维护排序</span>
            </div>
          </div>
          <div className="inverse-foot">
            <Icon name="alert" size={13} />
            <span>一个 2 mm 的指示灯阴影，足以成为整个走廊的触发区域。</span>
          </div>
        </Reveal>
      </div>

      <Reveal className="nomenclature">
        <div className="nomenclature-intro">
          <span className="mono">03.NM / NOMENCLATURE</span>
          <h3>名字的沿革，也是误解的沿革。</h3>
          <p>
            委员会曾经把它叫作“光子置换”和“暗物质湮灭”。这两个名字听起来精确，却没有一项对应的粒子、能谱或守恒量。
            现行名称“白偿”只描述记录到的结果，不假装知道原因。
          </p>
        </div>
        <ol className="nomenclature-line">
          {nomenclature.map((item, i) => (
            <li key={item.year} className={i === nomenclature.length - 1 ? "is-current" : undefined}>
              <div className="nom-marker" aria-hidden="true"><i /></div>
              <span className="mono nom-year">{item.year}</span>
              <b>{item.term}</b>
              <span className="mono nom-en">{item.en}</span>
              <small>{item.note}</small>
              <em>{item.status}</em>
            </li>
          ))}
        </ol>
      </Reveal>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">03.E / EVIDENCE</span>
        <h3>八次受监测的暗场事件</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          1962—2026 · 6 次白偿 / 2 次未激活
        </span>
      </div>

      <Reveal className="evidence-grid">
        <div className="chart-panel">
          <div className="panel-head">
            <b>激活事件 / 平均照度 vs 白化半径</b>
            <span>观测值 · 非拟合</span>
          </div>
          <ScatterChart />
          <p className="chart-caption">
            横轴为事件发生时的平均照度，纵轴为白化半径。1976 年的空心点是唯一一次在阈值以下却完全未激活的记录；
            2025 年的点在右侧高处，平均照度充足，但一块坠落的灯板造成了局部阴影。
          </p>
        </div>
        <div className="trials-panel">
          <div className="panel-head">
            <b>历史事件表 / TRIALS</b>
            <span>8 条记录</span>
          </div>
          <div className="trials-wrap">
            <table className="trials-table">
              <thead>
                <tr>
                  <th>日期</th>
                  <th>照度</th>
                  <th>延迟</th>
                  <th>半径</th>
                  <th>备注</th>
                </tr>
              </thead>
              <tbody>
                {activationTrials.map((t) => (
                  <tr key={t.date} className={t.date === "1976-02-09" ? "is-outlier" : undefined}>
                    <td className="mono">{t.date}</td>
                    <td>{t.lux}</td>
                    <td>{t.delay}</td>
                    <td>{t.radius}</td>
                    <td>{t.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="trials-note">
            <Icon name="alert" size={12} />
            <p>{modelsNote}</p>
          </div>
        </div>
      </Reveal>

      <Reveal className="paradox">
        <div className="paradox-left">
          <span className="mono">CASE FILE / 1976</span>
          <h3>最黑的那一晚，<br />它没有醒。</h3>
          <p>
            1976 年 2 月 9 日，研究组把房间的平均照度降到 7 lx，持续 300 秒。没有遮光布，没有封闭暗域，
            只有均匀、平坦、覆盖整个房间的暗。样本保持惰性。
          </p>
          <p>
            随后，一把折叠椅被放进了房间。它在展台上投下了一个手掌大的影子。0.3 秒后，白偿发生。
            平均照度几乎不变。
          </p>
          <div className="paradox-result">
            <span className="mono">结论</span>
            <b>不是“够不够暗”，而是“暗得够不够封闭”。</b>
          </div>
        </div>
        <div className="paradox-figure">
          <div className="para-demo">
            <div className="para-stage">
              <span className="para-lamp a" />
              <span className="para-lamp b" />
              <span className="para-floor" />
              <span className="para-haze" />
              <span className="para-spec" />
            </div>
            <div className="para-label">
              <b>均匀暗场</b>
              <span className="mono">7 lx / 300 s / 无反应</span>
            </div>
          </div>
          <div className="para-demo is-active">
            <div className="para-stage">
              <span className="para-lamp a" />
              <span className="para-lamp b" />
              <span className="para-floor" />
              <span className="para-chair" />
              <span className="para-shadow" />
              <span className="para-spec" />
            </div>
            <div className="para-label">
              <b>一个封闭阴影</b>
              <span className="mono">7 lx / 0.3 s / 白偿</span>
            </div>
          </div>
        </div>
      </Reveal>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">03.H / HYPOTHESES</span>
        <h3>三种解释，没有胜者</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          CONFIDENCE %
        </span>
      </div>

      <div className="hypo-grid">
        {hypotheses.map((h, i) => (
          <Reveal key={h.id} className={cn("hypo", h.id === "H-0" && "is-meta")} delay={i * 65}>
            <div className="hypo-head">
              <span className="mono">{h.id}</span>
              <Tag tone={h.id === "H-0" ? "dark" : undefined}>{h.id === "H-0" ? "正式立场" : "竞争模型"}</Tag>
            </div>
            <h3>{h.title}</h3>
            <div className="hypo-en">{h.en}</div>
            <div className="hypo-confline">
              <span className="mono">置信度</span>
              <div className="hypo-bar" aria-hidden="true">
                <i style={{ width: `${h.confidence}%` }} />
              </div>
              <b className="mono">{h.confidence}%</b>
            </div>
            <p className="hypo-claim">{h.claim}</p>
            <details className="hypo-details">
              <summary>
                <span>证据与反证</span>
                <Icon name="chevron" size={13} />
              </summary>
              <div className="hypo-lists">
                <div>
                  <span className="mono">支持 / FOR</span>
                  <ul>
                    {h.evidence.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="mono disagree">反证 / AGAINST</span>
                  <ul>
                    {h.against.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </details>
          </Reveal>
        ))}
      </div>

      <Reveal className="official-position">
        <div>
          <span className="mono">COMMISSION POSITION / 2026</span>
          <blockquote>
            “我们不知道它是什么。我们只知道，在它周围制造黑暗的人，必须先证明自己有理由。”
          </blockquote>
        </div>
        <div className="position-stat">
          <span className="mono">未解释的记录</span>
          <b>29</b>
          <span className="mono">其中被正式复现</span>
          <b>0</b>
        </div>
      </Reveal>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">03.W / TESTIMONY</span>
        <h3>他们看见的秩序</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--signal)" }}>
          含敏感内容
        </span>
      </div>

      <div className="witness-grid">
        <WitnessReader />
        <Reveal className="witness-side" delay={70}>
          <div className="witness-headline">
            <Icon name="eye" size={18} />
            <span className="mono">访谈语气分析 / LINGUISTIC REVIEW</span>
          </div>
          <p className="lead">
            三份转写里，出现频率最高的词不是“亮”，而是“没有地方可以躲”。
          </p>
          <p>
            心理团队注意到一个反复出现的结构：受访者先描述光的外观，随后停止描述，转而描述一种被安排、被观看的状态。
            这种叙述不随暴露剂量线性增加，也不在所有人员身上出现。
          </p>
          <div className="witness-tags">
            <span>“秩序” × 17</span>
            <span>“被看见” × 11</span>
            <span>“没有影子” × 9</span>
            <span>“干净” × 4</span>
          </div>
          <Note label="方法说明">
            <p>
              以上访谈属于服务评估与口述史，不是实验数据。受访者均为成年志愿者，已脱敏；编号为原始录音档案号，并非连续序号。
              对“秩序”的描述不能用于诊断，也不能外推为项目对人的普遍作用。
            </p>
          </Note>
          <div className="witness-mini">
            {witnesses.map((w) => (
              <blockquote key={w.code}>
                <p>“{w.quote}”</p>
                <span className="mono">
                  {w.code} · {w.role}
                </span>
              </blockquote>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">03.N / HUMAN EFFECTS</span>
        <h3>不是辐射，也不是幻觉</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          2023 / n = 11
        </span>
      </div>

      <div className="effects-grid">
        <Reveal>
          <Figure
            src={fmriPlate}
            alt="四幅灰阶脑部 MRI 影像置于灯箱上，包括轴位与矢状位；有一角微微卷起。"
            plate="PLATE 044-E"
            title="随访影像 / 组间比较"
            meta="2023-11 / 已匿名"
            aspect="4 / 3"
            caption="11 名高累计暴露者与 11 名匹配对照。影像只显示相关性，不显示因果关系。研究未获得伦理许可进行主动暴露。"
          >
            <span className="plate-label" style={{ top: "auto", bottom: 8, left: 8 }}>
              AMYGDALA / ROI
            </span>
          </Figure>
        </Reveal>
        <Reveal className="effects-copy" delay={80}>
          <div className="effects-table">
            {effects.map((e) => (
              <div className="effect-row" key={e.band}>
                <div className="effect-band mono">{e.band}</div>
                <div className="effect-body">
                  <div className="effect-title">
                    <b>{e.title}</b>
                    <Tag tone={e.conf === "不可外推" || e.conf === "机制不明" ? "signal" : "green"}>{e.conf}</Tag>
                  </div>
                  <p>{e.obs}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="effects-bottom">
            <div>
              <span className="mono">正式结论</span>
              <p>
                “长期处于激活态光芒下与杏仁核体积改变存在统计学关联。”
                <b> 这不是“光照导致萎缩”的证明。</b>
                样本小、暴露史无法精确重建、睡眠与轮班均为混杂因素。研究结论不支持在正式语境中作因果引用。
              </p>
            </div>
            <div className="effects-quote">
              “我们终于知道该问什么：不是‘它有多亮’，而是‘谁在没有影子的时候仍继续看着它’。”
              <span className="mono">— 附件 12 / 伦理审查</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
