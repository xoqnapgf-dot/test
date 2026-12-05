import { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, Check, FlaskConical, RotateCcw, Sparkles } from 'lucide-react';
import { conditionNames, defaultScenario, evaluateScenario, presets, scenarioNote, senseNames, supportNames, traceNames, type Condition, type Scenario, type Support } from '../lib/scenario';
import { downloadText } from '../lib/download';
import { Modal } from './Shared';
import { NetworkDiagram } from './MemoryExplorer';

export default function ScenarioLab() {
  const [scenario, setScenario] = useState<Scenario>({ ...defaultScenario });
  const [selectedPreset, setSelectedPreset] = useState<string>('roots');
  const [showArchive, setShowArchive] = useState(false);
  const [exported, setExported] = useState(false);
  const result = useMemo(() => evaluateScenario(scenario), [scenario]);
  const change = (patch: Partial<Scenario>) => { setScenario((s) => ({ ...s, ...patch })); setSelectedPreset('custom'); setExported(false); };
  const reset = () => { setScenario({ ...defaultScenario }); setSelectedPreset('roots'); setExported(false); };

  return (
    <>
      <div className="scenario-lab">
        <div className="lab-heading"><div><FlaskConical size={17} /><span>思想实验台</span></div><span>改变前提，观察结论如何改变</span></div>
        <div className="preset-tabs" aria-label="选择组织状态预设">
          {presets.map((preset) => <button type="button" aria-pressed={selectedPreset === preset.id} className={selectedPreset === preset.id ? 'selected' : ''} key={preset.id} onClick={() => { setScenario({ ...preset.scenario }); setSelectedPreset(preset.id); setExported(false); }}>{preset.label}{selectedPreset === preset.id && <Check size={13} />}</button>)}
        </div>
        <div className="lab-body">
          <form className="lab-controls" onSubmit={(event) => { event.preventDefault(); setShowArchive(true); }}>
            <div className="control-heading"><span className="micro-label">INPUT / 设定前提</span><button type="button" onClick={reset} className="text-button"><RotateCcw size={13} />重置</button></div>
            <label className="control-group" htmlFor="condition"><span>组织状态</span><select id="condition" value={scenario.condition} onChange={(e) => change({ condition: e.target.value as Condition })}>{Object.entries(conditionNames).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <fieldset className="control-group trace-control"><legend>记忆相关的微观信息</legend><p className="control-hint">指连接与功能痕迹，不是大脑的外形。</p><input id="trace" type="range" min="0" max="2" step="1" value={scenario.trace} aria-label="记忆相关的微观信息" aria-valuetext={traceNames[scenario.trace]} onChange={(e) => change({ trace: Number(e.target.value) })} /><div className="range-legend"><span>信息已失</span><span>部分保留</span><span>大多保留</span></div></fieldset>
            <fieldset className="control-group support-options"><legend>运行靠什么维持？</legend>{Object.entries(supportNames).map(([value, label]) => <label className={scenario.support === value ? 'radio-option chosen' : 'radio-option'} key={value}><input type="radio" name="support" value={value} checked={scenario.support === value} onChange={() => change({ support: value as Support })} /><span>{label}</span>{value === 'ritual' && <Sparkles size={14} />}</label>)}</fieldset>
            <label className="control-group" htmlFor="senses"><span>感官与表达</span><select id="senses" value={scenario.senses} onChange={(e) => change({ senses: Number(e.target.value) })}>{senseNames.map((label, i) => <option key={label} value={i}>{label}</option>)}</select></label>
            <p className="fixed-assumption">沿用你的世界观：原主体不回归，身体宏观损伤不被修复。它们是设定公理，不是科学发现。</p>
            <button className="primary-button lab-export" type="submit">生成这份设定档案<ArrowUpRight size={17} /></button>
          </form>
          <div className="lab-output" data-testid="scenario-output">
            <span className="micro-label">OUTPUT / 条件性推演</span>
            <div className="lab-network"><NetworkDiagram state={result.trace === 0 ? 2 : result.trace === 1 ? 1 : 0} compact /></div>
            <div className="output-title" aria-live="polite"><span className="output-mode"><span className="status-dot" />{result.magic ? '已引入超自然前提' : '按现实生理边界判断'}</span><h3>{result.title}</h3></div>
            <div className="output-rows">
              <div><span>现实边界</span><p>{result.reality}</p></div>
              <div><span>记忆与思维</span><p>{result.memory}</p></div>
              <div><span>必须补足</span><p>{result.rule}</p></div>
              <div><span>身体与表达</span><p>{result.embodiment}</p></div>
            </div>
            <div className="lab-caveat">这是定性推演，不是成功率预测，也不是意识检测。</div>
          </div>
        </div>
      </div>
      {showArchive && <Modal title="给归来者的一份档案" eyebrow="THOUGHT EXPERIMENT / 非医疗评估" onClose={() => setShowArchive(false)} className="archive-dialog"><div className="archive-summary"><p>{conditionNames[scenario.condition]}</p><span>{supportNames[scenario.support]}</span></div><h3>{result.title}</h3>{[['现实边界', result.reality], ['记忆推演', result.memory], ['设定补丁', result.rule], ['身体与表达', result.embodiment], ['伦理优先项', result.ethics]].map(([title, text]) => <div className="archive-section" key={title}><h4>{title}</h4><p>{text}</p></div>)}<p className="dialog-note">档案保留你的原主体不回归公理。它不能证明这一公理，也不提供任何实际复生操作。下载不需要账号或网络。</p><button type="button" className="primary-button" onClick={() => { downloadText('余识-思想实验档案.txt', scenarioNote(scenario)); setExported(true); }}>{exported ? <Check size={16} /> : <ArrowDownToLine size={16} />}{exported ? '已导出，可再次下载' : '下载完整档案'}</button></Modal>}
    </>
  );
}