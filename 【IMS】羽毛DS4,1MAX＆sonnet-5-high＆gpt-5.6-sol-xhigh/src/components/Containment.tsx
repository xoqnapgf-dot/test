import { useId } from "react";
import { ChamberDiagram } from "./ChamberDiagram";
import { Icon } from "./Icons";
import { Corners, Dot, Figure, Meter, Note, Reveal, SectionHead, Tag } from "./Primitives";
import gogglesPlate from "@/assets/img/goggles.jpg";
import chamberPlate from "@/assets/img/chamber.jpg";
import {
  containmentSpecs,
  emergencySteps,
  entrySteps,
  meta,
  powerLines,
  type ChamberNode,
} from "@/data/dossier";
import {
  formatLux,
  type LightEvent,
  type LightReadout,
  type PowerLines,
} from "@/lib/light";
import { cn } from "@/utils/cn";

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function LuxGauge({ light }: { light: LightReadout }) {
  const cx = 155;
  const cy = 142;
  const r = 108;
  const start = polar(cx, cy, r, 180);
  const end = polar(cx, cy, r, 360);
  const pct = light.pct;
  const needleAngle = 180 + (pct / 100) * 180;
  const target = polar(cx, cy, r, 180 + 0.983 * 180);
  const threshold = polar(cx, cy, r, 180 + 0.208 * 180);
  const active = light.tone === "bad";
  return (
    <svg viewBox="0 0 310 182" className="lux-gauge" role="img" aria-label={`照度表，当前 ${formatLux(light.lux)} 勒克斯，${light.status}`}>
      <path
        d={`M${start.x} ${start.y}A${r} ${r} 0 0 1 ${end.x} ${end.y}`}
        fill="none"
        stroke="#d6d0c1"
        strokeWidth="1"
      />
      <path
        d={`M${start.x} ${start.y}A${r} ${r} 0 0 1 ${end.x} ${end.y}`}
        fill="none"
        stroke={active ? "var(--signal)" : "var(--ink)"}
        strokeWidth="2"
        strokeDasharray={`${(pct / 100) * Math.PI * r} ${Math.PI * r}`}
        pathLength={Math.PI * r}
        style={{ transition: "stroke-dasharray .6s var(--ease), stroke .3s" }}
      />
      {Array.from({ length: 25 }).map((_, i) => {
        const a = 180 + (i / 24) * 180;
        const p1 = polar(cx, cy, r + 1, a);
        const p2 = polar(cx, cy, r + (i % 6 === 0 ? 9 : 5), a);
        return <path key={i} d={`M${p1.x} ${p1.y}L${p2.x} ${p2.y}`} stroke="#b9b19f" strokeWidth={i % 6 === 0 ? 1 : 0.6} />;
      })}
      <circle cx={target.x} cy={target.y} r="2.6" fill="none" stroke="var(--ink)" strokeWidth="1" />
      <circle cx={threshold.x} cy={threshold.y} r="2.6" fill="var(--signal)" />
      <g style={{ transformOrigin: `${cx}px ${cy}px`, transform: `rotate(${needleAngle}deg)`, transition: "transform .6s var(--ease)" }}>
        <path d={`M${cx} ${cy}L${cx + r - 20} ${cy}`} stroke="#191913" strokeWidth="1.2" />
        <circle cx={cx + r - 20} cy={cy} r="2.2" fill="#191913" />
      </g>
      <circle cx={cx} cy={cy} r="5" fill="#fbfaf5" stroke="#191913" strokeWidth="1" />
      <circle cx={cx} cy={cy} r="1.6" fill="#191913" />
      <text x="30" y="172" className="svg-micro">0</text>
      <text x="113" y="172" className="svg-micro" fill="#b53f25">10 lx</text>
      <text x="271" y="172" className="svg-micro" textAnchor="end">120k</text>
      <text x={cx} y="86" textAnchor="middle" className="gauge-state" fill={active ? "var(--signal)" : "var(--ink)"}>
        {light.statusEn}
      </text>
      <text x={cx} y="105" textAnchor="middle" className="svg-micro">
        LOG SCALE · 对数刻度
      </text>
    </svg>
  );
}

