import React, { useMemo } from 'react';
import { DATASET, formatMoney, formatTokensZh } from '../data/calculator';
import type { AuditComputation, CurrencyCode } from '../data/types';
import { AnimatedNumber } from './AnimatedNumber';
import { LayersCacheIcon } from './Icons';

interface ActTraeCacheLabProps {
  audit: AuditComputation;
  currency: CurrencyCode;
  traeSimCacheRate: number;
  onTraeSimChange: (rate: number) => void;
  reducedMotion: boolean;
}

export const ActTraeCacheLab: React.FC<ActTraeCacheLabProps> = ({
  audit,
  currency,
  traeSimCacheRate,
  onTraeSimChange,
  reducedMotion,
}) => {
  // Compute DeepSeek-V4.1-Flash cache hit rate by provider from actual modelRoutes
  const dsByProvider = useMemo(() => {
    const map = new Map<string, { tokens: number; input: number; cache: number; req: number }>();
    for (const r of DATASET.modelRoutes) {
      if (r.familyId !== 'deepseek-v4.1-flash' || r.totalTokens <= 0) continue;
      const cur = map.get(r.provider) ?? { tokens: 0, input: 0, cache: 0, req: 0 };
      cur.tokens += r.totalTokens;
      cur.input += r.uncachedInput + r.cacheHitTokens;
      cur.cache += r.cacheHitTokens;
      cur.req += r.requests;
      map.set(r.provider, cur);
    }
    return Array.from(map.entries())
      .map(([provider, v]) => ({
        provider,
        ...v,
        cacheRate: v.input > 0 ? (v.cache / v.input) * 100 : 0,
      }))
      .sort((a, b) => b.tokens - a.tokens);
  }, []);

  const traeRoutes = useMemo(
    () => audit.routes.filter((r) => r.provider === 'trae' && r.totalTokens > 0),
    [audit.routes]
  );

  const traeTotalTokens = useMemo(
    () => traeRoutes.reduce((a, b) => a + b.totalTokens, 0),
    [traeRoutes]
  );

  const peerPct = DATASET.meta.peerDeepSeekCacheRate * 100; // 88.88%

  // Cached Input $/1M comparison across key models used in dataset
  const cacheRateBenchmarks = [
    { name: 'Tencent Hy4 Flash', rate: 0.003, color: '#2EE59D' },
    { name: 'Xiaomi MiMo-V2.6-Pro', rate: 0.0036, color: '#FB923C' },
    { name: 'DeepSeek-V4.1-Flash (峰)', rate: 0.006, color: '#38BDF8' },
    { name: 'MiniMax-M3.1-Flash', rate: 0.015, color: '#F472B6' },
    { name: 'Qwen3.8-Flash', rate: 0.016, color: '#60A5FA' },
    { name: 'GLM-5.3-Flash', rate: 0.030, color: '#E8C56E' },
    { name: 'Tencent Hy4', rate: 0.042, color: '#10B981' },
    { name: 'Gemini 3.8 Flash', rate: 0.075, color: '#22D3EE' },
    { name: 'Kimi K3.1 Pro', rate: 0.200, color: '#A855F7' },
    { name: 'GLM-5.3 旗舰', rate: 0.260, color: '#F59E0B' },
    { name: 'Kimi K3 (sn-kimi-k3)', rate: 0.300, color: '#C084FC' },
    { name: 'Claude Opus 4.6', rate: 0.500, color: '#F45D48' },
  ];

  const inputOutRatio = DATASET.meta.inputTokens / DATASET.meta.outputTokens;

  return (
    <section
      id="act-trae-cache"
      className="scroll-mt-16 border-b border-gold-500/15 bg-[#080B12] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Visual Editorial Feature Banner with Bespoke Optical Chamber Photography */}
        <div className="relative overflow-hidden rounded-2xl border border-gold-400/25 bg-[#07090E]">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <img
              src="./images/cache-prism-vault.jpg"
              alt=""
              className="h-full w-full object-cover object-right opacity-55 mix-blend-lighten sm:opacity-75"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(95deg, #07090E 0%, rgba(7,9,14,0.95) 48%, rgba(7,9,14,0.52) 78%, rgba(7,9,14,0.72) 100%)',
              }}
            />
          </div>

          <div className="relative z-10 p-6 sm:p-8 lg:p-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-rose-500/12 px-3 py-1 font-display text-xs font-medium tracking-[0.14em] text-rose-200 uppercase">
                <LayersCacheIcon className="h-3.5 w-3.5" />
                ACT 04 · THE TRAE ZERO-CACHE ANOMALY
              </div>
              <h2 className="mt-4 font-serif text-2xl font-bold text-ivory-50 sm:text-4xl">
                22.59 亿 Token 的「零缓存黑洞」
                <span className="mt-1 block text-lg font-normal text-sky-300 sm:text-2xl">
                  单此一项字段，决定账单 $568 还是 $1,164
                </span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                在原始导出数据中，<strong className="font-mono text-rose-300">trae</strong> 通道累计承载{' '}
                <strong className="font-mono text-ivory-100">{traeTotalTokens.toLocaleString()}</strong> Token（15,229 次请求，其中{' '}
                <code className="font-mono text-sky-200">deepseek-v4.1-flash-max</code> 占 22.03 亿），
                但上游接口未回传 <code className="font-mono text-rose-200">cached_tokens</code> 字段，导致导出记录为{' '}
                <strong className="font-mono text-rose-300">0.0%</strong>。
                而在完全相同的客户端（DeepSeek Harness）下，其余通道的 DeepSeek-V4.1-Flash 实测缓存命中率高达{' '}
                <strong className="font-mono text-mint-300">{peerPct.toFixed(2)}%</strong>。
              </p>

              {/* Interactive Trae Cache Recovery Simulator */}
              <div className="mt-6 rounded-xl border border-gold-400/30 bg-[#0B0F17]/92 p-5 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="trae-sim-slider" className="text-sm font-semibold text-ivory-50">
                    Trae 官方直连等效缓存率模拟器
                  </label>
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-xs font-semibold ${
                      traeSimCacheRate === 0
                        ? 'border border-mint-400/35 bg-mint-400/15 text-mint-200'
                        : 'border border-sky-400/35 bg-sky-400/15 text-sky-200'
                    }`}
                  >
                    当前：{(traeSimCacheRate * 100).toFixed(1)}%{' '}
                    {traeSimCacheRate === 0 ? '（原始导出实测）' : '（直连缓存还原估算）'}
                  </span>
                </div>

                <input
                  id="trae-sim-slider"
                  type="range"
                  min={0}
                  max={95}
                  step={0.5}
                  value={Number((traeSimCacheRate * 100).toFixed(1))}
                  onChange={(e) => onTraeSimChange(Number(e.target.value) / 100)}
                  className="ledger-slider mt-4 w-full"
                />

                {/* Quick Preset Buttons */}
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {[
                    { label: '0% · 原始导出值', val: 0 },
                    { label: '74.4% · 全局均值', val: 0.7444 },
                    { label: `88.88% · 同端实测均值`, val: DATASET.meta.peerDeepSeekCacheRate },
                    { label: '95% · 极热前缀缓存', val: 0.95 },
                  ].map((preset) => {
                    const active = Math.abs(traeSimCacheRate - preset.val) < 0.004;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => onTraeSimChange(preset.val)}
                        className={`rounded-md border px-2.5 py-1 font-mono transition ${
                          active
                            ? 'border-gold-400 bg-gold-400/20 text-gold-200'
                            : 'border-white/12 bg-white/[0.03] text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Live Impact Readout */}
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
                  <div>
                    <div className="text-xs text-slate-400">Trae 原始 0 缓存标价</div>
                    <div className="mt-1 font-mono text-lg font-bold text-rose-300">
                      {formatMoney(audit.totals.traeRawStdUsd, currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">模拟后 Trae 应付账单</div>
                    <div className="mt-1 font-mono text-lg font-bold text-sky-300">
                      <AnimatedNumber
                        value={audit.totals.traeSimulatedStdUsd}
                        formatter={(v) => formatMoney(v, currency)}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">全站净省额（实时联动）</div>
                    <div className="mt-1 font-mono text-lg font-bold text-mint-300">
                      <AnimatedNumber
                        value={audit.totals.netSavingsUsd}
                        formatter={(v) => formatMoney(v, currency)}
                        reducedMotion={reducedMotion}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Two-Column Cache Economics Lab */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Same Model (DeepSeek V4.1 Flash) Cross-Provider Cache Comparison (6 cols) */}
          <div className="rounded-xl border border-white/12 bg-[#0B0F17] p-5 sm:p-6 lg:col-span-6">
            <p className="font-display text-xs tracking-[0.15em] text-sky-300 uppercase">
              CROSS-PROVIDER EVIDENCE · DEEPSEEK-V4.1-FLASH
            </p>
            <h3 className="mt-1 font-serif text-xl font-bold text-ivory-50">
              同一模型跨 {dsByProvider.length} 家反代通道：缓存命中率实测对比
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              同样跑 DeepSeek-V4.1-Flash，5 家主力对照通道缓存命中率高达 83.9%–98.5%（qoder 仅 170 Token 测试），唯独 22.03 亿 Token 的 Trae 导出为 0.0%：
            </p>

            <div className="mt-5 space-y-4">
              {dsByProvider.map((row) => {
                const isTrae = row.provider === 'trae';
                return (
                  <div key={row.provider}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-mono font-bold ${
                            isTrae ? 'text-rose-300' : 'text-ivory-100'
                          }`}
                        >
                          {row.provider}
                        </span>
                        <span className="font-mono text-xs text-slate-400">
                          {formatTokensZh(row.tokens)} ({row.req.toLocaleString()} 次)
                        </span>
                      </div>
                      <span
                        className={`font-mono font-bold ${
                          isTrae ? 'text-rose-300' : 'text-sky-300'
                        }`}
                      >
                        {row.cacheRate.toFixed(1)}%
                      </span>
                    </div>
                    {isTrae ? (
                      <div className="mt-1.5 flex w-full items-center justify-center rounded-md border border-rose-400/25 bg-rose-500/15 px-2 py-1 font-mono text-xs font-semibold text-rose-200">
                        上游未回传 cached_tokens（导出记录 = 0）
                      </div>
                    ) : (
                      <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-white/[0.05]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-mint-400"
                          style={{ width: `${Math.max(2, row.cacheRate)}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 301:1 Input/Output Anatomy */}
            <div className="mt-6 rounded-xl border border-gold-400/20 bg-[#07090E] p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-semibold text-gold-200">
                  Agent 编码负载解剖：输入 : 输出 = {inputOutRatio.toFixed(0)} : 1
                </span>
                <span className="font-mono text-xs text-slate-400">99.67% 输入 · 0.33% 输出</span>
              </div>
              <div className="mt-2.5 flex h-5 w-full overflow-hidden rounded bg-white/10">
                <div
                  className="bg-sky-400/85"
                  style={{ width: '74.2%' }}
                  title="缓存命中输入 74.2%"
                />
                <div
                  className="bg-gold-400/90"
                  style={{ width: '25.47%' }}
                  title="未命中新输入 25.47%"
                />
                <div
                  className="bg-violet-400"
                  style={{ width: '1.2%' }}
                  title="输出 0.33%（视觉最小宽度增强显示）"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-slate-300">
                <span className="text-sky-300">■ 缓存命中 74.20% (92.08亿)</span>
                <span className="text-gold-200">■ 未命中输入 25.47% (31.61亿)</span>
                <span className="text-violet-300">■ 输出 0.33% (4,109万)</span>
              </div>
            </div>
          </div>

          {/* Right: 166x Gap in Official Cached Input Pricing (6 cols) */}
          <div className="rounded-xl border border-white/12 bg-[#0B0F17] p-5 sm:p-6 lg:col-span-6">
            <p className="font-display text-xs tracking-[0.15em] text-mint-300 uppercase">
              WHY CACHED-INPUT PRICE DECIDES AGENT ECONOMICS
            </p>
            <h3 className="mt-1 font-serif text-xl font-bold text-ivory-50">
              缓存命中单价 166 倍鸿沟（USD / 百万 Token）
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              由于 99.67% 的消耗都在输入端且高频重读同一代码库，各厂商的「缓存命中单价」直接拉开了百倍成本差：
              Hy4 Flash（$0.003）与 DeepSeek-V4.1-Flash（$0.006）比 GLM-5.3-Flash（$0.030）便宜 5–10 倍，比 Kimi K3（$0.300）便宜 50–100 倍。
            </p>

            <div className="mt-5 space-y-2.5">
              {cacheRateBenchmarks.map((item) => {
                // Log-scaled width so $0.003 and $0.500 are both clearly legible!
                const logPct =
                  ((Math.log10(item.rate) - Math.log10(0.002)) /
                    (Math.log10(0.6) - Math.log10(0.002))) *
                  100;
                return (
                  <div key={item.name} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <div className="col-span-5 truncate font-medium text-ivory-100 sm:col-span-4">
                      {item.name}
                    </div>
                    <div className="col-span-5 sm:col-span-6">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.05]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(5, Math.min(100, logPct))}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                    <div className="col-span-2 text-right font-mono font-semibold text-ivory-100">
                      ${item.rate < 0.01 ? item.rate.toFixed(4).replace(/0$/, '') : item.rate.toFixed(3).replace(/0$/, '')}
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 font-mono text-xs text-slate-500">
              注：横条长度按对数刻度（log<sub>10</sub>）绘制以便跨 2 个数量级同屏对比；右侧标示精确官方挂牌单价（USD/1M 缓存命中 Token）。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
