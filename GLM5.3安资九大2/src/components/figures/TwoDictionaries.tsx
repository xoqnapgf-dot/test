import { useState } from 'react';

interface Row { act: string; desc: string; law: string; chip: string; crime: string }

const ROWS: Row[] = [
  { act: '税收', desc: '按你收入的一定比例拿走一部分钱，不交会被追责', law: '征税', chip: '经立法机关批准', crime: '抢劫' },
  { act: '通胀', desc: '多印钱，让你手里的钱能买到的变少，没有人来问你', law: '货币政策', chip: '由中央银行依法执行', crime: '盗窃' },
  { act: '选举', desc: '每隔几年在几个名字里勾一个，票由别人来数', law: '民主授权', chip: '按法定程序计票', crime: '诈骗' },
  { act: '管制', desc: '收钱、立规矩，说是为了保护你', law: '监管', chip: '依法律授权', crime: '勒索' },
  { act: '监禁', desc: '几个人把一个人带走，关进出不去的房间', law: '服刑', chip: '有逮捕证和判决', crime: '绑架' },
  { act: '死刑', desc: '有计划地杀死一个人，日期提前定好', law: '执行死刑', chip: '经法院判决', crime: '谋杀' },
  { act: '征兵', desc: '规定你的身体在一段时间里归谁使用', law: '服役', chip: '依征兵法', crime: '奴役' },
  { act: '国界', desc: '一圈栏杆把人群分开，进出要凭证', law: '边境管理', chip: '依移民法', crime: '圈养' },
  { act: '国籍', desc: '出生时就戴上、规定你属于哪里的身份', law: '公民身份', chip: '依国籍法', crime: '项圈' },
];

export default function TwoDictionaries() {
  const [struck, setStruck] = useState(true);
  return (
    <figure className="plate interactive wide">
      <div className="plate-head">
        <span className="ttl">两本词典</span>
        <label className="switch">
          <input type="checkbox" checked={struck} onChange={(e) => setStruck(e.target.checked)} aria-describedby="dict-hint" />
          <span id="dict-hint">{struck ? '限定词：已划掉' : '限定词：保留'}</span>
        </label>
      </div>
      <div className="dict-head" aria-hidden="true"><span>动作</span><span>白描</span><span>国家的词典</span><span>清单的词典</span></div>
      <div className="dict" aria-live="polite">
        {ROWS.map((r) => (
          <div className="dict-row" key={r.act}>
            <div className="act">{r.act}</div>
            <div className="desc">{r.desc}</div>
            <div className="law">
              <span className={'chip' + (struck ? ' struck' : '')}>{r.chip}</span>
              <span className={'name' + (struck ? ' muted' : '')}>{r.law}</span>
            </div>
            <div className="crime">
              {struck
                ? <span className="stamp on">{r.crime}</span>
                : <span className="stamp off">{r.crime}</span>}
            </div>
          </div>
        ))}
      </div>
      <figcaption className="plate-note">
        同一个动作，两本词典给两个名字。划掉那个限定词（“经立法机关批准”“有逮捕证和判决”……）之后，右边一列的词就成立了；保留它，右边一列只是比喻。整份清单的机关，就在这个开关上。
      </figcaption>
    </figure>
  );
}
