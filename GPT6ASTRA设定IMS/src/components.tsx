import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight, Check, ChevronDown, Copy, Minus, Pause, Play, Plus, RotateCcw, Search, X } from 'lucide-react';
import { glossary, riskLevels, workflowSteps } from './content';
import { copyText } from './lib';

export function IMSMark({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 60 60" fill="none" aria-hidden="true">
    <circle cx="30" cy="30" r="24" stroke="currentColor" strokeWidth="1" />
    <circle cx="30" cy="30" r="20" stroke="currentColor" strokeWidth="0.55" opacity=".5" />
    <path d="M30 1v9M30 50v9M1 30h9M50 30h9M9.5 9.5l5 5M45.5 45.5l5 5M9.5 50.5l5-5M45.5 14.5l5-5" stroke="currentColor" strokeWidth="1" />
    <path d="M18 39 30 16l12 23H18Z" stroke="currentColor" strokeWidth="1.4" />
    <path d="M15 30s6-7 15-7 15 7 15 7-6 7-15 7-15-7-15-7Z" fill="var(--sidebar-bg, #101716)" stroke="currentColor" strokeWidth="1.3" />
    <circle cx="30" cy="30" r="4.5" stroke="currentColor" strokeWidth="1.2" />
    <circle cx="30" cy="30" r="1.4" fill="currentColor" />
  </svg>;
}

export function Modal({ children, title, onClose, className = '' }: {
  children: ReactNode; title: string; onClose: () => void; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    const focused = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = previous;
      focused?.focus();
    };
  }, []);
  return <dialog ref={ref} className={`modal ${className}`} aria-labelledby={id}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); } }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-surface">
      <div className="modal-heading"><h2 id={id}>{title}</h2><button className="icon-button" aria-label="关闭弹窗" onClick={onClose}><X size={19} /></button></div>
      {children}
    </div>
  </dialog>;
}

export function Mandate() {
  return <div className="mandate-grid">
    {[
      ['01', '观察', 'OBSERVE', '不预设答案，保留原始记录，辨认值得追问的差异。'],
      ['02', '研究', 'VERIFY', '连接文献与现场，让解释经得起独立核对。'],
      ['03', '介入', 'INTERVENE', '仅在必要时行动，以最小干预保护正常生活。'],
    ].map(([number, title, english, description]) => <div className="mandate-item" key={number}>
      <span className="mono mandate-number">{number}</span>
      <h3>{title}<span>{english}</span></h3>
      <p>{description}</p>
    </div>)}
  </div>;
}

export function Organization() {
  return <figure className="organization-diagram" aria-label="协约理事会统辖总署，监督委员会独立监督；总署协调区域协调处，区域协调处联系研究站和联络处。">
    <div className="org-top"><span className="mono micro">GOVERNANCE</span><strong>协约理事会</strong></div>
    <div className="org-middle"><div className="org-head"><span className="mono micro">HEADQUARTERS</span><strong>总署</strong></div><div className="org-oversight"><span className="mono micro">INDEPENDENT REVIEW</span><strong>监督委员会</strong><small>独立监督，不参与日常指挥</small></div></div>
    <div className="org-region"><span className="mono micro">REGIONAL COORDINATION</span><strong>区域协调处</strong></div>
    <div className="org-bottom"><div><strong>研究站</strong><span>研究与现场执行</span></div><div><strong>国家联络处</strong><span>属地沟通与协作</span></div></div>
    <figcaption><span className="diagram-line" /> 指挥与协调关系 <span className="diagram-line dashed" /> 独立监督关系</figcaption>
  </figure>;
}

function tabNavigation(event: React.KeyboardEvent<HTMLElement>) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const elements = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const current = elements.indexOf(document.activeElement as HTMLButtonElement);
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? elements.length - 1 :
    (current + (event.key === 'ArrowRight' ? 1 : -1) + elements.length) % elements.length;
  event.preventDefault();
  elements[index]?.focus();
  elements[index]?.click();
}

