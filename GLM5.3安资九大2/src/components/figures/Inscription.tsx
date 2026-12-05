import { useState } from 'react';

const WORDS: [string, string][] = [
  ['Fugi', '我逃跑了'],
  ['tene', '抓住'],
  ['me', '我'],
  ['cum', '当……时'],
  ['revocaveris', '你把我送回'],
  ['me', '我'],
  ['d(omino)', '主人'],
  ['m(eo)', '我的'],
  ['Zonino', '佐尼努斯'],
  ['accipis', '你将得到'],
  ['solidum', '一枚金币'],
];

export default function Inscription() {
  const [sel, setSel] = useState<number | null>(0);
  const [all, setAll] = useState(false);
  const on = (i: number) => all || sel === i;
  return (
    <figure className="plate interactive">
      <div className="plate-head">
        <span className="ttl">铜牌上的话</span>
        <label className="switch">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} />
          <span>{all ? '全部释义：显示' : '点词看释义'}</span>
        </label>
      </div>
      <p className="inscription" lang="la">
        {WORDS.map(([w], i) => (
          <button
            key={i} type="button" className={'w' + (on(i) ? ' on' : '')}
            onClick={() => { setAll(false); setSel(i); }}
            onMouseEnter={() => { if (!all) setSel(i); }}
            aria-pressed={sel === i}
          >
            {w}{i < WORDS.length - 1 ? ' ' : ''}
          </button>
        ))}
      </p>
      <div className="gloss" aria-live="polite">
        {all
          ? WORDS.map(([w, g], i) => <span key={i} className="g lit">{w} · {g}</span>)
          : sel !== null ? <><span className="g lit">{WORDS[sel][0]} · {WORDS[sel][1]}</span><span style={{ color: 'var(--ink-3)' }}>——数一数里面有几个“我”。</span></> : null}
      </div>
      <figcaption className="plate-note">
        全句：我逃跑了；抓住我。把你把我送回我的主人佐尼努斯那里，你将得到一枚金币。铭文以佩戴者的第一人称说话，但话不是他说的。四世纪，铁环与铜牌，藏罗马国家博物馆戴克里先浴场馆。
      </figcaption>
    </figure>
  );
}
