import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { worldPhases } from '../data/research';

export default function WorldTimeline() {
  const [phase, setPhase] = useState(0);
  const current = worldPhases[phase];
  return <div className="world-timeline"><div className="world-steps" aria-label="选择社会推演阶段">{worldPhases.map((item, i) => <button key={item.label} type="button" className={phase === i ? 'current' : ''} aria-pressed={phase === i} onClick={() => setPhase(i)}><span className="world-step-index">0{i + 1}</span><span>{item.label}</span><span className="timeline-node" /></button>)}</div><div className="world-content" aria-live="polite"><div className="world-lead"><span className="micro-label">SCENARIO 0{phase + 1}</span><h3>{current.title}</h3><p>{current.intro}</p><div className="timeline-controls"><button className="icon-button" type="button" aria-label="上一阶段" disabled={phase === 0} onClick={() => setPhase(phase - 1)}><ArrowLeft size={18} /></button><span>0{phase + 1} / 04</span><button className="icon-button" type="button" aria-label="下一阶段" disabled={phase === worldPhases.length - 1} onClick={() => setPhase(phase + 1)}><ArrowRight size={18} /></button></div></div><div className="world-points">{current.points.map(([title, text]) => <div key={title}><h4>{title}</h4><p>{text}</p></div>)}</div></div><p className="world-footnote">前提：唯一掌握者、施术耗时费力、身体伤损不愈。以上是条件性世界构建，不是必然发生的历史预测。</p></div>;
}