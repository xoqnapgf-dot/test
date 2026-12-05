import { useCallback, useEffect, useRef, useState } from "react";
import { skills, type Skill } from "../data/character";
import { Icon } from "./Icon";
import { SectionHeading } from "./SectionHeading";
import { Modal } from "./Modal";

const filters = ["全部", "主动", "被动", "终极"] as const;

function SkillDetail({
  skill,
  onClose,
}: {
  skill: Skill;
  onClose: () => void;
}) {
  const [energy, setEnergy] = useState(100);
  const [casting, setCasting] = useState(false);
  const [count, setCount] = useState(0);
  const [log, setLog] = useState("演算已就绪。释放神通，观察规则的变化。");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const cost = skill.type === "终极" ? 100 : parseInt(skill.cost) || 0;
  const cast = () => {
    if (casting) return;
    if (energy < cost) {
      setLog("意志不足。请恢复意志后再次演算。");
      return;
    }
    setCasting(true);
    setEnergy((e) => e - cost);
    setCount((c) => c + 1);
    setLog(
      `${skill.name}已生效。${skill.type === "被动" ? "常驻效果已触发。" : skill.type === "终极" ? "世界规则已进入重写状态。" : "目标规则已被识别并改变。"}`,
    );
    timer.current = setTimeout(() => setCasting(false), 1400);
  };
  return (
    <Modal title={skill.name} onClose={onClose} wide>
      <div className="skill-modal-meta">
        <span className="tag">{skill.type}</span>
        <span>{skill.english}</span>
      </div>
      <p className="skill-modal-description">{skill.detail}</p>
      <div className="skill-facts">
        <div>
          <span>意志消耗</span>
          <strong>{skill.cost}</strong>
        </div>
        <div>
          <span>冷却时间</span>
          <strong>{skill.cooldown}</strong>
        </div>
        <div>
          <span>作用范围</span>
          <strong>{skill.range}</strong>
        </div>
      </div>
      <div className="synergy">
        <Icon name="gitbranch" size={19} />
        <div>
          <strong>技能联动</strong>
          <p>{skill.synergy}</p>
        </div>
      </div>
      <div className="skill-demo">
        <div className={`skill-orbit ${casting ? "casting" : ""}`}>
          <i />
          <i />
          <i />
          <Icon name={skill.icon} size={35} />
        </div>
        <div className="skill-demo-info">
          <div>
            <span>意志储备</span>
            <strong>
              {energy}
              <small> / 100</small>
            </strong>
          </div>
          <div className="progress-track">
            <i style={{ width: `${energy}%` }} />
          </div>
          <p aria-live="polite">{log}</p>
          <div className="skill-demo-actions">
            <button
              className="button button-gold button-small"
              onClick={cast}
              disabled={casting || energy < cost}
            >
              <Icon name="play" size={14} />
              {casting
                ? "演算中…"
                : skill.type === "被动"
                  ? "演示被动"
                  : "释放神通"}
            </button>
            <button
              className="icon-button"
              onClick={() => {
                setEnergy(100);
                setCount(0);
                setLog("意志已恢复，演算已重置。");
              }}
              aria-label="恢复意志并重置演算"
            >
              <Icon name="reset" size={17} />
            </button>
            <small>已释放 {count} 次</small>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function Abilities({
  selectedSkill,
  onSelectSkill,
}: {
  selectedSkill: string | null;
  onSelectSkill: (id: string | null) => void;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("全部");
  const close = useCallback(() => onSelectSkill(null), [onSelectSkill]);
  const skill = skills.find((s) => s.id === selectedSkill);
  const visible = skills.filter((s) => filter === "全部" || s.type === filter);
  return (
    <section id="abilities" className="content-section">
      <SectionHeading
        number="04"
        title="神通与技能"
        english="POWERS & ABILITIES"
        description="力量有边界，选择有代价。每一种神通，都与他的意志相连。"
      >
        <div className="filter-tabs" role="group" aria-label="技能类型筛选">
          {filters.map((f) => (
            <button
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
            >
              {f}
              <span>
                {f === "全部"
                  ? skills.length
                  : skills.filter((s) => s.type === f).length}
              </span>
            </button>
          ))}
        </div>
      </SectionHeading>
      <div className="skills-grid">
        {visible.map((s, i) => (
          <button
            className={`skill-card panel ${s.type === "终极" ? "ultimate" : ""}`}
            key={s.id}
            onClick={() => onSelectSkill(s.id)}
          >
            <div className="skill-card-top">
              <div className="skill-icon">
                <Icon name={s.icon} size={25} />
              </div>
              <span
                className={`skill-type ${s.type === "终极" ? "ultimate" : ""}`}
              >
                {s.type}
              </span>
            </div>
            <h3>{s.name}</h3>
            <span className="skill-english">{s.english}</span>
            <p>{s.description}</p>
            <div className="skill-card-bottom">
              <span>
                {s.tags.slice(0, 2).map((t) => (
                  <i key={t}>{t}</i>
                ))}
              </span>
              <Icon name="arrowUpRight" size={17} />
            </div>
            <span className="skill-card-index">
              {String(i + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>
      <div className="section-note">
        <Icon name="gitbranch" size={16} />
        <span>
          形态切换可保留上一形态 10%
          的核心属性，最多叠加三层。所有技能均可在详情中演算。
        </span>
      </div>
      {skill && <SkillDetail key={skill.id} skill={skill} onClose={close} />}
    </section>
  );
}
