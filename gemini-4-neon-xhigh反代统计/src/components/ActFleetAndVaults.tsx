import React, { useMemo, useState } from 'react';
import { DATASET, formatLatency, formatMoney, formatTokensShort, formatTokensZh } from '../data/calculator';
import type { AuditComputation, CurrencyCode } from '../data/types';
import { VaultIcon } from './Icons';

interface ActFleetAndVaultsProps {
  audit: AuditComputation;
  currency: CurrencyCode;
}

const START_DAY = 9; // 2026-11-09
const END_DAY = 30;  // 2026-11-30
const SPAN_DAYS = END_DAY - START_DAY + 1; // 22

function dayIndex(dateStr: string): number {
  const d = Number(dateStr.slice(-2));
  if (Number.isNaN(d)) return 0;
  return Math.max(0, Math.min(SPAN_DAYS - 1, d - START_DAY));
}

export const ActFleetAndVaults: React.FC<ActFleetAndVaultsProps> = ({ audit, currency }) => {
  const [selectedProv, setSelectedProv] = useState<string>('ALL');
  const [hoveredProv, setHoveredProv] = useState<string | null>(null);
  const [showAll22Provs, setShowAll22Provs] = useState<boolean>(false);
  const [accSort, setAccSort] = useState<'tokens' | 'requests' | 'successRate' | 'latency' | 'cache'>('tokens');
  const [showAll41Accounts, setShowAll41Accounts] = useState<boolean>(false);
  const [vaultFilter, setVaultFilter] = useState<string>('ALL');

  const activeProvsForScatter = useMemo(
    () => DATASET.providers.filter((p) => p.totalTokens > 1_000_000),
    []
  );

  const maxProvTokens = useMemo(
    () => Math.max(...DATASET.providers.map((p) => p.totalTokens), 1),
    []
  );

  const filteredAccounts = useMemo(() => {
    return DATASET.accounts
      .filter((a) => selectedProv === 'ALL' || a.provider === selectedProv)
      .sort((a, b) => {
        if (accSort === 'tokens') return b.totalTokens - a.totalTokens || b.requests - a.requests;
        if (accSort === 'requests') return b.requests - a.requests;
        if (accSort === 'successRate') return b.successRate - a.successRate || b.requests - a.requests;
        if (accSort === 'latency') return (a.avgLatencyMs || 999999) - (b.avgLatencyMs || 999999);
        return b.cacheHitRate - a.cacheHitRate;
      });
  }, [selectedProv, accSort]);

  const displayedAccounts = showAll41Accounts ? filteredAccounts : filteredAccounts.slice(0, 12);

  const vaultProviders = useMemo(
    () => Array.from(new Set(DATASET.quotaSnapshots.map((q) => q.provider))),
    []
  );

  const filteredVaults = useMemo(
    () =>
      DATASET.quotaSnapshots.filter((q) => vaultFilter === 'ALL' || q.provider === vaultFilter),
    [vaultFilter]
  );

  // SVG Scatter geometry (lg+)
  const sW = 760;
  const sH = 356;
  const pL = 58;
  const pR = 32;
  const pT = 28;
  const pB = 50;
  const plotW = sW - pL - pR;
  const plotH = sH - pT - pB;
  const maxLatSec = 42; // 0s..42s
  const minSr = 50;     // 50%..100%

  const focusedProvObj = useMemo(() => {
    const id = hoveredProv ?? (selectedProv !== 'ALL' ? selectedProv : null);
    return id ? DATASET.providers.find((p) => p.provider === id) ?? null : null;
  }, [hoveredProv, selectedProv]);

  return (
    <section
      id="act-fleet-vaults"
      className="scroll-mt-16 border-b border-gold-500/15 bg-[#07090E] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-xs tracking-[0.18em] text-mint-300 uppercase">
              ACT 05 // PROVIDER FLEET &amp; ZERO-CASH CREDIT VAULTS
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-ivory-50 sm:text-4xl">
              22 家通道效能矩阵、41 账号舰队 &amp; 20 份额度金库
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
              全部 22 家反代通道与 41 个账号零省略呈现；底部完整还原{' '}
              <code className="font-mono text-xs text-mint-200">08_账号额度快照.json</code>{' '}
              20 份原始余额与权益包，用原始快照实证「零元实付现金」来源。
            </p>
          </div>
          {selectedProv !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedProv('ALL')}
              className="rounded-lg border border-gold-400/45 bg-gold-400/15 px-3 py-1.5 text-xs font-semibold text-gold-200 hover:bg-gold-400/25"
            >
              已筛选通道：{selectedProv} · 点击重置
            </button>
          )}
        </div>

        {/* PART A: Provider Efficiency Quadrant + All 22 Providers Strip */}
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Quadrant Chart (7 cols) */}
          <div className="rounded-xl border border-white/12 bg-[#0B0F17] p-5 sm:p-6 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-semibold text-ivory-50">
                  主力反代通道效能四象限（平均耗时 vs 成功率）
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  气泡面积 = 总 Token，颜色 = 缓存率（青色高缓存 / 红色零缓存）；点选气泡可联动筛选下方 41 账号
                </p>
              </div>
              {focusedProvObj && (
                <span className="rounded border border-gold-400/35 bg-gold-400/10 px-2.5 py-1 font-mono text-xs text-gold-200">
                  {focusedProvObj.provider} · {formatTokensShort(focusedProvObj.totalTokens)} ·{' '}
                  {focusedProvObj.successRate}% · {formatLatency(focusedProvObj.avgLatencyMs)}
                </span>
              )}
            </div>

            {/* Desktop Quadrant SVG (lg+ so rendered SVG text is always >= 12px!) */}
            <div className="mt-4 hidden lg:block">
              <svg
                viewBox={`0 0 ${sW} ${sH}`}
                className="h-auto w-full select-none"
                role="img"
                aria-label="主力反代通道成功率与平均耗时四象限气泡图"
              >
                {/* Quadrant tint: Ideal Zone (Fast <= 20s, Stable >= 90%) */}
                <rect
                  x={pL}
                  y={pT}
                  width={(20 / maxLatSec) * plotW}
                  height={((100 - 90) / (100 - minSr)) * plotH}
                  fill="rgba(46,229,157,0.06)"
                />
                <text x={pL + 8} y={pT + 18} fill="#6EE7B7" fontSize="13.5" fontWeight="600">
                  黄金区：高成功（≥90%）且快响应（≤20s）
                </text>

                {/* Gridlines */}
                {[50, 65, 80, 90, 100].map((sr) => {
                  const y = pT + ((100 - sr) / (100 - minSr)) * plotH;
                  return (
                    <g key={sr}>
                      <line
                        x1={pL}
                        y1={y}
                        x2={sW - pR}
                        y2={y}
                        stroke="rgba(255,255,255,0.07)"
                        strokeDasharray="3 4"
                      />
                      <text x={pL - 8} y={y + 5} textAnchor="end" fill="#94A3B8" fontSize="13.5">
                        {sr}%
                      </text>
                    </g>
                  );
                })}
                {[0, 10, 20, 30, 40].map((sec) => {
                  const x = pL + (sec / maxLatSec) * plotW;
                  return (
                    <g key={sec}>
                      <line
                        x1={x}
                        y1={pT}
                        x2={x}
                        y2={sH - pB}
                        stroke="rgba(255,255,255,0.07)"
                        strokeDasharray="3 4"
                      />
                      <text x={x} y={sH - 22} textAnchor="middle" fill="#94A3B8" fontSize="13.5">
                        {sec}s
                      </text>
                    </g>
                  );
                })}
                <text x={pL + plotW / 2} y={sH - 4} textAnchor="middle" fill="#94A3B8" fontSize="13.5">
                  平均请求耗时（秒）
                </text>

                {/* Bubbles */}
                {activeProvsForScatter.map((p) => {
                  const latSec = Math.min(maxLatSec - 1, p.avgLatencyMs / 1000);
                  const srClamped = Math.max(minSr + 1, Math.min(100, p.successRate));
                  const cx = pL + (latSec / maxLatSec) * plotW;
                  const cy = pT + ((100 - srClamped) / (100 - minSr)) * plotH;
                  const r = 7 + Math.sqrt(p.totalTokens / maxProvTokens) * 24;
                  const isSel = selectedProv === p.provider || hoveredProv === p.provider;
                  const fill =
                    p.provider === 'trae'
                      ? '#F45D48'
                      : p.cacheHitRate >= 90
                        ? '#38BDF8'
                        : p.cacheHitRate >= 70
                          ? '#2EE59D'
                          : '#E8C56E';

                  // Smart label offsets so clustered high-success bubbles never overlap
                  let dx = 0;
                  let dy = -r - 6;
                  let anchor: 'middle' | 'start' | 'end' = 'middle';
                  if (p.provider === 'trae') {
                    dx = -r - 6;
                    dy = 4;
                    anchor = 'end';
                  } else if (p.provider === 'codearts') {
                    dx = -r - 6;
                    dy = 12;
                    anchor = 'end';
                  } else if (p.provider === 'raccoon') {
                    dx = 0;
                    dy = r + 14;
                    anchor = 'middle';
                  } else if (p.provider === 'workbuddy-intl') {
                    dx = r + 6;
                    dy = -4;
                    anchor = 'start';
                  } else if (p.provider === 'workbuddy') {
                    dx = r + 6;
                    dy = 12;
                    anchor = 'start';
                  } else if (p.provider === 'autoclaw-intl') {
                    dx = r + 6;
                    dy = -4;
                    anchor = 'start';
                  } else if (p.provider === 'autoclaw') {
                    dx = -r - 6;
                    dy = -4;
                    anchor = 'end';
                  } else if (p.provider === 'loomy') {
                    dx = -r - 6;
                    dy = 14;
                    anchor = 'end';
                  } else if (p.provider === 'zcode') {
                    dx = r + 6;
                    dy = 4;
                    anchor = 'start';
                  }

                  return (
                    <g
                      key={p.provider}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredProv(p.provider)}
                      onMouseLeave={() => setHoveredProv(null)}
                      onClick={() => setSelectedProv((cur) => (cur === p.provider ? 'ALL' : p.provider))}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill={fill}
                        fillOpacity={isSel ? 0.55 : 0.28}
                        stroke={fill}
                        strokeWidth={isSel ? 2.4 : 1.4}
                      />
                      <text
                        x={cx + dx}
                        y={cy + dy}
                        textAnchor={anchor}
                        fill={isSel ? '#FFFDF5' : '#CBD5E1'}
                        fontSize="13.5"
                        fontWeight={isSel ? '700' : '500'}
                      >
                        {p.provider}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Mobile & Tablet Provider Efficiency Cards (< lg) */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:hidden">
              {activeProvsForScatter.slice(0, 8).map((p) => {
                const active = selectedProv === p.provider;
                return (
                  <button
                    key={p.provider}
                    type="button"
                    onClick={() => setSelectedProv((cur) => (cur === p.provider ? 'ALL' : p.provider))}
                    className={`rounded-lg border p-3 text-left text-xs transition ${
                      active
                        ? 'border-gold-400 bg-gold-400/15'
                        : 'border-white/10 bg-[#07090E]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-ivory-100">{p.provider}</span>
                      <span className="text-mint-300">{p.successRate}%</span>
                    </div>
                    <div className="mt-1 flex justify-between font-mono text-xs text-slate-400">
                      <span>{formatTokensZh(p.totalTokens)}</span>
                      <span>耗时 {formatLatency(p.avgLatencyMs)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* All 22 Providers Summary Leaderboard (5 cols) */}
          <div className="rounded-xl border border-white/12 bg-[#0B0F17] p-5 sm:p-6 xl:col-span-5">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-base font-semibold text-ivory-50">
                  全部 22 家反代通道（含 8 家零 Token 通道）
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  点击任意通道可筛选下方账号舰队
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAll22Provs((v) => !v)}
                className="shrink-0 rounded border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-gold-400/50 hover:text-gold-200"
              >
                {showAll22Provs ? '收起' : '展开全部 22 家'}
              </button>
            </div>

            <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {(showAll22Provs ? DATASET.providers : DATASET.providers.slice(0, 10)).map((p) => {
                const offCost = audit.providerCosts[p.provider]?.officialCostUsd ?? 0;
                const active = selectedProv === p.provider;
                return (
                  <button
                    key={p.provider}
                    type="button"
                    onClick={() => setSelectedProv((cur) => (cur === p.provider ? 'ALL' : p.provider))}
                    className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs transition ${
                      active
                        ? 'border-gold-400/60 bg-gold-400/12'
                        : 'border-white/[0.08] bg-[#07090E] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-ivory-100">{p.provider}</span>
                      <span className="font-mono font-bold text-gold-200">
                        {formatMoney(offCost, currency)}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 font-mono text-xs text-slate-400">
                      <span>
                        {p.totalTokens > 0 ? formatTokensZh(p.totalTokens) : '0 Token'} ·{' '}
                        {p.requests.toLocaleString()} 次
                      </span>
                      <span>
                        成 <span className={p.successRate >= 90 ? 'text-mint-300' : 'text-amber-300'}>{p.successRate}%</span>
                        {' · '}
                        {formatLatency(p.avgLatencyMs)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* PART B: All 41 Accounts Fleet Matrix */}
        <div className="mt-10 rounded-xl border border-white/12 bg-[#0B0F17] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="font-display text-xs tracking-[0.14em] text-gold-300 uppercase">
                ACCOUNT FLEET MATRIX · 02_按账号汇总.csv
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-ivory-50">
                全部 {DATASET.meta.totalAccounts} 个轮询账号舰队（当前显示 {filteredAccounts.length} 个）
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={accSort}
                onChange={(e) => setAccSort(e.target.value as typeof accSort)}
                aria-label="账号排序方式"
                className="rounded-lg border border-white/12 bg-[#07090E] px-3 py-1.5 text-xs text-ivory-100 focus:border-gold-400/60 focus:outline-none"
              >
                <option value="tokens">按总 Token 降序</option>
                <option value="requests">按请求数降序</option>
                <option value="successRate">按成功率降序</option>
                <option value="cache">按缓存命中率降序</option>
                <option value="latency">按平均耗时升序（最快优先）</option>
              </select>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {displayedAccounts.map((acc, idx) => {
              const sIdx = dayIndex(acc.firstUsed);
              const eIdx = dayIndex(acc.lastUsed);
              const leftPct = (sIdx / SPAN_DAYS) * 100;
              const widthPct = Math.max(4.5, ((eIdx - sIdx + 1) / SPAN_DAYS) * 100);

              return (
                <div
                  key={`${acc.provider}-${acc.account}-${idx}`}
                  className="rounded-xl border border-white/10 bg-[#07090E] p-4 text-xs transition hover:border-gold-400/35"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-block rounded border border-gold-400/25 bg-gold-400/10 px-1.5 py-0.5 font-mono text-xs font-semibold text-gold-200">
                        {acc.provider}
                      </span>
                      <div className="mt-1.5 truncate font-mono text-sm font-bold text-ivory-50" title={acc.account}>
                        {acc.account}
                      </div>
                    </div>
                    <div className="shrink-0 text-right font-mono">
                      <div className="text-sm font-bold text-sky-300">
                        {acc.totalTokens > 0 ? formatTokensShort(acc.totalTokens) : '0 tok'}
                      </div>
                      <div className="text-xs text-mint-300">成功 {acc.successRate}%</div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 border-y border-white/[0.07] py-2 font-mono text-xs">
                    <div>
                      <div className="text-slate-500">请求</div>
                      <div className="text-ivory-100">{acc.requests.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-slate-500">缓存命中</div>
                      <div className={acc.cacheHitRate === 0 && acc.totalTokens > 0 ? 'text-rose-300' : 'text-sky-300'}>
                        {acc.totalTokens > 0 ? `${acc.cacheHitRate}%` : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">耗时 / 首响</div>
                      <div className="text-slate-200">
                        {formatLatency(acc.avgLatencyMs)}
                        {acc.avgTtftMs ? ` / ${(acc.avgTtftMs / 1000).toFixed(1)}s` : ''}
                      </div>
                    </div>
                  </div>

                  {/* 22-Day Lifespan Activity Strip */}
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between font-mono text-xs text-slate-400">
                      <span>活跃窗 {acc.firstUsed.slice(5)} → {acc.lastUsed.slice(5)}</span>
                      <span>输出 {formatTokensShort(acc.outputTokens)}</span>
                    </div>
                    <div className="relative mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 to-mint-400"
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredAccounts.length > 12 && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setShowAll41Accounts((v) => !v)}
                className="rounded-lg border border-gold-400/40 bg-gold-400/10 px-5 py-2 text-xs font-semibold text-gold-200 transition hover:bg-gold-400/20"
              >
                {showAll41Accounts
                  ? '收起至主力 12 个账号'
                  : `展开全部 ${filteredAccounts.length} 个账号（零省略）`}
              </button>
            </div>
          )}
        </div>

        {/* PART C: All 20 Credit Vault Snapshots (Zero-Cash Proof from 08_账号额度快照.json) */}
        <div className="mt-10 rounded-xl border border-mint-400/25 bg-[#0A1016] p-4 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-start gap-3">
              <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-mint-400/35 bg-mint-400/12 text-mint-300">
                <VaultIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-xs tracking-[0.15em] text-mint-300 uppercase">
                  ZERO-CASH EVIDENCE VAULT · 08_账号额度快照.json
                </p>
                <h3 className="mt-1 font-serif text-xl font-bold text-ivory-50">
                  全部 20 份账号额度快照金库（实证零元现金成本）
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  快照全员均为 <strong className="text-mint-200">Free / 免费版 / Trial / 每日签到 / 运营裂变包 / 奖励积分</strong>，
                  无一例商业付费充值账单。
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setVaultFilter('ALL')}
                className={`rounded-md border px-2.5 py-1 font-mono transition ${
                  vaultFilter === 'ALL'
                    ? 'border-mint-400 bg-mint-400/20 text-mint-200'
                    : 'border-white/10 bg-white/[0.03] text-slate-300'
                }`}
              >
                全部 20
              </button>
              {vaultProviders.map((vp) => (
                <button
                  key={vp}
                  type="button"
                  onClick={() => setVaultFilter(vp)}
                  className={`rounded-md border px-2.5 py-1 font-mono transition ${
                    vaultFilter === vp
                      ? 'border-mint-400 bg-mint-400/20 text-mint-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-300'
                  }`}
                >
                  {vp}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filteredVaults.map((v) => {
              const remainVal = v.subRemain ?? v.available;
              const pctRemain =
                v.subRemain !== null && v.subTotal && v.subTotal > 0
                  ? (v.subRemain / v.subTotal) * 100
                  : null;
              return (
                <div
                  key={v.idx}
                  className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#07090E] p-4 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-mint-300 uppercase">
                        #{String(v.idx).padStart(2, '0')} · {v.provider}
                      </span>
                      <span className="rounded border border-mint-400/30 bg-mint-400/10 px-1.5 py-0.5 text-xs text-mint-200">
                        {v.planName || v.status || '奖励池'}
                      </span>
                    </div>
                    <div className="mt-1.5 truncate font-mono text-xs text-slate-400" title={v.accountId}>
                      {v.accountId}
                    </div>

                    <div className="mt-3 font-mono text-lg font-bold text-ivory-50">
                      {remainVal !== null ? remainVal.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—'}
                      <span className="ml-1 text-xs font-normal text-slate-400">
                        {v.subTotal ? `/ ${v.subTotal.toLocaleString()} ` : ''}
                        {v.unit}
                      </span>
                    </div>

                    {pctRemain !== null && (
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-mint-400"
                          style={{ width: `${Math.min(100, Math.max(3, pctRemain))}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Wallets & Credit Packs Summary */}
                  <div className="mt-3 space-y-1 border-t border-white/[0.08] pt-2.5 text-xs text-slate-300">
                    {v.creditGroups.length > 0 ? (
                      v.creditGroups.slice(0, 4).map((cg) => (
                        <div key={cg.name} className="flex items-center justify-between gap-2">
                          <span className="truncate text-slate-400">
                            {cg.name}
                            {cg.count > 1 ? ` ×${cg.count}` : ''}
                          </span>
                          <span className="shrink-0 font-mono text-ivory-100">
                            {cg.remain}
                            {cg.total !== null ? `/${cg.total}` : ''}
                          </span>
                        </div>
                      ))
                    ) : v.wallets.length > 0 ? (
                      v.wallets.slice(0, 3).map((w) => (
                        <div key={w.name} className="flex items-center justify-between gap-2">
                          <span className="truncate text-slate-400">{w.name}</span>
                          <span className="shrink-0 font-mono text-ivory-100">{w.balance}</span>
                        </div>
                      ))
                    ) : (
                      <div className="text-slate-500">无额外钱包记录（个人免费版）</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
