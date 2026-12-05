import { useMemo, useState } from 'react';
import { ChevronDown, Infinity as InfIcon, Sigma, MoveUpRight } from 'lucide-react';
import { TIERS } from '../data/appendix';

const ZONES = ['全部', '有限能量轴', '广义无限区', '论外级'] as const;

function maxExp(range: string): number | null {
  const ms = [...range.matchAll(/10\^(-?\d+)/g)].map((m) => parseInt(m[1], 10));
  return ms.length ? Math.max(...ms) : null;
}

export default function Ladder() {
  const [zone, setZone] = useState<(typeof ZONES)[number]>('全部');
  const [open, setOpen] = useState<number | null>(0);

  const rows = useMemo(
    () => TIERS.map((t, i) => ({ ...t, idx: i })).filter((t) => zone === '全部' || t.zone === zone),
    [zone]
  );

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-20 fade-in">
      <header className="mb-10">
        <div className="text-[11px] tracking-[0.5em] mb-2" style={{ color: 'var(--accent)' }}>THE SCALE · ⊙</div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-wide">量级长廊</h1>
        <p className="mt-4 max-w-[680px] text-[14.5px] leading-loose" style={{ color: 'var(--ink2)' }}>
          《衡天量级体系（第六版）》的全链条阶梯，自「虫」至「天·最」。有限轴的横条为焦耳数的对数刻度（log₁₀ J，自 10⁻⁵ 至约 10⁹³）；
          广义无限区起，数大到只能用迭代记号写；论外级起，焦耳退出，改比基数与序数。点击任意一档，展开康托尔的模拟批注。
        </p>
        <div className="mt-5 overflow-hidden rounded-sm" style={{ border: '1px solid var(--line2)' }}>
          <img src="images/stairs.jpg" alt="" className="w-full h-44 sm:h-56 object-cover sepia-img" loading="lazy" />
        </div>
      </header>

      <div className="flex flex-wrap gap-2 mb-6 no-print">
        {ZONES.map((z) => (
          <button
            key={z}
            onClick={() => setZone(z)}
            className="px-4 py-2 rounded-full text-[13px] tracking-widest transition"
            style={
              zone === z
                ? { background: 'var(--accent)', color: '#f8efdb' }
                : { border: '1px solid var(--line2)', color: 'var(--ink2)' }
            }
          >
            {z}
          </button>
        ))}
        <span className="ml-auto hidden sm:flex items-center gap-4 text-[11px] tracking-widest self-center" style={{ color: 'var(--ink3)' }}>
          <span className="flex items-center gap-1"><Sigma size={12} /> 有限：比焦耳</span>
          <span className="flex items-center gap-1"><MoveUpRight size={12} /> 广义无限：比增长</span>
          <span className="flex items-center gap-1"><InfIcon size={12} /> 论外：比基数与序数</span>
        </span>
      </div>

      <div className="relative">
        <span className="absolute left-[19px] sm:left-[23px] top-2 bottom-2 w-px" style={{ background: 'var(--line2)' }} />
        <ul className="space-y-2">
          {rows.map((t) => {
            const exp = maxExp(t.range);
            const pct = exp === null ? 0 : Math.max(2, Math.min(100, ((exp + 5) / 98) * 100));
            const isOpen = open === t.idx;
            return (
              <li key={t.code + t.name} className="relative pl-12 sm:pl-14">
                <span
                  className="absolute left-0 top-3 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center font-black text-[13px] sm:text-sm z-10"
                  style={{
                    background: 'var(--panel)',
                    border: `2px solid ${isOpen ? 'var(--accent)' : 'var(--line2)'}`,
                    color: isOpen ? 'var(--accent)' : 'var(--ink)',
                  }}
                >
                  {t.code.replace('·', '·')}
                </span>
                <button
                  onClick={() => setOpen(isOpen ? null : t.idx)}
                  className="w-full text-left rounded-sm px-4 sm:px-5 py-3.5 transition"
                  style={{
                    background: isOpen ? 'var(--panel)' : 'transparent',
                    border: `1px solid ${isOpen ? 'var(--line2)' : 'transparent'}`,
                  }}
                >
                  <div className="flex items-baseline gap-3 flex-wrap">
                    <span className="font-black tracking-wider text-[15.5px]">{t.name}</span>
                    <span className="font-latin text-[12px]" style={{ color: 'var(--ink3)' }}>{t.range}</span>
                    <span
                      className="ml-auto text-[10px] tracking-[0.25em] px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        color: 'var(--ink3)',
                        border: '1px solid var(--line)',
                      }}
                    >
                      {t.zone}
                    </span>
                    <ChevronDown size={15} className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} style={{ color: 'var(--ink3)' }} />
                  </div>
                  {exp !== null ? (
                    <div className="mt-2.5 h-[5px] rounded-full overflow-hidden" style={{ background: 'var(--line)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#b08d3e,var(--accent))' }}
                      />
                    </div>
                  ) : (
                    <div className="mt-2.5 font-latin text-[12px] tracking-[0.3em]" style={{ color: 'var(--accent)' }}>
                      {t.zone === '广义无限区' ? '10↑↑3 · f_α · — finite, unwritable' : 'ℵ₀ · ℶ_α · j: V→M — beyond joules'}
                    </div>
                  )}
                  <div className={`tier-note ${isOpen ? 'open' : ''}`}>
                    <div>
                      <div className="marginalia mt-3 px-4 py-3 rounded-r-sm">
                        <div className="text-[10px] tracking-[0.3em] mb-1" style={{ color: 'var(--accent)' }}>康托尔批注 · 模拟拟作</div>
                        <p className="text-[13.5px] leading-relaxed">{t.note}</p>
                      </div>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-12 rounded-sm px-6 py-5 text-[13.5px] leading-loose" style={{ background: 'var(--accent-soft)', border: '1px dashed var(--line2)', color: 'var(--ink2)' }}>
        阶梯的尽头不是一位神明，而是两个与选择公理不相容的名字（莱因哈特、伯克利），以及一行小字：
        <b style={{ color: 'var(--ink)' }}>本表没有「超越一切档位」的位置。</b>
        这正是康托尔 1899 年在给戴德金的信里，用「不一致的多重性」说过的话——梯子的顶端之上，不设座位。数据来源：《衡天量级体系（第六版）》11.2 全链条总览与 8.5 分档表；批注为本小说模拟拟作。
      </div>
    </div>
  );
}