export function Identifier({ notify }: { notify: (text: string) => void }) {
  const [country, setCountry] = useState('CN');
  const [type, setType] = useState('S');
  const [sequence, setSequence] = useState('');
  const valid = /^\d{1,8}$/.test(sequence) && Number(sequence) > 0;
  const invalid = sequence.length > 0 && !valid;
  const suffix = valid ? String(Number(sequence)).padStart(4, '0') : 'NNNN';
  const output = `${country}-${type}-${suffix}`;
  return <div className="identifier-widget">
    <div className="widget-caption"><span className="mono">IDENTIFIER FORMAT</span><span>格式演示，不提交登记</span></div>
    <div className="identifier-preview" aria-live="polite"><span>{country}</span><i>-</i><span>{type}</span><i>-</i><span className={valid ? '' : 'muted'}>{suffix}</span>
      <button className="icon-button" aria-label="复制编号格式" onClick={async () => notify(await copyText(output) ? `已复制${valid ? '格式示例' : '格式模板'}：${output}` : '无法访问剪贴板，请手动选择编号复制。')}><Copy size={17} /></button>
    </div>
    <div className="identifier-form">
      <label>来源代码<span className="select-wrap"><select value={country} onChange={event => setCountry(event.target.value)}>
        {[['CN', '中国'], ['CL', '智利'], ['EG', '埃及'], ['GB', '英国'], ['US', '美国'], ['JP', '日本'], ['DE', '德国'], ['ZZ', '跨区域 / 来源待定']].map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
      </select><ChevronDown size={14} /></span></label>
      <label>主要类型<span className="select-wrap"><select value={type} onChange={event => setType(event.target.value)}>
        {[['H', '历史'], ['S', '地点'], ['O', '物品'], ['P', '现象']].map(([code, name]) => <option key={code} value={code}>{code} · {name}</option>)}
      </select><ChevronDown size={14} /></span></label>
      <label>登记序号<input inputMode="numeric" type="text" value={sequence} maxLength={9} placeholder="输入正整数" aria-invalid={invalid} aria-describedby="sequence-hint" onChange={event => setSequence(event.target.value.trim())} /></label>
    </div>
    <p id="sequence-hint" className={`form-hint ${invalid ? 'error' : ''}`}>{invalid ? '演示序号须为 1 至 8 位正整数，不能为 0。' : '自动补齐至四位。本演示不查询、不占用，也不创建真实登记号。'}</p>
  </div>;
}

export function Risk() {
  const [selected, setSelected] = useState(0);
  const item = riskLevels[selected];
  return <div className="risk-widget">
    <div className="risk-tabs" role="tablist" aria-label="选择行动风险等级" onKeyDown={tabNavigation}>
      {riskLevels.map((level, index) => <button key={level.code} id={`tab-${level.code}`} role="tab" aria-selected={selected === index} aria-controls="risk-description" tabIndex={selected === index ? 0 : -1} className={`risk-tab ${level.color} ${selected === index ? 'selected' : ''}`} onClick={() => setSelected(index)}><span className="mono">{level.code}</span>{level.title}</button>)}
    </div>
    <div className={`risk-description ${item.color}`} id="risk-description" role="tabpanel" aria-labelledby={`tab-${item.code}`}>
      <div className="risk-title"><span className="risk-dot" /><strong>{item.title}</strong><span className="mono micro">{item.english}</span></div>
      <p>{item.summary}</p>
      <dl><div><dt>行动要求</dt><dd>{item.action}</dd></div><div><dt>复核要求</dt><dd>{item.review}</dd></div></dl>
    </div>
    <div className="print-only">{riskLevels.map(level => <p key={level.code}>{level.code} {level.title}：{level.summary} {level.action} {level.review}</p>)}</div>
  </div>;
}

export function Workflow() {
  const [step, setStep] = useState(0);
  return <div className="workflow-widget">
    <div className="workflow-tabs" role="tablist" aria-label="研究流程阶段" onKeyDown={tabNavigation}>
      {workflowSteps.map((item, index) => <button key={item.title} role="tab" id={`workflow-tab-${index}`} aria-selected={step === index} aria-controls="workflow-description" tabIndex={step === index ? 0 : -1} onClick={() => setStep(index)} className={step === index ? 'selected' : ''}><span className="step-number mono">0{index + 1}</span><span>{item.title}</span></button>)}
    </div>
    <div id="workflow-description" role="tabpanel" aria-labelledby={`workflow-tab-${step}`} className="workflow-description">
      <span className="mono micro">{workflowSteps[step].english}</span><h3>{workflowSteps[step].title}</h3><p>{workflowSteps[step].description}</p><span className="workflow-output"><Check size={15} />{workflowSteps[step].output}</span>
    </div>
    <div className="print-only">{workflowSteps.map(item => <p key={item.title}>{item.title}：{item.description} {item.output}</p>)}</div>
  </div>;
}

const accessStages = [
  { title: '地表待机', detail: '立柱收回，盖板闭合；平台停靠地表层，所有部件处于联锁状态。' },
  { title: '立柱升起', detail: '周界确认后，覆石立柱升起，展开入口防护；升降平台保持静止。' },
  { title: '盖板开启', detail: '中央盖板沿导轨收回，露出平台；人员进入，防护门随后关闭。' },
  { title: '平台下降', detail: '防护门确认闭合后，平台下降至 B1 接待层；井道与地表隔离。' },
  { title: '地表复位', detail: '平台离开地表后盖板闭合，立柱回落；通行人员从 B1 接待层离开平台。' },
];

function AccessDiagram() {
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const diagramId = useId().replace(/:/g, '');
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stage >= 4) setPlaying(false);
      else setStage(value => value + 1);
    }, stage === 0 ? 900 : 1900);
    return () => window.clearTimeout(timer);
  }, [playing, stage]);
  const raised = stage > 0 && stage < 4;
  const open = stage > 1 && stage < 4;
  const lowered = stage > 2;
  const duration = reduced ? 0 : 0.85;
  const pillars = [[252, 120], [345, 112], [435, 129], [212, 154], [406, 177], [288, 184]];
  return <div className="access-diagram">
    <div className="diagram-topline mono"><span>HQ / ACCESS SEQUENCE</span><span>示意剖面 · 非实际控制界面</span></div>
    <svg viewBox="0 0 700 365" role="img" aria-label={`石环入口通行示意：${accessStages[stage].title}`}>
      <defs><pattern id={`grid-${diagramId}`} width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" fill="none" stroke="currentColor" strokeWidth=".35" opacity=".12" /></pattern></defs>
      <rect width="700" height="365" fill={`url(#grid-${diagramId})`} />
      <path d="M40 177H224M450 177H660" stroke="currentColor" opacity=".4" />
      <path d="M250 184V315H407V184M260 189V305H397V189" stroke="currentColor" fill="none" opacity=".45" />
      <path d="M410 283H538V307H410" stroke="currentColor" opacity=".4" fill="none" />
      <path d="M425 295h95m-7-5 7 5-7 5" stroke="var(--accent)" opacity=".65" fill="none" />
      {[65, 106, 149, 563, 608, 644].map((x, i) => <g key={x} opacity={.24 + (i % 2) * .08} transform={`translate(${x} ${i % 2 === 0 ? 30 : 46})`}><path d="m0 0-17 35h8l-16 26h10l-15 27h60L15 61h10L9 35h8L0 0Z" fill="none" stroke="currentColor" /><path d="M0 64v65" stroke="currentColor" /></g>)}
      <ellipse cx="329" cy="153" rx="132" ry="40" stroke="currentColor" fill="var(--diagram-bg)" opacity=".85" />
      <ellipse cx="329" cy="153" rx="112" ry="32" stroke="currentColor" fill="none" opacity=".35" />
      <ellipse cx="329" cy="153" rx="78" ry="23" stroke="var(--accent)" fill="var(--diagram-well)" opacity=".65" />
      <motion.g animate={{ y: lowered ? 134 : 0 }} transition={{ duration: duration * 1.45, ease: [.33, 0, .2, 1] }}>
        <ellipse cx="329" cy="164" rx="73" ry="19" fill="var(--diagram-bg)" stroke="var(--accent)" strokeWidth="1.4" />
        <path d="M256 164v6c25 25 122 25 146 0v-6" stroke="var(--accent)" fill="var(--diagram-bg)" />
        <path d="M272 158h114M282 170h94" stroke="var(--accent)" opacity=".25" />
        {stage >= 2 && <g stroke="var(--accent)" strokeWidth="1.4"><circle cx="322" cy="142" r="3" fill="var(--diagram-bg)" /><path d="M322 145v12m-5-6 5-4 5 4m-5 6-4 7m4-7 4 7" /></g>}
      </motion.g>
      <motion.path animate={{ x: open ? -83 : 0 }} transition={{ duration, ease: [.33, 0, .2, 1] }} d="M329 130C226 130 226 176 329 176Z" stroke="currentColor" fill="var(--diagram-bg)" />
      <motion.path animate={{ x: open ? 83 : 0 }} transition={{ duration, ease: [.33, 0, .2, 1] }} d="M329 130C432 130 432 176 329 176Z" stroke="currentColor" fill="var(--diagram-bg)" />
      {pillars.map(([x, y], index) => <g key={index}><motion.rect x={x - 5} width="12" animate={{ y: raised ? y - 54 : y - 4, height: raised ? 54 : 4 }} transition={{ duration, ease: [.33, 0, .2, 1] }} stroke="var(--accent)" fill="var(--diagram-bg)" /><motion.path animate={{ d: `M${x - 5} ${raised ? y - 54 : y - 4}l6-3 12 0-6 3Z` }} transition={{ duration }} stroke="var(--accent)" fill="var(--diagram-bg)" /></g>)}
      <path d="M454 142h41l20-18h81M406 301h70m-17-137h67" stroke="currentColor" opacity=".45" fill="none" />
      <text x="516" y="116" className="svg-label">覆石立柱</text><text x="535" y="170" className="svg-label">地表层 / G</text><text x="487" y="307" className="svg-label">接待层 / B1</text>
      <text x="43" y="330" className="svg-mono">NOT TO SCALE</text><text x="43" y="345" className="svg-label small">仅说明通行关系，不含工程尺寸</text>
      <path d="M329 205v40m-4-7 4 7 4-7" stroke="var(--accent)" opacity={lowered ? 1 : .2} fill="none" />
    </svg>
    <div className="access-stage-tabs" role="tablist" aria-label="选择通行演示阶段" onKeyDown={tabNavigation}>
      {accessStages.map((item, index) => <button role="tab" id={`access-tab-${index}`} key={item.title} aria-selected={stage === index} aria-controls="access-stage-detail" tabIndex={stage === index ? 0 : -1} className={stage === index ? 'selected' : ''} onClick={() => { setPlaying(false); setStage(index); }}><span className="mono">0{index + 1}</span><span>{item.title}</span></button>)}
    </div>
    <div className="access-description" id="access-stage-detail" role="tabpanel" aria-labelledby={`access-tab-${stage}`}><p>{accessStages[stage].detail}</p></div>
    <div className="access-controls"><button className="button button-accent" onClick={() => { if (!playing && stage === 4) setStage(0); setPlaying(value => !value); }}>{playing ? <Pause size={14} /> : <Play size={14} />}{playing ? '暂停演示' : stage === 4 ? '重新演示' : '演示通行'}</button><button className="text-button" onClick={() => { setStage(0); setPlaying(false); }}><RotateCcw size={14} />复位示意</button><span className="mono micro">{String(stage + 1).padStart(2, '0')} / 05</span></div>
  </div>;
}

