import { useContext, useState } from 'react';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { ReadingContext } from './Shared';

const nodes = [
  [38, 145], [94, 73], [104, 199], [151, 128], [161, 43], [189, 234],
  [225, 84], [233, 174], [272, 128], [296, 38], [306, 233], [350, 81],
  [351, 176], [408, 128], [427, 53], [453, 211], [471, 116], [74, 130],
  [213, 37], [276, 200], [385, 229], [393, 31], [137, 248], [471, 56],
];
const edges = [[0, 1], [0, 2], [0, 17], [17, 3], [1, 3], [1, 4], [2, 3], [2, 5], [3, 6], [3, 7], [4, 6], [4, 18], [5, 7], [5, 22], [6, 8], [6, 9], [6, 18], [7, 8], [7, 10], [7, 19], [8, 11], [8, 12], [9, 11], [9, 21], [10, 12], [10, 19], [10, 20], [11, 13], [11, 14], [12, 13], [12, 15], [12, 20], [13, 16], [14, 16], [14, 21], [14, 23], [15, 16], [16, 23], [17, 2], [19, 12]];
const memoryStates = [
  { label: '结构尚存', title: '路径仍在，才有重新被唤起的可能。', text: '若相关的连接与功能状态保留下来，合适线索可能重新激活一个分布式记忆网络。这里的“可能”，不等于已经证明死后人类能被这样恢复。', caption: '示意：保留的连接能够组成可传播的网络。' },
  { label: '提取受阻', title: '想不起来，不一定意味着痕迹消失。', text: '活体小鼠的特定失忆模型中，定向激活记忆印迹细胞能引出旧学习相关行为。这支持“储存”和“提取”可以分离，而不是任意电流都能把回忆打开。', caption: '示意：痕迹还在，但通常的入口无法有效到达。' },
  { label: '信息已失', title: '一条被抹去的路径，不会被电流补写。', text: '如果承载具体经历的微结构和状态已经毁坏，一般性刺激没有那段经历的备份。新联想、合理猜测或编造可以出现，却不能被当作准确恢复的旧记忆。', caption: '示意：关键连接缺损，活动不能重建丢失的信息。' },
];

export function NetworkDiagram({ state = 0, pulse = true, compact = false }: { state?: number; pulse?: boolean; compact?: boolean }) {
  const { motionEnabled } = useContext(ReadingContext);
  const lost = state === 2 ? [3, 6, 8, 11, 13] : [];
  const highlights = state === 0 ? [0, 17, 3, 6, 8, 11, 13, 16] : state === 1 ? [6, 8, 11, 13, 16] : [0, 17];
  return (
    <svg className={`network-diagram ${compact ? 'compact' : ''}`} viewBox="0 0 510 280" role="img" aria-label={memoryStates[state].caption} data-state={state}>
      <defs>
        <radialGradient id={compact ? 'node-halo-small' : 'node-halo'}><stop offset="0" stopColor="#9bbc8a" stopOpacity=".25" /><stop offset="1" stopColor="#9bbc8a" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="258" cy="136" rx="215" ry="133" fill={`url(#${compact ? 'node-halo-small' : 'node-halo'})`} />
      {edges.map(([a, b], i) => {
        const broken = lost.includes(a) || lost.includes(b);
        const active = highlights.includes(a) && highlights.includes(b) && !broken;
        return <path key={i} d={`M${nodes[a][0]} ${nodes[a][1]} Q${(nodes[a][0] + nodes[b][0]) / 2 + ((i % 3) - 1) * 13} ${(nodes[a][1] + nodes[b][1]) / 2 - 9} ${nodes[b][0]} ${nodes[b][1]}`} fill="none" stroke={broken ? '#c4c7be' : active ? '#668d5c' : '#bac9b3'} strokeWidth={active ? 1.65 : 0.8} strokeDasharray={broken ? '3 6' : undefined} opacity={broken ? 0.5 : 0.9} />;
      })}
      {pulse && motionEnabled && state < 2 && <path className={`neural-signal ${state === 1 ? 'short-signal' : ''}`} d={state === 0 ? 'M38 145 Q62 120 74 130 Q115 110 151 128 Q183 94 225 84 Q250 96 272 128 Q310 73 350 81 Q381 94 408 128 Q438 109 471 116' : 'M225 84 Q250 96 272 128 Q310 73 350 81 Q381 94 408 128 Q438 109 471 116'} fill="none" stroke="#a8a64e" strokeWidth="3" pathLength="100" strokeDasharray="4 96" />}
      {nodes.map(([x, y], i) => <g key={i} opacity={lost.includes(i) ? 0.35 : 1}><circle cx={x} cy={y} r={highlights.includes(i) ? 10 : 6} fill={highlights.includes(i) ? '#dce8cf' : '#edf0e4'} /><circle cx={x} cy={y} r={highlights.includes(i) ? 4 : 2.4} fill={lost.includes(i) ? '#adb5a7' : highlights.includes(i) ? '#507b48' : '#94ac88'} />{lost.includes(i) && <path d={`M${x - 3} ${y - 3}l6 6m0-6-6 6`} stroke="#f9faf4" strokeWidth="1.2" />}</g>)}
    </svg>
  );
}

export default function MemoryExplorer() {
  const [state, setState] = useState(0);
  const [playing, setPlaying] = useState(true);
  return (
    <div className="memory-explorer">
      <div className="diagram-topline"><span>记忆路径观察</span><button type="button" className="icon-button" aria-label={playing ? '暂停路径动画' : '播放路径动画'} onClick={() => setPlaying(!playing)}>{playing ? <span className="pause-symbol" /> : <Play size={15} />}</button></div>
      <div className="memory-tabs" role="tablist" aria-label="记忆保存状态">
        {memoryStates.map((item, i) => <button type="button" role="tab" id={`memory-tab-${i}`} aria-controls="memory-panel" aria-selected={state === i} tabIndex={state === i ? 0 : -1} key={item.label} onClick={() => setState(i)} onKeyDown={(event) => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (i + (event.key === 'ArrowRight' ? 1 : 2)) % 3;
          setState(next);
          document.getElementById(`memory-tab-${next}`)?.focus();
        }}>{item.label}</button>)}
      </div>
      <div className="memory-figure"><NetworkDiagram state={state} pulse={playing} /><div className="network-endpoints"><span>线索输入</span><ArrowRight size={14} /><span>分布式记忆网络</span><ArrowRight size={14} /><span>提取与表达</span></div></div>
      <div id="memory-panel" role="tabpanel" aria-labelledby={`memory-tab-${state}`} className="memory-explanation" aria-live="polite"><h4>{memoryStates[state].title}</h4><p>{memoryStates[state].text}</p></div>
      <div className="diagram-footnote"><span>概念示意，非真实脑图或医学预测</span><button type="button" onClick={() => { setState(0); setPlaying(true); }} aria-label="重置记忆路径"><RotateCcw size={13} />重置</button></div>
    </div>
  );
}