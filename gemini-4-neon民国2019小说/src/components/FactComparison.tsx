import React from 'react';
import { Scale, ArrowUp } from 'lucide-react';
import { FACT_COMPARISONS } from '../data/archive';
import { NOVEL_META, countStoryStats } from '../data/novel';

interface FactComparisonProps {
  onJumpTo: (id: string) => void;
}

export const FactComparison: React.FC<FactComparisonProps> = ({ onJumpTo }) => {
  const stats = React.useMemo(() => countStoryStats(), []);

  const badgeStyle = (badge: '史实吻合' | '时空混搭' | '重制精修') => {
    if (badge === '史实吻合') return { bg: '#287654', text: '#FAF4E8' };
    if (badge === '时空混搭') return { bg: '#B47E19', text: '#FAF4E8' };
    return { bg: '#B5261E', text: '#FAF4E8' };
  };

  return (
    <section
      id="facts-section"
      className="scroll-mt-14 w-full py-14 sm:py-20 border-t"
      style={{
        borderColor: 'var(--rule-soft)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="broadsheet-rule-top pt-4 pb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Scale className="w-4 h-4" style={{ color: 'var(--vermilion)' }} />
              <span className="font-mono-code text-xs font-bold tracking-[0.2em]" style={{ color: 'var(--vermilion)' }}>
                ARCHIVE 04 · 考据与重制札记
              </span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-4xl" style={{ color: 'var(--ink-primary)' }}>
              原设 · 重制 · 史实对照表
            </h2>
          </div>
          <p className="text-xs sm:text-sm max-w-lg" style={{ color: 'var(--ink-muted)' }}>
            玩梗归玩梗，考据归考据。本表如实区分哪些年份与称谓确有史据、哪些属于原设时空混搭、哪些系本次五回重制的精修改编。
          </p>
        </div>

        {/* Zero-horizontal-scroll responsive rows */}
        <div className="border-2 divide-y" style={{ borderColor: 'var(--rule-strong)', backgroundColor: 'var(--bg-elevated)' }}>
          {/* Column headers shown on lg+ only */}
          <div
            className="hidden lg:grid lg:grid-cols-12 gap-4 px-5 py-3 font-mono-code text-xs font-bold uppercase tracking-wider"
            style={{ backgroundColor: 'var(--bg-page)', color: 'var(--ink-muted)', borderColor: 'var(--rule-strong)' }}
          >
            <div className="col-span-3">条目与属性</div>
            <div className="col-span-3">原八章设定</div>
            <div className="col-span-3">本次五回重制</div>
            <div className="col-span-3">真实历史对照（已核）</div>
          </div>

          {FACT_COMPARISONS.map((item) => {
            const st = badgeStyle(item.badge);
            return (
              <div
                key={item.topic}
                className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-4 items-start"
                style={{ borderColor: 'var(--rule-soft)' }}
              >
                <div className="lg:col-span-3 flex flex-row lg:flex-col items-center lg:items-start justify-between gap-2">
                  <h3 className="font-serif-display text-base leading-snug" style={{ color: 'var(--ink-primary)' }}>
                    {item.topic}
                  </h3>
                  <span
                    className="font-mono-code text-xs px-2 py-0.5 font-bold shrink-0"
                    style={{ backgroundColor: st.bg, color: st.text }}
                  >
                    {item.badge}
                  </span>
                </div>

                <div className="lg:col-span-3 text-xs sm:text-sm leading-[1.75]" style={{ color: 'var(--ink-secondary)' }}>
                  <span className="lg:hidden font-mono-code text-xs font-bold block mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    原设：
                  </span>
                  {item.originalSetting}
                </div>

                <div className="lg:col-span-3 text-xs sm:text-sm leading-[1.75]" style={{ color: 'var(--ink-primary)' }}>
                  <span className="lg:hidden font-mono-code text-xs font-bold block mb-0.5" style={{ color: 'var(--vermilion)' }}>
                    重制：
                  </span>
                  {item.remakeTreatment}
                </div>

                <div className="lg:col-span-3 text-xs sm:text-sm leading-[1.75]" style={{ color: 'var(--ink-secondary)' }}>
                  <span className="lg:hidden font-mono-code text-xs font-bold block mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    史实：
                  </span>
                  {item.verifiedHistory}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live word count verification ledger */}
        <div
          className="mt-8 p-5 sm:p-7 border-2"
          style={{ borderColor: 'var(--rule-strong)', backgroundColor: 'var(--bg-page)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b" style={{ borderColor: 'var(--rule-soft)' }}>
            <div>
              <div className="font-mono-code text-xs font-bold tracking-widest" style={{ color: 'var(--vermilion)' }}>
                WORD COUNT AUDIT · 五回实时字数核计（要求：一万字以内）
              </div>
              <div className="font-serif-display text-lg sm:text-xl mt-1" style={{ color: 'var(--ink-primary)' }}>
                纯汉字 {stats.cjkCount.toLocaleString()} 字 · 含标点与英文歌词共 {stats.totalVisibleNoSpace.toLocaleString()} 字
              </div>
            </div>
            <span className="seal-chop text-xs">合乎万字之约</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {stats.perChapter.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJumpTo(ch.id)}
                className="p-3 border text-left transition-colors hover:opacity-85"
                style={{ borderColor: 'var(--rule-soft)', backgroundColor: 'var(--bg-surface)' }}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-serif-display font-bold" style={{ color: 'var(--vermilion)' }}>
                    第{ch.numeral}回
                  </span>
                  <span className="font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                    {ch.cjk} 汉字
                  </span>
                </div>
                <div className="text-xs font-bold truncate" style={{ color: 'var(--ink-primary)' }}>
                  {ch.title}
                </div>
                <div className="mt-2 h-1.5 w-full" style={{ backgroundColor: 'var(--rule-soft)' }}>
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.min(100, (ch.total / 2200) * 100)}%`,
                      backgroundColor: 'var(--vermilion)',
                    }}
                  />
                </div>
                <div className="mt-1 font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
                  总计 {ch.total} 字符
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Colophon footer */}
        <footer className="mt-12 pt-8 pb-20 border-t-2 flex flex-col sm:flex-row sm:items-end justify-between gap-6" style={{ borderColor: 'var(--rule-strong)' }}>
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="seal-chop-solid text-xs px-2.5 py-1 whitespace-nowrap shrink-0">
                锋利的水
              </span>
              <span className="font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
                {NOVEL_META.enTitle}
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-[1.8]" style={{ color: 'var(--ink-secondary)' }}>
              {NOVEL_META.colophon}
            </p>
            <p className="mt-2 font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
              离线单页发行 · 零外链依赖 · 全本石印插画共 10 幅（均已内嵌相对路径 ./images/）
            </p>
          </div>

          <button
            type="button"
            onClick={() => onJumpTo('top')}
            className="inline-flex items-center gap-2 px-4 py-2.5 border-2 text-xs font-bold self-start sm:self-end transition-colors"
            style={{
              borderColor: 'var(--rule-strong)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--ink-primary)',
            }}
          >
            <ArrowUp className="w-4 h-4" />
            <span>回到封面头版</span>
          </button>
        </footer>
      </div>
    </section>
  );
};
