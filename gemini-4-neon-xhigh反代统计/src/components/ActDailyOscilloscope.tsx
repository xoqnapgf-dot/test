import React, { useMemo, useState } from 'react';
import { DATASET, formatMoney, formatTokensShort, formatTokensZh } from '../data/calculator';
import type { AuditComputation, CurrencyCode } from '../data/types';
import { PulseWaveIcon } from './Icons';

interface ActDailyOscilloscopeProps {
  audit: AuditComputation;
  currency: CurrencyCode;
}

export const ActDailyOscilloscope: React.FC<ActDailyOscilloscopeProps> = ({ audit, currency }) => {
  // Default selected day: historic peak 2026-11-16 (1.756B tokens)
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-16');
  const [metricView, setMetricView] = useState<'tokens' | 'cost'>('tokens');
  const [microTab, setMicroTab] = useState<'models' | 'providers' | 'accounts' | 'clients'>('models');

  const days = audit.dailySeries;
  const activeDay = useMemo(
    () => days.find((d) => d.date === selectedDate) ?? days[0],
    [days, selectedDate]
  );

  const maxTokens = useMemo(() => Math.max(...days.map((d) => d.tokens), 1), [days]);
  const maxCost = useMemo(
    () => Math.max(...days.map((d) => Math.max(d.officialCostUsd, d.dbCostUsd)), 1),
    [days]
  );

  // Build SVG coordinates for desktop oscilloscope
  const svgW = 1040;
  const svgH = 330;
  const padL = 68;
  const padR = 58;
  const padT = 44;
  const padB = 46;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const stepX = plotW / days.length;
  const barW = Math.max(14, stepX * 0.62);

  const cachePolyline = useMemo(() => {
    return days
      .map((d, i) => {
        const x = padL + i * stepX + stepX / 2;
        const y = padT + plotH * (1 - d.cacheHitRate / 100);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [days, plotH, stepX]);

  return (
    <section
      id="act-daily-pulse"
      className="scroll-mt-16 border-b border-gold-500/15 bg-[#07090E] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-xs tracking-[0.18em] text-sky-300 uppercase">
              ACT 03 // 22-DAY COMPUTE PULSE OSCILLOSCOPE
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-ivory-50 sm:text-4xl">
              22 天算力脉冲示波器 &amp; 单日法医显微镜
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              从 2026-11-09 到 2026-11-30 连续 22 天真实心跳。点选任意一天即可联动展开
              <code className="mx-1 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-xs text-sky-200">
                10_request_daily_原始.json
              </code>
              当天全维度嵌套明细。
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-white/12 bg-[#0C1018] p-1 text-xs">
            <button
              type="button"
              onClick={() => setMetricView('tokens')}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                metricView === 'tokens'
                  ? 'bg-sky-400/20 text-sky-200 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.45)]'
                  : 'text-slate-400 hover:text-ivory-100'
              }`}
            >
              Token 脉冲 + 缓存率
            </button>
            <button
              type="button"
              onClick={() => setMetricView('cost')}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                metricView === 'cost'
                  ? 'bg-gold-400/20 text-gold-200 shadow-[inset_0_0_0_1px_rgba(232,197,110,0.45)]'
                  : 'text-slate-400 hover:text-ivory-100'
              }`}
            >
              官方费用 vs 原库费用
            </button>
          </div>
        </div>

        {/* Oscilloscope Panel */}
        <div className="mt-7 rounded-xl border border-white/12 bg-[#0B0F17] p-4 sm:p-6">
          {/* Legend Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              {metricView === 'tokens' ? (
                <>
                  <span className="inline-flex items-center gap-1.5 text-slate-200">
                    <span className="h-2.5 w-2.5 rounded-sm bg-sky-400/80" />
                    缓存命中 Token
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-200">
                    <span className="h-2.5 w-2.5 rounded-sm bg-gold-400/90" />
                    未命中输入 + 输出 Token
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-mint-300">
                    <span className="h-0.5 w-4 bg-mint-300" />
                    当日缓存命中率（右轴 %）
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5 text-gold-200">
                    <span className="h-2.5 w-2.5 rounded-sm bg-gold-400" />
                    官方 API 等效成本（当前口径）
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-300">
                    <span className="h-2.5 w-2.5 rounded-sm bg-rose-400/75" />
                    原库自带记账费用
                  </span>
                </>
              )}
            </div>
            <span className="font-mono text-slate-400">
              选中日期：<strong className="text-gold-200">{activeDay.date}</strong>（点选任意柱条切换）
            </span>
          </div>

          {/* Desktop Precision SVG Oscilloscope (lg+ so rendered SVG text is always >= 12px!) */}
          <div className="mt-4 hidden lg:block">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label="22 天每日 Token 用量与官方费用示波图"
            >
              {/* Horizontal Gridlines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padT + plotH * (1 - ratio);
                const leftLabel =
                  metricView === 'tokens'
                    ? `${((maxTokens * ratio) / 1e8).toFixed(1)}亿`
                    : formatMoney(maxCost * ratio, currency, { decimals: 0 });
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="rgba(255,255,255,0.07)"
                      strokeDasharray={ratio === 0 ? undefined : '3 4'}
                    />
                    <text x={padL - 8} y={y + 5} textAnchor="end" fill="#94A3B8" fontSize="14">
                      {leftLabel}
                    </text>
                    {metricView === 'tokens' && (
                      <text x={svgW - padR + 8} y={y + 5} textAnchor="start" fill="#6EE7B7" fontSize="14">
                        {Math.round(ratio * 100)}%
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Bars per day */}
              {days.map((d, i) => {
                const cx = padL + i * stepX + stepX / 2;
                const x = cx - barW / 2;
                const isSelected = d.date === activeDay.date;
                const mmdd = d.date.slice(5);

                if (metricView === 'tokens') {
                  const totalH = (d.tokens / maxTokens) * plotH;
                  const cacheH = (d.cacheHitTokens / maxTokens) * plotH;
                  const uncachedH = Math.max(0, totalH - cacheH);
                  const yTop = padT + plotH - totalH;
                  const isPeak = d.date === '2026-11-16' || d.date === '2026-11-14' || d.date === '2026-11-17';
                  return (
                    <g
                      key={d.date}
                      className="cursor-pointer"
                      onClick={() => setSelectedDate(d.date)}
                    >
                      <rect
                        x={padL + i * stepX + 1}
                        y={padT}
                        width={stepX - 2}
                        height={plotH}
                        fill={isSelected ? 'rgba(232,197,110,0.10)' : 'transparent'}
                        rx={3}
                      />
                      <rect
                        x={x}
                        y={yTop}
                        width={barW}
                        height={uncachedH}
                        fill="#E8C56E"
                        fillOpacity={isSelected ? 1 : 0.78}
                        rx={2}
                      />
                      <rect
                        x={x}
                        y={yTop + uncachedH}
                        width={barW}
                        height={cacheH}
                        fill="#38BDF8"
                        fillOpacity={isSelected ? 0.95 : 0.68}
                      />
                      {isPeak && (
                        <g>
                          {d.date !== '2026-11-17' && (
                            <line
                              x1={cx}
                              y1={26}
                              x2={cx}
                              y2={yTop - 2}
                              stroke="rgba(253,230,138,0.45)"
                              strokeDasharray="2 2"
                            />
                          )}
                          <text
                            x={cx}
                            y={d.date === '2026-11-17' ? yTop - 10 : 20}
                            textAnchor="middle"
                            fill="#FDE68A"
                            fontSize="14"
                            fontWeight="700"
                          >
                            {(d.tokens / 1e8).toFixed(1)}亿
                          </text>
                        </g>
                      )}
                      {(i % 2 === 0 || isSelected) && (
                        <text
                          x={cx}
                          y={svgH - 14}
                          textAnchor="middle"
                          fill={isSelected ? '#FDE68A' : '#94A3B8'}
                          fontSize="14"
                          fontWeight={isSelected ? '700' : '400'}
                        >
                          {mmdd}
                        </text>
                      )}
                    </g>
                  );
                }

                // Cost twin-bar mode
                const offH = (d.officialCostUsd / maxCost) * plotH;
                const dbH = (d.dbCostUsd / maxCost) * plotH;
                const subW = Math.max(6, barW * 0.48);
                return (
                  <g
                    key={d.date}
                    className="cursor-pointer"
                    onClick={() => setSelectedDate(d.date)}
                  >
                    <rect
                      x={padL + i * stepX + 1}
                      y={padT}
                      width={stepX - 2}
                      height={plotH}
                      fill={isSelected ? 'rgba(232,197,110,0.10)' : 'transparent'}
                      rx={3}
                    />
                    <rect
                      x={cx - subW - 1}
                      y={padT + plotH - offH}
                      width={subW}
                      height={offH}
                      fill="#E8C56E"
                      fillOpacity={isSelected ? 1 : 0.85}
                      rx={1.5}
                    />
                    <rect
                      x={cx + 1}
                      y={padT + plotH - dbH}
                      width={subW}
                      height={dbH}
                      fill="#FB7185"
                      fillOpacity={isSelected ? 0.95 : 0.65}
                      rx={1.5}
                    />
                    {(i % 2 === 0 || isSelected) && (
                      <text
                        x={cx}
                        y={svgH - 14}
                        textAnchor="middle"
                        fill={isSelected ? '#FDE68A' : '#94A3B8'}
                        fontSize="14"
                        fontWeight={isSelected ? '700' : '400'}
                      >
                        {mmdd}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Cache Hit Rate Polyline Overlay (Token View) */}
              {metricView === 'tokens' && (
                <>
                  <polyline
                    points={cachePolyline}
                    fill="none"
                    stroke="#2EE59D"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  {days.map((d, i) => {
                    const cx = padL + i * stepX + stepX / 2;
                    const cy = padT + plotH * (1 - d.cacheHitRate / 100);
                    const isSelected = d.date === activeDay.date;
                    return (
                      <circle
                        key={`pt-${d.date}`}
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 5 : 3.2}
                        fill={d.date === '2026-11-28' ? '#F45D48' : '#2EE59D'}
                        stroke="#07090E"
                        strokeWidth="1.5"
                        className="cursor-pointer"
                        onClick={() => setSelectedDate(d.date)}
                      />
                    );
                  })}
                </>
              )}
            </svg>
          </div>

          {/* Mobile & Tablet 22-Day Compact Interactive Strip (< lg, crisp >=12px text) */}
          <div className="mt-4 space-y-2 lg:hidden">
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
              {days.map((d) => {
                const selected = d.date === activeDay.date;
                const intensity = Math.max(8, Math.round((d.tokens / maxTokens) * 100));
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={`rounded-lg border p-2 text-left transition ${
                      selected
                        ? 'border-gold-400 bg-gold-400/18 text-ivory-50'
                        : 'border-white/10 bg-[#07090E] text-slate-300'
                    }`}
                  >
                    <div className="font-mono text-xs font-semibold">{d.date.slice(5)}</div>
                    <div className="mt-1 font-mono text-xs text-sky-300">
                      {metricView === 'tokens'
                        ? `${(d.tokens / 1e8).toFixed(1)}亿`
                        : formatMoney(d.officialCostUsd, currency, { decimals: 0 })}
                    </div>
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gold-400"
                        style={{ width: `${intensity}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Single-Day Forensic Microscope (from 10_request_daily_原始.json) */}
          <div className="mt-6 rounded-xl border border-gold-400/25 bg-[#07090E] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/35 bg-sky-400/10 text-sky-300">
                  <PulseWaveIcon className="h-4 w-4" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-mono text-base font-bold text-ivory-50">
                      {activeDay.date} · 单日法医显微镜
                    </h3>
                    {activeDay.date === '2026-11-16' && (
                      <span className="rounded bg-gold-400/20 px-2 py-0.5 text-xs font-semibold text-gold-200">
                        历史单日峰值
                      </span>
                    )}
                    {activeDay.date === '2026-11-28' && (
                      <span className="rounded bg-rose-500/20 px-2 py-0.5 text-xs font-semibold text-rose-200">
                        缓存率最低谷 (16.1%)
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    原始嵌套表记录：{activeDay.models.length} 个模型 · {activeDay.providers.length} 家通道 ·{' '}
                    {activeDay.accounts.length} 个活跃账号 · {activeDay.unpricedRequests.toLocaleString()} 次原库未定价
                  </p>
                </div>
              </div>

              {/* Prev / Next Day Controls */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const idx = days.findIndex((d) => d.date === activeDay.date);
                    setSelectedDate(days[(idx - 1 + days.length) % days.length].date);
                  }}
                  className="rounded border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-gold-400/50 hover:text-gold-200"
                >
                  ← 前一天
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = days.findIndex((d) => d.date === activeDay.date);
                    setSelectedDate(days[(idx + 1) % days.length].date);
                  }}
                  className="rounded border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-gold-400/50 hover:text-gold-200"
                >
                  后一天 →
                </button>
              </div>
            </div>

            {/* Day KPI Strip */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="text-xs text-slate-400">当日总 Token</div>
                <div className="mt-1 font-mono text-base font-bold text-ivory-50">
                  {formatTokensZh(activeDay.tokens)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="text-xs text-slate-400">请求 / 成功率</div>
                <div className="mt-1 font-mono text-base font-bold text-mint-300">
                  {activeDay.requests.toLocaleString()} · {activeDay.successRate}%
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="text-xs text-slate-400">缓存命中率</div>
                <div className="mt-1 font-mono text-base font-bold text-sky-300">
                  {activeDay.cacheHitRate}%
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="text-xs text-slate-400">当日官方费用(估算)</div>
                <div className="mt-1 font-mono text-base font-bold text-gold-200">
                  {formatMoney(activeDay.officialCostUsd, currency)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="text-xs text-slate-400">原库当日记账</div>
                <div className="mt-1 font-mono text-base font-bold text-rose-300">
                  {formatMoney(activeDay.dbCostUsd, currency)}
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="text-xs text-slate-400">原库未定价请求</div>
                <div className="mt-1 font-mono text-base font-bold text-amber-200">
                  {activeDay.unpricedRequests.toLocaleString()} 次
                </div>
              </div>
            </div>

            {/* Microscope Sub-Tabs */}
            <div className="mt-5 flex flex-wrap gap-2 border-b border-white/10 pb-3 text-xs">
              {[
                { id: 'models' as const, label: `当日模型 (${activeDay.models.length})` },
                { id: 'providers' as const, label: `当日通道 (${activeDay.providers.length})` },
                { id: 'accounts' as const, label: `当日账号 (${activeDay.accounts.length})` },
                { id: 'clients' as const, label: `客户端拆解 (${activeDay.clients.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMicroTab(tab.id)}
                  className={`rounded-md border px-3 py-1.5 font-medium transition ${
                    microTab === tab.id
                      ? 'border-gold-400/55 bg-gold-400/15 text-gold-200'
                      : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-ivory-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Microscope Tab Content */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {microTab === 'models' &&
                activeDay.models.slice(0, 12).map((m) => {
                  const pct = activeDay.tokens > 0 ? (m.tokens / activeDay.tokens) * 100 : 0;
                  return (
                    <div
                      key={m.model}
                      className="rounded-lg border border-white/10 bg-[#0B0F17] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono font-semibold text-ivory-100">
                          {m.model}
                        </span>
                        <span className="shrink-0 font-mono text-sky-300">
                          {formatTokensShort(m.tokens)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-sky-400"
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between font-mono text-xs text-slate-400">
                        <span>{m.requests.toLocaleString()} 次 ({pct.toFixed(1)}%)</span>
                        <span>
                          未定价 {m.unpricedRequests.toLocaleString()} · 库 {formatMoney(m.dbCostUsd, currency)}
                        </span>
                      </div>
                    </div>
                  );
                })}

              {microTab === 'providers' &&
                activeDay.providers.map((p) => {
                  const pct = activeDay.tokens > 0 ? (p.tokens / activeDay.tokens) * 100 : 0;
                  const sr = p.requests > 0 ? (p.successful / p.requests) * 100 : 0;
                  return (
                    <div
                      key={p.provider}
                      className="rounded-lg border border-white/10 bg-[#0B0F17] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-gold-200">{p.provider}</span>
                        <span className="font-mono text-ivory-100">{formatTokensShort(p.tokens)}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-gold-400"
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between font-mono text-xs text-slate-400">
                        <span>
                          {p.requests.toLocaleString()} 次 · 成功 {sr.toFixed(1)}%
                        </span>
                        <span>库 {formatMoney(p.dbCostUsd, currency)}</span>
                      </div>
                    </div>
                  );
                })}

              {microTab === 'accounts' &&
                activeDay.accounts.slice(0, 12).map((a) => {
                  const pct = activeDay.tokens > 0 ? (a.tokens / activeDay.tokens) * 100 : 0;
                  return (
                    <div
                      key={a.accountName}
                      className="rounded-lg border border-white/10 bg-[#0B0F17] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-mono font-semibold text-ivory-100">
                          {a.accountName}
                        </span>
                        <span className="shrink-0 font-mono text-mint-300">
                          {formatTokensShort(a.tokens)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-mint-400"
                          style={{ width: `${Math.max(2, pct)}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between font-mono text-xs text-slate-400">
                        <span>{a.requests.toLocaleString()} 次请求</span>
                        <span>占比 {pct.toFixed(1)}%</span>
                      </div>
                    </div>
                  );
                })}

              {microTab === 'clients' &&
                activeDay.clients.map((c) => {
                  const cacheRate = c.promptTokens > 0 ? (c.cacheReadTokens / c.promptTokens) * 100 : 0;
                  return (
                    <div
                      key={c.client}
                      className="rounded-lg border border-white/10 bg-[#0B0F17] p-3.5 text-xs sm:col-span-2 lg:col-span-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-ivory-50">
                          {c.label} <span className="text-slate-400">({c.client})</span>
                        </span>
                        <span className="font-mono text-sky-300">
                          总计 {formatTokensZh(c.tokens)} · 缓存 {cacheRate.toFixed(1)}%
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs text-slate-300 sm:grid-cols-4">
                        <div>请求：{c.requests.toLocaleString()}（成 {c.successful.toLocaleString()}）</div>
                        <div>输入：{formatTokensShort(c.promptTokens)}</div>
                        <div>输出：{formatTokensShort(c.completionTokens)}</div>
                        <div>原库费用：{formatMoney(c.dbCostUsd, currency)}</div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Exact Data Reconciliation Callout */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-400/20 bg-sky-400/[0.05] px-4 py-3 text-xs text-slate-300">
            <div>
              <strong className="text-sky-200">跨表对账核实：</strong>
              按天表（<code className="font-mono">01_按天汇总.csv</code> / <code className="font-mono">10_request_daily</code>）仅汇总 API 网关外部流量{' '}
              <strong className="font-mono text-ivory-100">{DATASET.meta.dailyGatewayRequests.toLocaleString()}</strong> 次（
              {formatTokensZh(DATASET.meta.dailyGatewayTokens)}），与总览全口径{' '}
              <strong className="font-mono text-ivory-100">{DATASET.meta.totalRequests.toLocaleString()}</strong> 次精确相差{' '}
              <strong className="font-mono text-gold-200">{DATASET.meta.internalPanelRequests}</strong> 次面板内部调用（assistant 206 + model_test 294 + assistant_title 4 + checkin_keepalive 28，共 1,619.35 万 Token）。
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
