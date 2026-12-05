import React, { useState } from 'react';
import { DATASET, formatLatency, formatMoney, formatTokensShort, formatTokensZh } from '../data/calculator';
import type { CurrencyCode } from '../data/types';
import { RadarNodeIcon } from './Icons';

interface ActGatewayRadarProps {
  currency: CurrencyCode;
}

const HTTP_DESC: Record<number, string> = {
  200: '请求成功完成',
  408: '上游超时（最大失败源）',
  429: '触发限流（快败切换账号）',
  502: '上游网关错误',
  503: '上游服务暂不可用',
  400: '请求参数/格式错误',
  404: '模型/端点不存在',
  403: '权限或风控拒绝',
  401: '登录态失效待续期',
  504: '网关响应超时',
  402: '账号积分/余额耗尽',
  409: '并发会话冲突',
  500: '上游内部错误',
  413: '请求体超大',
};

const CAT_LABEL: Record<string, string> = {
  account: '账号调度与续期',
  model: '模型目录与映射',
  plugin: '通道插件运行态',
  server: '本地网关服务',
  maintenance: '维护与健康巡检',
  checkin: '每日定时签到',
  auth: '凭证鉴权认证',
  config: '配置热加载',
  update: '版本更新检查',
  upstream: '上游通信告警',
};

