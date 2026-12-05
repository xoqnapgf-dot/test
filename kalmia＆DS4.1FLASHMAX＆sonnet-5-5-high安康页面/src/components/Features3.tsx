import { useState } from 'react';
import { Panel } from './Features';
import {
  Compass, Heart, Anchor, Shield, Flame, Waves, Home, Coins, Activity,
  GraduationCap, Wrench, Scroll, Network, Scale, AlertTriangle,
  ArrowDown, ArrowRight, Ship, Check, X, Layers, Brain, Handshake,
} from './Icons';

/* ---------- 3.1 完整个体 ---------- */
export function WholeIndividual() {
  const dims = [
    { icon: <Compass size={19} />, t: '精神上的独立者', d: '以现实为检验真理的唯一标准，不盲从任何外在权威。' },
    { icon: <Heart size={19} />, t: '道德上的自觉者', d: '互不侵犯源于共情与尊重，互助是最高级的理性生存策略。' },
    { icon: <Anchor size={19} />, t: '经济上的自足者', d: '彻底摆脱为生存而被迫劳动的「必然王国」。' },
  ];
  return (
    <Panel tag="FIG 3.1-A" title="完整个体 · 三维一体" hint="理性与情感的辩证统一">
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="border border-line bg-bg2 p-4">
          <div className="flex items-center gap-2 font-sans text-[0.8rem] font-bold text-sealhi"><Heart size={15} /> 情感 = 价值与航向的唯一源泉</div>
          <p className="mt-1.5 font-sans text-[0.74rem] leading-relaxed text-mute">意义、目标、爱、审美与创造欲望——没有情感，行动便没有目的。</p>
        </div>
        <div className="border border-line bg-bg2 p-4">
          <div className="flex items-center gap-2 font-sans text-[0.8rem] font-bold text-gold"><Brain size={15} /> 理性 = 抵达目的的最强工具</div>
          <p className="mt-1.5 font-sans text-[0.74rem] leading-relaxed text-mute">逻辑、科学、战略与计算——为情感确立的航向打造最坚固的船舟。</p>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {dims.map((d, i) => (
          <div key={i} className="node-card p-5 text-center">
            <span className="inline-flex text-gold">{d.icon}</span>
            <div className="mt-2 font-serif text-[1.02rem] font-extrabold">{d.t}</div>
            <p className="mt-2 font-sans text-[0.76rem] leading-relaxed text-mute">{d.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-col items-center gap-2">
        <ArrowDown size={16} className="text-gold anim-cue" />
        <div className="inline-flex items-center gap-3 border border-line bg-bg2 px-6 py-2.5">
          <span className="seal-stamp h-8 w-8 text-sm">人</span>
          <span className="font-serif text-lg font-black tracking-[0.16em] gold-shimmer">完整个体 · 社会的目的本身</span>
        </div>
      </div>
    </Panel>
  );
}

/* ---------- 3.2 UBG 双轨与义务 ---------- */
export function UbgRails() {
  const goods = [
    { icon: <Flame size={16} />, t: '生存资料', d: '定制食物 · 饮水 · 能源' },
    { icon: <Home size={16} />, t: '居住资料', d: '高科技住所永久使用权' },
    { icon: <Activity size={16} />, t: '健康资料', d: '全周期自动化医疗' },
    { icon: <GraduationCap size={16} />, t: '发展资料', d: '知识库 · 科研设施 · 终身教育' },
  ];
  const duties = [
    { icon: <Wrench size={16} />, t: '必要体系劳动', d: '诊断创造 · 伦理监督 · 危机探索，人均每年约一百小时，公平轮换。' },
    { icon: <GraduationCap size={16} />, t: '学习与创新重心', d: '最高荣誉给予进一步解放人类的创造者。' },
    { icon: <Scroll size={16} />, t: '遗产代际互助', d: '保障继承人丰厚启动资源后，主要部分自愿回归公共池，防止财富壁垒固化。' },
  ];
  return (
    <Panel tag="FIG 3.2-A" title="UBG 契约 · 双轨保障与三大义务" hint="契约共有制 · 自愿加入">
      <div className="space-y-3">
        <div className="track-lane p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[0.62rem] tracking-[0.22em] text-gold">TRACK 1</span>
            <span className="font-serif text-[1rem] font-extrabold">实物保障轨</span>
            <span className="ml-auto font-sans text-[0.7rem] text-faint">无条件 · 按需 · 与劳动雇佣彻底脱钩</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {goods.map((g, i) => (
              <div key={i} className="flex items-start gap-2 border border-line bg-panel px-3 py-2.5">
                <span className="mt-0.5 text-gold">{g.icon}</span>
                <span>
                  <span className="block font-sans text-[0.78rem] font-bold">{g.t}</span>
                  <span className="block font-sans text-[0.66rem] leading-snug text-faint">{g.d}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="track-lane p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[0.62rem] tracking-[0.22em] text-draft" style={{ color: 'var(--draft)' }}>TRACK 2</span>
            <span className="font-serif text-[1rem] font-extrabold">货币补充轨</span>
            <span className="ml-auto font-sans text-[0.7rem] text-faint">定期统一发放 · 个性化市场</span>
          </div>
          <p className="mt-2 flex items-center gap-2 font-sans text-[0.78rem] text-mute">
            <Coins size={15} className="text-gold" /> 购买一切非必要的个性化商品与服务——选择自由与生活多样性，告别单调与僵化。
          </p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        {duties.map((d, i) => (
          <div key={i} className="node-card p-4">
            <div className="flex items-center gap-2 text-gold">{d.icon}<span className="font-sans text-[0.8rem] font-bold">义务 {i + 1} · {d.t}</span></div>
            <p className="mt-2 font-sans text-[0.74rem] leading-relaxed text-mute">{d.d}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center font-sans text-[0.76rem] text-faint">
        尊重「不参与」的自由——这是契约共有制与国家强制公有制的本质区别。
      </p>
    </Panel>
  );
}

/* ---------- 3.3 双轨制 · 崩溃模拟 (native HTML: crisp & legible on phones) ---------- */
const MKT_PTS = (() => {
  const pts: string[] = [];
  for (let x = 0; x <= 800; x += 16) {
    const seed = Math.sin(x * 12.9898 + 4.1) * 43758.5453;
    const r = seed - Math.floor(seed);
    const trend = Math.sin(x / 130) * 14;
    pts.push(`${x},${(46 + trend + (r - 0.5) * 34).toFixed(1)}`);
  }
  return pts.join(' ');
})();
/* the crash path: same opening, then a cliff, then a jittery floor */
const CRASH_PTS = (() => {
  const pts: string[] = [];
  for (let x = 0; x <= 800; x += 16) {
    const seed = Math.sin(x * 9.1 + 2.3) * 43758.5453;
    const r = seed - Math.floor(seed);
    let y: number;
    if (x < 288) y = 46 + Math.sin(x / 130) * 14 + (r - 0.5) * 22;
    else if (x < 352) y = 40 + ((x - 288) / 64) * 46;
    else y = 82 + (r - 0.5) * 6;
    pts.push(`${x},${y.toFixed(1)}`);
  }
  return pts.join(' ');
})();

export function DualTrack() {
  const [mode, setMode] = useState<'new' | 'old'>('new');
  const [crashed, setCrashed] = useState(false);
  const survivalCrash = crashed && mode === 'old';
  const sink: React.CSSProperties = {
    transition: 'transform 1.4s cubic-bezier(0.34,1.3,0.5,1), opacity 1s, filter 1s',
  };
  return (
    <Panel tag="FIG 3.3-A" title="双轨制防火墙 · 经济危机终结实验" hint="交互 · 引爆一场市场泡沫">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex border border-line bg-bg2 p-0.5" role="group" aria-label="选择世界">
          {(['new', 'old'] as const).map((m) => (
            <button key={m} onClick={() => { setMode(m); setCrashed(false); }} aria-pressed={mode === m}
              className="px-3 py-1.5 font-sans text-[0.74rem] font-bold tracking-[0.08em] transition-all"
              style={mode === m ? { background: 'var(--gold)', color: 'var(--bg)' } : { color: 'var(--mute)' }}>
              {m === 'new' ? '新世界 · 双轨制' : '旧世界 · 单轨捆绑'}
            </button>
          ))}
        </div>
        <button className="btn-ghost sm:ml-auto" onClick={() => setCrashed((c) => !c)}>
          {crashed ? '恢复市场' : <><Flame size={14} /> 引爆市场泡沫</>}
        </button>
      </div>

      <div className="space-y-2.5">
        {/* survival lane */}
        <div className="track-lane p-4" style={{ ...sink, transform: survivalCrash ? 'translateY(10px) scale(0.985)' : 'none', opacity: survivalCrash ? 0.55 : 1, filter: survivalCrash ? 'grayscale(0.9)' : 'none' }}>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-[1rem] font-extrabold text-gold">生存与发展区</span>
            <span className="font-sans text-[0.72rem] text-faint">契约共产经济体 · 按需分配 · 非货币化</span>
          </div>
          <div className="dt-flow mt-3.5" style={{ opacity: survivalCrash ? 0.2 : 1 }} />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {['住所', '能源', '食物', '医疗', '教育'].map((t) => (
              <span key={t} className="chip !py-0.5 !text-[0.7rem]">{t}</span>
            ))}
          </div>
        </div>

        {/* firewall / chain */}
        <div className="relative overflow-hidden rounded-sm border px-3 py-1.5 text-center" style={{ borderColor: 'var(--line)' }}>
          {mode === 'new' ? (
            <>
              <span className="firewall absolute inset-0" aria-hidden />
              <span className="relative inline-block bg-panel px-3 font-sans text-[0.7rem] font-bold tracking-[0.3em]" style={{ color: 'var(--sealhi)' }}>结构性防火墙 · 不可逾越</span>
            </>
          ) : (
            <span className="font-sans text-[0.7rem] font-bold tracking-[0.2em]" style={{ color: 'var(--sealhi)' }}>⛓ 生存与市场被死死捆绑在一起</span>
          )}
        </div>

        {/* market lane */}
        <div className="track-lane p-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-serif text-[1rem] font-extrabold" style={{ color: 'var(--draft)' }}>个性化市场区</span>
            <span className="font-sans text-[0.72rem] text-faint">个体价值交换 · 全球健全货币 · 价格信号</span>
          </div>
          <svg viewBox="0 0 800 92" preserveAspectRatio="none" className="mt-3 h-20 w-full overflow-hidden" aria-hidden>
            <g style={{ opacity: crashed ? 0 : 1, transition: 'opacity 0.5s' }}>
              <polyline points={MKT_PTS} fill="none" stroke="var(--draft)" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
              <polyline points={`${MKT_PTS} 800,92 0,92`} fill="var(--draft)" opacity="0.1" />
            </g>
            <g style={{ opacity: crashed ? 1 : 0, transition: 'opacity 0.7s 0.1s' }}>
              <polyline points={CRASH_PTS} fill="none" stroke="var(--seal)" strokeWidth="2.4" vectorEffect="non-scaling-stroke" className={crashed ? 'dt-draw' : ''} pathLength={1} />
              <polyline points={`${CRASH_PTS} 800,92 0,92`} fill="var(--seal)" opacity="0.13" />
            </g>
          </svg>
          <div className="mt-1 min-h-[1.25rem] font-sans text-[0.76rem] font-bold" style={{ color: crashed ? 'var(--sealhi)' : 'var(--faint)' }}>
            {crashed ? (mode === 'new' ? '泡沫破裂 · 波动被隔离在市场区内' : '泡沫破裂 · 失业与破产席卷全社会') : '市场正常波动中……'}
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="border border-line bg-bg2 p-4">
          <div className="font-sans text-[0.7rem] font-bold tracking-[0.2em] text-faint">生存根基</div>
          <div className="mt-1 flex items-center gap-2 font-serif text-[1rem] font-extrabold" style={{ color: survivalCrash ? 'var(--sealhi)' : 'var(--goldhi)' }}>
            {survivalCrash ? <><X size={16} /> 衣食住行陷入绝境</> : <><Check size={16} /> 安如磐石 · 分毫未损</>}
          </div>
          <p className="mt-1 font-sans text-[0.72rem] leading-relaxed text-mute">
            {survivalCrash ? '住所、食物、医疗随市场一同崩塌。' : '住所、能源、食物、医疗、教育由实物保障轨持续供给。'}
          </p>
        </div>
        <div className="border border-line bg-bg2 p-4">
          <div className="font-sans text-[0.7rem] font-bold tracking-[0.2em] text-faint">危机影响范围</div>
          <div className="mt-1 flex items-center gap-2 font-serif text-[1rem] font-extrabold" style={{ color: mode === 'new' ? 'var(--goldhi)' : 'var(--sealhi)' }}>
            {mode === 'new' ? <><Shield size={16} /> 仅娱乐方式与财富排名</> : <><AlertTriangle size={16} /> 生存灾难 · 动荡甚至战争</>}
          </div>
          <p className="mt-1 font-sans text-[0.72rem] leading-relaxed text-mute">
            {mode === 'new' ? '经济危机被降级为一场市场波动。' : '经济危机摧毁无数家庭的生存底线。'}
          </p>
        </div>
      </div>
    </Panel>
  );
}

/* ---------- 3.4 秩序闭环 ---------- */
export function OrderLoop() {
  const nodes = [
    { x: 200, y: 52, t: '声誉系统', s: '可验证记录', icon: <Network size={16} /> },
    { x: 348, y: 200, t: '仲裁机构', s: '公正裁决', icon: <Scale size={16} /> },
    { x: 200, y: 348, t: '防卫联合体', s: '依约执行', icon: <Shield size={16} /> },
    { x: 52, y: 200, t: '契约网络', s: '自愿委托', icon: <Handshake size={16} /> },
  ];
  return (
    <Panel tag="FIG 3.4-A" title="自发秩序 · 声誉驱动的闭环" hint="市场化防卫与仲裁">
      <div className="mx-auto max-w-[420px]">
        <svg viewBox="0 0 400 400" className="w-full" role="img" aria-label="秩序闭环图">
          <circle cx="200" cy="200" r="148" fill="none" stroke="var(--gold)" strokeWidth="1.3" className="flow-line" />
          <circle cx="200" cy="200" r="112" fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="2 6" />
          <text x="200" y="192" textAnchor="middle" fill="var(--ink)" fontSize="21" fontWeight="900" fontFamily="var(--font-serif)">自发秩序</text>
          <text x="200" y="214" textAnchor="middle" fill="var(--faint)" fontSize="10.5" fontFamily="var(--font-sans)" letterSpacing="2">契约自由 × 退出自由</text>
          {nodes.map((n, i) => (
            <g key={i}>
              <circle cx={n.x} cy={n.y} r="40" fill="var(--panel)" stroke="var(--plate-ring)" strokeWidth="1.2" />
              <circle cx={n.x} cy={n.y} r="44" fill="none" stroke="var(--line)" strokeWidth="0.8" />
              <text x={n.x} y={n.y - 2} textAnchor="middle" fill="var(--goldhi)" fontSize="13.5" fontWeight="800" fontFamily="var(--font-serif)">{n.t}</text>
              <text x={n.x} y={n.y + 16} textAnchor="middle" fill="var(--faint)" fontSize="9.5" fontFamily="var(--font-sans)">{n.s}</text>
            </g>
          ))}
        </svg>
      </div>
      <p className="mt-3 text-center font-sans text-[0.78rem] leading-relaxed text-mute">
        背离契约与公正的成本，永远高于短期收益——声誉是这个生态系统中流淌的血液。<br />
        退出自由不等于逃避责任：已产生的契约义务仍可被仲裁追索。
      </p>
    </Panel>
  );
}

/* ---------- 3.5 三轮对决 ---------- */
export function VersusRounds() {
  const rounds = [
    {
      no: '对比一', t: '权力消亡的机制',
      a: { h: '机械自毁程序', d: '财政安乐死 + 任务清单剥离 + 日落条款——写在账本上的数学必然。' },
      b: { h: '有机凋亡神话', d: '寄望专政机器「自然凋亡」，历史已证伪：权力只会无限强化。' },
    },
    {
      no: '对比二', t: '公有制的性质',
      a: { h: '契约共有 · 产权清晰', d: '所有权归于每一个可识别的签约成员，边界、规则、退出机制由契约精确定义。' },
      b: { h: '全民所有 · 实质官有', d: '「所有人拥有」= 没有人拥有；产权真空必然由不可问责的官僚填补。' },
    },
    {
      no: '对比三', t: '个体的地位',
      a: { h: '终极的主权者', d: '个体是目的本身；「不参与的自由」是最高试金石。' },
      b: { h: '被规划的螺丝钉', d: '由谁定义你的「能」？由谁裁决你的「需」？定义权旁落即奴役。' },
    },
  ];
  return (
    <Panel tag="FIG 3.5-A" title="终极愿景的对决 · 三个回合" hint="科学蓝图 vs 历史神学">
      <div className="space-y-4">
        {rounds.map((r, i) => (
          <div key={i}>
            <div className="mb-2 flex items-center gap-3">
              <span className="font-mono text-[0.64rem] tracking-[0.24em] text-gold">{r.no}</span>
              <span className="font-serif text-[1rem] font-extrabold">{r.t}</span>
              <span className="h-px flex-1 bg-line" style={{ background: 'var(--line)' }} />
            </div>
            <div className="grid items-stretch gap-2 md:grid-cols-[1fr_auto_1fr]">
              <div className="vs-col win p-4">
                <div className="flex items-center gap-2 font-sans text-[0.82rem] font-bold text-gold"><Check size={14} /> {r.a.h}</div>
                <p className="mt-1.5 font-sans text-[0.75rem] leading-relaxed text-mute">{r.a.d}</p>
              </div>
              <div className="hidden items-center md:flex"><span className="font-disp text-sm font-bold text-faint">VS</span></div>
              <div className="vs-col p-4">
                <div className="flex items-center gap-2 font-sans text-[0.82rem] font-bold text-mute"><X size={14} /> {r.b.h}</div>
                <p className="mt-1.5 font-sans text-[0.75rem] leading-relaxed text-mute">{r.b.d}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-5 border-l-2 border-seal pl-3 font-serif text-[0.92rem] font-bold leading-relaxed">
        一个从现实出发，构建服务于人的未来；另一个从幻想出发，构建吞噬人的轨道。
      </p>
    </Panel>
  );
}

/* ---------- 4.1 四大支柱 ---------- */
export function FourPillars() {
  const pillars = [
    { icon: <Layers size={19} />, t: '物理学的裁决', d: '个体是唯一实在；集体只是语言工具。' },
    { icon: <Brain size={19} />, t: '神经科学的铁证', d: '意识是绝对的个体壁垒，不存在集体大脑。' },
    { icon: <Heart size={19} />, t: '伦理学的起点', d: '感受是唯一价值发源地，个体是唯一关怀对象。' },
    { icon: <Network size={19} />, t: '社会学的范式', d: '互不侵犯是主权者之间唯一的逻辑解。' },
  ];
  return (
    <Panel tag="FIG 4.1-A" title="第一公理 · 四根科学支柱" hint="科学与神学的最终对决">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {pillars.map((p, i) => (
          <div key={i} className="node-card p-4 text-center">
            <span className="inline-flex text-gold">{p.icon}</span>
            <div className="mt-2 font-serif text-[0.95rem] font-extrabold">{p.t}</div>
            <p className="mt-1.5 font-sans text-[0.72rem] leading-relaxed text-mute">{p.d}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 border border-line bg-bg2 px-4 py-3 text-center">
        <span className="font-serif text-[1rem] font-black tracking-[0.14em] gold-shimmer">个体主权 = 社会科学的第一公理</span>
        <p className="mt-1 font-sans text-[0.72rem] text-faint">我们的起点是正确的，因为它就是现实本身。</p>
      </div>
    </Panel>
  );
}

/* ---------- 4.3 最优均衡解 ---------- */
export function Equilibrium() {
  return (
    <Panel tag="FIG 4.3-A" title="两个深渊之间的唯一均衡解" hint="系统论与博弈论推演">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="vs-col p-5" style={{ borderColor: 'color-mix(in srgb, var(--seal) 45%, transparent)' }}>
          <div className="font-mono text-[0.62rem] tracking-[0.24em] text-sealhi">深渊一 · 纯粹无政府资本主义</div>
          <ul className="mt-3 space-y-2 font-sans text-[0.76rem] leading-relaxed text-mute">
            <li className="flex gap-2"><span className="text-sealhi">1</span> 技术性失业：工资趋近于零</li>
            <li className="flex gap-2"><span className="text-sealhi">2</span> 赤贫者被迫违反互不侵犯</li>
            <li className="flex gap-2"><span className="text-sealhi">3</span> 暴力再分配 → 国家复活</li>
          </ul>
          <div className="mt-3 flex items-center gap-1.5 font-sans text-[0.7rem] font-bold text-sealhi"><X size={13} /> 血腥轮回</div>
        </div>
        <div className="vs-col win relative p-5 lg:-translate-y-2" style={{ borderColor: 'var(--gold)' }}>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="seal-stamp h-7 w-7 text-[0.62rem]">均衡</span>
          </div>
          <div className="mt-1 text-center font-mono text-[0.62rem] tracking-[0.24em] text-gold">OPTIMAL EQUILIBRIUM</div>
          <div className="mt-1 text-center font-serif text-lg font-black">自愿联合体</div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center gap-2 border border-line bg-panel px-3 py-2 font-sans text-[0.76rem]"><Anchor size={14} className="text-gold" /> UBG 压舱石 · 生存永不沉没</div>
            <div className="flex items-center gap-2 border border-line bg-panel px-3 py-2 font-sans text-[0.76rem]"><Flame size={14} className="text-gold" /> 市场引擎 · 价格信号与无限动力</div>
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5 font-sans text-[0.7rem] font-bold text-gold"><Ship size={13} /> 避开两个深渊的唯一路径</div>
        </div>
        <div className="vs-col p-5" style={{ borderColor: 'color-mix(in srgb, var(--seal) 45%, transparent)' }}>
          <div className="font-mono text-[0.62rem] tracking-[0.24em] text-sealhi">深渊二 · 中央计划共产主义</div>
          <ul className="mt-3 space-y-2 font-sans text-[0.76rem] leading-relaxed text-mute">
            <li className="flex gap-2"><span className="text-sealhi">1</span> 经济计算问题：信息盲目</li>
            <li className="flex gap-2"><span className="text-sealhi">2</span> 短缺浪费 → 强化强制管制</li>
            <li className="flex gap-2"><span className="text-sealhi">3</span> 超级国家机器 → 极权复活</li>
          </ul>
          <div className="mt-3 flex items-center gap-1.5 font-sans text-[0.7rem] font-bold text-sealhi"><X size={13} /> 普遍贫困与奴役</div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 font-sans text-[0.74rem] text-faint">
        <Waves size={14} className="text-gold" /> 旧制度：引擎强大而船体裂痕，或永不沉没却没有引擎的监狱
        <ArrowRight size={13} className="text-gold" /> 新蓝图：两者兼得
      </div>
    </Panel>
  );
}
