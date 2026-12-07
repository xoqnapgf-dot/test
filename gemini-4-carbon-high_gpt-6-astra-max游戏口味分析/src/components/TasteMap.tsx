import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { GAMES_DATA } from '../data/gamesData';
import { correlation, DIMENSIONS, GENRE_PREFERENCES, gameById, scoreMean, shortName, topCount, type Dimension } from '../data/portraitData';
import { SectionLabel, navigateTabs, type SelectGame } from './PortraitUI';

export function TasteMap({ onSelect, onMethod }: { onSelect: SelectGame; onMethod: () => void }) {
  const [dimension, setDimension] = useState<Dimension>('gameplay');
  const [view, setView] = useState<'scores' | 'genres'>('scores');
  const [selected, setSelected] = useState(52);
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(620);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, [view]);

  const points = useMemo(() => {
    const groups = new Map<string, { x: number; y: number; ids: number[] }>();
    for (const game of GAMES_DATA) {
      const value = game[dimension];
      if (value === null) continue;
      const key = `${value}:${game.overall}`;
      if (groups.has(key)) groups.get(key)!.ids.push(game.id);
      else groups.set(key, { x: value, y: game.overall, ids: [game.id] });
    }
    return [...groups.values()];
  }, [dimension]);

  const game = gameById(selected);
  const metric = DIMENSIONS.find((item) => item.key === dimension)!;
  const r = correlation(dimension);
  const height = width < 480 ? 350 : 420;
  const left = 40;
  const right = 23;
  const top = 30;
  const bottom = 43;
  const plotWidth = Math.max(1, width - left - right);
  const plotHeight = height - top - bottom;
  const px = (value: number) => left + (value - 2) / 8 * plotWidth;
  const py = (value: number) => top + (10 - value) / 8 * plotHeight;
  const chooseDimension = (next: Dimension) => {
    setView('scores');
    if (game[next] === null) setSelected(52);
    setDimension(next);
  };
  const selectedGroup = points.find((point) => point.ids.includes(selected));
  const name = shortName(selected);
  const label = name.length > 8 ? `${name.slice(0, 7)}…` : name;
  const labelWidth = [...label].reduce((sum, character) => sum + (/[^\x00-\xff]/.test(character) ? 14 : 8), 0);
  const labelX = Math.max(left + 5, Math.min(px(game[dimension] ?? 2) - labelWidth / 2, width - right - labelWidth - 2));
  const labelY = 17;

  return (
    <section id="taste" className="chapter taste-section">
      <div className="container">
        <div className="section-heading split-heading"><div><SectionLabel number="02">喜好地图</SectionLabel><h2>你的喜欢，<br />不止一种形状。</h2></div><p>平均 {scoreMean.toFixed(2)} 分，{topCount} 款得到 9 分及以上。<br />把每一次真实的喜欢与失望放在一起，<br className="desktop-break" />比一个笼统的“画质党”标签，更接近你。</p></div>
        <div className="chart-toolbar" role="tablist" onKeyDown={navigateTabs} aria-label="选择观察方式">{DIMENSIONS.map((item) => <button role="tab" aria-selected={view === 'scores' && item.key === dimension} tabIndex={view === 'scores' && item.key === dimension ? 0 : -1} key={item.key} onClick={() => chooseDimension(item.key)} className={view === 'scores' && item.key === dimension ? 'active' : ''}>{item.short}<span className="tab-extra">与总评</span></button>)}<button role="tab" aria-selected={view === 'genres'} tabIndex={view === 'genres' ? 0 : -1} onClick={() => setView('genres')} className={view === 'genres' ? 'active' : ''}>类型<span className="tab-extra">偏好</span></button><span className="chart-toolbar-note">点一点，看看是哪一个世界。</span></div>
        {view === 'genres' ? <div className="genre-view"><div className="genre-intro"><h3>最稳定的喜欢，<br />藏在两条不同的路里。</h3><p>战术潜行带来“想明白了”的掌控感，艺术解谜带来“被触动了”的余味。两组在这份记录中的均分较高，但样本不大，不能当作下一款一定合口味的保证。</p></div><div className="genre-axis-caption"><span>类型分组 · 点击阅读一篇代表原评</span><span>评分区间 / 均分</span></div><div className="genre-rows">{GENRE_PREFERENCES.map((genre) => <button className="genre-row" key={genre.name} onClick={() => onSelect(genre.representative)} aria-label={`${genre.name}，${genre.games.length}款，均分${genre.average.toFixed(2)}；阅读代表原评`}><span className="genre-name">{genre.name}<small>{genre.games.length} 款</small></span><span className="genre-range" aria-hidden="true"><i style={{ left: `${genre.minimum * 10}%`, width: `${(genre.maximum - genre.minimum) * 10}%` }} /><b style={{ left: `${genre.average * 10}%` }} /></span><span className="genre-values"><small>{genre.minimum.toFixed(1)} 至 {genre.maximum.toFixed(1)}</small><strong>{genre.average.toFixed(2)}</strong></span><ArrowUpRight size={15} /></button>)}</div><p className="plot-note">按原文“类型”关键词归入分组，一款作品可进入多个组，数量不能相加为 86。区间线与均值点使用同一条 0 至 10 分刻度。</p></div> : <div className="taste-layout">
          <div className="plot-column">
            <div className="plot-axis-caption"><span>你的综合评分</span><span>10 分制</span></div>
            <div className="plot-frame" ref={frame}>
              <svg className="taste-plot" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="group" aria-label={`${metric.label}与综合评分关系图，支持键盘选择`}>
                {[2, 4, 6, 8, 10].map((tick) => <g key={tick}>
                  <line className="plot-grid" x1={left} x2={width - right} y1={py(tick)} y2={py(tick)} />
                  <text className="plot-tick" x={left - 15} y={py(tick) + 5} textAnchor="end">{tick}</text>
                  <text className="plot-tick" x={px(tick)} y={height - 18} textAnchor="middle">{tick}</text>
                </g>)}
                <line className="plot-axis" x1={left} x2={left} y1={top} y2={height - bottom} />
                <line className="plot-axis" x1={left} x2={width - right} y1={height - bottom} y2={height - bottom} />
                {points.map((point) => <g key={`${point.x}:${point.y}`} role="button" tabIndex={0} aria-label={`${point.ids.map(shortName).join('、')}，${metric.short} ${point.x}，总评 ${point.y}`} onClick={() => setSelected(point.ids[0])} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setSelected(point.ids[0]); } }} className={`plot-dot-group ${point.ids.includes(selected) ? 'selected' : ''}`}>
                  <title>{point.ids.map(shortName).join(' / ')} | {metric.short} {point.x} | 总评 {point.y}</title>
                  <circle className="dot-hit" cx={px(point.x)} cy={py(point.y)} r={13} />
                  <circle className={`plot-dot ${point.y >= 9 ? 'favorite' : point.y < 6 ? 'disliked' : ''}`} cx={px(point.x)} cy={py(point.y)} r={4 + Math.sqrt(point.ids.length) * 1.7} />
                </g>)}
                {selectedGroup && <g aria-hidden="true" className="plot-selection" pointerEvents="none"><line x1={px(selectedGroup.x)} x2={px(selectedGroup.x)} y1={27} y2={py(selectedGroup.y) - 16} /><circle cx={px(selectedGroup.x)} cy={py(selectedGroup.y)} r={13 + Math.sqrt(selectedGroup.ids.length)} /><text x={labelX} y={labelY}>{label}</text></g>}
              </svg>
            </div>
            <div className="plot-footer"><div className="plot-legend"><span><i className="legend-dot favorite" />9 分及以上</span><span><i className="legend-dot" />其他评价</span></div><span>{metric.label} <ArrowRight size={15} /></span></div>
            <p className="plot-note">每个点对应一组真实分数；重合点合并显示，越大表示作品越多。{dimension === 'story' ? '8 款未评价剧情的作品不在此图中。' : ''}</p>
          </div>
          <div className="map-reading">
            <label className="map-select"><span>正在读你的这份喜欢</span><select aria-label="选择地图中的游戏" value={selected} onChange={(event) => setSelected(Number(event.target.value))}>{GAMES_DATA.filter((item) => item[dimension] !== null).map((item) => <option value={item.id} key={item.id}>{item.zh}</option>)}</select></label>
            <div className="map-game" key={selected}><p className="game-english">{game.en}</p><h3>{shortName(selected)}</h3><div className="map-score">{game.overall.toFixed(1)}<small>你的综合评分 / 10</small></div><p className="map-impression">{game.impression}</p><button className="text-link" onClick={() => onSelect(selected)}>读完整的原评 <ArrowUpRight size={17} /></button></div>
            {selectedGroup && selectedGroup.ids.length > 1 && <div className="coincident-games"><span>同一坐标还有</span>{selectedGroup.ids.filter((id) => id !== selected).map((id) => <button key={id} onClick={() => setSelected(id)}>{shortName(id)}</button>)}</div>}
          </div>
        </div>}
        <div className="chart-footnote"><p>{view === 'genres' ? <><strong>把类型当线索，不当边界。</strong>“恐怖”里同时存在让你喜爱的氛围与让你疲惫的资源管理；“开放世界”的分差，也提醒我们地图规模不是体验的保证。</> : <><strong>有一个值得注意的线索。</strong>{metric.short}与总评的相关系数为 <span className="numeric">{r.value.toFixed(3)}</span>（{r.count} 款有效样本）。{dimension === 'gameplay' ? '它在四个维度中最高，呼应了你对手感与推进节奏的在意。' : '它描述的是这份记录里两组评分的共同变化。'}<br />但相关性不是因果，也不是你的评分权重；部分子维度由回忆补全，需要保留这份审慎。</>}</p><button className="text-link" onClick={onMethod}>看看怎么算的 <ArrowUpRight size={16} /></button></div>
      </div>
    </section>
  );
}