import { relics } from "../data/character";
import { Icon, Sigil } from "./Icon";
import { SectionHeading } from "./SectionHeading";

export function Relics({
  selected,
  onSelect,
  equipped,
  onEquip,
}: {
  selected: number;
  onSelect: (index: number) => void;
  equipped: string[];
  onEquip: (id: string) => void;
}) {
  const relic = relics[selected];
  const isEquipped = equipped.includes(relic.id);
  return (
    <section id="relics" className="content-section">
      <SectionHeading
        number="05"
        title="神兵与道具"
        english="RELICS OF THE UNBOUND"
        description="每一件器物，都保存着一次选择，也索取着一份代价。"
      >
        <span className="section-meta">
          <Icon name="shield" size={15} />
          携带 {equipped.length} / 3
        </span>
      </SectionHeading>
      <div className="relic-layout">
        <div className="relic-showcase panel">
          <div className="relic-showcase-top">
            <span className="eyebrow">{relic.type}</span>
            <span className="rarity">{relic.rarity}</span>
          </div>
          {relic.image ? (
            <img
              src={relic.image}
              alt="无终剑：黑曜石剑身，裂金纹路，碎冠剑柄"
              loading="lazy"
            />
          ) : (
            <div className="relic-symbol">
              <div className="relic-ring" />
              <div className="relic-ring second" />
              <Icon name={relic.icon} size={110} strokeWidth={0.8} />
              <span>{relic.name}</span>
            </div>
          )}
          <div className="relic-showcase-caption">
            <span>RELIC / {String(selected + 1).padStart(3, "0")}</span>
            <Sigil size={23} />
          </div>
        </div>
        <div className="relic-info">
          <div className="relic-title">
            <div>
              <span className="eyebrow">{relic.type}</span>
              <h3>{relic.name}</h3>
            </div>
            <button
              className={`button button-small ${isEquipped ? "button-equipped" : "button-gold"}`}
              onClick={() => onEquip(relic.id)}
            >
              <Icon name={isEquipped ? "check" : "sword"} size={15} />
              {isEquipped ? "已装备 · 卸下" : "装备道具"}
            </button>
          </div>
          <p className="relic-description">{relic.description}</p>
          <div className="relic-info-block">
            <h4>
              <Icon name="sparkles" size={16} />
              器物效果
            </h4>
            <p>{relic.effect}</p>
          </div>
          <div className="relic-info-block">
            <h4>
              <Icon name="scale" size={16} />
              使用代价
            </h4>
            <p>{relic.cost}</p>
          </div>
          <div className="relic-info-block">
            <h4>
              <Icon name="book" size={16} />
              来历
            </h4>
            <p>{relic.origin}</p>
          </div>
          <div className="relic-grid">
            {relics.map((r, i) => (
              <button
                key={r.id}
                className={`relic-item ${selected === i ? "selected" : ""}`}
                onClick={() => onSelect(i)}
                aria-label={`查看${r.name}`}
              >
                <Icon name={r.icon} size={25} />
                <span>{r.name}</span>
                {equipped.includes(r.id) && (
                  <i>
                    <Icon name="check" size={9} />
                  </i>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