export const ActGatewayRadar: React.FC<ActGatewayRadarProps> = ({ currency }) => {
  const [showAllMappings, setShowAllMappings] = useState<boolean>(false);
  const { clients, statusCodes, logs, meta } = DATASET;

  const maxHourLogs = Math.max(...logs.byHour, 1);
  const failedTotal = meta.totalRequests - meta.successfulRequests;
  const displayedMappings = showAllMappings ? logs.mappingEvents : logs.mappingEvents.slice(0, 10);

  return (
    <section
      id="act-gateway-radar"
      className="scroll-mt-16 border-b border-gold-500/15 bg-[#080B12] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div>
          <p className="font-display text-xs tracking-[0.18em] text-violet-300 uppercase">
            ACT 06 // GATEWAY TELEMETRY · CLIENTS · HTTP CODES · 8,801 LOGS
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold text-ivory-50 sm:text-4xl">
            网关心跳雷达：客户端极化、14 种状态码与 8,801 条日志透视
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
            完整还原 <code className="font-mono text-xs text-violet-200">05_按客户端汇总.csv</code>、
            <code className="mx-1 font-mono text-xs text-violet-200">06_按状态码汇总.csv</code> 与{' '}
            <code className="font-mono text-xs text-violet-200">09_日志.csv</code>，揭示百亿 Token 背后的长上下文代理负载特征与凌晨 00:01 自动签到机制。
          </p>
        </div>

        {/* Row 1: 6 Clients Polarity + 14 HTTP Status Codes */}
        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* 6 Clients Polarity (5 cols) */}
          <div className="rounded-xl border border-white/12 bg-[#0B0F17] p-5 sm:p-6 xl:col-span-5">
            <div className="border-b border-white/10 pb-3">
              <p className="font-display text-xs tracking-[0.14em] text-sky-300 uppercase">
                05_按客户端汇总.csv · 6 CLIENTS
              </p>
              <h3 className="mt-1 font-serif text-lg font-bold text-ivory-50">
                请求数 vs Token 量：极端倒挂的双极结构
              </h3>
            </div>

            <div className="mt-4 space-y-3.5">
              {clients.map((c) => {
                const reqShare = (c.requests / meta.totalRequests) * 100;
                const tokShare = (c.totalTokens / meta.totalTokens) * 100;
                const avgTokPerReq = c.requests > 0 ? Math.round(c.totalTokens / c.requests) : 0;
                const isInternal = !['deepseek-harness', 'other'].includes(c.client);
                return (
                  <div
                    key={c.client}
                    className="rounded-lg border border-white/[0.08] bg-[#07090E] p-3.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-ivory-50">{c.client}</span>
                        {isInternal && (
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-slate-300">
                            面板内部
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs text-slate-400">
                        均单次 <strong className="text-gold-200">{formatTokensShort(avgTokPerReq)}</strong> tok
                      </span>
                    </div>

                    {/* Dual Comparison Bars */}
                    <div className="mt-2.5 space-y-1.5">
                      <div>
                        <div className="flex justify-between font-mono text-xs">
                          <span className="text-sky-300">Token 占比 {tokShare.toFixed(2)}%</span>
                          <span className="text-ivory-100">{formatTokensZh(c.totalTokens)}</span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-sky-400"
                            style={{ width: `${Math.max(tokShare > 0 ? 1.2 : 0, tokShare)}%` }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between font-mono text-xs">
                          <span className="text-gold-200">请求占比 {reqShare.toFixed(2)}%</span>
                          <span className="text-slate-300">
                            {c.requests.toLocaleString()} 次（成 {c.successRate}%）
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-gold-400/85"
                            style={{ width: `${Math.max(1.2, reqShare)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex justify-between font-mono text-xs text-slate-500">
                      <span>{c.firstUsed} → {c.lastUsed}</span>
                      <span>原库 {formatMoney(c.dbCostUsd, currency)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* All 14 HTTP Status Codes Radar (7 cols) */}
          <div className="rounded-xl border border-white/12 bg-[#0B0F17] p-5 sm:p-6 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <p className="font-display text-xs tracking-[0.14em] text-rose-300 uppercase">
                  06_按状态码汇总.csv · ALL 14 HTTP CODES
                </p>
                <h3 className="mt-1 font-serif text-lg font-bold text-ivory-50">
                  全部 14 种 HTTP 状态码与延迟分布（{failedTotal.toLocaleString()} 次非 200）
                </h3>
              </div>
              <span className="rounded border border-mint-400/30 bg-mint-400/10 px-2.5 py-1 font-mono text-xs text-mint-200">
                HTTP 200 · 95.66%
              </span>
            </div>

            {/* Highlight Callout: 408 vs 429 */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-rose-400/25 bg-rose-500/[0.07] p-3.5 text-xs">
                <div className="font-mono font-bold text-rose-300">HTTP 408 超时 · 1,904 次（占异常 61.9%）</div>
                <p className="mt-1 leading-relaxed text-slate-300">
                  平均等待 <strong className="font-mono text-ivory-50">98.11 秒</strong> 才断开，是成功请求（14.70s）的{' '}
                  <strong className="font-mono text-rose-200">6.7 倍</strong>，主要源自超长上下文推理或上游拥堵。
                </p>
              </div>
              <div className="rounded-lg border border-amber-400/25 bg-amber-500/[0.07] p-3.5 text-xs">
                <div className="font-mono font-bold text-amber-200">HTTP 429 限流 · 496 次（占异常 16.1%）</div>
                <p className="mt-1 leading-relaxed text-slate-300">
                  平均仅 <strong className="font-mono text-ivory-50">2.88 秒</strong> 即快速返回，使 Agent2API 能毫秒级熔断并轮转至下一个免费账号。
                </p>
              </div>
            </div>

            {/* All 14 Status Codes Complete Grid */}
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {statusCodes.map((sc) => {
                const isOk = sc.code === 200;
                const shareOfAll = (sc.requests / meta.totalRequests) * 100;
                const latPct = Math.min(100, (sc.avgLatencyMs / 100000) * 100);
                return (
                  <div
                    key={sc.code}
                    className={`rounded-lg border p-3 text-xs ${
                      isOk
                        ? 'border-mint-400/30 bg-mint-400/[0.06]'
                        : sc.code === 408
                          ? 'border-rose-400/30 bg-rose-500/[0.05]'
                          : 'border-white/[0.08] bg-[#07090E]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded px-1.5 py-0.5 font-mono font-bold ${
                            isOk
                              ? 'bg-mint-400/20 text-mint-200'
                              : sc.code >= 500
                                ? 'bg-rose-500/20 text-rose-200'
                                : 'bg-amber-400/20 text-amber-200'
                          }`}
                        >
                          {sc.code}
                        </span>
                        <span className="text-slate-200">{HTTP_DESC[sc.code] ?? '状态记录'}</span>
                      </div>
                      <span className="font-mono font-bold text-ivory-100">
                        {sc.requests.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between font-mono text-xs text-slate-400">
                      <span>占比 {shareOfAll >= 0.01 ? `${shareOfAll.toFixed(2)}%` : '<0.01%'}</span>
                      <span>均耗 {formatLatency(sc.avgLatencyMs)}</span>
                      <span>{sc.firstSeen.slice(5)}–{sc.lastSeen.slice(5)}</span>
                    </div>
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${
                          isOk ? 'bg-mint-400' : sc.code === 408 ? 'bg-rose-400' : 'bg-amber-400/80'
                        }`}
                        style={{ width: `${Math.max(2, latPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Balance Footer Summary */}
            <div className="mt-4 rounded-lg border border-white/10 bg-[#07090E] px-3.5 py-2.5 text-xs text-slate-300">
              <strong className="text-ivory-100">异常收敛特征：</strong>
              前三大非 200 状态码（408 超时 1,904 + 429 限流 496 + 502 网关错 294 = <strong className="font-mono text-rose-200">2,694</strong> 次）合计占全部失败请求的 <strong className="font-mono text-gold-200">87.6%</strong>，其余 10 类异常合计仅占全网请求 0.54%。
            </div>
          </div>
        </div>

        {/* Row 2: 8,801 Gateway Logs Deep Telemetry */}
        <div className="mt-8 rounded-xl border border-white/12 bg-[#0B0F17] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-400/35 bg-violet-400/12 text-violet-300">
                <RadarNodeIcon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-serif text-xl font-bold text-ivory-50">
                  网关运行日志全息透视（{logs.totalLogs.toLocaleString()} 条 · 09_日志.csv）
                </h3>
                <p className="mt-0.5 font-mono text-xs text-slate-400">
                  日志窗口：{logs.timeStart} → {logs.timeEnd} · info {logs.levels.info ?? 0} / warn {logs.levels.warn ?? 0} / error {logs.levels.error ?? 0}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 font-mono text-xs">
              <span className="rounded border border-mint-400/35 bg-mint-400/12 px-2.5 py-1 text-mint-200">
                自动签到成功 {logs.checkinSuccessCount} 次
              </span>
              <span className="rounded border border-rose-400/35 bg-rose-400/12 px-2.5 py-1 text-rose-200">
                全候选限额熔断 {logs.quotaExhaustTotal} 次
              </span>
              <span className="rounded border border-sky-400/35 bg-sky-400/12 px-2.5 py-1 text-sky-200">
                路由映射调整 {logs.mappingEvents.length} 次
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: 24-Hour Clock Pulse + 10 Categories (6 cols) */}
            <div className="space-y-6 lg:col-span-6">
              {/* 24-Hour Log Pulse */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ivory-100">24 小时网关事件脉冲分布（00:01 自动签到触发高峰）</span>
                  <span className="font-mono text-slate-400">00:00 — 23:00</span>
                </div>
                <div className="mt-3 rounded-lg border border-white/10 bg-[#07090E] p-3">
                  <div className="grid grid-cols-12 items-end gap-1 sm:grid-cols-[repeat(24,minmax(0,1fr))]">
                    {logs.byHour.map((cnt, hr) => {
                      const hPct = Math.max(6, Math.round((cnt / maxHourLogs) * 100));
                      const isMidnight = hr === 0;
                      return (
                        <div key={hr} className="flex flex-col items-center gap-1" title={`${String(hr).padStart(2, '0')}:00 · ${cnt} 条日志`}>
                          <div className="flex h-20 w-full items-end">
                            <div
                              className={`w-full rounded-t-sm ${
                                isMidnight ? 'bg-mint-400' : 'bg-violet-400/75'
                              }`}
                              style={{ height: `${hPct}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs text-slate-400">
                            {hr % 6 === 0 ? String(hr).padStart(2, '0') : '\u00A0'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 10 Log Categories */}
              <div>
                <div className="text-xs font-semibold text-ivory-100">全部 10 类日志分类构成</div>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {logs.categories.map((cat) => {
                    const pct = (cat.total / logs.totalLogs) * 100;
                    return (
                      <div
                        key={cat.category}
                        className="rounded-lg border border-white/[0.08] bg-[#07090E] p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-semibold text-ivory-100">
                            {cat.category}{' '}
                            <span className="font-sans text-xs font-normal text-slate-400">
                              {CAT_LABEL[cat.category] ?? ''}
                            </span>
                          </span>
                          <span className="font-mono text-violet-300">{cat.total.toLocaleString()}</span>
                        </div>
                        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-violet-400"
                            style={{ width: `${Math.max(2, pct)}%` }}
                          />
                        </div>
                        <div className="mt-1 flex gap-2 font-mono text-xs text-slate-500">
                          <span>info {cat.info}</span>
                          {cat.warn > 0 && <span className="text-amber-300">warn {cat.warn}</span>}
                          {cat.error > 0 && <span className="text-rose-300">err {cat.error}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Quota Exhaustion Hotspots + 36 Mapping Evolution Timeline (6 cols) */}
            <div className="space-y-6 lg:col-span-6">
              {/* Quota Exhaustion Top Models */}
              <div>
                <div className="text-xs font-semibold text-ivory-100">
                  候选账号全员限额触发排行（共 {logs.quotaExhaustTotal} 次熔断）
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {logs.quotaExhaustTopModels.map((item) => (
                    <div
                      key={item.model}
                      className="rounded-lg border border-rose-400/25 bg-rose-500/[0.06] px-2.5 py-1.5 font-mono text-xs"
                    >
                      <span className="text-ivory-100">{item.model}</span>
                      <span className="ml-2 font-bold text-rose-300">×{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manual Model Mapping Evolution Timeline (All 36 Events!) */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ivory-100">
                    模型路由映射演进时间轴（全部 {logs.mappingEvents.length} 条真实变更）
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAllMappings((v) => !v)}
                    className="rounded border border-white/15 px-2.5 py-1 text-xs text-slate-300 hover:border-sky-400/50 hover:text-sky-200"
                  >
                    {showAllMappings ? '收起至前 10 条' : `展开全部 ${logs.mappingEvents.length} 条`}
                  </button>
                </div>
                <div className="mt-2.5 max-h-[340px] space-y-2 overflow-y-auto rounded-lg border border-white/10 bg-[#07090E] p-3 pr-2">
                  {displayedMappings.map((ev, idx) => (
                    <div
                      key={`${ev.time}-${idx}`}
                      className="flex flex-col gap-0.5 border-l-2 border-sky-400/50 pl-3 text-xs sm:flex-row sm:items-baseline sm:gap-3"
                    >
                      <span className="shrink-0 font-mono text-xs text-slate-400">
                        {ev.time}
                      </span>
                      <span className="break-all font-mono text-slate-200">{ev.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
