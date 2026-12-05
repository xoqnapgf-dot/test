import React, { useState } from 'react';
import {
  ArrowRight,
  Brain,
  Compass,
  Crown,
  ExternalLink,
  FileCheck2,
  Gavel,
  Lock,
  MessageSquareWarning,
  RefreshCw,
  Scale,
  TrendingDown,
  Unlock,
} from 'lucide-react';
import {
  BRANCHES,
  BRANCH_CLOSING,
  BYPASS_GROUPS,
  CASE_FILES,
  CREDENTIAL_STAGES,
  CRIME_POINTS,
  DEBATE_COMMON,
  DEBATE_SCENARIOS,
  DEFINITION_PILLARS,
  ERAS,
  ETIQUETTE_ROWS,
  EXCLUSION_GROUPS,
  IQ_LOOP,
  PROPOSITIONS,
  SIEVE_ROWS,
  TRIPLE_REFUTATION,
} from '../data/infographicData';
import { BulletList, IllustrativeNote, Meter, PanelHead, Reveal, Tabs, useInView } from './ui';

interface JumpProps {
  onJumpToSection?: (sectionId: string) => void;
}

/* ======================================================================
   Preamble: four elements of "学历" + six-proposition compass
   ====================================================================== */
const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [120 + r * Math.cos(a), 120 + r * Math.sin(a)] as const;
};
const f2 = (n: number) => n.toFixed(2);

const sectorPath = (i: number) => {
  const gap = 2.5;
  const a0 = -90 + i * 60 + gap;
  const a1 = -90 + (i + 1) * 60 - gap;
  const [x0, y0] = polar(108, a0);
  const [x1, y1] = polar(108, a1);
  const [x2, y2] = polar(52, a1);
  const [x3, y3] = polar(52, a0);
  return `M${f2(x0)} ${f2(y0)} A108 108 0 0 1 ${f2(x1)} ${f2(y1)} L${f2(x2)} ${f2(y2)} A52 52 0 0 0 ${f2(x3)} ${f2(y3)} Z`;
};

