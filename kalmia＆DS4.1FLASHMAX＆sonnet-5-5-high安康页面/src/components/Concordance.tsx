import { useMemo, useState } from 'react';
import { blocks } from '../data/book';
import { sectionOfBlock } from '../content/structure';
import { jumpToBlock } from '../hooks';
import { Hash, ArrowUpRight, Search } from './Icons';

const TERMS = [
  '个体主权', '互不侵犯', '契约互助', '自我所有权', '具体化谬误', '感受性', '首次占用', '自愿转移',
  '正当财产权', '间接心理侵犯', '矫正信托', '公共账本', '日落条款', '对等原则', '溯源追责',
  '积极权利', '社会契约论', '功利主义', '历史决定论', '集体意识', '声誉', '自愿联合体',
  '退出自由', '契约自由', '双轨制', 'UBG', '完整个体', '舆论', '熵增',
];

const TEXT = blocks.map((b, i) => ({
  i,
  t: b.seg.map((s) => s.t).join('').replace(/\*\*/g, ''),
}));

function buildEntries() {
  return TERMS.map((term) => {
    let count = 0;
    let first = -1;
    for (const x of TEXT) {
      let from = 0;
      for (;;) {
        const at = x.t.indexOf(term, from);
        if (at === -1) break;
        count++;
        if (first < 0) first = x.i;
        from = at + term.length;
      }
    }
    const sec = first >= 0 ? sectionOfBlock(first) : null;
    return { term, count, first, sec };
  }).filter((e) => e.count > 0).sort((a, b) => b.count - a.count);
}

export function Concordance() {
  const entries = useMemo(buildEntries, []);
  const [q, setQ] = useState('');
  const list = entries.filter((e) => !q || e.term.includes(q.trim()));
  const max = entries[0]?.count ?? 1;

  return (
    <section id="index" className="relative mx-auto max-w-[88rem] px-5 pb-24 pt-8 sm:px-8">
      <div className="rv mb-3 flex items-center gap-3">
        <span className="font-mono text-[0.66rem] tracking-[0.4em] text-gold">CONCORDANCE</span>
        <span className="h-px flex-1" style={{ background: 'var(--line)' }} />
      </div>
      <div className="rv mb-8 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2 className="font-serif text-2xl font-black tracking-[0.05em] sm:text-3xl">概念索引 · 字里行间的星丛</h2>
          <p className="mt-2 max-w-2xl font-sans text-[0.82rem] leading-relaxed text-mute">
            下列词频与出处由原著全文实时统计，点击任意条目即可跃迁至该概念首次出现的段落。数字是文本的呼吸，也是论证重心的注脚。
          </p>
        </div>
        <label className="flex items-center gap-2 border border-line bg-panel px-3 py-2" style={{ borderColor: 'var(--line)' }}>
          <Search size={14} className="text-gold" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="筛选概念"
            aria-label="筛选概念"
            className="w-32 bg-transparent font-sans text-[0.8rem] outline-none placeholder:text-faint sm:w-40"
            style={{ color: 'var(--ink)' }}
          />
        </label>
      </div>

      <div className="rv grid gap-x-10 gap-y-0 border-t sm:grid-cols-2 xl:grid-cols-3" style={{ borderColor: 'var(--line)' }}>
        {list.map((e) => (
          <button key={e.term} onClick={() => jumpToBlock(e.first)}
            className="concordance-row group flex items-center gap-3 border-b py-3 text-left transition-colors"
            style={{ borderColor: 'var(--line2)' }}>
            <span className="font-serif text-[0.95rem] font-bold tracking-[0.04em] transition-colors group-hover:text-gold">{e.term}</span>
            <span className="concordance-leader flex-1" aria-hidden />
            <span className="relative hidden h-1 w-14 flex-none overflow-hidden sm:block" style={{ background: 'var(--line2)' }} aria-hidden>
              <span className="absolute inset-y-0 left-0" style={{ width: `${Math.max(8, (e.count / max) * 100)}%`, background: 'linear-gradient(90deg,var(--gold),var(--seal))' }} />
            </span>
            <span className="w-9 flex-none text-right font-mono text-[0.76rem] tabular text-gold">{e.count}</span>
            <span className="hidden w-20 flex-none text-right font-mono text-[0.62rem] tracking-[0.08em] text-faint sm:block">
              {e.sec ? `${e.sec.no}` : '—'}
            </span>
            <ArrowUpRight size={12} className="flex-none text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold" />
          </button>
        ))}
        {!list.length && <div className="col-span-full py-10 text-center font-serif text-mute">索引中没有「{q}」——试试其他概念。</div>}
      </div>

      <div className="rv mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-sans text-[0.68rem] tracking-[0.1em] text-faint">
        <span className="flex items-center gap-1.5"><Hash size={12} className="text-gold" /> 共 {entries.length} 个概念 · {entries.reduce((s, e) => s + e.count, 0)} 次出现</span>
        <span>统计口径：原著 859 个段落 · 不含页面导读与信息图文字</span>
      </div>
    </section>
  );
}
