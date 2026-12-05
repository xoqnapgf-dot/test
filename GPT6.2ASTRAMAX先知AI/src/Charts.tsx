import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChartNoAxesCombined, Info, Layers3 } from 'lucide-react';
import { calculate, fmt, type Config } from './model';

export function ScaleChart({ config, onDetails }: { config: Config; onDetails: () => void }) {
  const [mode, setMode] = useState<'flop' | 'days'>('flop');
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [chartWidth, setChartWidth] = useState(616);
  useLayoutEffect(() => {
    const el = svgRef.current; if (!el) return;
    const measure = () => { const width = Math.round(el.getBoundingClientRect().width); if (width > 100) setChartWidth(width); };
    measure();
    if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', measure); return () => window.removeEventListener('resize', measure); }
    const observer = new ResizeObserver(measure); observer.observe(el); return () => observer.disconnect();
  }, []);
  const d = calculate(config); const id = useId().replace(/:/g, '');
  const flopExp = Math.floor(Math.log10(d.flop));
  const max = mode === 'flop' ? d.flop / 10 ** flopExp : d.days;
  const top = max > 10 ? Math.ceil(max / 40) * 40 : Math.ceil(max / 2) * 2;
  const x0 = chartWidth < 400 ? 27 : 38, x1 = chartWidth - 22, y0 = 158, y1 = 20;
  const point = (t: number, ratio = 1) => [x0 + (x1 - x0) * t, y0 - t * t * max / top * (y0 - y1) * ratio];
  const curve = (ratio: number) => Array.from({ length: 81 }, (_, i) => `${i === 0 ? 'M' : 'L'}${point(i / 80, ratio).map(v => v.toFixed(2)).join(',')}`).join(' ');
  const pos = point(hover ?? 1); const ticks = [0, .2, .4, .6, .8, 1];
  return <section className="panel scale-chart">
    <div className="panel-title-row"><div><div className="panel-title"><ChartNoAxesCombined size={18} className="violet-ink"/><h2>训练规模推演</h2></div><p className="panel-sub">模型与语料同步扩展时的资源需求</p></div><div className="segmented compact" aria-label="图表指标"><button className={mode === 'flop' ? 'selected' : ''} aria-pressed={mode === 'flop'} onClick={() => setMode('flop')}>计算量</button><button className={mode === 'days' ? 'selected' : ''} aria-pressed={mode === 'days'} onClick={() => setMode('days')}>时长</button></div></div>
    <div className="chart-unit">{mode === 'flop' ? <>训练计算量（10<sup>{flopExp}</sup> FLOP）</> : '主训练时长（天）'}</div>
    <svg ref={svgRef} className="line-chart" viewBox={`0 0 ${chartWidth} 185`} role="img" tabIndex={0} aria-label={`训练规模曲线，当前情景 ${fmt(config.params)}T 参数，${fmt(d.days)} 天。使用左右箭头查看节点。`} onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setHover(t => Math.max(.05,Math.min(1, (t ?? .5) + (e.key === 'ArrowRight' ? .05 : -.05)))); } }} onPointerMove={e => { const bounds = e.currentTarget.getBoundingClientRect(); const t = (((e.clientX - bounds.left) / bounds.width) * chartWidth - x0) / (x1 - x0); setHover(Math.round(Math.max(.05, Math.min(1, t)) * 20) / 20); }} onPointerLeave={() => setHover(null)} onBlur={() => setHover(null)}>
      <defs><linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9e78f6" stopOpacity=".34"/><stop offset="100%" stopColor="#e7dffa" stopOpacity=".12"/></linearGradient></defs>
      {[0,1,2,3,4].map(i => <g key={i}><line x1={x0} x2={x1} y1={y0-(y0-y1)*i/4} y2={y0-(y0-y1)*i/4} stroke="#e6e6ef" strokeDasharray="3 4"/><text x={x0-12} y={y0-(y0-y1)*i/4+4} textAnchor="end">{fmt(top*i/4, 2)}</text></g>)}
      <path d={`${curve(1)} L${x1},${y0} L${x0},${y0} Z`} fill={`url(#${id}-area)`}/>
      <path d={curve(.5)} fill="none" stroke="#9da6bd" strokeWidth="2.3" strokeDasharray="6 5"/>
      <path d={curve(1)} fill="none" stroke="#8356e7" strokeWidth="3.2" strokeLinecap="round"/>
      {ticks.map(t => { const [x,y] = point(t); return <g key={t}><circle cx={x} cy={y} r="3.3" fill="white" stroke="#8356e7" strokeWidth="2"/><text x={x} y="180" textAnchor="middle">{fmt(config.params*t)}T</text></g>; })}
      {hover !== null ? <g><line x1={pos[0]} x2={pos[0]} y1={y1} y2={y0} stroke="#af91ea" strokeDasharray="3 3"/><circle cx={pos[0]} cy={pos[1]} r="5" fill="#8255e5" stroke="white" strokeWidth="2"/><g transform={`translate(${Math.min(chartWidth-101,Math.max(3,pos[0]-49))},${Math.max(1,pos[1]-32)})`}><rect width="98" height="24" rx="5" fill="#302345"/><text x="49" y="16" textAnchor="middle" style={{fill:'white',fontSize:10}}>{fmt(hover*config.params)}T · {fmt(hover*hover*max,2)}{mode === 'days' ? ' 天' : `e${flopExp}`}</text></g></g> : <circle cx={point(1)[0]} cy={point(1)[1]} r="6" stroke="#e8dcff" strokeWidth="4" fill="#8255e5"/>}
    </svg>
    <div className="chart-footer"><div className="chart-key"><span><i className="line-key"/>当前激活率 {config.active}%</span><span><i className="line-key dashed"/>半激活率对照</span></div><button className="icon-button tiny" onClick={onDetails} title="查看计算依据" aria-label="查看计算依据"><Info size={14}/></button></div>
  </section>;
}

