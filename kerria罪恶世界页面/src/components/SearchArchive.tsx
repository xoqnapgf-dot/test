import { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Clock3, Search, X } from 'lucide-react';
import { paragraphs, paragraphSection, sections } from '../content';
import { readStored, writeStored } from '../utils/storage';
import { Modal } from './Modal';

function Highlight({ value, query }: { value: string; query: string }) {
  if (!query) return <>{value}</>;
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return <>{value.split(new RegExp(`(${escaped})`, 'gi')).map((part, i) => part.toLowerCase() === query.toLowerCase() ? <mark key={i}>{part}</mark> : part)}</>;
}

export function SearchArchive({ onClose, onNavigate }: { onClose: () => void; onNavigate: (id: string) => void }) {
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(() => {
    const stored = readStored<unknown>('searches', []);
    return Array.isArray(stored) ? stored.filter((v): v is string => typeof v === 'string').slice(0, 5) : [];
  });
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const normalized = query.trim().toLowerCase();
  const results = useMemo(() => paragraphs.filter(p => !normalized || p.text.toLowerCase().includes(normalized)), [normalized]);
  const visible = normalized ? results : results.filter(p => [1, 22, 27].includes(paragraphs.indexOf(p)));
  const select = (id: string) => {
    if (normalized) {
      const next = [normalized, ...recent.filter(item => item !== normalized)].slice(0, 5);
      writeStored('searches', next);
    }
    onNavigate(id);
  };
  const move = (direction: number) => {
    if (!visible.length) return;
    const next = (active + direction + visible.length) % visible.length;
    setActive(next);
    document.getElementById(`result-${visible[next].id}`)?.scrollIntoView({ block: 'nearest' });
  };
  return <Modal title="在档案中寻找一条线索" eyebrow="SEARCH THE ARCHIVE" onClose={onClose} className="search-modal">
    <div className="search-field flex items-center gap-3">
      <Search size={21} aria-hidden="true" />
      <input ref={input} autoFocus value={query} placeholder="搜索人物、地点或原文…" aria-label="搜索原文" role="combobox" aria-expanded="true" aria-controls="search-results" aria-activedescendant={visible.length ? `result-${visible[Math.min(active, visible.length - 1)].id}` : undefined}
        onChange={event => { setQuery(event.target.value); setActive(0); }} onKeyDown={event => {
          if (event.key === 'ArrowDown') { event.preventDefault(); move(1); }
          if (event.key === 'ArrowUp') { event.preventDefault(); move(-1); }
          if (event.key === 'Enter' && visible.length) { event.preventDefault(); select(visible[Math.min(active, visible.length - 1)].id); }
        }} />
      {query && <button className="icon-button" onClick={() => { setQuery(''); setActive(0); input.current?.focus(); }} aria-label="清空搜索"><X size={17} /></button>}
      <kbd className="hidden sm:block">ESC</kbd>
    </div>
    {!query && <div className="search-suggestions">
      <div className="flex flex-wrap items-center gap-2"><span className="muted text-xs">试试</span>{['十四岁', '售货机', '香樟', '二〇二六'].map(term => <button key={term} onClick={() => { setQuery(term); setActive(0); input.current?.focus(); }}>{term}<ArrowUpRight size={12} /></button>)}</div>
      {recent.length > 0 && <div className="recent-searches flex flex-wrap items-center gap-2"><Clock3 size={13} /><span>最近</span>{recent.map(term => <button key={term} onClick={() => { setQuery(term); setActive(0); }}>{term}</button>)}<button className="clear-recent" onClick={() => { setRecent([]); writeStored('searches', []); }}>清空</button></div>}
    </div>}
    <div className="search-result-label flex items-center justify-between"><span>{normalized ? `找到 ${results.length} 段原文` : '从这些线索开始'}</span><span>仅检索卷首与前两部分</span></div>
    <div id="search-results" className="search-results" role="listbox" aria-label="原文搜索结果">
      {visible.map((paragraph, i) => <button key={paragraph.id} id={`result-${paragraph.id}`} role="option" aria-selected={i === active} tabIndex={-1} className={`search-result ${i === Math.min(active, visible.length - 1) ? 'is-active' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => select(paragraph.id)}>
        <span className="result-section">{sections.find(section => section.id === paragraphSection(paragraphs.indexOf(paragraph)))?.title}</span>
        <span className="result-text"><Highlight value={paragraph.text} query={normalized} /></span>
        <ArrowUpRight size={17} className="result-arrow" />
      </button>)}
      {!visible.length && <div className="empty-search"><Search size={30} /><h3>暂未找到这条线索</h3><p>换一个关键词试试，或检索原文中的完整词语。</p><button className="text-link" onClick={() => { setQuery(''); input.current?.focus(); }}>查看线索建议 <ArrowUpRight size={14} /></button></div>}
    </div>
    <div className="search-help flex flex-wrap items-center justify-between gap-2"><span>↑ ↓ 选择 <span className="mx-2">·</span> Enter 定位原文</span><span>原文逐字检索 · 本地完成</span></div>
  </Modal>;
}
