/**
 * 附论「个体主权的边界」— the single threshold the text defines:
 * 感受性的实际存在 divides 生物潜能 from 伦理主体.
 */
export function Threshold() {
  return (
    <div className="thresh">
      <style>{`
        .th-row{display:grid;grid-template-columns:1fr;gap:0;position:relative;margin:10px 0 0}
        @media(min-width:720px){.th-row{grid-template-columns:1fr auto 1fr;gap:0}}
        .th-seg{position:relative;padding:14px 16px 14px 22px}
        .th-seg::before{content:"";position:absolute;left:6px;top:0;bottom:0;width:0;border-left:1px dashed var(--slate-2)}
        .th-seg.b::before{border-left:2px solid var(--cinnabar)}
        @media(min-width:720px){
          .th-seg{padding:22px 14px 0 0}
          .th-seg::before{left:0;right:0;top:6px;bottom:auto;height:0;width:auto;border-left:0;border-top:1px dashed var(--slate-2)}
          .th-seg.b{padding-left:14px;padding-right:0}
          .th-seg.b::before{border-top:2px solid var(--cinnabar)}
        }
        .th-k{font-family:var(--f-mono);font-size:11px;letter-spacing:.24em;color:var(--slate)}
        .th-seg.b .th-k{color:var(--cinnabar)}
        .th-t{font-family:var(--f-head);font-size:1em;margin-top:4px}
        .th-d{font-size:.86em;color:var(--ink-3);line-height:1.7;margin-top:2px}
        .th-mid{position:relative;display:flex;align-items:flex-start;gap:12px;padding:14px 16px 14px 22px}
        .th-mid .pin{position:absolute;left:0;top:18px;width:13px;height:13px;border-radius:50%;background:var(--paper);border:2px solid var(--cinnabar)}
        .th-mid .pin::after{content:"";position:absolute;inset:3px;border-radius:50%;background:var(--cinnabar)}
        @media(min-width:720px){
          .th-mid{flex-direction:column;align-items:center;text-align:center;padding:0 10px;width:190px}
          .th-mid .pin{position:static;margin:0 0 8px}
        }
        .th-mid .th-t{color:var(--cinnabar)}
      `}</style>
      <div className="th-row">
        <div className="th-seg">
          <div className="th-k">前感受期</div>
          <div className="th-t">生物潜能</div>
          <div className="th-d">尚未发展出支持感受性的物理基础（功能性的神经系统）——关于其存续的决定，完全属于该女性本人。</div>
        </div>
        <div className="th-mid">
          <span className="pin" />
          <div>
            <div className="th-k">临界状态</div>
            <div className="th-t">感受性的实际存在</div>
            <div className="th-d">神经系统开始具备产生感受性的物理基础——进入伦理世界的唯一门票。</div>
          </div>
        </div>
        <div className="th-seg b">
          <div className="th-k">后感受期</div>
          <div className="th-t">伦理主体</div>
          <div className="th-d">独立的、虽然无助的、拥有最基本主权（免受伤害的权利）的个体；出生后由父母作为受托人行使监护。</div>
        </div>
      </div>
      <div className="cap">界线不由信仰划定，而由神经科学回答：“胎儿发育到哪一个阶段，其神经系统开始能够产生痛苦的感受？”</div>
    </div>
  );
}