function ConsoleSlider({
  baseLux,
  setBaseLux,
}: {
  baseLux: number;
  setBaseLux: (v: number) => void;
}) {
  const id = useId();
  const pct = Math.max(0, Math.min(100, (Math.log10(baseLux + 1) / Math.log10(120001)) * 100));
  const valueFromPct = (v: number) => (v <= 0 ? 0 : Math.round(Math.pow(10, (v / 100) * Math.log10(120001)) - 1));
  const presets = [
    { label: "额定", v: meta.nominalLux },
    { label: "维护", v: 12000 },
    { label: "临界", v: 9 },
    { label: "全暗", v: 0 },
  ];
  return (
    <div className="con-slider">
      <div className="con-label-row">
        <label htmlFor={id} className="con-label">
          主照明设定 / ARRAY OUTPUT
        </label>
        <span className="mono" style={{ fontSize: 8, color: "var(--muted)" }}>
          对数刻度
        </span>
      </div>
      <div className="con-slider-value">
        {formatLux(baseLux)} <small>lx（灯具输出）</small>
      </div>
      <input
        id={id}
        className="lux-range"
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={Number(pct.toFixed(1))}
        onChange={(e) => setBaseLux(valueFromPct(Number(e.target.value)))}
        aria-valuetext={`${formatLux(baseLux)} 勒克斯`}
      />
      <div className="con-scale" aria-hidden="true">
        <span>0</span>
        <span>10</span>
        <span>1k</span>
        <span>10k</span>
        <span>80k</span>
        <span>120k</span>
      </div>
      <div className="con-presets">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            className={cn("preset", baseLux === p.v && "is-active")}
            onClick={() => setBaseLux(p.v)}
          >
            <b>{p.v === 0 ? "0" : formatLux(p.v)}</b>
            <span>{p.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function LineSwitch({
  id,
  label,
  en,
  note,
  on,
  onToggle,
}: {
  id: string;
  label: string;
  en: string;
  note: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="line-row">
      <div className={cn("line-id", on && "on")}>{id}</div>
      <div className="line-txt">
        <div>
          <b>{label}</b>
          <span className="mono">{en}</span>
        </div>
        <p>{note}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={`${label} ${on ? "断开" : "接通"}`}
        className={cn("switch", on && "on")}
        onClick={onToggle}
      >
        <span />
        <em>{on ? "ON" : "OFF"}</em>
      </button>
    </div>
  );
}

export function Containment({
  light,
  baseLux,
  setBaseLux,
  lines,
  toggleLine,
  emergency,
  onToggleEmergency,
  events,
  onRestore,
  onShadow,
}: {
  light: LightReadout;
  baseLux: number;
  setBaseLux: (v: number) => void;
  lines: PowerLines;
  toggleLine: (id: keyof PowerLines) => void;
  emergency: boolean;
  onToggleEmergency: () => void;
  events: LightEvent[];
  onRestore: () => void;
  onShadow: () => void;
}) {
  const online = Number(lines.A) + Number(lines.B) + Number(lines.C);
  const isBad = light.tone === "bad";
  const stateNote = isBad
    ? "模拟照度已低于 10 lx。本模拟仅复现收容逻辑，不产生任何异常现象。"
    : light.tone === "warn"
      ? "照度低于维持目标，但仍在激活阈值之上。进入人员应暂停作业并复核阴影。"
      : "收容条件满足：照度高于维持目标，三路电源在线，未检测到可计阴影。";

  return (
    <section className="section content" id="containment" aria-labelledby="containment-title">
      <SectionHead
        num="02"
        eyebrow="INVERSE DARKROOM / ENGINEERING"
        title={
          <span id="containment-title">
            用光做墙，<br />
            用冗余买时间。
          </span>
        }
        sub="收容不是把样本关起来，而是把它周围每一处可能变暗的空间都提前点亮。以下是 SL-9 的工程结构、供电逻辑与人员防护。"
        aside={`${meta.targetLux / 1000}k`}
        asideLabel="TARGET LUX"
      />

      <div className="contain-intro">
        <Reveal>
          <p className="lead">
            反向暗室不是一间更亮的房间。它是一种把“不可见的缺席”变成可管理对象的工程方法。
          </p>
          <div className="prose stack-18" style={{ marginTop: 18 }}>
            <p>
              常规暗室用遮光材料阻断外部光线，保护对光敏感的样本。JCOA-044 完全相反：常规光线下它保持惰性，
              一旦环境照度低于 10 lx，并且附近存在可计阴影，它就会把暗域替换成没有方向、没有阴影的白。
              因此收容单元要切断的不是光，而是黑暗的连续性。
            </p>
            <p>
              这意味着一个看上去荒谬的结论：更换灯具时不能把灯关掉。每一次维护都必须在冗余光源覆盖下进行；
              每一块灯具、每一张纸、每一件工具，甚至站在房间里的人，都要被检查是否投下了一个新的“影子债”。
            </p>
            <p>
              本卷宗记录的不是一套完美的系统。它记录的是一群人承认自己不理解某个对象，却仍然每天把它留在光里。
            </p>
          </div>
        </Reveal>
        <Reveal className="contain-target" delay={80}>
          <div className="contain-target-top">
            <span className="mono">维持标准 / FLOOR</span>
            <Dot tone="ok" />
          </div>
          <div className="contain-big">
            {meta.targetLux.toLocaleString("en-US")}
            <small>lx</small>
          </div>
          <p>中心照度下限。低于此值仍可能惰性，但已进入“观察”状态，必须暂停一切进入作业。</p>
          <div className="contain-big-row">
            <span>当前模拟</span>
            <b>{formatLux(light.lux)} lx</b>
          </div>
          <Meter value={Math.min(light.lux, 100000)} max={100000} />
          <div className="contain-big-row">
            <span>激活阈值</span>
            <b>10 lx</b>
          </div>
          <Meter value={Math.min(light.lux, 100000)} max={100000} tone="signal" />
          <div className="contain-quote">
            “光照不是安全。光照只是我们目前唯一有效的围栏。”
            <span>— 附件 15，工程验收意见</span>
          </div>
        </Reveal>
      </div>

      <Reveal className="figure-wide">
        <Figure
          src={chamberPlate}
          alt="SL-9 地下收容单元实景：混凝土房间被高强度白光均匀照亮，中央是一个没有罩体的展台，远端有厚实的防爆门和配电柜。"
          plate="PLATE 044-C"
          title="收容单元 SL-9"
          meta="2024-09 / 无影维护后"
          aspect="16 / 8.4"
          caption="单元内部不使用任何可见阴影。照片经过压缩以抑制高光溢出，原始影像中不存在可分辨的暗角。"
        >
          <Corners />
        </Figure>
      </Reveal>

      <div className="section-minihead" style={{ marginTop: 50 }}>
        <span className="mono">02.R / SECTION</span>
        <h3>收容空间纵剖面</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          点击编号
        </span>
      </div>
      <ChamberDiagram />

      <div className="contain-data">
        <Reveal className="contain-spec-panel">
          <div className="panel-head">
            <b>工程参数 / DESIGN PARAMETERS</b>
            <span>未含临时改造</span>
          </div>
          <dl className="spec-list">
            {containmentSpecs.map((s) => (
              <div key={s.k}>
                <dt>{s.k}</dt>
                <dd>
                  <b>{s.v}</b>
                  <small>{s.n}</small>
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <Reveal className="contain-power" delay={90}>
          <div className="panel-head">
            <b>供电拓扑 / SUPPLY</b>
            <span>{online} / 3 ONLINE</span>
          </div>
          <div className="power-diagram" aria-hidden="true">
            <div className="power-source">
              <span>A</span>
              <b>电网</b>
              <small>34.5 kV</small>
            </div>
            <div className="power-source">
              <span>B</span>
              <b>飞轮</b>
              <small>30 min</small>
            </div>
            <div className="power-source">
              <span>C</span>
              <b>柴发</b>
              <small>96 h 燃料</small>
            </div>
            <div className="power-ats">ATS &lt; 18 ms</div>
            <div className="power-load">
              <Icon name="sun" size={18} />
              <b>32 × LED</b>
              <small>58.7 kW 稳态</small>
            </div>
          </div>
          <div className="power-rule">
            <span className="mono">关键约束</span>
            <p>
              全照度中断不得超过 30 分钟；低于 10 lx 的持续时间不得超过 40 秒。任何单一的电源、灯具、传感器或人为操作，
              都不得单独制造一条通往黑暗的路径。
            </p>
          </div>
          <div className="power-metrics">
            <div>
              <span>切换</span>
              <b>&lt; 18 ms</b>
            </div>
            <div>
              <span>应急</span>
              <b>72 h</b>
            </div>
            <div>
              <span>进入频次</span>
              <b>≤ 2 / 周</b>
            </div>
          </div>
          <div className="panel-foot mono">“三路独立”不是三根电缆，而是三种不同的失败方式被分开。</div>
        </Reveal>
      </div>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">02.S / SIMULATOR</span>
        <h3>光照控制台</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--signal)" }}>
          互动模拟 · 不会改变真实环境
        </span>
      </div>

      <Reveal className="console">
        <div className="console-head">
          <div className="console-head-left">
            <span className="mono console-live">
              <i aria-hidden="true" />
              SL-9 · LIGHTING CONSOLE
            </span>
            <b>非授权终端演示副本</b>
          </div>
          <div className="console-head-right mono">
            <span>MODE: TRAINING</span>
            <span>NO. JCOA-044</span>
          </div>
        </div>

        <div className="console-main">
          <div className="console-readout">
            <div className="console-readout-top">
              <span className="mono">中心照度 / CENTRAL LUX</span>
              <Tag tone={isBad ? "signal" : light.tone === "warn" ? "signal" : "green"}>
                {light.statusEn}
              </Tag>
            </div>
            <div className="console-big">
              {formatLux(light.lux)}
              <small>lx</small>
            </div>
            <div className="console-sub">{light.status} · 阈值 10 lx · 目标 80,000 lx</div>
            <LuxGauge light={light} />
            <div className={cn("console-alert", isBad && "is-bad", light.tone === "warn" && "is-warn")} role="status" aria-live="polite">
              <Icon name={isBad ? "alert" : light.tone === "warn" ? "alert" : "check"} size={14} />
              <p>{stateNote}</p>
            </div>
            <div className="console-radius">
              <span className="mono">估算白化半径</span>
              <b>{light.radius > 0 ? `${light.radius} m` : "—"}</b>
              <span className="mono">近似简化模型</span>
            </div>
          </div>

          <div className="console-controls">
            <div className="console-block">
              <div className="console-block-head">
                <b>01 / 照明输出</b>
                <span className="mono">DIMMER</span>
              </div>
              <ConsoleSlider baseLux={baseLux} setBaseLux={setBaseLux} />
            </div>

            <div className="console-block">
              <div className="console-block-head">
                <b>02 / 三路供电</b>
                <span className="mono">{online} ONLINE</span>
              </div>
              <div className="line-list">
                {powerLines.map((l) => (
                  <LineSwitch
                    key={l.id}
                    id={l.id}
                    label={l.label}
                    en={l.en}
                    note={l.note}
                    on={lines[l.id as keyof PowerLines]}
                    onToggle={() => toggleLine(l.id as keyof PowerLines)}
                  />
                ))}
                <div className="line-row emergency-row">
                  <div className={cn("line-id", emergency && "on")}>E</div>
                  <div className="line-txt">
                    <div>
                      <b>应急照明回路</b>
                      <span className="mono">EMERGENCY</span>
                    </div>
                    <p>4,000 lx，独立电池与导光条；72 小时自持</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={emergency}
                    aria-label={`应急照明 ${emergency ? "断开" : "接通"}`}
                    className={cn("switch", emergency && "on")}
                    onClick={onToggleEmergency}
                  >
                    <span />
                    <em>{emergency ? "ON" : "OFF"}</em>
                  </button>
                </div>
              </div>
            </div>

            <div className="console-actions">
              <button className="btn signal" type="button" onClick={onShadow}>
                <Icon name="alert" size={13} /> 模拟一次局部阴影
              </button>
              <button className="btn ghost" type="button" onClick={onRestore}>
                <Icon name="reset" size={13} /> 恢复全部系统
              </button>
            </div>

            <div className="console-log" aria-live="polite">
              <div className="console-block-head">
                <b>03 / 会话日志</b>
                <span className="mono">LOCAL ONLY</span>
              </div>
              <ol className="event-list">
                {events.slice(0, 6).map((ev) => (
                  <li key={ev.id} className={cn("event", `is-${ev.kind}`)}>
                    <span className="mono">{ev.time}</span>
                    <b>{ev.label}</b>
                    <span>{ev.detail}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        <div className="console-foot">
          <span>
            <Icon name="alert" size={11} /> 此控制台是网页内的行为模拟，不对应任何真实设备。
          </span>
          <span className="mono">JCOA-044 / TRAINING BUILD 2.6</span>
        </div>
      </Reveal>

      <div className="gear-grid">
        <Reveal>
          <Figure
            src={gogglesPlate}
            alt="MK-IV 偏光护目镜的档案照片：铝制镜框、深琥珀色偏光镜片、黑色橡胶密封圈与橄榄色织物头带，置于带厘米网格的象牙色纸上。"
            plate="PLATE 044-D"
            title="MK-IV 偏光护目镜"
            meta="发放编号 044-118"
            aspect="4 / 3"
            caption="镜片透光率 4.8%，侧向漏光上限 0.3%。每次进入前由第二人核对气密与编号；备用镜不由进入者本人携带。"
          />
        </Reveal>
        <Reveal className="gear-copy" delay={70}>
          <div className="mini-kicker mono">PERSONAL PROTECTION / MK-IV</div>
          <h3>眼睛是第一条防线，<br />也是最后一条。</h3>
          <p>
            MK-IV 不是太阳镜。它不把世界调暗，而是阻断那层“没有方向的白色”对视网膜的持续刺激。
            进入收容单元后，无论房间多亮，镜具不得摘下；如果需要擦拭，必须先撤离到光锁以外并结束本次进入。
          </p>
          <div className="gear-specs">
            <div>
              <span className="mono">镜片</span>
              <b>14 层二向色堆叠</b>
            </div>
            <div>
              <span className="mono">可见光透过</span>
              <b>4.8%</b>
            </div>
            <div>
              <span className="mono">侧漏光</span>
              <b>≤ 0.3%</b>
            </div>
            <div>
              <span className="mono">更换周期</span>
              <b>24 个月 / 事故后立即</b>
            </div>
          </div>
          <Note label="使用者提示">
            <p>
              镜片在 84,200 lx 下仍会让你感到不适。这不是故障。<b>不要为了看清而摘下它。</b>
              房间里的任何东西，都不值得用一次裸眼直视去换。
            </p>
          </Note>
        </Reveal>
      </div>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">02.P / PROTOCOL</span>
        <h3>进入与撤离</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          {entrySteps.length} STEPS + {emergencySteps.length} ACTIONS
        </span>
      </div>

      <div className="protocol-grid">
        <Reveal className="protocol-panel">
          <div className="panel-head">
            <b>进入程序 / ENTRY</b>
            <span>需两人以上</span>
          </div>
          <ol className="protocol-list">
            {entrySteps.map((s) => (
              <li key={s.n}>
                <span className="protocol-no mono">{s.n}</span>
                <div>
                  <h4>{s.t}</h4>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="emergency-panel" delay={80}>
          <div className="emergency-head">
            <div>
              <span className="mono">IF THE LIGHT FAILS</span>
              <h3>如果灯灭了</h3>
            </div>
            <Icon name="alert" size={24} />
          </div>
          <ol className="emergency-list">
            {emergencySteps.map((s, i) => (
              <li key={s.t}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <b>{s.t}</b>
                  <p>{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="emergency-motto">
            <span className="mono">{meta.mottoEn}</span>
            <b>{meta.motto}</b>
          </div>
          <div className="emergency-dissent">
            <span className="mono">存档异议 / P-06</span>
            <p>
              “先恢复光照，再处理人员”是工程上的正确顺序，也是一份我们必须承认其代价的文件。
              在任何真实事故中，这都会让人显得无情。请保留这条异议，不要让它变成一句口号。
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export type { ChamberNode };
