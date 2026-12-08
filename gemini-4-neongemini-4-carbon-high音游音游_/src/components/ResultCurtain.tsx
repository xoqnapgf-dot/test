import React, { useMemo } from 'react';
import { SONG_META } from '../data/chartData';
import { soundEngine } from '../audio/soundEngine';
import type { PlayResult } from '../types/game';

interface ResultCurtainProps {
  result: PlayResult;
  isNewBest: boolean;
  onRetry: (isAuto: boolean, sectionId?: string) => void;
  onApplyOffset: (deltaMs: number) => void;
  onBackToLounge: () => void;
}

export const ResultCurtain: React.FC<ResultCurtainProps> = ({
  result,
  isNewBest,
  onRetry,
  onApplyOffset,
  onBackToLounge,
}) => {
  // Build 25-bin timing error histogram (-125ms .. +125ms, 10ms per bin)
  const histogram = useMemo(() => {
    const bins = new Array(25).fill(0);
    for (const s of result.samples) {
      const idx = Math.max(0, Math.min(24, Math.floor((s.deltaMs + 125) / 10)));
      bins[idx]++;
    }
    const peak = Math.max(1, ...bins);
    return { bins, peak };
  }, [result.samples]);

  const perfectSum = result.counts.pjust + result.counts.perfect;
  const rankMeta = {
    AP:    { label: 'ALL PERFECT', sub: '光速全理论 · 完美安可', badge: 'from-[#FDE047] via-[#F59E0B] to-[#EC4899]' },
    FC:    { label: 'FULL COMBO',  sub: '千键相连 · 全连达成',   badge: 'from-[#38BDF8] via-[#6366F1] to-[#A78BFA]' },
    CLEAR: { label: 'STAGE CLEAR', sub: '演奏完成 · 感谢安可',   badge: 'from-[#2DD4BF] to-[#0284C7]' },
    AUTO:  { label: 'AUTO SHOWCASE', sub: '6指自动演示圆满谢幕', badge: 'from-[#FCD34D] to-[#D97706]' },
    FAIL:  { label: 'ENCORE PAUSED', sub: 'リトライの音で、また会える', badge: 'from-[#FB7185] to-[#9F1239]' },
  }[result.clearRank];

  const suggestOffset = !result.isAuto && result.samples.length >= 25 && Math.abs(result.meanDeltaMs) >= 8;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex items-center justify-center p-4 sm:p-8 bg-[#0b1324]">
      {/* Evening Encore Recital Hall Background */}
      <img
        src={SONG_META.resultBgSrc}
        alt=""
        className="fixed inset-0 w-full h-full object-cover opacity-55"
      />
      <div
        className="fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(253,230,138,0.12) 0%, rgba(11,19,36,0.72) 55%, rgba(7,12,24,0.92) 100%)',
        }}
      />

      {/* Collector's Commemorative Encore Ticket Card */}
      <div className="relative z-10 w-full max-w-4xl rounded-[30px] bg-[#FAF8F3]/95 backdrop-blur-xl text-[#172033] border border-amber-200/70 shadow-[0_36px_100px_rgba(0,0,0,0.55)] overflow-hidden">
        {/* Top metallic foil banner */}
        <div className={`h-2 w-full bg-gradient-to-r ${rankMeta.badge}`} />

        <div className="p-5 sm:p-8 space-y-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/90 pb-5">
            <div className="flex items-center gap-4">
              <img
                src={SONG_META.jacketSrc}
                alt="曲绘"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white shadow-md shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-[#7C3AED] to-[#DB2777] text-white">
                    APPEND Lv.31
                  </span>
                  {result.mirror && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-sky-100 text-sky-900">MIRROR</span>
                  )}
                  {result.isAssist && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-purple-100 text-purple-900">ASSIST</span>
                  )}
                  {result.isPractice && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-amber-100 text-amber-900">
                      练习 · {result.startSectionName} · {result.playbackRate.toFixed(2)}×
                    </span>
                  )}
                  {isNewBest && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-400 text-slate-950">
                      ★ NEW RECORD
                    </span>
                  )}
                </div>
                <h1 className="font-jp text-2xl sm:text-3xl font-black tracking-tight text-[#172033] mt-1">
                  {SONG_META.title}
                </h1>
                <p className="text-xs tracking-[0.12em] text-amber-800/85 mt-0.5 font-medium">
                  {rankMeta.sub}
                </p>
              </div>
            </div>

            {/* Metallic Rank Seal */}
            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
              <span className={`px-3.5 py-1 rounded-full text-xs font-mono font-extrabold tracking-widest text-white bg-gradient-to-r ${rankMeta.badge} shadow-sm`}>
                {rankMeta.label}
              </span>
              <div className="font-serif font-bold text-5xl sm:text-6xl leading-none tracking-tight text-[#172033]">
                {result.letterGrade}
              </div>
            </div>
          </div>

          {/* Main Score + Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Score & Key Metrics */}
            <div className="md:col-span-5 rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="text-xs font-mono tracking-wider text-slate-400">FINAL SCORE</div>
                <div className="text-4xl font-black font-mono tabular-nums tracking-tight text-[#172033] mt-0.5">
                  {String(result.score).padStart(7, '0').replace(/(\d)(?=(\d{3})+$)/g, '$1,')}
                </div>
                <div className="mt-1 flex items-center gap-3 text-sm font-mono">
                  <span className="text-sky-700 font-bold">{result.accuracy.toFixed(2)}% ACC</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-slate-600">{result.judgeSystem.toUpperCase()}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
                <div className="rounded-xl bg-[#F8F6F1] px-3 py-2">
                  <div className="text-[11px] font-mono text-slate-400">MAX COMBO</div>
                  <div className="text-lg font-extrabold font-mono tabular-nums text-[#172033]">
                    {result.maxCombo} <span className="text-xs text-slate-400">/ {result.totalNotes}</span>
                  </div>
                </div>
                <div className="rounded-xl bg-[#F8F6F1] px-3 py-2">
                  <div className="text-[11px] font-mono text-slate-400">FAST / LATE</div>
                  <div className="text-lg font-extrabold font-mono tabular-nums">
                    <span className="text-sky-600">{result.fastCount}</span>
                    <span className="text-slate-300 mx-1">/</span>
                    <span className="text-rose-600">{result.lateCount}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Judgment Counts Table */}
            <div className="md:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-5 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { label: result.judgeSystem === 'ournotes' ? 'CRITICAL' : 'PERFECT', val: result.judgeSystem === 'ournotes' ? result.counts.pjust : perfectSum, sub: result.judgeSystem === 'pjsk' ? `含 JUST ${result.counts.pjust}` : '±25ms', col: 'text-amber-600' },
                  ...(result.judgeSystem === 'ournotes'
                    ? [{ label: 'PERFECT', val: result.counts.perfect, sub: '±50ms', col: 'text-sky-600' }]
                    : []),
                  { label: 'GREAT', val: result.counts.great, sub: '连击保持', col: 'text-pink-600' },
                  { label: 'GOOD',  val: result.counts.good,  sub: '断连', col: 'text-emerald-600' },
                  { label: 'BAD',   val: result.counts.bad,   sub: '断连', col: 'text-slate-500' },
                  { label: 'MISS',  val: result.counts.miss,  sub: '漏击', col: 'text-rose-600' },
                ].map((row) => (
                  <div key={row.label} className="rounded-xl bg-[#F8F6F1] border border-slate-200/60 px-3 py-2">
                    <div className={`text-xs font-mono font-bold ${row.col}`}>{row.label}</div>
                    <div className="text-xl font-black font-mono tabular-nums text-[#172033] mt-0.5">{row.val}</div>
                    <div className="text-[11px] text-slate-400">{row.sub}</div>
                  </div>
                ))}
              </div>

              {/* Real ±125ms Timing Distribution Histogram */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-1.5">
                  <span>判定误差分布（−125ms .. 0 .. +125ms）</span>
                  <span>
                    {result.isAuto
                      ? '理论均值 0.0ms'
                      : `均值 ${result.meanDeltaMs >= 0 ? '+' : ''}${result.meanDeltaMs.toFixed(1)}ms · σ ${result.stdDeltaMs.toFixed(1)}ms`}
                  </span>
                </div>
                <div className="h-14 w-full rounded-xl bg-[#111B33] px-2 pt-2 pb-1 flex items-end gap-[2px] relative">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/50 pointer-events-none" />
                  {histogram.bins.map((cnt, bi) => {
                    const centerMs = -120 + bi * 10;
                    const hPct = result.isAuto
                      ? (bi === 12 ? 92 : 0)
                      : (cnt > 0 ? Math.max(8, (cnt / histogram.peak) * 95) : 0);
                    const color = Math.abs(centerMs) <= 20
                      ? '#FDE047'
                      : (Math.abs(centerMs) <= 45 ? '#38BDF8' : (centerMs < 0 ? '#60A5FA' : '#FB7185'));
                    return (
                      <div key={bi} className="flex-1 h-full flex items-end">
                        <div className="w-full rounded-t-xs" style={{ height: `${hPct}%`, background: color }} />
                      </div>
                    );
                  })}
                </div>
                {suggestOffset && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-xs bg-sky-50 border border-sky-200 rounded-xl px-3 py-1.5">
                    <span className="text-sky-950">
                      检测到整体偏 {result.meanDeltaMs > 0 ? 'LATE' : 'FAST'} <strong>{Math.round(Math.abs(result.meanDeltaMs))}ms</strong>，可微调偏移
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiTone('go');
                        onApplyOffset(Math.round(result.meanDeltaMs));
                      }}
                      className="px-2.5 py-1 rounded-lg bg-sky-600 text-white font-bold cursor-pointer shrink-0"
                    >
                      一键应用
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Per-Section Accuracy Strip (click any weak section to jump practice!) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 flex-wrap gap-1">
              <span className="font-bold text-slate-700">分段达成率（点击任意段落即可直跳练习）</span>
              <span className="font-mono">金=全P · 蓝=全连 · 粉=有漏</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {result.sectionResults.map((sr) => {
                const isAp = sr.perfect === sr.total;
                const isFc = sr.other === 0 && sr.miss === 0;
                const pct = Math.round(((sr.perfect + sr.great * 0.75) / Math.max(1, sr.total)) * 100);
                return (
                  <button
                    key={sr.id}
                    type="button"
                    onClick={() => { soundEngine.playUiTone('start'); onRetry(false, sr.id); }}
                    className={`px-2.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                      isAp
                        ? 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100'
                        : isFc
                        ? 'bg-sky-50 border-sky-200 text-sky-950 hover:bg-sky-100'
                        : 'bg-rose-50/75 border-rose-200 text-rose-950 hover:bg-rose-100'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span>{sr.num}</span>
                      <strong>{pct}%</strong>
                    </div>
                    <div className="text-[11px] font-bold truncate mt-0.5">{sr.name}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => { soundEngine.playUiTone('click'); onBackToLounge(); }}
              className="px-6 py-3 rounded-2xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-bold transition cursor-pointer"
            >
              返回演出大厅
            </button>
            <button
              type="button"
              onClick={() => { soundEngine.playUiTone('start'); onRetry(!result.isAuto); }}
              className="px-6 py-3 rounded-2xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-sm font-bold transition cursor-pointer"
            >
              {result.isAuto ? '亲自手打挑战' : '观看 AUTO 演示'}
            </button>
            <button
              type="button"
              onClick={() => { soundEngine.playUiTone('start'); onRetry(result.isAuto); }}
              className="px-7 py-3 rounded-2xl bg-[#172033] hover:bg-[#243250] text-white text-sm font-extrabold shadow-md transition cursor-pointer"
            >
              再来一次 · ENCORE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
