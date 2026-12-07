import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { GAMES_DATA } from '../data/gamesData';
import { DIMENSIONS, gameById } from '../data/portraitData';
import { OriginalText, type SelectGame } from './PortraitUI';

const SEARCH_INDEX = new Map(GAMES_DATA.map((game) => [game.id, [String(game.id), game.zh, game.en, game.developer, game.genre, game.impression, game.pros, game.cons, ...game.tags, ...Object.values(game.notes)].join(' ').toLocaleLowerCase()]));

export function ReviewLibrary({ onSelect }: { onSelect: SelectGame }) {
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState('all');
  const [sort, setSort] = useState('original');
  const [page, setPage] = useState(1);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const results = useMemo(() => {
    const selected = GAMES_DATA.filter((game) => {
      if (tier === 'favorites' && game.overall < 9) return false;
      if (tier === 'good' && (game.overall < 7 || game.overall >= 9)) return false;
      if (tier === 'less' && game.overall >= 7) return false;
      return !normalizedQuery || SEARCH_INDEX.get(game.id)!.includes(normalizedQuery);
    });
    return selected.sort((a, b) => sort === 'highest' ? b.overall - a.overall || a.id - b.id : sort === 'lowest' ? a.overall - b.overall || a.id - b.id : a.id - b.id);
  }, [normalizedQuery, tier, sort]);
  const pages = Math.max(1, Math.ceil(results.length / 12));
  const safePage = Math.min(page, pages);
  const visible = results.slice((safePage - 1) * 12, safePage * 12);

  const turnPage = (next: number) => {
    setPage(next);
    document.querySelector('.reading-overlay')?.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="library-content">
      <p className="eyebrow">每一份感受，都留在这里</p>
      <h2 className="overlay-title">你的 86 个世界。</h2>
      <p className="muted">完整保留原始评分与评语。搜一个名字，也可以搜“手柄”“音乐”或“迷路”。</p>
      <div className="search-field"><Search size={20} /><input autoComplete="off" aria-label="搜索全部原评" placeholder="寻找一款游戏，或一段感受" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />{query && <button className="icon-button" onClick={() => { setQuery(''); setPage(1); }} aria-label="清空搜索"><X size={18} /></button>}</div>
      <div className="library-controls">
        <label><span>评分范围</span><select value={tier} onChange={(event) => { setTier(event.target.value); setPage(1); }}><option value="all">全部作品</option><option value="favorites">9 分及以上</option><option value="good">7 至 8.9 分</option><option value="less">7 分以下</option></select></label>
        <label><span>排列方式</span><select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}><option value="original">原文顺序</option><option value="highest">高分在前</option><option value="lowest">低分在前</option></select></label>
        <span className="results-count" aria-live="polite">找到 {results.length} 款</span>
      </div>
      <div className="library-list">
        {visible.map((game) => <button className="library-row" data-review-id={game.id} key={game.id} onClick={() => onSelect(game.id)} aria-label={`阅读 ${game.zh} 原评`}>
          <span className="row-index">{String(game.id).padStart(2, '0')}</span>
          <span className="row-game"><strong>{game.zh}</strong><small>{game.en}</small><span>{game.impression}</span></span>
          <span className={`row-score ${game.overall >= 9 ? 'high-score' : ''}`}>{game.overall.toFixed(1)}</span>
          <ArrowUpRight size={18} className="row-arrow" aria-hidden="true" />
        </button>)}
        {!visible.length && <div className="empty-state"><h3>这一页暂时没有答案。</h3><p>试试其他关键词，或移除评分范围限制。</p><button className="text-link" onClick={() => { setQuery(''); setTier('all'); setPage(1); }}>重置筛选 <ArrowRight size={16} /></button></div>}
      </div>
      <div className="pagination"><button className="icon-button" disabled={safePage === 1} onClick={() => turnPage(safePage - 1)} aria-label="上一页原评"><ChevronLeft size={21} /></button><span>{safePage} / {pages}</span><button className="icon-button" disabled={safePage === pages} onClick={() => turnPage(safePage + 1)} aria-label="下一页原评"><ChevronRight size={21} /></button></div>
    </div>
  );
}

export function ReviewDetail({ id, onSelect, onBack }: { id: number; onSelect: SelectGame; onBack?: () => void }) {
  const game = gameById(id);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [id]);
  return (
    <article className="review-detail" key={id}>
      {onBack && <button className="text-link back-link" onClick={onBack}><ArrowLeft size={16} /> 回到原评列表</button>}
      <p className="eyebrow">你的原评 · 第 {String(game.id).padStart(2, '0')} 篇</p>
      <div className="review-heading"><h2 ref={heading} tabIndex={-1} className="overlay-title">{game.zh}</h2><div className="review-total">{game.overall.toFixed(1)}<small>/ 10</small></div></div>
      <p className="game-english">{game.en}</p>
      <p className="review-meta">{game.infoRaw}</p>
      <div className="review-score-bars">{DIMENSIONS.map((dimension) => <div key={dimension.key}><span>{dimension.label}</span><div className="score-line"><i style={{ width: `${(game[dimension.key] ?? 0) * 10}%` }} /></div><strong>{game[dimension.key] === null ? '未评' : game[dimension.key]!.toFixed(1)}</strong></div>)}</div>
      <p className="review-caveat">以下是你提供的原文，可能含剧透与当时版本的体验判断。原库说明：部分子维度分数由回忆补全，总评并非四维平均。</p>
      <div className="original-intro"><h3>一句话印象</h3><p><OriginalText>{game.impression}</OriginalText></p></div>
      {DIMENSIONS.map((dimension) => <section className="original-section" key={dimension.key}><h3>{dimension.label}<span>{game[dimension.key] === null ? '未评价' : `${game[dimension.key]!.toFixed(1)} / 10`}</span></h3><p><OriginalText>{game.notes[dimension.key]}</OriginalText></p></section>)}
      <div className="review-proscons"><section><h3>你喜欢的</h3><p><OriginalText>{game.pros}</OriginalText></p></section><section><h3>你介意的</h3><p><OriginalText>{game.cons}</OriginalText></p></section></div>
      <p className="review-tags">原文标签：{game.tags.join(' / ')}</p>
      <nav className="review-navigation" aria-label="逐篇阅读"><button className="text-link" onClick={() => onSelect(id === 1 ? 86 : id - 1)}><ArrowLeft size={16} /> 上一篇</button><span>{id} / 86</span><button className="text-link" onClick={() => onSelect(id === 86 ? 1 : id + 1)}>下一篇 <ArrowRight size={16} /></button></nav>
    </article>
  );
}