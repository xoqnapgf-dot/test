import React, { useMemo } from 'react';
import { LOBBY_BG_URL, SONG_META } from '../data/songMeta';
import type { PlayResult } from '../game/types';
import { AutoClockIcon, BackIcon, RetryIcon } from './BrassIcons';

interface ResultScreenProps {
  result: PlayResult;
  isNewBest: boolean;
  onRetry: (auto: boolean) => void;
  onBack: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  result,
  isNewBest,
  onRetry,
  onBack,
}) => {
  const histogram = useMemo(() => {
    const bins = new Array(29).fill(0);
    for (const o of result.offsets) {
      if (o.judge === 'MISS') continue;
      const idx = Math.max(0, Math.min(28, Math.round((o.ms + 140) / 10)));
      bins[idx]++;
    }
    return { bins, maxBin: Math.max(1, ...bins) };
  }, [result.offsets]);

  const scatterPts = useMemo(() => {
    const valid = result.offsets.filter((o) => o.judge !== 'MISS');
    const step = Math.max(1, Math.ceil(valid.length / 420));
    const pts: typeof valid = [];
    for (let i = 0; i < valid.length; i += step) pts.push(valid[i]);
    return pts;
  }, [result.offsets]);

  const diffColor = result.level === 12 ? '#F0B85A' : result.level === 23 ? '#EA6D52' : '#CFAFFF';

  const badgeLabel = result.isAuto
    ? 'AUTO DEMO'
    : result.badge === 'AP'
    ? 'ALL PERFECT'
    : result.badge === 'FC'
    ? 'FULL COMBO'
    : result.badge === 'CLEAR'
    ? 'STAGE CLEAR'
    : 'FAILED';

  const sealGrad =
    result.rank === 'S'
      ? 'radial-gradient(circle at 30% 28%, #8F6A20 0%, #52390D 62%, #291B05 100%)'
      : result.rank === 'A'
      ? 'radial-gradient(circle at 30% 28%, #225E8A 0%, #113450 62%, #091B2B 100%)'
      : result.rank === 'B'
      ? 'radial-gradient(circle at 30% 28%, #1C6958 0%, #0E3D33 62%, #07201B 100%)'
      : 'radial-gradient(circle at 30% 28%, #7D2922 0%, #44130F 62%, #220806 100%)';

  const rankInk =
    result.rank === 'S' ? '#FFF0B2' :
    result.rank === 'A' ? '#D6F2FF' :
    result.rank === 'B' ? '#CCFCEB' : '#FFD4CC';

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[var(--sf-bg)] text-[var(--sf-ink)]">
      {/* Warm painted salon backdrop */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center opacity-35"
        style={{ backgroundImage: `url('${LOBBY_BG_URL}')` }}
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(16,12,10,0.45), rgba(8,6,6,0.94))' }}
      />

      <main className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
        {/* Antique linen-bound Verdict Diploma */}
        <div
          className="folio-panel relative overflow-hidden rounded-3xl p-6 sm:p-9"
          style={{ boxShadow: 'inset 0 0 0 1px rgba(var(--sf-accent-rgb), 0.42), 0 38px 100px rgba(0,0,0,0.85)' }}
        >
          {/* Top gilded inscription */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 pb-4" style={{ borderBottom: '1px solid rgba(255,248,232,0.12)' }}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-editorial text-sm italic tracking-[0.24em] text-[var(--sf-accent)]">
                Verdict Diploma · 演出裁决书
              </span>
              <span
                className="rounded-full px-3 py-0.5 font-mono text-xs font-bold"
                style={{ backgroundColor: `${diffColor}22`, color: diffColor, boxShadow: `inset 0 0 0 1px ${diffColor}66` }}
              >
                {result.platform === 'pc' ? 'PC 电脑版' : 'MOBILE 手机版'} · {result.diffName} LV.{result.level}
              </span>
            </div>
            {isNewBest && !result.isAuto && (
              <span className="rounded-full bg-[#F8DA82]/22 px-3 py-0.5 font-mono text-xs font-extrabold text-[#FFF4CE]" style={{ boxShadow: 'inset 0 0 0 1px #F8DA82' }}>
                ✦ NEW RECORD · 新纪录
              </span>
            )}
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* LEFT 4 COLS: Tilted Hardcover Jacket + Embossed Wax-Seal Rank */}
            <div className="flex flex-col items-center gap-5 text-center lg:col-span-4">
              <div className="relative w-full max-w-[230px]">
                <img
                  src={SONG_META.coverUrl}
                  alt={SONG_META.title}
                  className="aspect-square w-full rounded-xl object-cover shadow-[0_22px_52px_rgba(0,0,0,0.75)]"
                  style={{ boxShadow: '0 20px 46px rgba(0,0,0,0.78), 0 0 0 1px rgba(235,204,136,0.48)' }}
                />
                {/* Embossed Wax Seal Rank overlapping jacket corner! */}
                <div
                  className="wax-seal-ring absolute -right-5 -bottom-5 flex h-24 w-24 flex-col items-center justify-center rounded-full"
                  style={{
                    background: sealGrad,
                    boxShadow: '0 14px 32px rgba(0,0,0,0.72), inset 0 0 0 2px rgba(255,244,210,0.52), inset 0 0 0 6px rgba(0,0,0,0.22)',
                  }}
                >
                  <span className="font-display text-5xl font-black leading-none" style={{ color: rankInk }}>
                    {result.rank}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <span className="inline-block rounded-full bg-white/[0.08] px-4 py-1 font-display text-xs font-extrabold tracking-[0.24em] text-[#FCE39A]">
                  {badgeLabel}
                </span>
                <h1 className="mt-2 text-3xl font-black tracking-[0.14em] text-[#FFFBF2]">{SONG_META.title}</h1>
                <p className="font-editorial text-sm italic text-[#E8DEC8]/72">{SONG_META.subtitle}</p>
              </div>
            </div>

            {/* RIGHT 8 COLS: Score, Judgment Medals & Timing Distribution */}
            <div className="flex flex-col gap-5 lg:col-span-8">
              <div className="flex flex-wrap items-end justify-between gap-4 pb-4" style={{ borderBottom: '1px solid rgba(255,248,232,0.10)' }}>
                <div>
                  <div className="font-editorial text-xs italic tracking-[0.22em] text-[var(--sf-accent)]">
                    Total Score · 满分 1,000,000
                  </div>
                  <div className="mt-0.5 font-mono text-4xl font-extrabold tracking-tight text-white sm:text-5xl tabular-nums">
                    {result.score.toLocaleString()}
                  </div>
                </div>
                <div className="flex items-end gap-6 font-mono">
                  <div className="text-right">
                    <div className="text-xs text-[#E8DEC8]/60">ACCURACY</div>
                    <div className="text-2xl font-extrabold text-[#FCE39A] tabular-nums">{result.accuracy.toFixed(2)}%</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#E8DEC8]/60">MAX COMBO</div>
                    <div className="text-2xl font-extrabold text-white tabular-nums">
                      {result.maxCombo}<span className="text-sm font-normal opacity-50">/{result.totalCombo}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5 Soft Glass Judgment Counters */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {[
                  { label: 'PERFECT', val: result.perfect, sub: `CRIT ${result.critPerfect}`, col: '#FCE192' },
                  { label: 'GREAT', val: result.great, sub: '±85ms', col: '#FF9BBF' },
                  { label: 'GOOD', val: result.good, sub: '±112ms', col: '#70EBC6' },
                  { label: 'BAD', val: result.bad, sub: '±132ms', col: '#A8B4FF' },
                  { label: 'MISS', val: result.miss, sub: '>132ms', col: '#B5BAC4' },
                ].map((j) => (
                  <div key={j.label} className="folio-soft rounded-2xl px-3 py-3 text-center">
                    <div className="font-mono text-xs font-bold tracking-wider" style={{ color: j.col }}>{j.label}</div>
                    <div className="mt-0.5 font-mono text-2xl font-extrabold text-white tabular-nums">{j.val}</div>
                    <div className="font-mono text-xs text-[#E8DEC8]/56">{j.sub}</div>
                  </div>
                ))}
              </div>

              {/* Timing Offset Telemetry */}
              <div className="grid gap-3 rounded-2xl bg-black/34 p-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                    <span className="font-bold text-[var(--sf-accent)]">偏差直方图</span>
                    <span>
                      <span className="text-[#7FD4FF]">FAST {result.fastCount}</span>
                      <span className="mx-1.5 opacity-30">|</span>
                      <span className="text-[#FF8D78]">LATE {result.lateCount}</span>
                    </span>
                  </div>
                  <svg viewBox="0 0 290 72" className="h-[74px] w-full">
                    <rect x="97" y="4" width="96" height="66" rx="4" fill="rgba(248,218,130,0.12)" />
                    <line x1="145" y1="4" x2="145" y2="70" stroke="rgba(255,248,220,0.42)" strokeDasharray="2 2" />
                    {histogram.bins.map((cnt, bi) => {
                      const ms = -140 + bi * 10;
                      const bh = cnt > 0 ? Math.max(4, (cnt / histogram.maxBin) * 60) : 0;
                      const col = Math.abs(ms) <= 45 ? '#F8DA82' : ms < 0 ? '#6CCBFF' : '#FF8A75';
                      return <rect key={bi} x={bi * 10 + 1.5} y={70 - bh} width="7" height={bh} rx="2" fill={col} opacity={0.9} />;
                    })}
                    <line x1="0" y1="70" x2="290" y2="70" stroke="rgba(255,248,232,0.22)" />
                  </svg>
                  <div className="mt-1 flex justify-between font-mono text-xs">
                    <span className="text-[#7FD4FF]">−140ms</span>
                    <span className="text-[#F8DA82]">0ms</span>
                    <span className="text-[#FF8D78]">+140ms</span>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                    <span className="font-bold text-[#9EE2FF]">全曲偏差轨迹</span>
                    <span className="text-[#E8DEC8]/72">
                      μ={result.avgOffsetMs > 0 ? `+${result.avgOffsetMs}` : result.avgOffsetMs}ms · σ={result.stdOffsetMs}ms
                    </span>
                  </div>
                  <svg viewBox="0 0 290 72" className="h-[74px] w-full">
                    <rect x="0" y="24" width="290" height="26" rx="4" fill="rgba(248,218,130,0.10)" />
                    <line x1="0" y1="37" x2="290" y2="37" stroke="rgba(255,248,232,0.34)" strokeDasharray="3 3" />
                    {scatterPts.map((pt, idx) => {
                      const x = (pt.time / SONG_META.duration) * 286 + 2;
                      const y = Math.max(5, Math.min(68, 37 + (pt.ms / 135) * 30));
                      const c = pt.judge === 'PERFECT' ? '#F8DA82' : pt.judge === 'GREAT' ? '#FF9BBF' : '#70EBC6';
                      return <circle key={idx} cx={x} cy={y} r="1.8" fill={c} opacity="0.86" />;
                    })}
                    <line x1="0" y1="70" x2="290" y2="70" stroke="rgba(255,248,232,0.22)" />
                  </svg>
                  <div className="mt-1 flex justify-between font-mono text-xs text-[#E8DEC8]/70">
                    <span>0:00</span>
                    <span>±45ms PERFECT</span>
                    <span>4:13</span>
                  </div>
                </div>
              </div>

              {result.isAuto && (
                <p className="text-xs text-[#E3C27A]/80">
                  * 本局含 AUTO 演示 / 跳段 / 变速演练，已标记 DEMO，不会覆盖手动最高纪录。
                </p>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onRetry(false)}
                  className="btn-foil-sweep relative flex flex-1 min-w-[150px] items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3.5 text-sm font-black tracking-[0.2em] text-[#1A1309] shadow-lg transition hover:brightness-105"
                  style={{ background: 'linear-gradient(135deg, #F7E1A4 0%, #D9AC54 100%)' }}
                >
                  <RetryIcon size={16} />
                  <span>手动再战</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRetry(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#4AB6F2]/18 px-5 py-3.5 text-sm font-semibold text-[#D6F2FF] transition hover:bg-[#4AB6F2]/28"
                  style={{ boxShadow: 'inset 0 0 0 1px rgba(122,208,252,0.45)' }}
                >
                  <AutoClockIcon size={16} />
                  <span>AUTO 演示</span>
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white/[0.08] px-5 py-3.5 text-sm font-semibold text-[#FAF4E8] transition hover:bg-white/[0.16]"
                >
                  <BackIcon size={16} />
                  <span>返回沙龙</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