export function Headquarters() {
  const [view, setView] = useState(0);
  return <div className="headquarters-widget">
    <div className="facility-tabs" role="tablist" aria-label="总部视图" onKeyDown={tabNavigation}>
      {['地表入口', '地下中枢', '通行示意'].map((title, index) => <button key={title} role="tab" id={`facility-tab-${index}`} aria-selected={view === index} aria-controls="facility-view" tabIndex={view === index ? 0 : -1} className={view === index ? 'selected' : ''} onClick={() => setView(index)}>{title}{index === 2 && <ArrowRight size={13} />}</button>)}
      <span className="mono micro">HQ / FACILITIES</span>
    </div>
    <div id="facility-view" role="tabpanel" aria-labelledby={`facility-tab-${view}`}>
      {view === 2 ? <AccessDiagram /> : <figure className="facility-figure">
        <img src={view === 0 ? './images/forest.webp' : './images/interior.webp'} alt={view === 0 ? '雾中的森林石环，覆石立柱在入口周围升起' : '地下接待层，中央圆形到达平台与混凝土建筑'} width="1568" height="627" />
        <figcaption><span className="mono">FIG. 0{view + 1}</span>{view === 0 ? '林间石环 / 通行区展开状态' : '地下中枢 / 接待层空间示意'}<span>设施概览图</span></figcaption>
      </figure>}
    </div>
  </div>;
}

