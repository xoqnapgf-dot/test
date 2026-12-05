import React, { useState } from 'react';
import type { FeatureKey } from '../content/structure';
import {
  Layers, Brain, Heart, Shield, Handshake, Target, Lock, Eye,
  Network, Scale, Users, Check, X, ArrowRight, ArrowDown,
  AlertTriangle, Unlink, Flame, Home, Coins, Activity,
  Wrench, Gavel, FileText,
} from './Icons';
import { AssetFlow, PurgeSpectrum, TrustStructure, TrustLocks, EcosystemTriad } from './Features2';
import { WholeIndividual, UbgRails, DualTrack, OrderLoop, VersusRounds, FourPillars, Equilibrium } from './Features3';

/* ---------- shared panel ---------- */
export function Panel({ tag, title, hint, children }: { tag: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="feature rv">
      <div className="feature-head">
        <span className="feature-tag">{tag}</span>
        <span className="feature-title">{title}</span>
        {hint && <span className="feature-hint">{hint}</span>}
      </div>
      <div className="feature-body">{children}</div>
    </div>
  );
}

function Stone({ icon, kicker, title, desc, refs }: { icon: React.ReactNode; kicker: string; title: string; desc: string; refs: string }) {
  return (
    <div className="node-card relative p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-gold">{icon}</span>
        <span className="font-mono text-[0.62rem] tracking-[0.18em] text-faint">{refs}</span>
      </div>
      <div className="font-sans text-[0.68rem] font-bold tracking-[0.3em] text-gold">{kicker}</div>
      <div className="mt-1 font-serif text-lg font-extrabold">{title}</div>
      <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">{desc}</p>
    </div>
  );
}

function ResultSeal({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <ArrowDown size={18} className="text-gold anim-cue" />
      <div className="relative inline-flex items-center gap-3 border border-line bg-bg2 px-7 py-3">
        <span className="absolute -left-px -top-px h-3 w-3 border-l border-t border-gold" />
        <span className="absolute -bottom-px -right-px h-3 w-3 border-b border-r border-gold" />
        <span className="seal-stamp h-8 w-8 text-sm">安</span>
        <span className="font-serif text-xl font-black tracking-[0.2em] gold-shimmer">{children}</span>
      </div>
    </div>
  );
}

/* ---------- 1.1 三大基石 ---------- */
function SovereigntyTriad() {
  return (
    <Panel tag="FIG 1.1-A" title="三大现实基石 → 个体主权" hint="公理化推演">
      <div className="grid gap-4 md:grid-cols-3">
        <Stone icon={<Layers size={22} />} kicker="本体论" title="物理实在的优先性" refs="公理 1.1.1–1.1.3"
          desc="一切现象必须依附物理载体；社会只是个体互动的抽象模式。把集体当作实体，即「具体化谬误」。" />
        <Stone icon={<Brain size={22} />} kicker="现象学" title="意识的绝对个体性" refs="公理 1.1.4–1.1.6"
          desc="感受质只发生在单个大脑之内，不可共享、不可融合。「集体意识」在本体论上不可能。" />
        <Stone icon={<Heart size={22} />} kicker="伦理学" title="感受性：价值的发源地" refs="公理 1.1.7–1.1.9"
          desc="没有感受就没有价值。能感受苦乐的个体，是唯一且不可还原的伦理主体。" />
      </div>
      <ResultSeal>个体主权</ResultSeal>
    </Panel>
  );
}

