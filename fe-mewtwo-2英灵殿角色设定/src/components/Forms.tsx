import { useCallback, useState } from "react";
import { forms } from "../data/character";
import { Icon } from "./Icon";
import { SectionHeading } from "./SectionHeading";
import { Modal } from "./Modal";

export function Forms({
  selected,
  onSelect,
  current,
  onSetCurrent,
}: {
  selected: number;
  onSelect: (index: number) => void;
  current: number;
  onSetCurrent: (index: number) => void;
}) {
  const [zoom, setZoom] = useState(false);
  const closeZoom = useCallback(() => setZoom(false), []);
  const form = forms[selected];
  return (
    <section id="forms" className="content-section">
      <SectionHeading
        number="03"
        title="七重形态"
        english="SEVEN MANIFESTATIONS"
        description="不是进化路线，而是同一意志的七种显现。"
      >
        <span className="section-meta">
          <Icon name="layers" size={15} />
          当前形态 · {forms[current].name}
        </span>
      </SectionHeading>
      <div className="forms-grid" role="tablist" aria-label="选择角色形态">
        {forms.map((f, i) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={selected === i}
            aria-controls="form-detail"
            onClick={() => onSelect(i)}
            className={`form-card ${selected === i ? "selected" : ""}`}
            style={{ "--form-color": f.color } as React.CSSProperties}
          >
            <img src={f.image} alt={`${f.name}形态立绘`} loading="lazy" />
            <div className="form-card-shade" />
            <span className="form-roman">{f.roman}</span>
            {current === i && (
              <span className="current-form-dot" title="当前形态" />
            )}
            <div className="form-card-label">
              <strong>{f.name}</strong>
              <span>{f.title}</span>
            </div>
            <div className="form-card-bottom">
              {selected === i ? (
                <>
                  <Icon name="check" size={13} />
                  已选择
                </>
              ) : (
                <>
                  查看形态
                  <Icon name="arrowUpRight" size={13} />
                </>
              )}
            </div>
          </button>
        ))}
      </div>
      <div className="form-detail panel" id="form-detail" role="tabpanel">
        <button
          className="form-detail-art"
          onClick={() => setZoom(true)}
          aria-label={`放大查看${form.name}立绘`}
        >
          <img src={form.image} alt={`${form.name}完整外观`} loading="lazy" />
          <span>
            <Icon name="scan" size={16} />
            查看立绘
          </span>
          <div className="form-art-index">FORM {form.roman} / 07</div>
        </button>
        <div className="form-detail-copy">
          <div className="form-detail-heading">
            <div>
              <span className="eyebrow">
                {form.roman} · {form.essence}
              </span>
              <h3>
                {form.name}
                <span>{form.title}</span>
              </h3>
            </div>
            <button
              className={`button button-small ${current === selected ? "button-equipped" : "button-outline"}`}
              onClick={() => onSetCurrent(selected)}
            >
              <Icon
                name={current === selected ? "check" : "layers"}
                size={15}
              />
              {current === selected ? "当前形态" : "设为当前形态"}
            </button>
          </div>
          <div className="form-detail-block">
            <h4>
              <Icon name="eye" size={15} />
              外观与气质
            </h4>
            <p>{form.appearance}</p>
          </div>
          <div className="form-detail-block">
            <h4>
              <Icon name="sparkles" size={15} />
              核心能力
            </h4>
            <p>{form.ability}</p>
          </div>
          <div className="form-detail-block cost">
            <h4>
              <Icon name="scale" size={15} />
              力量的代价
            </h4>
            <p>{form.cost}</p>
          </div>
          <blockquote>「{form.quote}」</blockquote>
        </div>
      </div>
      {zoom && (
        <Modal title={`${form.name} · ${form.title}`} onClose={closeZoom} wide>
          <img
            className="zoom-image"
            src={form.image}
            alt={`${form.name}形态原始立绘`}
          />
          <p className="modal-note">{form.appearance}</p>
        </Modal>
      )}
    </section>
  );
}
