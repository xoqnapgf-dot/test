import { world } from "../data/lore";
import { Icon, Sigil } from "./Icon";
import { SectionHeading } from "./SectionHeading";

export function World() {
  return (
    <section id="world" className="content-section">
      <SectionHeading
        number="06"
        title="世界与敌我"
        english="A WORLD WITHOUT A CREATOR"
        description="世界没有唯一的主人。每一种秩序，都有它尚未被看见的裂缝。"
      />
      <div className="world-intro panel">
        <div className="world-emblem">
          <Sigil size={112} />
          <i />
          <i />
        </div>
        <div>
          <span className="eyebrow">THE WORLD OF MYRIAD FORMS</span>
          <h3>
            万象界<span>未完成的规则之地</span>
          </h3>
          <p>{world.description}</p>
        </div>
      </div>
      <div className="factions-grid">
        {world.factions.map((f, i) => (
          <article className="faction panel" key={f.name}>
            <div className="faction-heading">
              <Icon name={f.icon} size={26} />
              <span>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <h3>{f.name}</h3>
            <span className="faction-role">{f.role}</span>
            <p>{f.description}</p>
            <div className="faction-relation">
              <span>{f.stance}</span>
              <p>{f.relation}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="timeline">
        <div className="timeline-title">
          <Icon name="hourglass" size={18} />
          <h3>命途纪年</h3>
          <span>HIS STORY, STILL UNWRITTEN</span>
        </div>
        <div className="timeline-grid">
          {world.timeline.map((t, i) => (
            <article key={t.era}>
              <div className="timeline-dot">
                <span>{String(i + 1).padStart(2, "0")}</span>
              </div>
              <small>{t.era}</small>
              <h4>{t.title}</h4>
              <p>{t.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
