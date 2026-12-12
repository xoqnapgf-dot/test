import React from 'react';
import { ArrowUp } from 'lucide-react';

interface FooterProps {
  loadedCount: number;
  totalCount: number;
  scriptCount: number;
}

export const Footer: React.FC<FooterProps> = ({
  loadedCount,
  totalCount,
  scriptCount,
}) => {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer
      className="border-t py-10"
      style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--paper)' }}
    >
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 px-5 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="max-w-2xl space-y-2 text-xs leading-relaxed">
          <p style={{ color: 'var(--ink-secondary)' }}>
            致敬所有开源与公益字体创作者。本站 {totalCount}{' '}
            款字体共配 {totalCount}{' '}
            首独立创作的诗句（中文对句、日文俳句、各语种原文短诗）；在线字形由{' '}
            <span style={{ fontFamily: 'var(--font-mono)' }}>Google Fonts</span>、
            <span style={{ fontFamily: 'var(--font-mono)' }}>ZeoSeven Fonts</span>、
            <span style={{ fontFamily: 'var(--font-mono)' }}>@chinese-fonts</span> 与{' '}
            <span style={{ fontFamily: 'var(--font-mono)' }}>cn-fontsource</span> 按需提供。
          </p>
          <p style={{ color: 'var(--ink-muted)' }}>
            日文与其他复杂文字排印提示：同一字体中的汉字、假名、声调符号往往来自不同字形传统，混排时请留意字面大小、笔画粗细与整体灰度是否协调；泰文、高棉文、天城文等带有上下叠置符号的文种，请预留更宽的行高。
          </p>
          <p style={{ color: 'var(--ink-muted)' }}>
            版权提示：每款字体版权归原作者或机构所有。用于正式商业项目前，请通过各条目下载地址核实最新授权协议（SIL OFL 1.1 / IPA 1.0 / MIT / GPL / Apache 2.0 / 作者免费商用声明）。
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-3 sm:items-end">
          <div className="flex items-center gap-4">
            <span
              className="text-[11px] tabular-nums"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}
            >
              已载入 {loadedCount} / {totalCount} 款字形
            </span>
            <span
              className="text-[11px] tabular-nums"
              style={{ fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)' }}
            >
              {scriptCount} 种文字
            </span>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex cursor-pointer items-center gap-1 border px-3 py-1.5 text-xs transition-colors"
            style={{
              borderColor: 'var(--rule-strong)',
              color: 'var(--ink-secondary)',
              backgroundColor: 'var(--paper-elevated)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--ink)';
              e.currentTarget.style.color = 'var(--ink)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--rule-strong)';
              e.currentTarget.style.color = 'var(--ink-secondary)';
            }}
          >
            <ArrowUp className="h-3.5 w-3.5" />
            <span>回到顶部</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
