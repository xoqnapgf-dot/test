import React from 'react';
import { Dices } from 'lucide-react';
import { FontScript } from '../types/font';
import { getScriptMeta } from '../utils/scriptMeta';

interface HeaderProps {
  zhCount: number;
  enCount: number;
  jpCount: number;
  worldCount: number;
  worldScripts: Array<{ script: FontScript; count: number }>;
  zhOssCount: number;
  onRandomDraw: () => void;
  onPickScript: (script: FontScript) => void;
}

export const Header: React.FC<HeaderProps> = ({
  zhCount,
  enCount,
  jpCount,
  worldCount,
  worldScripts,
  zhOssCount,
  onRandomDraw,
  onPickScript,
}) => {
  const total = zhCount + enCount + jpCount + worldCount;

  return (
    <header
      className="relative overflow-hidden border-b"
      style={{ borderColor: 'var(--rule)', backgroundColor: 'var(--paper)' }}
    >
      {/* Soft ink-wash background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            'radial-gradient(60% 120% at 8% 0%, var(--seal) 0%, transparent 60%), radial-gradient(50% 100% at 92% 100%, var(--jade) 0%, transparent 62%)',
        }}
      />

      <div className="relative mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex h-6 w-6 items-center justify-center border-[1.5px] text-[11px] font-bold leading-none select-none"
                style={{
                  borderColor: 'var(--seal)',
                  color: 'var(--seal)',
                  fontFamily: 'var(--font-editorial)',
                }}
                aria-hidden="true"
              >
                字
              </span>
              <span
                className="text-[11px] font-medium tracking-[0.16em] uppercase"
                style={{
                  color: 'var(--ink-muted)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                Open Type Specimen · 开源字体诗集
              </span>
            </div>

            <h1
              className="text-3xl font-semibold tracking-[-0.02em] sm:text-[2.7rem] sm:leading-[1.14]"
              style={{
                color: 'var(--ink)',
                fontFamily: 'var(--font-editorial)',
              }}
            >
              开源字帖 · {total.toLocaleString('zh-Hans-CN')} 谱
            </h1>

            <p
              className="mt-3 text-sm leading-relaxed sm:text-[15px]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              收录 {total} 款免费开源字体：中文 {zhCount} 款（{zhOssCount}{' '}
              款标准开源协议）、英文 {enCount} 款、日文 {jpCount}{' '}
              款，以及 {worldCount} 款来自 {worldScripts.length}{' '}
              种文字的艺术字与手写体。每款均配原创诗句与真实下载地址，滚动到附近才按需加载字形。
            </p>
          </div>

          <div className="flex flex-col items-start gap-5 lg:items-end">
            <div
              className="flex items-center divide-x text-left lg:text-right"
              style={{ borderColor: 'var(--rule)' }}
            >
              {[
                { n: zhCount, l: '中文' },
                { n: enCount, l: 'English' },
                { n: jpCount, l: '日本語' },
                { n: worldCount, l: '其他语言' },
                { n: total, l: '原创诗句', accent: true },
              ].map((item, i) => (
                <div
                  key={item.l}
                  className={i === 0 ? 'pr-3 sm:pr-4' : 'px-3 sm:px-4'}
                  style={{ borderColor: 'var(--rule)' }}
                >
                  <div
                    className="text-lg font-medium tabular-nums sm:text-2xl"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      color: item.accent ? 'var(--seal)' : 'var(--ink)',
                    }}
                  >
                    {item.n}
                  </div>
                  <div
                    className="text-[10.5px] tracking-wide whitespace-nowrap"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {item.l}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onRandomDraw}
              className="group inline-flex cursor-pointer items-center gap-2 border px-3.5 py-1.5 text-xs font-medium transition-colors"
              style={{
                borderColor: 'var(--rule-strong)',
                color: 'var(--ink)',
                backgroundColor: 'var(--paper-elevated)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--seal)';
                e.currentTarget.style.color = 'var(--seal)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--rule-strong)';
                e.currentTarget.style.color = 'var(--ink)';
              }}
            >
              <Dices className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-12" />
              <span>随机抽一字</span>
            </button>
          </div>
        </div>

        {/* Script strip: click to jump straight into that writing system */}
        {worldScripts.length > 0 && (
          <div className="mt-7">
            <div
              className="mb-2.5 flex items-center gap-2 text-[11px] font-medium tracking-[0.14em] uppercase"
              style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
            >
              <span>— {worldScripts.length} 种文字 · 点选直达 —</span>
            </div>
            <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
              {worldScripts.map(({ script, count }) => {
                const meta = getScriptMeta(script);
                return (
                  <button
                    key={script}
                    type="button"
                    onClick={() => onPickScript(script)}
                    className="group flex shrink-0 cursor-pointer flex-col items-start gap-0.5 border px-2.5 py-1.5 transition-all"
                    style={{
                      borderColor: 'var(--rule)',
                      backgroundColor: 'var(--paper-elevated)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = meta.hue;
                      e.currentTarget.style.color = meta.hue;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--rule)';
                      e.currentTarget.style.color = 'var(--ink)';
                    }}
                    title={`${meta.native} · ${meta.label} · ${count} 款`}
                  >
                    <span
                      className="text-[13px] leading-none"
                      style={{ fontFamily: 'var(--font-editorial)' }}
                    >
                      {meta.native}
                    </span>
                    <span
                      className="text-[9.5px] tabular-nums opacity-70"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {meta.label} · {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
