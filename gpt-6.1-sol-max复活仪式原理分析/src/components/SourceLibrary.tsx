import { useContext, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, ExternalLink, Search, X } from 'lucide-react';
import { sources, type Source } from '../data/research';
import { Modal, ReadingContext } from './Shared';

export function SourceDialog({ source, onClose }: { source: Source; onClose: () => void }) {
  const category = source.category === 'study' ? '实证研究' : source.category === 'philosophy' ? '哲学讨论' : '综述与指南';
  return <Modal title={source.label} eyebrow={`REFERENCE ${String(source.id).padStart(2, '0')} / ${category}`} onClose={onClose} className="source-dialog"><h3 className="source-full-title">{source.title}</h3><p className="source-meta">{source.authors}<br />{source.journal} · {source.year}</p>{source.doi && <p className="source-doi">DOI: {source.doi}</p>}<div className="source-abstract"><h4>研究或资料说明</h4><p>{source.summary}</p><h4>它支持什么</h4><p>{source.finding}</p><h4>它没有证明什么</h4><p>{source.limit}</p></div><div className="source-dialog-footer"><a className="primary-button" href={source.url} target="_blank" rel="noopener noreferrer">打开完整原文<ExternalLink size={15} /></a><span>外部文献需要联网<br />本页分析可离线阅读</span></div></Modal>;
}

export default function SourceLibrary() {
  const { openSource } = useContext(ReadingContext);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const filtered = useMemo(() => sources.filter((source) => (category === 'all' || category === source.category) && `${source.title} ${source.label} ${source.authors} ${source.year} ${source.keywords} ${source.summary} ${source.doi ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())), [category, query]);

  return <div className="source-library"><div className="source-tools"><div className="source-filters" aria-label="按资料类别筛选">{[['all', '全部资料'], ['study', '实证研究'], ['review', '综述与指南'], ['philosophy', '哲学讨论']].map(([value, label]) => <button type="button" key={value} aria-pressed={category === value} className={category === value ? 'active' : ''} onClick={() => setCategory(value)}>{label}<span>{value === 'all' ? sources.length : sources.filter((source) => source.category === value).length}</span></button>)}</div><label className="source-search"><Search size={16} /><input aria-label="搜索参考资料" type="search" placeholder="搜索研究、作者或关键词" value={query} onChange={(e) => setQuery(e.target.value)} />{query && <button type="button" aria-label="清除搜索" onClick={() => setQuery('')}><X size={14} /></button>}</label></div><div className="source-results" aria-live="polite">{filtered.length ? filtered.map((source) => <button className="source-row" type="button" key={source.id} onClick={() => openSource(source.id)}><span className="source-number">{String(source.id).padStart(2, '0')}</span><div className="source-row-content"><h3>{source.label}</h3><p>{source.title}</p><span>{source.authors} <span className="source-year">{source.year}</span></span></div><ArrowUpRight className="source-arrow" size={20} /></button>) : <div className="empty-sources"><BookOpen size={28} /><h3>没有找到匹配的资料</h3><p>试试“记忆”“BrainEx”或“身份”，也可以清除当前筛选。</p><button type="button" className="text-button" onClick={() => { setQuery(''); setCategory('all'); }}>清除搜索与筛选<ArrowUpRight size={14} /></button></div>}</div><p className="references-note"><BookOpen size={15} />优先依据原始论文、完整综述与专业指南。每项资料都附有“支持什么”与“没有证明什么”。</p></div>;
}