import React, { useEffect, useState } from 'react';
import { BILLING_LENSES, formatMoney } from '../data/calculator';
import type { BillingLensId, CurrencyCode } from '../data/types';
import { CompassRailIcon, PrismIcon, SlidersIcon } from './Icons';

export interface ChapterItem {
  id: string;
  num: string;
  shortTitle: string;
  title: string;
  subtitle: string;
}

export const CHAPTERS: ChapterItem[] = [
  { id: 'act-clearinghouse', num: '01', shortTitle: '清算总览', title: '百亿算力零元清算总览', subtitle: '双重省钱瀑布 · 原库记账法医对账' },
  { id: 'act-sankey-ledger', num: '02', shortTitle: '定价账簿', title: '路由桑基流与 153 路官方定价审计', subtitle: '23 模型家族单价 · What-If 试算 · 全量台账' },
  { id: 'act-daily-pulse', num: '03', shortTitle: '22天脉冲', title: '22 天算力示波器与单日显微镜', subtitle: '11/09–11/30 逐日下钻 · 70,318+532 全口径对账' },
  { id: 'act-trae-cache', num: '04', shortTitle: '缓存黑洞', title: 'Trae 零缓存专题与缓存经济学', subtitle: '22.59 亿 0 缓存还原 · 99.67% 输入解剖' },
  { id: 'act-fleet-vaults', num: '05', shortTitle: '账号金库', title: '22 家供应商、41 账号舰队与 20 份额度金库', subtitle: '效能四象限 · 零元免费权益包实证' },
  { id: 'act-gateway-radar', num: '06', shortTitle: '网关雷达', title: '客户端极化、14 状态码与 8,801 日志透视', subtitle: '119 次 00:01 自动签到 · 36 次映射演进' },
  { id: 'act-methodology', num: '07', shortTitle: '审计口径', title: '官方定价出处、汇率与审计声明', subtitle: '多源交叉核查 · 估算边界全透明' },
];

interface TelemetryRailProps {
  lens: BillingLensId;
  onLensChange: (lens: BillingLensId) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  netSavingsUsd: number;
  overrideCount: number;
  onResetOverrides: () => void;
}

