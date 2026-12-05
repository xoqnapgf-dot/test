import { useState } from 'react';
import { Panel } from './Features';
import {
  Eye, Search, Hourglass, Network, Scale, Shield, Landmark, Home, Coins, Gavel,
  ArrowDown, Check, Unlock, ListChecks, Users, AlertTriangle, Scroll,
} from './Icons';

/* ---------- 2.1 三类资产处置 ---------- */
export function AssetFlow() {
  const cats = [
    {
      icon: <Home size={18} />, badge: '类别一', t: '可明确归还的私有财产',
      d: '被非法征收的土地、被强制合营的企业、被错判罚没的资产。',
      out: '立即 · 无条件 · 完整返还原始所有者或其继承人', tone: 'gold',
    },
    {
      icon: <Landmark size={18} />, badge: '类别二', t: '源于全民的公共生产资料',
      d: '央行、国企、能源与交通基础设施、自动化核心生产资料。',
      out: '置入「公共遗产信托」看管——是看管者，而非所有者；严禁规划改造，等待自由个体自愿协商认领', tone: 'draft',
    },
    {
      icon: <Coins size={18} />, badge: '类别三', t: '统治者的个人奢侈品',
      d: '豪宅、游艇、艺术收藏——源于贪腐，但非生产资料。',
      out: '公开拍卖 → ① 货币化赔偿受害者 ② 注入受审计的运营资金池（践行无征税权）', tone: 'seal',
    },
  ];
  return (
    <Panel tag="FIG 2.1-A" title="彻底返还 · 三类资产的精确处置" hint="法律过滤器">
      <div className="mb-4 flex items-center justify-center">
        <div className="inline-flex items-center gap-2 border border-line bg-bg2 px-5 py-2.5 font-sans text-[0.82rem] font-bold tracking-[0.12em]">
          <Gavel size={16} className="text-sealhi" /> 追缴的总赃物 <span className="font-mono text-[0.64rem] text-faint">举证责任完全在信托</span>
        </div>
      </div>
      <div className="mb-4 flex justify-center"><ArrowDown size={16} className="text-gold" /></div>
      <div className="grid gap-4 lg:grid-cols-3">
        {cats.map((c, i) => (
          <div key={i} className="node-card flex flex-col p-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[0.64rem] tracking-[0.22em]" style={{ color: c.tone === 'seal' ? 'var(--sealhi)' : c.tone === 'draft' ? 'var(--draft)' : 'var(--gold)' }}>{c.badge}</span>
              <span style={{ color: c.tone === 'seal' ? 'var(--sealhi)' : c.tone === 'draft' ? 'var(--draft)' : 'var(--gold)' }}>{c.icon}</span>
            </div>
            <div className="mt-2 font-serif text-[1.02rem] font-extrabold leading-snug">{c.t}</div>
            <p className="mt-2 font-sans text-[0.78rem] leading-relaxed text-mute">{c.d}</p>
            <div className="mt-auto pt-3">
              <div className="border-t border-line pt-3 font-sans text-[0.76rem] font-semibold leading-relaxed" style={{ color: c.tone === 'seal' ? 'var(--sealhi)' : 'var(--goldhi)' }}>
                → {c.out}
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 border-l-2 border-seal pl-3 font-sans text-[0.78rem] leading-relaxed text-mute">
        与「没收归新公有」的根本分野：任何无法证明源于侵犯的财富，无论规模多大，都受互不侵犯原则的绝对保护。
      </p>
    </Panel>
  );
}

/* ---------- 2.1 清算光谱 ---------- */
export function PurgeSpectrum() {
  const roles = [
    { t: '暴力执行者', d: '酷刑、强拆、截访的直接施暴者', tag: '执行' },
    { t: '权力寻租者', d: '贪腐与垄断特权的受益官员', tag: '受益' },
    { t: '制度设计者', d: '侵犯性法律的立法者与高层官僚', tag: '设计' },
    { t: '意识形态辩护人', d: '为侵犯提供正当性的宣传与学说', tag: '教唆' },
  ];
  return (
    <Panel tag="FIG 2.1-B" title="清算光谱 · 无一遗漏的罪责链条" hint="溯源追责">
      <div className="relative mb-6 h-1.5 w-full rounded-full" style={{ background: 'linear-gradient(90deg,var(--seal),var(--gold))' }}>
        {roles.map((_, i) => (
          <span key={i} className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
            style={{ left: `${12.5 + i * 25}%`, background: 'var(--panel)', borderColor: i < 2 ? 'var(--seal)' : 'var(--gold)' }} />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {roles.map((r, i) => (
          <div key={i} className="node-card p-4">
            <div className="font-mono text-[0.62rem] tracking-[0.24em]" style={{ color: i < 2 ? 'var(--sealhi)' : 'var(--gold)' }}>{r.tag}者</div>
            <div className="mt-1 font-serif text-[0.98rem] font-extrabold">{r.t}</div>
            <p className="mt-1.5 font-sans text-[0.74rem] leading-relaxed text-mute">{r.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="chip"><Check size={12} /> 不存在法不责众</span>
        <span className="chip"><Check size={12} /> 不存在受害者缺席</span>
        <span className="chip"><Check size={12} /> 不存在第三方赦免</span>
        <span className="chip"><AlertTriangle size={12} /> 严禁株连 · 绝对对等 · 举证责任</span>
      </div>
    </Panel>
  );
}

/* ---------- 2.1 中央与地方信托 ---------- */
export function TrustStructure() {
  return (
    <Panel tag="FIG 2.1-C" title="中央授权 × 地方执行 · 信托责任链" hint="可撤销的法律委托">
      <div className="mx-auto max-w-md">
        <div className="node-card border-gold p-5 text-center" style={{ borderColor: 'var(--plate-ring)' }}>
          <div className="font-mono text-[0.64rem] tracking-[0.26em] text-gold">CENTRAL TRUST</div>
          <div className="mt-1 font-serif text-lg font-black">中央信托 · 原则的守护者</div>
          <div className="mt-3 grid grid-cols-2 gap-2 font-sans text-[0.72rem] text-mute">
            <span className="border border-line bg-bg2 px-2 py-1.5">守护 SPCA 准绳</span>
            <span className="border border-line bg-bg2 px-2 py-1.5">管理总金库</span>
            <span className="border border-line bg-bg2 px-2 py-1.5">最终上诉审视</span>
            <span className="border border-line bg-bg2 px-2 py-1.5">无情审计监督</span>
          </div>
        </div>
        <div className="relative mx-auto my-1 h-12 w-full">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden>
            <path d="M200 0 V16 M200 16 H70 M200 16 H330 M70 16 V48 M200 16 V48 M330 16 V48" fill="none" stroke="var(--gold)" strokeWidth="1.2" className="flow-line" />
          </svg>
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-line bg-panel px-2 py-0.5 font-mono text-[0.6rem] tracking-[0.18em] text-sealhi">
            授权可撤销
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {['地方信托 α', '地方信托 β', '地方信托 γ'].map((t, i) => (
            <div key={i} className="node-card p-3 text-center">
              <div className="font-serif text-[0.86rem] font-bold">{t}</div>
              <div className="mt-1 font-sans text-[0.64rem] leading-relaxed text-faint">一线执行<br />初步仲裁</div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-center font-sans text-[0.76rem] leading-relaxed text-mute">
        违约即触发：公开「撤销授权令」→ 冻结财政 → 周边信誉良好的信托执行「二次清算」。<br className="hidden sm:block" />
        腐败只是合同违约事件，永远不会演变为内战。
      </p>
    </Panel>
  );
}

/* ---------- 2.1 权力消亡引擎 · 交互 ---------- */
const TASKS = [
  '追缴旧央行与国库的核心资产',
  '返还可明确归属的被掠夺私产',
  '清算垄断特权与权力寻租所得',
  '完成对系统性侵犯的对等矫正',
  '清偿正义债券 · 移交公共遗产',
];

export function TrustLocks() {
  const [done, setDone] = useState<boolean[]>(Array(TASKS.length).fill(false));
  const n = done.filter(Boolean).length;
  const power = Math.round((1 - n / TASKS.length) * 100);
  const dead = power === 0;
  const locks = [
    { icon: <Eye size={18} />, t: '第一重 · 激进透明', d: '不可篡改的公共账本：未记录的命令即无效命令，秘密在物理上无法存在。' },
    { icon: <Search size={18} />, t: '第二重 · 系统性不信任', d: '自动警报 + 猎犬原则：纠错悬赏基金让无数双逐利的眼睛永不懈怠。' },
    { icon: <Hourglass size={18} />, t: '第三重 · 程序性自毁', d: '任务清单驱动 + 日落条款：权力是一次性电池，完成即注销。' },
  ];
  return (
    <Panel tag="FIG 2.1-D" title="权力铁笼 · 消亡引擎" hint="交互 · 勾选任务清单">
      <div className="grid gap-3 lg:grid-cols-3">
        {locks.map((l, i) => (
          <div key={i} className="node-card p-4">
            <div className="flex items-center gap-2 text-gold">{l.icon}<span className="font-sans text-[0.8rem] font-bold">{l.t}</span></div>
            <p className="mt-2 font-sans text-[0.75rem] leading-relaxed text-mute">{l.d}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 border border-line bg-bg2 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <ListChecks size={17} className="text-gold" />
          <span className="font-sans text-[0.86rem] font-bold tracking-[0.1em]">核心任务清单</span>
          <span className="ml-auto font-mono text-[0.7rem] tracking-[0.14em] text-mute tabular">信托剩余权力 {power}%</span>
        </div>
        <div className="meter-track mt-3 h-2.5 w-full overflow-hidden rounded-full">
          <div className="meter-fill h-full rounded-full" style={{ width: `${power}%` }} />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {TASKS.map((t, i) => (
            <button key={i} onClick={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
              className="flex items-center gap-3 border border-line bg-panel px-3 py-2.5 text-left transition-all hover:border-gold"
              style={{ borderColor: done[i] ? 'var(--gold)' : undefined, opacity: done[i] ? 0.75 : 1 }}>
              <span className="flex h-5 w-5 flex-none items-center justify-center border font-mono text-[0.66rem]"
                style={{ borderColor: done[i] ? 'var(--gold)' : 'var(--line)', background: done[i] ? 'var(--gold)' : 'transparent', color: done[i] ? 'var(--bg)' : 'var(--mute)' }}>
                {done[i] ? <Check size={12} /> : i + 1}
              </span>
              <span className="font-sans text-[0.78rem] leading-snug" style={{ textDecoration: done[i] ? 'line-through' : 'none' }}>{t}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {dead ? (
            <div className="flex items-center gap-3 border px-4 py-2.5" style={{ borderColor: 'var(--gold)' }}>
              <Unlock size={18} className="text-gold" />
              <span className="font-serif text-[0.95rem] font-black tracking-[0.08em] text-gold">清单清空 · 机构自动终结</span>
              <span className="seal-stamp h-8 w-8 text-[0.7rem]">消亡</span>
            </div>
          ) : (
            <span className="font-sans text-[0.75rem] text-faint">每完成一项任务，对应权限依创始契约自动注销——它不是在衰落，而是在精确地完成自己。</span>
          )}
          {n > 0 && <button className="btn-ghost ml-auto" onClick={() => setDone(Array(TASKS.length).fill(false))}>重置</button>}
        </div>
      </div>
    </Panel>
  );
}

/* ---------- 2.2 三大自发系统 ---------- */
export function EcosystemTriad() {
  const sys = [
    { icon: <Network size={20} />, t: '声誉系统', d: '覆盖全社会、加密可验证的分布式信用统一场——所有信任与合作的起点。', ref: '2.2.3 · 1' },
    { icon: <Scale size={20} />, t: '仲裁 × 防卫', d: '仲裁机构裁决，防卫联合体依约执行；滥权者声誉破产，被市场淘汰。', ref: '2.2.3 · 2' },
    { icon: <Shield size={20} />, t: '广义安全', d: 'UBG 联合体承担公共危机管理，并含人道主义条款：灭绝性灾难时救济未签约者。', ref: '2.2.3 · 3' },
  ];
  return (
    <Panel tag="FIG 2.2-A" title="自组织生态 · 三大非强制系统" hint="伟大的交接之后">
      <div className="grid gap-4 md:grid-cols-3">
        {sys.map((s, i) => (
          <div key={i} className="node-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-gold">{s.icon}</span>
              <span className="font-mono text-[0.62rem] tracking-[0.18em] text-faint">{s.ref}</span>
            </div>
            <div className="mt-3 font-serif text-lg font-extrabold">{s.t}</div>
            <p className="mt-2 font-sans text-[0.8rem] leading-relaxed text-mute">{s.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-2 font-sans text-[0.76rem] text-faint">
        <Scroll size={14} className="text-gold" /> 清算信托以自身彻底消亡为最高成就 <Users size={14} className="ml-2 text-gold" /> 选择权完全交还每个主权个体
      </div>
    </Panel>
  );
}
