import React, { useState } from 'react';
import {
  Compass,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Sparkles,
  PauseCircle,
  X,
} from 'lucide-react';
import { CurrencyCode, FretSection, PersonaMode } from '../types/project';
import { pluckSevenString } from '../utils/format';

interface FretboardNavProps {
  sections: FretSection[];
  activeSectionId: string;
  persona: PersonaMode;
  onTogglePersona: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (c: CurrencyCode) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  motionReduced: boolean;
  onToggleMotion: () => void;
}

export const FretboardNav: React.FC<FretboardNavProps> = ({
  sections,
  activeSectionId,
  persona,
  onTogglePersona,
  currency,
  onChangeCurrency,
  soundEnabled,
  onToggleSound,
  motionReduced,
  onToggleMotion,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pluckedId, setPluckedId] = useState<string | null>(null);

  const activeSec =
    sections.find((s) => s.id === activeSectionId) || sections[0];

  const handleJump = (sec: FretSection) => {
    setPluckedId(sec.id);
    pluckSevenString(sec.freqHz, persona === 'nocturne', soundEnabled);
    setTimeout(() => setPluckedId(null), 550);
    setDrawerOpen(false);
    const el = document.getElementById(sec.id);
    if (el) {
      el.scrollIntoView({ behavior: motionReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* 常驻顶部精算播控台 — fixed 锁定视口顶边，任何滚动位置零偏移一步可达 */}
      <header
        className="fixed top-0 left-0 right-0 z-40 w-full backdrop-blur-md transition-colors"
        style={{
          backgroundColor:
            persona === 'nocturne'
              ? 'rgba(10, 16, 13, 0.93)'
              : 'rgba(243, 242, 234, 0.94)',
          borderBottom: '1px solid var(--border-strong)',
        }}
      >
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          {/* 左侧：档案编号 + 当前所在琴弦章节指示 */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex shrink-0 items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-bold tracking-wider transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-emerald-soft)',
                color: 'var(--accent-emerald)',
                border: '1px solid var(--border-strong)',
              }}
              aria-label="打开七弦指板总目录"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>七弦目录</span>
              <span className="font-mono-ledger opacity-80">
                [{activeSec.stringNum}弦·{activeSec.note}]
              </span>
            </button>

            <div className="hidden min-w-0 md:flex md:items-center md:gap-2">
              <span
                className="font-mono-ledger text-xs uppercase tracking-widest"
                style={{ color: 'var(--accent-gold)' }}
              >
                MUTSUMI-0114
              </span>
              <span style={{ color: 'var(--border-strong)' }}>|</span>
              <span
                className="truncate text-xs font-bold"
                style={{ color: 'var(--ink-secondary)' }}
              >
                当前品位：{activeSec.shortTitle}
              </span>
            </div>
          </div>

          {/* 右侧：全页联动控件组（币种切换 / 昼夜双态 / 7弦音效 / 动效开关） */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* 币种本位切换 */}
            <div
              className="font-mono-ledger flex items-center rounded p-0.5 text-xs"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
              role="group"
              aria-label="切换全站精算币种"
            >
              {(['USD', 'CNY', 'JPY'] as CurrencyCode[]).map((code) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onChangeCurrency(code)}
                    className="rounded px-2 py-1 text-xs font-semibold transition-all cursor-pointer"
                    style={{
                      backgroundColor: active
                        ? 'var(--accent-emerald)'
                        : 'transparent',
                      color: active
                        ? persona === 'nocturne'
                          ? '#0a100d'
                          : '#faf9f4'
                        : 'var(--ink-secondary)',
                    }}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            {/* 白昼·若叶 ⇄ 子夜·Mortis 模式切换 */}
            <button
              type="button"
              onClick={onTogglePersona}
              className="flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-gold-soft)',
                color: 'var(--accent-gold)',
                border: '1px solid var(--border-hairline)',
              }}
              title="切换白昼·若叶温室态 / 子夜·Mortis剧场态"
            >
              {persona === 'daylight' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">白昼·若叶态</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">子夜·Mortis态</span>
                </>
              )}
            </button>

            {/* 七弦泛音开关 */}
            <button
              type="button"
              onClick={onToggleSound}
              className="flex items-center gap-1 rounded px-2 py-1.5 text-xs transition-colors cursor-pointer"
              style={{
                backgroundColor: soundEnabled
                  ? 'var(--accent-emerald-soft)'
                  : 'var(--bg-elevated)',
                color: soundEnabled
                  ? 'var(--accent-emerald)'
                  : 'var(--ink-muted)',
                border: '1px solid var(--border-hairline)',
              }}
              title="开启或关闭7弦电吉他定音泛音反馈"
              aria-label="切换七弦泛音音效"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden lg:inline">
                {soundEnabled ? '泛音开' : '静音'}
              </span>
            </button>

            {/* 动效无障碍开关 */}
            <button
              type="button"
              onClick={onToggleMotion}
              className="hidden sm:flex items-center gap-1 rounded px-2 py-1.5 text-xs transition-colors cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: motionReduced
                  ? 'var(--accent-gold)'
                  : 'var(--ink-muted)',
                border: '1px solid var(--border-hairline)',
              }}
              title="切换实时画布动态波浪或静态节能审阅模式"
              aria-label="切换页面动效"
            >
              {motionReduced ? (
                <PauseCircle className="h-3.5 w-3.5" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span className="hidden xl:inline">
                {motionReduced ? '静态审阅' : '动态演播'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* 大屏专属：右侧悬浮「Schecter 七弦琴颈竖向品位仪」（>= 1440px 显示，绝不遮挡正文） */}
      <aside
        aria-label="七弦竖向章节定位仪"
        className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 2xl:flex flex-col items-end gap-1 rounded-lg p-2.5 backdrop-blur-md"
        style={{
          backgroundColor:
            persona === 'nocturne'
              ? 'rgba(17, 26, 21, 0.88)'
              : 'rgba(250, 249, 244, 0.90)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="font-mono-ledger mb-1 w-full border-b pb-1 text-center text-xs font-semibold tracking-widest"
          style={{
            color: 'var(--accent-gold)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          7-STRING FRET
        </div>
        {sections.map((sec) => {
          const isCurrent = sec.id === activeSectionId;
          const isPlucked = sec.id === pluckedId;
          // 7弦到1弦粗细递减模拟真实琴弦张力
          const strokeHeight = 1 + (sec.stringNum - 1) * 0.28;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleJump(sec)}
              className="group flex w-44 items-center justify-between gap-2 rounded px-2 py-1.5 text-left transition-all cursor-pointer"
              style={{
                backgroundColor: isCurrent
                  ? 'var(--accent-emerald-soft)'
                  : 'transparent',
              }}
            >
              <span
                className="font-mono-ledger shrink-0 text-xs font-bold"
                style={{
                  color: isCurrent ? 'var(--accent-emerald)' : 'var(--ink-muted)',
                }}
              >
                {sec.stringNum}弦·{sec.note}
              </span>
              <span
                className="h-px flex-1 transition-transform"
                style={{
                  height: `${strokeHeight}px`,
                  backgroundColor: isCurrent
                    ? 'var(--accent-gold)'
                    : 'var(--string-line)',
                  transform: isPlucked ? 'scaleY(2.4)' : 'scaleY(1)',
                }}
              />
              <span
                className="shrink-0 whitespace-nowrap text-xs font-semibold"
                style={{
                  color: isCurrent
                    ? 'var(--ink-primary)'
                    : 'var(--ink-secondary)',
                }}
              >
                {sec.railLabel}
              </span>
            </button>
          );
        })}
      </aside>

      {/* 一键展开的全屏七弦指板总目录抽屉（手机/平板/桌面一步直达任意章节） */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          style={{ backgroundColor: 'rgba(6, 10, 8, 0.72)' }}
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="dossier-panel-framed max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-lg p-5 sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4 border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
              <div>
                <div
                  className="font-mono-ledger text-xs font-semibold uppercase tracking-widest"
                  style={{ color: 'var(--accent-gold)' }}
                >
                  SCHECTER 7-STRING TUNING INDEX · B1 TO E4
                </div>
                <h2 className="mt-1 text-lg font-bold sm:text-xl">
                  七弦指板总目录 · 一步跳转任意尽调乐章
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded p-1.5 transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--ink-primary)',
                }}
                aria-label="关闭目录"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-xs sm:text-sm" style={{ color: 'var(--ink-secondary)' }}>
              本尽调卷宗按若叶睦使用的 7 弦电吉他真实定音（低音第七弦 B1 至高音第一弦 E4）编排为七章。点击任一琴弦即可跳转，开启右上角「泛音」可聆听对应弦位频率共鸣。
            </p>

            <div className="space-y-2.5">
              {sections.map((sec) => {
                const isCurrent = sec.id === activeSectionId;
                const lineThickness = 1.2 + (sec.stringNum - 1) * 0.35;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleJump(sec)}
                    className="w-full rounded-md p-3 text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: isCurrent
                        ? 'var(--accent-emerald-soft)'
                        : 'var(--bg-elevated)',
                      border: isCurrent
                        ? '1px solid var(--accent-emerald)'
                        : '1px solid var(--border-hairline)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="font-mono-ledger rounded px-2 py-0.5 text-xs font-bold"
                          style={{
                            backgroundColor: 'var(--accent-gold-soft)',
                            color: 'var(--accent-gold)',
                          }}
                        >
                          第{sec.stringNum}弦 · {sec.note} ({sec.freqHz} Hz)
                        </span>
                        {isCurrent && (
                          <span
                            className="rounded px-2 py-0.5 text-xs font-bold"
                            style={{
                              backgroundColor: 'var(--accent-emerald)',
                              color: persona === 'nocturne' ? '#0a100d' : '#faf9f4',
                            }}
                          >
                            当前阅读
                          </span>
                        )}
                      </div>
                      <span
                        className="font-mono-ledger text-xs"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        {sec.code}
                      </span>
                    </div>

                    {/* 贯穿卡片的琴弦视觉线 */}
                    <div
                      className="my-2 w-full rounded-full"
                      style={{
                        height: `${lineThickness}px`,
                        background:
                          'linear-gradient(90deg, var(--accent-gold), var(--accent-emerald), transparent)',
                      }}
                    />

                    <div className="text-sm font-bold sm:text-base">
                      {sec.fullTitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