export const TelemetryRail: React.FC<TelemetryRailProps> = ({
  lens,
  onLensChange,
  currency,
  onCurrencyChange,
  reducedMotion,
  onToggleMotion,
  netSavingsUsd,
  overrideCount,
  onResetOverrides,
}) => {
  const [activeId, setActiveId] = useState<string>(CHAPTERS[0].id);
  const [progress, setProgress] = useState<number>(0);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    const updateScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));

      // Determine current chapter cleanly even on mid-page refresh or hash jump
      let current = CHAPTERS[0].id;
      const triggerY = window.innerHeight * 0.32;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerY) {
            current = ch.id;
          }
        }
      }
      setActiveId(current);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const activeChapter = CHAPTERS.find((c) => c.id === activeId) ?? CHAPTERS[0];

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 border-b border-gold-500/15 bg-[#07090E]/88 backdrop-blur-md"
        role="banner"
      >
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6">
          {/* Left: Brand + Active Chapter Trigger */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => jumpTo('act-clearinghouse')}
              className="flex shrink-0 items-center gap-2 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-gold-400"
              title="回到顶部清算总览"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded border border-gold-400/35 bg-gold-400/10 text-gold-300">
                <PrismIcon className="h-4 w-4" />
              </span>
              <span className="hidden font-display text-xs font-semibold tracking-[0.18em] text-ivory-100 uppercase md:inline">
                AGENT2API
              </span>
            </button>

            <span className="hidden h-4 w-px bg-white/12 sm:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              aria-controls="chapter-telemetry-drawer"
              className="group flex shrink-0 items-center gap-1.5 rounded border border-white/12 bg-white/[0.03] px-2.5 py-1.5 text-xs text-ivory-200 transition hover:border-gold-400/45 hover:bg-gold-400/10 sm:gap-2"
            >
              <CompassRailIcon className="h-3.5 w-3.5 shrink-0 text-gold-300" />
              <span className="font-mono text-xs font-semibold text-gold-300">
                {activeChapter.num}/07
              </span>
              <span className="hidden font-medium text-ivory-100 sm:inline">
                {activeChapter.shortTitle}
              </span>
              <span className="text-xs text-slate-300 sm:text-slate-400">
                <span className="hidden sm:inline">· </span>目录
              </span>
            </button>
          </div>

          {/* Center: 4-Lens Quick Switcher (Desktop) */}
          <nav
            aria-label="计价口径快速切换"
            className="hidden items-center gap-1 rounded-md border border-white/10 bg-[#0C1018] p-1 lg:flex"
          >
            {BILLING_LENSES.map((item) => {
              const active = lens === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onLensChange(item.id)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? 'bg-gold-400/20 text-gold-200 shadow-[inset_0_0_0_1px_rgba(232,197,110,0.45)]'
                      : 'text-slate-400 hover:bg-white/5 hover:text-ivory-100'
                  }`}
                >
                  {item.shortLabel}
                </button>
              );
            })}
          </nav>

          {/* Right: Live Saved Badge + Currency + Motion + Mobile Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-1.5 rounded border border-mint-400/25 bg-mint-400/10 px-2.5 py-1 font-mono text-xs text-mint-300 xl:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-mint-400" />
              <span className="text-xs text-mint-200/80">净省</span>
              <strong className="font-semibold text-mint-200">
                {formatMoney(netSavingsUsd, currency)}
              </strong>
            </div>

            {overrideCount > 0 && (
              <button
                type="button"
                onClick={onResetOverrides}
                className="hidden rounded border border-amber-400/40 bg-amber-400/15 px-2 py-1 text-xs font-medium text-amber-200 transition hover:bg-amber-400/25 sm:inline-flex"
                title="点击重置自定义单价试算"
              >
                试算({overrideCount}) · 重置
              </button>
            )}

            {/* USD / CNY Switch */}
            <div
              className="flex items-center rounded border border-white/12 bg-[#0C1018] p-0.5 font-mono text-xs"
              role="group"
              aria-label="币种切换"
            >
              <button
                type="button"
                onClick={() => onCurrencyChange('USD')}
                className={`rounded px-2 py-1 text-xs font-semibold transition ${
                  currency === 'USD'
                    ? 'bg-gold-400 text-[#07090E]'
                    : 'text-slate-400 hover:text-ivory-100'
                }`}
              >
                USD
              </button>
              <button
                type="button"
                onClick={() => onCurrencyChange('CNY')}
                className={`rounded px-2 py-1 text-xs font-semibold transition ${
                  currency === 'CNY'
                    ? 'bg-gold-400 text-[#07090E]'
                    : 'text-slate-400 hover:text-ivory-100'
                }`}
              >
                CNY
              </button>
            </div>

            {/* Reduced Motion Toggle */}
            <button
              type="button"
              onClick={onToggleMotion}
              className={`rounded border px-2 py-1.5 text-xs font-medium transition ${
                reducedMotion
                  ? 'border-sky-400/40 bg-sky-400/15 text-sky-200'
                  : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-ivory-100'
              }`}
              title={reducedMotion ? '当前为静态低动效模式，点击开启动效' : '点击切换静态低动效模式'}
            >
              <span className="hidden sm:inline">{reducedMotion ? '静态' : '动效'}</span>
              <span className="sm:hidden">{reducedMotion ? '静' : '动'}</span>
            </button>

            {/* Mobile Lens Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              className="flex items-center gap-1 rounded border border-gold-400/35 bg-gold-400/10 px-2 py-1.5 text-xs font-medium text-gold-200 lg:hidden"
              aria-label="打开目录与计价口径面板"
            >
              <SlidersIcon className="h-3.5 w-3.5" />
              <span>口径</span>
            </button>
          </div>
        </div>

        {/* Hairline Scroll Progress Filament */}
        <div className="h-[2px] w-full bg-white/[0.05]">
          <div
            className="h-full bg-gradient-to-r from-sky-400 via-gold-400 to-mint-400 transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      {/* Overlay Drawer for Chapter Jump + Mobile/Full Lens Selector */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="chapter-telemetry-drawer"
        aria-label="章节导览与计价口径控制台"
        className={`fixed top-14 left-0 z-50 max-h-[calc(100vh-3.5rem)] w-full max-w-md overflow-y-auto border-r border-b border-gold-500/20 bg-[#0A0E16]/96 p-5 shadow-2xl transition-transform duration-200 ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="font-display text-xs tracking-[0.18em] text-gold-300 uppercase">
              TELEMETRY NAVIGATION
            </p>
            <h2 className="mt-0.5 font-serif text-base font-bold text-ivory-100">
              章节直达 &amp; 官方计价口径
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="rounded border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-white/35 hover:text-white"
          >
            关闭
          </button>
        </div>

        {/* Billing Lens Selector inside drawer (essential for mobile/tablet!) */}
        <div className="mt-4">
          <p className="text-xs font-semibold text-slate-300">切换官方 API 核算口径（全局实时联动）</p>
          <div className="mt-2 grid grid-cols-1 gap-2">
            {BILLING_LENSES.map((item) => {
              const active = lens === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onLensChange(item.id)}
                  className={`rounded-lg border p-3 text-left transition ${
                    active
                      ? 'border-gold-400/60 bg-gold-400/12'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-semibold ${active ? 'text-gold-200' : 'text-ivory-100'}`}>
                      {item.shortLabel}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-xs ${
                        item.isEstimate
                          ? 'bg-sky-400/15 text-sky-300'
                          : 'bg-mint-400/15 text-mint-300'
                      }`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 7-Act Chapter Index */}
        <div className="mt-5">
          <p className="text-xs font-semibold text-slate-300">七幕审计章节（点击直达）</p>
          <ol className="mt-2 space-y-1.5">
            {CHAPTERS.map((ch) => {
              const isCurrent = ch.id === activeId;
              return (
                <li key={ch.id}>
                  <button
                    type="button"
                    onClick={() => jumpTo(ch.id)}
                    className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition ${
                      isCurrent
                        ? 'border-gold-400/50 bg-gold-400/12 text-ivory-100'
                        : 'border-transparent bg-white/[0.02] text-slate-300 hover:border-white/15 hover:bg-white/[0.05]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 font-mono text-xs font-bold ${
                        isCurrent ? 'text-gold-300' : 'text-slate-500'
                      }`}
                    >
                      {ch.num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-ivory-100">{ch.title}</div>
                      <div className="mt-0.5 text-xs text-slate-400">{ch.subtitle}</div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>
    </>
  );
};
