import { useState } from "react";
import { stats } from "../data/character";
import { Icon, Sigil } from "./Icon";
import { SectionHeading } from "./SectionHeading";

function Radar() {
  const [selected, setSelected] = useState<number | null>(null);
  const center = [120, 105];
  const radius = 70;
  const point = (index: number, r: number) => {
    const angle = -Math.PI / 2 + (index * Math.PI) / 3;
    return [center[0] + Math.cos(angle) * r, center[1] + Math.sin(angle) * r];
  };
  const polygon = (scale: number) =>
    stats.map((_, i) => point(i, radius * scale).join(",")).join(" ");
  return (
    <div className="radar">
      <svg
        viewBox="0 0 240 210"
        role="img"
        aria-label="六维命格：力量98，意志100，智识96，感知94，创造97，统御99"
      >
        <polygon
          points={polygon(1)}
          fill="#15181b"
          stroke="#343b3f"
          strokeWidth=".7"
        />
        <polygon
          points={polygon(0.75)}
          fill="none"
          stroke="#2a3034"
          strokeWidth=".7"
        />
        <polygon
          points={polygon(0.5)}
          fill="none"
          stroke="#2a3034"
          strokeWidth=".7"
        />
        <polygon
          points={polygon(0.25)}
          fill="none"
          stroke="#2a3034"
          strokeWidth=".7"
        />
        {stats.map((_, i) => (
          <line
            key={i}
            x1={center[0]}
            y1={center[1]}
            x2={point(i, radius)[0]}
            y2={point(i, radius)[1]}
            stroke="#30363b"
            strokeWidth=".7"
          />
        ))}
        <polygon
          points={stats
            .map((s, i) => point(i, (radius * s.value) / 100).join(","))
            .join(" ")}
          fill="#c2a16b28"
          stroke="#d4b374"
          strokeWidth="1.5"
        />
        {stats.map((s, i) => {
          const p = point(i, (radius * s.value) / 100);
          const label = point(i, radius + 23);
          return (
            <g
              key={s.label}
              onMouseEnter={() => setSelected(i)}
              onMouseLeave={() => setSelected(null)}
              onClick={() => setSelected(selected === i ? null : i)}
              className="radar-point"
            >
              <circle cx={p[0]} cy={p[1]} r="3" fill="#d4b374" />
              <text
                x={label[0]}
                y={label[1] + 4}
                textAnchor="middle"
                fill={selected === i ? "#e8c98c" : "#9ba1a7"}
                fontSize="11"
              >
                {s.label}
              </text>
            </g>
          );
        })}
        <text
          x="120"
          y="109"
          textAnchor="middle"
          fill="#e7d2a4"
          fontSize="22"
          fontFamily="Archive Serif, serif"
        >
          {selected === null ? "97" : stats[selected].value}
        </text>
      </svg>
      <div className="radar-caption">
        {selected === null
          ? "综合命格 · 设定参考值"
          : `${stats[selected].label} · ${stats[selected].value} / 100`}
      </div>
    </div>
  );
}

export function Overview() {
  return (
    <section id="overview" className="content-section overview-section">
      <SectionHeading number="01" title="角色总览" english="CHARACTER OVERVIEW">
        <span className="section-meta">
          <i />
          档案已解锁 · 完整设定
        </span>
      </SectionHeading>
      <div className="overview-grid">
        <article className="panel overview-card">
          <div className="panel-eyebrow">
            <Icon name="crown" size={18} />
            <span>命格核心</span>
            <span className="panel-index">I</span>
          </div>
          <h3>天赋为刃，道德为尺。</h3>
          <p>
            他生来便能看见世界的裂缝。天赋给予他高贵的起点，意志让他拒绝任何既定的归宿。
          </p>
          <p>
            他不是善人，也不是恶人。他是自己价值的创造者，也是自己选择的承担者。
          </p>
          <div className="inline-tags">
            <span>天生强者</span>
            <span>自定道德</span>
            <span>绝对主权</span>
          </div>
        </article>
        <article className="panel overview-card">
          <div className="panel-eyebrow">
            <Icon name="orbit" size={18} />
            <span>矛盾共生</span>
            <span className="panel-index">II</span>
          </div>
          <h3>不是一个人格，而是七种回响。</h3>
          <div className="duality">
            <span>自由</span>
            <i />
            <Icon name="sparkles" size={14} />
            <i />
            <span>统治</span>
          </div>
          <div className="duality">
            <span>理性</span>
            <i />
            <Icon name="flame" size={14} />
            <i />
            <span>疯狂</span>
          </div>
          <div className="duality">
            <span>温柔</span>
            <i />
            <Icon name="eclipse" size={14} />
            <i />
            <span>毁灭</span>
          </div>
          <p className="card-footnote">
            矛盾不是缺陷。它们是同一意志的不同面目。
          </p>
        </article>
        <article className="panel overview-card radar-card">
          <div className="panel-eyebrow">
            <Icon name="scan" size={18} />
            <span>六维命格</span>
            <span className="panel-index">III</span>
          </div>
          <Radar />
        </article>
      </div>
      <div className="character-strip">
        <div>
          <Icon name="user" size={17} />
          <span>身份</span>
          <strong>天外独一 · 无名之境</strong>
        </div>
        <div>
          <Icon name="sword" size={17} />
          <span>定位</span>
          <strong>规则破坏者 / 领域统御者</strong>
        </div>
        <div>
          <Icon name="gem" size={17} />
          <span>核心</span>
          <strong>选择、创造与代价</strong>
        </div>
        <Sigil size={28} />
      </div>
      <div className="dossier-grid">
        <article className="dossier-item">
          <h4>
            <Icon name="eye" size={15} />
            外貌基线
          </h4>
          <p>
            修长挺拔，银白长发，琥珀瞳孔。左颊有一道细金裂纹，情绪越强越明亮。常穿黑金长袍，行走时衣角不沾尘。
          </p>
        </article>
        <article className="dossier-item">
          <h4>
            <Icon name="compass" size={15} />
            性格与习惯
          </h4>
          <p>
            沉静、狂傲、敏感而不妥协。喜欢旧书、雨声与无人星空。愤怒时不会提高声音，反而更温柔；真正的危险，往往始于他的沉默。
          </p>
        </article>
        <article className="dossier-item">
          <h4>
            <Icon name="sword" size={15} />
            战斗方式
          </h4>
          <p>
            先观察，再等待，最后只出一剑。擅长拆解规则、控制局部领域与心理博弈。厌恶无意义的消耗，也不以数量判断胜负。
          </p>
        </article>
        <article className="dossier-item">
          <h4>
            <Icon name="waves" size={15} />
            声音与气质
          </h4>
          <p>
            低沉而清晰，语速缓慢，句尾不加威胁。笑声极少，却会为真正的美停下。越接近绝望，越认真地看待微小的事物。
          </p>
        </article>
        <article className="dossier-item">
          <h4>
            <Icon name="scale" size={15} />
            致命弱点
          </h4>
          <p>
            他无法轻易放下自己的承诺。被他认可的人一旦背叛，会令他的规则从内部崩塌；记忆负担越重，越容易混淆自我。
          </p>
        </article>
        <article className="dossier-item">
          <h4>
            <Icon name="sparkles" size={15} />
            渴望与底线
          </h4>
          <p>
            渴望创造一个不再需要神谕的世界。可以毁灭，却不随意毁灭；不接受未经选择的臣服，也不允许自己以“必然”为借口逃避代价。
          </p>
        </article>
      </div>
    </section>
  );
}