export const PreambleInfographic: React.FC<JumpProps> = ({ onJumpToSection }) => {
  const [active, setActive] = useState(0);

  return (
    <div className="panel my-8 space-y-8">
      <div>
        <PanelHead icon={FileCheck2} kicker="DEFINITION · 概念解构" title="“学历”的四个要件" badge="公立 ≡ 私立（在本质与法律层面）" />
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DEFINITION_PILLARS.map((p, i) => (
            <Reveal key={p.num} delay={i * 80} className="h-full">
              <div className="card relative h-full overflow-hidden">
                <span className="pointer-events-none absolute -right-1 -top-3 select-none font-serif text-[4.5em] font-bold leading-none text-[var(--accent-primary)] opacity-[0.09]">
                  {i + 1}
                </span>
                <div className="kicker">要件 {p.num}</div>
                <h4 className="mt-1 font-serif text-[1.02em] font-bold leading-snug text-[var(--text-primary)]">{p.title}</h4>
                <p className="mt-1.5 text-[0.8em] italic leading-relaxed text-[var(--text-muted)]">{p.quote}</p>
                <p className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 text-[0.84em] leading-relaxed text-[var(--text-secondary)]">{p.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--border-strong)] pt-7">
        <PanelHead icon={Compass} kicker="SIX PROPOSITIONS · 六点观点与原文判断" title="学历论者的六点观点，作者怎么判断" />
        <div className="mt-5 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          <div className="mx-auto w-full max-w-[17rem]">
            <svg viewBox="0 0 240 240" className="w-full" role="group" aria-label="六点观点选择环">
              {PROPOSITIONS.map((p, i) => {
                const isActive = i === active;
                const mid = -90 + i * 60 + 30;
                const [lx, ly] = polar(80, mid);
                const dx = isActive ? 6 * Math.cos((mid * Math.PI) / 180) : 0;
                const dy = isActive ? 6 * Math.sin((mid * Math.PI) / 180) : 0;
                const color = p.verdict === 'refuted' ? 'var(--accent-seal)' : 'var(--accent-secondary)';
                return (
                  <g
                    key={p.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`第${p.num}点：${p.claim}`}
                    aria-pressed={isActive}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActive(i);
                      }
                    }}
                    style={{ transform: `translate(${f2(dx)}px, ${f2(dy)}px)`, transition: 'transform .35s cubic-bezier(.3,.9,.3,1)', cursor: 'pointer' }}
                    className="compass-sector"
                  >
                    <path d={sectorPath(i)} fill={color} fillOpacity={isActive ? 0.96 : 0.3} stroke={color} strokeWidth={isActive ? 1.5 : 1} strokeOpacity={0.7} />
                    <text
                      x={f2(lx)}
                      y={f2(ly + 8)}
                      textAnchor="middle"
                      fontSize="24"
                      fontWeight="700"
                      fill={isActive ? 'var(--bg-primary)' : 'var(--text-primary)'}
                      style={{ pointerEvents: 'none' }}
                    >
                      {p.num}
                    </text>
                  </g>
                );
              })}
              <text x="120" y="118" textAnchor="middle" fontSize="19" fontWeight="700" fill="var(--text-primary)">
                六点
              </text>
              <text x="120" y="138" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
                观点
              </text>
            </svg>
            <div className="mt-2 flex flex-wrap justify-center gap-3 text-[0.76em] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[var(--accent-seal)]" />原文判其不成立</span>
              <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[var(--accent-secondary)]" />原文判其成立或部分成立</span>
            </div>
          </div>

          <div className="min-w-0 space-y-2">
            {PROPOSITIONS.map((p, i) => {
              const isActive = i === active;
              return (
                <div key={p.id} className={`card !p-0 overflow-hidden transition-colors ${isActive ? '!border-[var(--accent-primary)]' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-expanded={isActive}
                    className="flex w-full items-start gap-3 p-3 text-left"
                  >
                    <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[0.85em] font-bold ${p.verdict === 'refuted' ? 'tone-bg-seal' : 'tone-bg-blue'} text-[var(--bg-primary)]`}>
                      {p.num}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-[0.98em] font-bold leading-snug text-[var(--text-primary)]">{p.claim}</span>
                      <span className={`chip mt-1.5 ${p.verdict === 'refuted' ? 'chip-seal' : 'chip-blue'}`}>{p.chip}</span>
                    </span>
                  </button>
                  {isActive && (
                    <div className="space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5 text-[0.86em] leading-relaxed">
                      <p className="quote">{p.judgement}</p>
                      <p><strong className="text-[var(--text-primary)]">学历论者的前提：</strong><span className="text-[var(--text-secondary)]">{p.premise}</span></p>
                      <p><strong className="text-[var(--text-primary)]">原文的论证：</strong><span className="text-[var(--text-secondary)]">{p.core}</span></p>
                      <div className="flex flex-wrap gap-1.5">
                        {p.tags.map((t) => (
                          <span key={t} className="chip chip-plain">{t}</span>
                        ))}
                      </div>
                      {onJumpToSection && (
                        <button type="button" onClick={() => onJumpToSection(p.sectionId)} className="btn-ghost">
                          去读这一章 <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ======================================================================
   Proposition 1
   ====================================================================== */
export const Prop1Infographic: React.FC = () => {
  const [tab, setTab] = useState<'sieve' | 'loop' | 'paths'>('sieve');
  return (
    <div className="panel my-8 space-y-5">
      <PanelHead icon={Brain} kicker="LAB · 命题（一）" title="“高学历源自高智力”为什么站不住脚" />
      <Tabs
        label="命题一的三个视角"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'sieve', label: '① 适应 ≠ 智力' },
          { id: 'loop', label: '② 智商测试的循环' },
          { id: 'paths', label: '③ 现实中的路径' },
        ]}
      />

      {tab === 'sieve' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {SIEVE_ROWS.map((r) => (
            <div key={r.id} className="card flex flex-col gap-2.5 text-[0.86em] leading-relaxed">
              <div className="kicker">{r.stage}</div>
              <p className="row-gold"><b>原文所述</b>{r.asked}</p>
              <p className="row-blue"><b>由此</b>{r.skill}</p>
              <p className="row-green"><b>对照</b>{r.broad}</p>
              <p className="mt-auto border-t border-[var(--border-subtle)] pt-2.5 font-semibold text-[var(--accent-seal)]">{r.verdict}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'loop' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {IQ_LOOP.map((s, i) => (
              <Reveal key={s.step} delay={i * 90} className="h-full">
                <div className="card relative h-full">
                  <div className="flex items-center justify-between">
                    <span className="kicker">第 {s.step} 步</span>
                    <RefreshCw className="h-4 w-4 text-[var(--accent-primary)] spin-slow" />
                  </div>
                  <h4 className="mt-1.5 font-serif text-[1.02em] font-bold text-[var(--text-primary)]">{s.title}</h4>
                  <p className="mt-2 text-[0.84em] leading-relaxed text-[var(--text-secondary)]">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="card text-[0.84em] leading-relaxed text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">原文同时承认：</strong>“我们也绝不应忽视它们的正面作用，例如提升了人类整体的知识储备，以及针对性的思维训练，乃至于因为教育普及而导致智商测试随之变化而产生的分数上的提升。”
          </div>
        </div>
      )}

      {tab === 'paths' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="card space-y-3">
              <div className="flex items-center gap-2 font-serif font-bold text-[var(--accent-seal)]"><Unlock className="h-4 w-4" /> 没有对应能力，也可能拿到结果</div>
              {BYPASS_GROUPS.map((g) => (
                <div key={g.title} className="rounded-lg bg-[var(--bg-secondary)] p-3">
                  <div className="mb-1.5 text-[0.78em] font-semibold text-[var(--text-secondary)]">{g.title}</div>
                  <BulletList items={g.items} tone="seal" />
                </div>
              ))}
            </div>
            <div className="card space-y-3">
              <div className="flex items-center gap-2 font-serif font-bold text-[var(--accent-secondary)]"><Lock className="h-4 w-4" /> 有能力，却未获高学历</div>
              {EXCLUSION_GROUPS.map((g) => (
                <div key={g.title} className="rounded-lg bg-[var(--bg-secondary)] p-3">
                  <div className="mb-1.5 text-[0.78em] font-semibold text-[var(--text-secondary)]">{g.title}</div>
                  <BulletList items={g.items} tone="blue" />
                </div>
              ))}
            </div>
          </div>
          <p className="quote">原文：“这样一系列例子，都在说明在事实上，有时名号并不一定代表自身的确具备获取它的能力。”</p>
        </div>
      )}
    </div>
  );
};

/* ======================================================================
   Proposition 2
   ====================================================================== */
export const Prop2Infographic: React.FC = () => {
  const [caseId, setCaseId] = useState(CASE_FILES[0].id);
  const active = CASE_FILES.find((c) => c.id === caseId) ?? CASE_FILES[0];

  return (
    <div className="panel my-8 space-y-8">
      <div>
        <PanelHead icon={Scale} kicker="LAB · 命题（二）" title="“素质”与“道德”：四个角度的对照" badge="原文概念辨析" />
        <div className="mt-5 grid grid-cols-1 gap-4">
          {ETIQUETTE_ROWS.map((r, i) => (
            <Reveal key={r.dimension} delay={i * 60}>
              <div className="card">
                <div className="kicker">{r.dimension}</div>
                <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="row-blue text-[0.86em] leading-relaxed"><b>素质</b>{r.etiquette}</div>
                  <div className="row-seal text-[0.86em] leading-relaxed"><b>道德</b>{r.morality}</div>
                </div>
                <p className="mt-2.5 border-t border-[var(--border-subtle)] pt-2.5 text-[0.82em] leading-relaxed text-[var(--text-secondary)]">{r.trick}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--border-strong)] pt-7">
        <PanelHead icon={Gavel} kicker="CASE FILES · 原文列出的七个名字" title="“郭文思、药家鑫、马加爵、吴谢宇、林森浩、陈立人、陈丹蕾”" />
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {CRIME_POINTS.map((p) => (
            <div key={p.n} className="card text-[0.86em] leading-relaxed">
              <div className="kicker">原文的两点之{p.n}</div>
              <h4 className="mt-1 font-serif font-bold text-[var(--text-primary)]">{p.t}</h4>
              <p className="mt-1.5 text-[var(--text-secondary)]">{p.d}</p>
            </div>
          ))}
        </div>
        <p className="quote mt-4">原文：“当然，学历论者以及我们绝大部分人都会认为此处所讨论的，有关学历与犯罪的事例仅仅是一些特殊的个例，但至少我们确定了道德是无法以学历为之提供证明的。”</p>

        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="七个案例">
          {CASE_FILES.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={c.id === caseId} onClick={() => setCaseId(c.id)} className={`tab-btn ${c.id === caseId ? 'is-active' : ''}`}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="card mt-3 space-y-3 !border-[var(--accent-seal)]/50 text-[0.88em] leading-relaxed">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-[1.3em] font-bold text-[var(--text-primary)]">{active.name}</span>
            <span className="text-[var(--text-secondary)]">{active.credential}</span>
            <span className="chip chip-plain">{active.school}</span>
          </div>
          <BulletList items={active.facts} tone="seal" />
          <p className="rounded-lg bg-[var(--bg-secondary)] p-3 text-[var(--text-primary)]"><b className="text-[var(--accent-seal)]">结果：</b>{active.outcome}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.82em] text-[var(--text-muted)]">
            <span>出处：</span>
            {active.sources.map((s) => (
              <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[var(--accent-primary)] underline-offset-2 hover:underline">
                {s.label}
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
        <p className="mt-2 text-[0.76em] leading-relaxed text-[var(--text-muted)]">
          说明：原文第 29 段只列出了姓名。以上案情为编者依公开报道核实后的概述，不属于原文；个别案件的审理以司法裁判为准。
        </p>
      </div>
    </div>
  );
};

/* ======================================================================
   Proposition 3
   ====================================================================== */
export const Prop3Infographic: React.FC = () => {
  const [idx, setIdx] = useState(2);
  const era = ERAS[idx];
  return (
    <div className="panel my-8 space-y-5">
      <PanelHead icon={Compass} kicker="LAB · 命题（三）" title="知识不再被围住：从封建时代到现在" />
      <Tabs
        label="三个时期"
        value={era.id}
        onChange={(id) => setIdx(ERAS.findIndex((e) => e.id === id))}
        items={ERAS.map((e) => ({ id: e.id, label: e.name }))}
      />
      <div className="card space-y-4">
        <div className="kicker">{era.tag}</div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Meter label="权威组织对知识的垄断" level={era.monopoly} tone="seal" words={['几乎没有', '较弱', '中等', '较强', '实际垄断']} />
          <Meter label="自学者能够获得的资源" level={era.access} tone="green" words={['极少', '较少', '视机遇而定', '较多', '几乎人人可得']} />
        </div>
        <IllustrativeNote />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-[0.86em] leading-relaxed">
          <p className="row-blue"><b>机构方面</b>{era.institution}</p>
          <p className="row-green"><b>自学者方面</b>{era.autodidact}</p>
        </div>
        <p className="quote">原文：“{era.quote}”</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-[0.86em] leading-relaxed">
        <div className="card">
          <div className="kicker">学习之外</div>
          <p className="mt-1.5 text-[var(--text-secondary)]">原文：“自始至终未受到系统性学习者所携带的思维惯性与习惯的自学者，反而可以更快进入非学习阶段的探索，乃至于更深更广。”</p>
        </div>
        <div className="card">
          <div className="kicker">现实的讽刺</div>
          <p className="mt-1.5 text-[var(--text-secondary)]">原文：自学者“反而更容易遭受轻视、打压、盗用成果，因为他们的成就并没有学历这样的证据为自己提供可靠与实在的支持与保护；当然，拥有高学历也无法完全避免这些糟糕情况。”</p>
        </div>
      </div>
    </div>
  );
};

/* ======================================================================
   Proposition 4
   ====================================================================== */
export const Prop4Infographic: React.FC = () => {
  const [idx, setIdx] = useState(1);
  const stage = CREDENTIAL_STAGES[idx];
  const [ref, seen] = useInView<HTMLDivElement>(0.25);
  const markerX = [24, 300, 576][idx];

  return (
    <div className="panel my-8 space-y-5">
      <PanelHead icon={TrendingDown} kicker="LAB · 命题（四）" title="共识还在，红利在缩水" badge="示意图" />
      <Tabs
        label="三个状态"
        value={stage.id}
        onChange={(id) => setIdx(CREDENTIAL_STAGES.findIndex((s) => s.id === id))}
        items={CREDENTIAL_STAGES.map((s) => ({ id: s.id, label: s.name }))}
      />
      <div className="card space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Meter label="社会与招聘方对学历的倚重" level={stage.consensus} tone="gold" words={['很低', '较低', '中等', '较高', '很高']} />
          <Meter label="高学历能兑换的利益" level={stage.benefit} tone="blue" words={['很少', '较少', '中等', '较多', '很多']} />
          <Meter label="与低学历者同层竞争" level={stage.overlap} tone="seal" words={['很少', '较少', '中等', '较多', '很多']} />
        </div>
        <p className="quote">原文：“{stage.quote}”</p>
      </div>

      <div ref={ref} className="card">
        <svg viewBox="0 0 600 200" className="h-auto w-full" role="img" aria-label="三条示意曲线：学历倚重高位持平，兑换利益下降，同层竞争上升">
          <line x1="24" y1="180" x2="576" y2="180" stroke="var(--border-strong)" strokeWidth="1.5" />
          {[24, 300, 576].map((x) => (
            <line key={x} x1={x} y1="16" x2={x} y2="180" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 5" />
          ))}
          <line x1={markerX} y1="16" x2={markerX} y2="180" stroke="var(--accent-primary)" strokeWidth="2" style={{ transition: 'all .5s cubic-bezier(.3,.9,.3,1)' }} />
          <path d="M 24 40 C 200 40, 400 42, 576 44" pathLength={1} className={`curve ${seen ? 'drawn' : ''}`} stroke="var(--accent-primary)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M 24 46 C 200 60, 380 120, 576 166" pathLength={1} className={`curve ${seen ? 'drawn' : ''}`} style={{ transitionDelay: '.25s' }} stroke="var(--accent-secondary)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M 24 172 C 200 160, 400 92, 576 54" pathLength={1} className={`curve ${seen ? 'drawn' : ''}`} style={{ transitionDelay: '.5s' }} stroke="var(--accent-seal)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        </svg>
        <div className="mt-1 grid grid-cols-3 text-[0.76em] text-[var(--text-muted)]">
          <span>理想中的状况</span>
          <span className="text-center">现实</span>
          <span className="text-right">现在乃至未来</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.8em] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-2"><i className="h-1 w-6 rounded bg-[var(--accent-primary)]" />社会共识对学历的倚重</span>
          <span className="inline-flex items-center gap-2"><i className="h-1 w-6 rounded bg-[var(--accent-secondary)]" />高学历能兑换的利益</span>
          <span className="inline-flex items-center gap-2"><i className="h-1 w-6 rounded bg-[var(--accent-seal)]" />与低学历者同层竞争</span>
        </div>
        <IllustrativeNote>示意曲线：编者依原文的定性论述绘制，不是统计数据；原文并未给出任何数值。</IllustrativeNote>
      </div>
    </div>
  );
};

/* ======================================================================
   Proposition 5
   ====================================================================== */
export const Prop5Infographic: React.FC = () => (
  <div className="panel my-8 space-y-5">
    <PanelHead icon={Crown} kicker="LAB · 命题（五）" title="优越感的两个可能来源" badge="原文：至少肯定其一" />
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
      {BRANCHES.map((b, i) => (
        <React.Fragment key={b.id}>
          {i === 1 && (
            <div className="flex items-center justify-center font-serif text-[1.1em] font-bold text-[var(--accent-primary)] lg:flex-col">
              <span className="chip chip-gold">或</span>
            </div>
          )}
          <Reveal delay={i * 120} className="h-full">
            <div className={`card flex h-full flex-col gap-3 ${i === 0 ? '!border-[var(--accent-secondary)]/55' : '!border-[var(--accent-seal)]/55'}`}>
              <span className={`chip w-fit ${i === 0 ? 'chip-blue' : 'chip-seal'}`}>{b.badge}</span>
              <h4 className="font-serif text-[1.04em] font-bold leading-snug text-[var(--text-primary)]">{b.title}</h4>
              <BulletList items={b.points} tone={i === 0 ? 'blue' : 'seal'} />
              <p className="mt-auto border-t border-[var(--border-subtle)] pt-2.5 text-[0.84em] leading-relaxed text-[var(--text-secondary)]">{b.verdict}</p>
            </div>
          </Reveal>
        </React.Fragment>
      ))}
    </div>
    <p className="quote">原文：“{BRANCH_CLOSING}”</p>
    <p className="quote">原文：“……那他们也的确应该在法规的范围内、他人的忍耐限度内，尽量去宣扬自己的成功，并释放自己的优越感，因为这是他们应得的。”</p>
  </div>
);

/* ======================================================================
   Proposition 6
   ====================================================================== */
export const Prop6Infographic: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const sc = DEBATE_SCENARIOS[idx];
  return (
    <div className="panel my-8 space-y-5">
      <PanelHead icon={MessageSquareWarning} kicker="LAB · 命题（六）" title="“先亮学历”：行为的三种场景" />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-[0.86em] leading-relaxed">
        <div className="card"><div className="kicker">什么时候出现</div><p className="mt-1.5 text-[var(--text-secondary)]">{DEBATE_COMMON.trigger}</p></div>
        <div className="card"><div className="kicker">“学历”指什么</div><p className="mt-1.5 text-[var(--text-secondary)]">{DEBATE_COMMON.threshold}</p></div>
      </div>
      <Tabs
        label="三种场景"
        value={sc.id}
        onChange={(id) => setIdx(DEBATE_SCENARIOS.findIndex((s) => s.id === id))}
        items={DEBATE_SCENARIOS.map((s) => ({ id: s.id, label: s.label }))}
      />
      <div className="card grid grid-cols-1 gap-4 text-[0.86em] leading-relaxed lg:grid-cols-3">
        <div className="row-gold"><b>他们的做法</b>{sc.what}</div>
        <div className="row-blue"><b>被指出之后</b>{sc.excuse}</div>
        <div className="row-seal"><b>行为的本质</b>{sc.essence}</div>
      </div>
      <div>
        <div className="kicker mb-2">原文的收束：反向自证</div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {TRIPLE_REFUTATION.map((t, i) => (
            <Reveal key={t.k} delay={i * 100} className="h-full">
              <div className="card h-full text-center !border-[var(--accent-seal)]/45">
                <div className="font-serif text-[1.5em] font-bold text-[var(--accent-seal)]">{t.k}</div>
                <p className="mt-1 text-[0.86em] text-[var(--text-primary)]">{t.v}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <p className="quote mt-3">原文：“反而证明他们不光在智力与高学历相符这件事上存疑，同时也是低素质与低道德的。”</p>
      </div>
    </div>
  );
};