export function BudgetChart({ config, onDetails }: { config: Config; onDetails: () => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const d = calculate(config); const selectedItem = selected === null ? null : d.budget[selected];
  let offset = 0;
  return <section className="panel budget-chart"><div className="panel-title-row"><div><div className="panel-title"><Layers3 size={18} className="violet-ink"/><h2>项目预算构成</h2></div><p className="panel-sub">首代系统的全项目投入分配</p></div><button className="icon-button outline small" onClick={onDetails} aria-label="查看预算明细"><ArrowUpRight size={15}/></button></div>
    <div className="donut-content"><div className="donut-wrap"><svg viewBox="0 0 160 160" className="donut" aria-label="预算分配环图" role="img">{d.budget.map((s,i) => { const share = s.value / d.totalB * 100; const start = offset; offset += share; return <circle key={s.label} cx="80" cy="80" r="61" pathLength="100" fill="none" stroke={s.color} strokeWidth={selected === i ? 22 : 20} strokeDasharray={`${Math.max(.1,share-1.2)} ${100-share+1.2}`} strokeDashoffset={-start} transform="rotate(-90 80 80)" style={{opacity: selected === null || selected === i ? 1 : .45, transition:'opacity .16s, stroke-width .16s'}} onClick={() => setSelected(selected === i ? null : i)}/>; })}</svg><div className="donut-center"><strong>${fmt(selectedItem?.value ?? d.totalB)}<b>B</b></strong><span>{selectedItem?.label ?? '预计总投入'}</span></div></div>
    <div className="budget-legend">{d.budget.map((s,i) => <button key={s.label} className={selected === i ? 'is-selected' : ''} onClick={() => setSelected(selected === i ? null : i)} aria-pressed={selected === i}><i style={{background:s.color}}/><span>{s.label}</span><b>{fmt(s.value/d.totalB*100,0)}%</b></button>)}</div></div>
    <div className="budget-foot"><span className="status-dot violet"/>情景预算，非实际采购报价<span className="mono">USD</span></div>
  </section>;
}

export function MiniGraph({ variant, color }: { variant: number; color: string }) {
  const id = useId().replace(/:/g,'');
  const curves = ['0,34 8,33 15,29 22,30 30,22 37,24 45,18 52,19 60,10 68,12 76,4', '0,35 7,33 15,34 24,26 31,28 39,19 46,21 55,12 63,14 70,8 77,5', '0,33 9,33 16,26 25,27 33,21 41,22 49,13 58,15 66,7 77,7', '0,32 9,30 18,30 26,23 33,23 40,20 47,20 57,13 65,13 77,6'];
  return <svg className="mini-graph" viewBox="0 0 80 43" aria-hidden="true"><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={color} stopOpacity=".22"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs><polygon points={`0,42 ${curves[variant]} 77,42`} fill={`url(#${id})`}/><polyline points={curves[variant]} stroke={color} strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round"/></svg>;
}