/* ---------- 1.1.9 推导链 ---------- */
function SelfChain() {
  const steps = [
    { code: '1.1.4', t: '「我」即我的意识体验', d: '现象学证明' },
    { code: '1.1.1', t: '意识依赖于我的身体', d: '本体论公理' },
    { code: '1.1.7', t: '伦理以感受者为锚点', d: '伦理学公理' },
    { code: '∴', t: '自我所有权必然成立', d: '逻辑结论' },
  ];
  return (
    <Panel tag="FIG 1.1-B" title="自我所有权 · 四步推导链" hint="论证 1.1.9">
      <div className="grid gap-3 md:grid-cols-4">
        {steps.map((s, i) => (
          <div key={i} className="relative">
            <div className={`node-card h-full p-4 ${i === 3 ? 'border-gold' : ''}`} style={i === 3 ? { borderColor: 'var(--gold)' } : undefined}>
              <div className="font-mono text-[0.66rem] tracking-[0.2em] text-gold">{s.code === '∴' ? '∴ Q.E.D.' : `公理 ${s.code}`}</div>
              <div className="mt-2 font-serif text-[0.98rem] font-bold leading-snug">{s.t}</div>
              <div className="mt-2 font-sans text-[0.7rem] tracking-[0.14em] text-faint">{s.d}</div>
            </div>
            {i < 3 && (
              <ArrowRight size={16} className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-gold md:block" />
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 border-l-2 border-seal pl-3 font-sans text-[0.8rem] leading-relaxed text-mute">
        任何未经知情同意而施加的身体强制，都是对唯一伦理主体的根本性否定。
      </p>
    </Panel>
  );
}

/* ---------- 1.2 心理侵犯分层 ---------- */
function PsychLayers() {
  const conds = [
    { icon: <Target size={15} />, t: '目标的特定性', d: '针对具体个体' },
    { icon: <Activity size={15} />, t: '行为的持续性', d: '反复系统性骚扰' },
    { icon: <Eye size={15} />, t: '手段的侵入性', d: '侵犯个人隐私' },
    { icon: <AlertTriangle size={15} />, t: '后果的毁灭性', d: '导向精神崩溃' },
  ];
  return (
    <Panel tag="FIG 1.2-A" title="客观侵犯 vs 主观伤害 · 分层应对框架" hint="心理围城模型">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="vs-col win p-5">
          <div className="flex items-center gap-2 font-sans text-sm font-bold text-gold"><Gavel size={17} /> 客观侵犯 → 法律</div>
          <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">
            物理边界客观可验证，可由中立第三方裁决。拳头、子弹、污染物、欺诈——以及满足全部四条件的「心理围城」。
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip"><Lock size={12} /> 可强制矫正</span>
            <span className="chip"><Scale size={12} /> 对等原则</span>
          </div>
        </div>
        <div className="vs-col p-5">
          <div className="flex items-center gap-2 font-sans text-sm font-bold text-mute"><Users size={17} /> 主观伤害 → 社会</div>
          <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">
            同一句话，A 大笑、B 无感、C 痛苦。若以主观感受动用暴力，将沦为「最敏感者的暴政」。
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip"><Home size={12} /> 财产权边界</span>
            <span className="chip"><Unlink size={12} /> 社会排斥</span>
            <span className="chip"><Coins size={12} /> 民事救济</span>
          </div>
        </div>
      </div>
      <div className="mt-5 border border-line bg-bg2 p-4">
        <div className="mb-3 flex items-center gap-2 font-sans text-[0.78rem] font-bold tracking-[0.14em] text-sealhi">
          <AlertTriangle size={15} /> 「间接心理侵犯」须同时满足四条件（公共领域）
        </div>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {conds.map((c, i) => (
            <div key={i} className="flex items-start gap-2 border border-line bg-panel px-3 py-2.5">
              <span className="mt-0.5 text-sealhi">{c.icon}</span>
              <span>
                <span className="block font-sans text-[0.78rem] font-bold">{c.t}</span>
                <span className="block font-sans text-[0.68rem] text-faint">{c.d}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 font-sans text-[0.74rem] leading-relaxed text-faint">
          在存在默示安全契约的封闭环境（学校、公司）中，权力不对等下的系统性精神打压，可依「违背契约 + 间接心理侵犯」双重叠加矫正。
        </p>
      </div>
    </Panel>
  );
}

/* ---------- 1.2 三关测试 · 交互 ---------- */
const GATES = [
  {
    name: '第一关 · 侵犯性测试',
    q: '是否构成对自我所有权或正当财产的直接物理干涉、欺诈，或间接心理侵犯？',
    yes: '进入第二关', no: '不构成法理侵犯 → 交由社会工具箱',
    case: '公布裸照旨在「摧毁」而非「表达」：侵入隐私、定向攻击、导向精神崩溃——完全符合「心理围城」模型。',
  },
  {
    name: '第二关 · 发起性测试',
    q: '是否为首先发起的行为，而非对正在进行的侵犯所做的对等防卫？',
    yes: '进入第三关', no: '合法自卫 → 不构成侵犯',
    case: 'B 并未对 A 进行任何初始侵犯，A 的威胁是首先发起的。',
  },
  {
    name: '第三关 · 同意性测试',
    q: '该侵犯行为是否违背了对方的知情同意？',
    yes: '最终判定为「侵犯」', no: '知情同意 → 不构成侵犯',
    case: 'B 显然没有、也不可能在被胁迫中给出知情同意。',
  },
];

function NapGates() {
  const [step, setStep] = useState(0); // 0..3
  const done = step >= 3;
  return (
    <Panel tag="FIG 1.2-B" title="侵犯溯源 · 三关检验" hint="交互推演 · 点击推进">
      <div className="mb-4 border border-line bg-bg2 px-4 py-3 font-serif text-[0.92rem] leading-relaxed">
        <span className="mr-2 font-sans text-[0.68rem] font-bold tracking-[0.24em] text-sealhi">被分析行为</span>
        A 威胁 B：“如果你不给我钱，我就公布你的裸照。”
      </div>
      <div className="space-y-3">
        {GATES.map((g, i) => {
          const passed = step > i;
          const current = step === i;
          return (
            <div key={i} className={`gate p-4 ${passed ? 'passed' : ''} ${current ? 'current' : ''}`} style={{ opacity: step < i ? 0.45 : 1 }}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[0.7rem] ${passed ? 'border-gold bg-gold text-bg' : 'border-line text-mute'}`}
                  style={passed ? { background: 'var(--gold)', color: 'var(--bg)' } : undefined}>
                  {passed ? <Check size={13} /> : i + 1}
                </span>
                <span className="font-sans text-[0.86rem] font-bold tracking-[0.08em]">{g.name}</span>
                {passed && <span className="ml-auto font-mono text-[0.66rem] tracking-[0.2em] text-gold">PASSED</span>}
              </div>
              <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">{g.q}</p>
              {(passed || current) && (
                <p className="mt-2 border-l-2 border-gold pl-3 font-sans text-[0.78rem] leading-relaxed text-ink">
                  <span className="text-gold">例析：</span>{g.case}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-sans text-[0.7rem] text-faint">
                <span><span className="text-gold">是 →</span> {g.yes}</span>
                <span><span className="text-sealhi">否 →</span> {g.no}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {!done ? (
          <button className="btn-solid" onClick={() => setStep((s) => s + 1)}>
            {step === 2 ? '得出裁决' : '推进检验'} <ArrowRight size={15} />
          </button>
        ) : (
          <div className="flex items-center gap-3 border border-gold bg-bg2 px-5 py-3" style={{ borderColor: 'var(--gold)' }}>
            <span className="seal-stamp h-9 w-9 text-base">侵</span>
            <span>
              <span className="block font-serif text-[1rem] font-black tracking-[0.1em] text-gold">三关全部通过 · 判定为侵犯</span>
              <span className="block font-sans text-[0.72rem] text-mute">程序正义取代直觉判断，分析回归第一性原则。</span>
            </span>
          </div>
        )}
        {step > 0 && (
          <button className="btn-ghost" onClick={() => setStep(0)}>重置推演</button>
        )}
      </div>
    </Panel>
  );
}

/* ---------- 1.2 财产权双起源 ---------- */
function PropertyTwin() {
  return (
    <Panel tag="FIG 1.2-C" title="正当财产权 · 两条唯一起源" hint="公理 1.2.4 / 1.2.5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="node-card p-5">
          <div className="flex items-center gap-2 text-gold"><Wrench size={19} /><span className="font-mono text-[0.66rem] tracking-[0.2em]">AXIOM 1.2.4</span></div>
          <div className="mt-2 font-serif text-lg font-extrabold">首次占用 · 起源</div>
          <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">对无主资源注入劳动，完成目的性转化，并作出客观边界宣告。荒地 → 农田，矿石 → 金属。</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip"><Target size={12} /> 目的性转化</span>
            <span className="chip"><FileText size={12} /> 客观边界宣告</span>
          </div>
        </div>
        <div className="node-card p-5">
          <div className="flex items-center gap-2 text-gold"><Handshake size={19} /><span className="font-mono text-[0.66rem] tracking-[0.2em]">AXIOM 1.2.5</span></div>
          <div className="mt-2 font-serif text-lg font-extrabold">自愿转移 · 流转</div>
          <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">所有者以非强制、非欺诈的方式，将所有权转移给自愿接受的个体。起源正当 + 每次转移正当 = 始终正当。</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip">贸易</span><span className="chip">赠与</span><span className="chip">继承</span><span className="chip">雇佣</span>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center font-serif text-[0.95rem] font-bold tracking-[0.08em] text-goldhi">
        捍卫财产权，就是捍卫自我所有权本身。
      </p>
    </Panel>
  );
}

/* ---------- 1.3 三层次演化 ---------- */
function MutualLadder() {
  const steps = [
    { n: 'Ⅰ', t: '原始互惠', d: '农夫 A 与 B 的生存保险：以边际效用递减的盈余，对冲毁灭性的无限风险。', icon: <Handshake size={18} /> },
    { n: 'Ⅱ', t: '声誉网络', d: '履约记录成为可变现的社会资本；背叛 = 社会性自杀。重复博弈让守约成为最优解。', icon: <Network size={18} /> },
    { n: 'Ⅲ', t: '制度化互助', d: '多方风险池契约 → 专业精算 → 保险：把不可测的个体灾难，转化为可预测的稳定成本。', icon: <Shield size={18} /> },
  ];
  return (
    <Panel tag="FIG 1.3-A" title="自愿互助 · 三层演化阶梯" hint="从二人世界到协作科学">
      <div className="grid items-end gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={i} className="node-card relative p-5" style={{ marginTop: 0 }}>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-disp text-3xl font-bold text-gold" style={{ opacity: 0.5 + i * 0.25 }}>{s.n}</span>
              <span className="text-gold">{s.icon}</span>
            </div>
            <div className="font-serif text-lg font-extrabold">{s.t}</div>
            <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">{s.d}</p>
            <div className="mt-3 h-1 w-full bg-bg2">
              <div className="h-full" style={{ width: `${(i + 1) * 33.3}%`, background: 'linear-gradient(90deg,var(--gold),var(--seal))' }} />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ---------- 1.3 义务与美德 ---------- */
function DutyVirtue() {
  return (
    <Panel tag="FIG 1.3-B" title="法理义务 vs 道德美德 · 绝对界线" hint="以「见死不救」为试金石">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="vs-col win p-5">
          <div className="flex items-center gap-2 font-sans text-sm font-bold text-gold"><Lock size={16} /> 法理义务 · 可强制</div>
          <ul className="mt-3 space-y-2 font-sans text-[0.82rem] leading-relaxed">
            <li className="flex gap-2"><span className="text-gold">①</span> 普适消极义务：互不侵犯</li>
            <li className="flex gap-2"><span className="text-gold">②</span> 特殊积极义务：履行自愿契约</li>
          </ul>
          <p className="mt-3 font-sans text-[0.72rem] text-faint">唯一来源：个体本人明确或默示的同意。</p>
        </div>
        <div className="vs-col p-5">
          <div className="flex items-center gap-2 font-sans text-sm font-bold text-mute"><Heart size={16} /> 道德美德 · 不可强制</div>
          <ul className="mt-3 space-y-2 font-sans text-[0.82rem] leading-relaxed text-mute">
            <li className="flex gap-2"><span>·</span> 自发援助、不求回报的行善</li>
            <li className="flex gap-2"><span>·</span> 应获最高赞美与声誉回报</li>
          </ul>
          <p className="mt-3 font-sans text-[0.72rem] text-faint">强制行善本身，即是对自我所有权的首先侵犯。</p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {[
          { icon: <X size={14} />, t: '道德上极度败坏', c: 'var(--sealhi)' },
          { icon: <Check size={14} />, t: '法理上不构成侵犯', c: 'var(--gold)' },
          { icon: <AlertTriangle size={14} />, t: '强制救援 = 新的侵犯', c: 'var(--sealhi)' },
        ].map((x, i) => (
          <div key={i} className="flex items-center gap-2 border border-line bg-bg2 px-3 py-2.5 font-sans text-[0.78rem] font-semibold">
            <span style={{ color: x.c }}>{x.icon}</span>{x.t}
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ---------- 1.3 战略与战术 ---------- */
function StrategyTactics() {
  return (
    <Panel tag="FIG 1.3-C" title="互助道德 · 战略与战术两翼" hint="1.3.5 – 1.3.7">
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
        <div className="node-card p-5">
          <div className="flex items-center gap-2 text-gold"><Shield size={18} /><span className="font-sans text-[0.7rem] font-bold tracking-[0.26em]">战略支柱</span></div>
          <div className="mt-2 font-serif text-lg font-extrabold">宏观风险 → 契约互助</div>
          <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">可统计、可预测的系统性风险（地震率、发病率、衰老），交由自愿契约与保险联合体——社会的安全网。</p>
        </div>
        <div className="hidden items-center md:flex"><span className="seal-stamp h-12 w-12 text-lg">互助</span></div>
        <div className="node-card p-5">
          <div className="flex items-center gap-2 text-gold"><Flame size={18} /><span className="font-sans text-[0.7rem] font-bold tracking-[0.26em]">战术支柱</span></div>
          <div className="mt-2 font-serif text-lg font-extrabold">微观危机 → 共情协作</div>
          <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">不可预契约化的突发危机（工伤、火灾、心脏骤停），由自发共情即时响应——社会的免疫细胞。</p>
        </div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="border border-line bg-bg2 px-4 py-2.5 font-sans text-[0.76rem] text-mute"><span className="text-sealhi">仅有契约</span> → 反应迟钝的官僚机器</div>
        <div className="border border-line bg-bg2 px-4 py-2.5 font-sans text-[0.76rem] text-mute"><span className="text-sealhi">仅有共情</span> → 脆弱不堪的原始部落</div>
      </div>
      <p className="mt-4 text-center font-serif text-[0.95rem] font-bold text-goldhi">用最坚固的理性地基，托举起最温暖的道德天空。</p>
    </Panel>
  );
}

/* ---------- host ---------- */
export function FeatureHost({ k }: { k: FeatureKey }) {
  switch (k) {
    case 'SovereigntyTriad': return <SovereigntyTriad />;
    case 'SelfChain': return <SelfChain />;
    case 'PsychLayers': return <PsychLayers />;
    case 'NapGates': return <NapGates />;
    case 'PropertyTwin': return <PropertyTwin />;
    case 'MutualLadder': return <MutualLadder />;
    case 'DutyVirtue': return <DutyVirtue />;
    case 'StrategyTactics': return <StrategyTactics />;
    case 'AssetFlow': return <AssetFlow />;
    case 'PurgeSpectrum': return <PurgeSpectrum />;
    case 'TrustStructure': return <TrustStructure />;
    case 'TrustLocks': return <TrustLocks />;
    case 'EcosystemTriad': return <EcosystemTriad />;
    case 'WholeIndividual': return <WholeIndividual />;
    case 'UbgRails': return <UbgRails />;
    case 'DualTrack': return <DualTrack />;
    case 'OrderLoop': return <OrderLoop />;
    case 'VersusRounds': return <VersusRounds />;
    case 'FourPillars': return <FourPillars />;
    case 'Equilibrium': return <Equilibrium />;
    default: return null;
  }
}