export function Glossary() {
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>('异常');
  const reduced = useReducedMotion();
  const filtered = glossary.filter(item => `${item.term}${item.english}${item.meaning}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="glossary-widget">
    <label className="glossary-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="筛选术语或英文名称..." aria-label="筛选术语" />{query && <button className="icon-button" aria-label="清除术语筛选" onClick={() => setQuery('')}><X size={14} /></button>}</label>
    <div className="glossary-list">{filtered.length ? filtered.map((item, index) => <div className="glossary-item" key={item.term}>
      <button aria-expanded={expanded === item.term} aria-controls={`glossary-${index}`} onClick={() => setExpanded(expanded === item.term ? null : item.term)}><strong>{item.term}</strong><span className="mono">{item.english}</span>{expanded === item.term ? <Minus size={16} /> : <Plus size={16} />}</button>
      <AnimatePresence initial={false}>{expanded === item.term && <motion.div id={`glossary-${index}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : .2 }}><p>{item.meaning}</p></motion.div>}</AnimatePresence>
    </div>) : <div className="empty-state"><p>没有匹配的术语</p><button className="text-button" onClick={() => setQuery('')}>清除筛选 <ArrowRight size={14} /></button></div>}</div>
    <div className="print-only">{glossary.map(item => <p key={item.term}>{item.term} / {item.english}：{item.meaning}</p>)}</div>
  </div>;
}

export function Hero() {
  const reduced = useReducedMotion();
  return <section className="hero" aria-labelledby="hero-title">
    <div className="hero-image"><img src="./images/forest.webp" alt="森林深处的 IMS 石环入口，覆石立柱与圆形石台隐于薄雾之中" width="1568" height="627" fetchPriority="high" /></div>
    <div className="hero-shade" />
    <motion.div className="hero-content" initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .8, delay: reduced ? 0 : .12, ease: [.2, .7, .2, 1] }}>
      <div className="hero-eyebrow"><span />INSTITUTIONAL HANDBOOK</div>
      <h1 id="hero-title">IMS<span>INSTITUTE FOR MONITORING<br />THE SUPERNATURAL</span></h1>
      <h2>超自然现象监察研究所</h2>
      <p>在已知的边界，理解未知。</p>
      <a className="hero-link" href="#overview/identity">阅读机构总纲 <ArrowDown size={15} /></a>
    </motion.div>
  </section>;
}