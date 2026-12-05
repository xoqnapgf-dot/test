import React, { useEffect, useRef, useState } from "react";
import type { DailyBar, MarketStock, NavPoint } from "../lib/types";
import { clamp, fmt, fmtVolume, marketClock, MINUTES_PER_SESSION, sma } from "../lib/market";
import { cn } from "../utils/cn";

function useWidth<T extends HTMLDivElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      if (w) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, width };
}

function linePath(points: [number, number][]) {
  if (!points.length) return "";
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
}

function niceTicks(min: number, max: number, count = 4) {
  const span = max - min || 1;
  return Array.from({ length: count }, (_, i) => min + (span / (count - 1)) * i);
}

const UP = "#b44632";
const DOWN = "#2b6b50";
const GOLD = "#a9853f";
const JADE = "#3b7c62";

/* ─────────────────────────── Intraday ─────────────────────────── */

export function IntradayChart({
  stock,
  minute,
  height = 288,
  compact = false,
  costLine,
  quantity,
}: {
  stock: MarketStock;
  minute: number;
  height?: number;
  compact?: boolean;
  costLine?: number;
  quantity?: number;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const bars = stock.intraday;
  const n = clamp(minute, 1, MINUTES_PER_SESSION);
  const revealed = bars.slice(0, n);
  const prev = stock.prevClose;

  const padL = 8;
  const padR = 58;
  const padT = 14;
  const padB = 24;
  const volH = compact ? 34 : 46;
  const plotW = Math.max(0, width - padL - padR);
  const plotH = Math.max(40, height - padT - padB - volH - 10);
  const prices = revealed.map((b) => b.c).concat([prev]);
  if (costLine && costLine > 0) prices.push(costLine);
  let min = Math.min(...prices);
  let max = Math.max(...prices);
  const span = max - min || Math.max(prev * 0.01, 0.02);
  min -= span * 0.12;
  max += span * 0.12;
  const y = (p: number) => padT + (1 - (p - min) / (max - min)) * plotH;
  const x = (t: number) => padL + (t / (MINUTES_PER_SESSION - 1)) * plotW;

  let cumAmount = 0;
  let cumVol = 0;
  const avgSeries: [number, number][] = [];
  revealed.forEach((b) => {
    cumAmount += b.c * b.v;
    cumVol += b.v;
    avgSeries.push([x(b.t), y(cumVol ? cumAmount / cumVol : b.c)]);
  });

  const pricePoints: [number, number][] = revealed.map((b) => [x(b.t), y(b.c)]);
  const path = linePath(pricePoints);
  const areaPath = pricePoints.length
    ? `${path} L${x(revealed[revealed.length - 1].t).toFixed(2)},${padT + plotH} L${padL},${padT + plotH} Z`
    : "";
  const avgPath = linePath(avgSeries);
  const last = revealed[revealed.length - 1];
  const up = last ? last.c >= prev : true;
  const color = up ? UP : DOWN;
  const maxV = Math.max(...revealed.map((b) => b.v), 1);
  const ticks = niceTicks(min, max, 4);
  const hoverBar = hover !== null ? bars[hover] : null;
  const xLabels = [0, 60, 120, 180, 239];

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {width > 0 ? (
        <svg
          width={width}
          height={height}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const t = clamp(Math.round(((px - padL) / plotW) * (MINUTES_PER_SESSION - 1)), 0, n - 1);
            setHover(t);
          }}
          role="img"
          aria-label="分时价格走势图"
        >
          <defs>
            <linearGradient id="intraday-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.18" />
              <stop offset="100%" stopColor={color} stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {ticks.map((t, i) => (
            <g key={i}>
              <line
                x1={padL}
                x2={padL + plotW}
                y1={y(t)}
                y2={y(t)}
                stroke="#17291f"
                strokeOpacity="0.07"
                strokeDasharray="2 5"
              />
              <text x={width - 4} y={y(t) + 3.5} textAnchor="end" fontSize="9.5" fill="#8b9187" className="num">
                {fmt(t, 2)}
              </text>
            </g>
          ))}
          <line
            x1={padL}
            x2={padL + plotW}
            y1={y(prev)}
            y2={y(prev)}
            stroke="#7b8278"
            strokeOpacity="0.42"
            strokeDasharray="4 4"
          />
          {pricePoints.length > 1 ? <path d={areaPath} fill="url(#intraday-fill)" /> : null}
          {pricePoints.length > 1 ? (
            <path d={path} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
          ) : null}
          {avgPath ? <path d={avgPath} fill="none" stroke={GOLD} strokeWidth={1} strokeOpacity={0.82} strokeDasharray="1 2" /> : null}
          {costLine && costLine > 0 ? (
            <g>
              <line x1={padL} x2={padL + plotW} y1={y(costLine)} y2={y(costLine)} stroke="#6b5b3a" strokeOpacity="0.55" strokeWidth={1} strokeDasharray="6 4" />
              <rect x={padL + 2} y={y(costLine) - 15} width={104} height={13} rx={2} fill="rgba(13,47,37,.82)" />
              <text x={padL + 6} y={y(costLine) - 5.5} fontSize="8.5" fill="#e9dcc0" className="num">
                我的成本 {fmt(costLine)}{quantity ? ` · ${quantity}股` : ""}
              </text>
            </g>
          ) : null}
          {last ? (
            <>
              <line
                x1={padL}
                x2={padL + plotW}
                y1={y(last.c)}
                y2={y(last.c)}
                stroke={color}
                strokeOpacity="0.35"
                strokeDasharray="3 4"
              />
              <rect x={padL + plotW + 4} y={y(last.c) - 9} width={52} height={18} rx={3} fill={color} />
              <text x={padL + plotW + 30} y={y(last.c) + 3.8} textAnchor="middle" fill="#fff8f0" fontSize="10" className="num" fontWeight="600">
                {fmt(last.c)}
              </text>
              <circle cx={x(last.t)} cy={y(last.c)} r={3} fill={color} />
              <circle cx={x(last.t)} cy={y(last.c)} r={6.5} fill="none" stroke={color} strokeOpacity="0.3" />
            </>
          ) : null}

          {/* volume */}
          <g transform={`translate(0, ${padT + plotH + 14})`}>
            {revealed
              .filter((_, i) => n < 80 || i % 2 === 0)
              .map((b) => {
                const bw = Math.max(1, plotW / 120 - 0.6);
                const bh = (b.v / maxV) * volH;
                return (
                  <rect
                    key={b.t}
                    x={x(b.t)}
                    y={volH - bh}
                    width={bw}
                    height={bh}
                    fill={b.c >= b.o ? UP : DOWN}
                    opacity={0.24}
                    rx={0.5}
                  />
                );
              })}
          </g>
          {xLabels.map((slot) => (
            <text key={slot} x={x(slot)} y={height - 6} textAnchor="middle" fontSize="9" fill="#8b9187">
              {marketClock(slot)}
            </text>
          ))}
          {hover !== null && hoverBar ? (
            <g>
              <line x1={x(hoverBar.t)} x2={x(hoverBar.t)} y1={padT} y2={padT + plotH} stroke="#43574c" strokeOpacity="0.4" strokeDasharray="3 3" />
              <circle cx={x(hoverBar.t)} cy={y(hoverBar.c)} r={3.2} fill="#fbf8f0" stroke={color} strokeWidth={1.5} />
              <g
                transform={`translate(${clamp(x(hoverBar.t) + 12, padL + 4, padL + plotW - 150)}, ${padT + 6})`}
              >
                <rect width="144" height="52" rx={5} fill="#fbf8f0" stroke="#ded5c2" />
                <text x="9" y="15" fontSize="9.5" fill="#7b8278" className="num">
                  {marketClock(hoverBar.t)} · 分时
                </text>
                <text x="9" y="31" fontSize="12" fill={hoverBar.c >= prev ? UP : DOWN} className="num" fontWeight="600">
                  {fmt(hoverBar.c)}
                </text>
                <text x="9" y="45" fontSize="9" fill="#7b8278" className="num">
                  量 {fmtVolume(hoverBar.v)}
                </text>
              </g>
            </g>
          ) : null}
        </svg>
      ) : (
        <div className="skeleton h-full w-full rounded-lg" />
      )}
    </div>
  );
}

/* ─────────────────────────── Daily candles ─────────────────────────── */

export function CandleChart({
  daily,
  height = 330,
  count = 60,
}: {
  daily: DailyBar[];
  height?: number;
  count?: number;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const bars = daily.slice(-count);
  if (!bars.length) return <div className="skeleton" style={{ height }} />;

  const padL = 8;
  const padR = 58;
  const padT = 18;
  const padB = 32;
  const volH = 56;
  const plotW = Math.max(0, width - padL - padR);
  const plotH = Math.max(40, height - padT - padB - volH);
  let min = Math.min(...bars.map((b) => b.l));
  let max = Math.max(...bars.map((b) => b.h));
  const ma5 = sma(bars.map((b) => b.c), 5);
  const ma20 = sma(bars.map((b) => b.c), 20);
  const allMa = [...ma5, ...ma20].filter((v): v is number => v !== null);
  if (allMa.length) {
    min = Math.min(min, ...allMa);
    max = Math.max(max, ...allMa);
  }
  const pad = (max - min) * 0.08 || 0.1;
  min -= pad;
  max += pad;
  const y = (p: number) => padT + (1 - (p - min) / (max - min)) * plotH;
  const slot = plotW / bars.length;
  const cx = (i: number) => padL + slot * (i + 0.5);
  const bodyW = Math.max(2, Math.min(11, slot * 0.6));
  const ticks = niceTicks(min, max, 4);
  const maxV = Math.max(...bars.map((b) => b.v), 1);
  const pointerIndex = (px: number) => clamp(Math.floor((px - padL) / slot), 0, bars.length - 1);
  const hoverBar = hover !== null ? bars[hover] : null;
  const prevClose = hover ? (hover > 0 ? bars[hover - 1].c : bars[hover].o) : 0;

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {width > 0 ? (
        <svg
          width={width}
          height={height}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHover(pointerIndex(e.clientX - rect.left));
          }}
          role="img"
          aria-label="日 K 线图"
        >
          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={padL} x2={padL + plotW} y1={y(t)} y2={y(t)} stroke="#17291f" strokeOpacity="0.065" strokeDasharray="2 5" />
              <text x={width - 4} y={y(t) + 3.5} textAnchor="end" fontSize="9.5" fill="#8b9187" className="num">
                {fmt(t, 2)}
              </text>
            </g>
          ))}
          <g transform={`translate(0, ${padT + plotH + 10})`}>
            {bars.map((b, i) => {
              const up = b.c >= b.o;
              const bh = (b.v / maxV) * volH;
              return <rect key={i} x={cx(i) - bodyW / 2} y={volH - bh} width={bodyW} height={bh} rx={1} fill={up ? UP : DOWN} opacity={0.3} />;
            })}
          </g>
          {bars.map((b, i) => {
            const up = b.c >= b.o;
            const color = up ? UP : DOWN;
            const bodyTop = y(Math.max(b.o, b.c));
            const bodyBottom = y(Math.min(b.o, b.c));
            const bodyH = Math.max(1.4, bodyBottom - bodyTop);
            return (
              <g key={i}>
                <line x1={cx(i)} x2={cx(i)} y1={y(b.h)} y2={y(b.l)} stroke={color} strokeWidth={1} opacity={0.8} />
                <rect
                  x={cx(i) - bodyW / 2}
                  y={bodyTop}
                  width={bodyW}
                  height={bodyH}
                  fill={up ? color : color}
                  opacity={up ? 0.92 : 0.95}
                  rx={0.5}
                />
              </g>
            );
          })}
          <path
            d={linePath(
              ma5
                .map((v, i) => (v === null ? null : [cx(i), y(v)] as [number, number]))
                .filter((v): v is [number, number] => v !== null)
            )}
            fill="none"
            stroke={GOLD}
            strokeWidth={1.3}
            strokeOpacity={0.9}
          />
          <path
            d={linePath(
              ma20
                .map((v, i) => (v === null ? null : [cx(i), y(v)] as [number, number]))
                .filter((v): v is [number, number] => v !== null)
            )}
            fill="none"
            stroke={JADE}
            strokeWidth={1.2}
            strokeOpacity={0.75}
            strokeDasharray="4 3"
          />
          <g fontSize="9" fill="#8b9187">
            <line x1={padL + 4} x2={padL + 16} y1={padT - 6} y2={padT - 6} stroke={GOLD} strokeWidth={1.3} />
            <text x={padL + 20} y={padT - 3}>MA5</text>
            <line x1={padL + 54} x2={padL + 66} y1={padT - 6} y2={padT - 6} stroke={JADE} strokeWidth={1.2} strokeDasharray="3 2" />
            <text x={padL + 70} y={padT - 3}>MA20</text>
            <text x={padL + plotW} y={padT - 3} textAnchor="end">成交量</text>
          </g>
          {[0, Math.floor(bars.length * 0.33), Math.floor(bars.length * 0.66), bars.length - 1].map((i) => (
            <text key={i} x={cx(i)} y={height - 10} textAnchor="middle" fontSize="9" fill="#8b9187" className="num">
              {bars[i].date.slice(5)}
            </text>
          ))}
          {hover !== null && hoverBar ? (
            <g>
              <line x1={cx(hover)} x2={cx(hover)} y1={padT} y2={padT + plotH + volH} stroke="#43574c" strokeOpacity="0.32" strokeDasharray="3 3" />
              <g transform={`translate(${clamp(cx(hover) + 12, padL, padL + plotW - 172)}, ${padT + 4})`}>
                <rect width="166" height="96" rx={5} fill="#fbf8f0" stroke="#ded5c2" />
                <text x="10" y="16" fontSize="9.5" fill="#7b8278" className="num">
                  {hoverBar.date}
                </text>
                <text x="10" y="33" fontSize="10" fill="#415047" className="num">
                  开 {fmt(hoverBar.o)}　高 <tspan fill={UP}>{fmt(hoverBar.h)}</tspan>
                </text>
                <text x="10" y="48" fontSize="10" fill="#415047" className="num">
                  低 <tspan fill={DOWN}>{fmt(hoverBar.l)}</tspan>　收 {fmt(hoverBar.c)}
                </text>
                <text x="10" y="65" fontSize="10" fill={hoverBar.c >= prevClose ? UP : DOWN} className="num">
                  {hoverBar.c >= prevClose ? "+" : "−"}
                  {fmt(Math.abs(((hoverBar.c - prevClose) / prevClose) * 100))}%
                </text>
                <text x="10" y="82" fontSize="9.5" fill="#7b8278" className="num">
                  成交量 {fmtVolume(hoverBar.v)}
                </text>
              </g>
            </g>
          ) : null}
        </svg>
      ) : (
        <div className="skeleton h-full w-full rounded-lg" />
      )}
    </div>
  );
}

/* ─────────────────────────── NAV / benchmark ─────────────────────────── */

export function NavChart({
  points,
  liveNav,
  liveIndex,
  capital,
  height = 196,
  showBenchmark = true,
}: {
  points: NavPoint[];
  liveNav?: number;
  liveIndex?: number;
  capital: number;
  height?: number;
  showBenchmark?: boolean;
}) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const data: NavPoint[] = [...points];
  if (liveNav !== undefined && liveIndex !== undefined) {
    data.push({ session: data[data.length - 1].session + 0.04, nav: liveNav, index: liveIndex, label: "现在" });
  }
  if (data.length < 2) {
    return (
      <div ref={ref} style={{ height }} className="flex flex-col items-center justify-center text-center">
        <div className="font-display text-3xl text-ink/30 italic">The long game.</div>
        <p className="text-[11px] text-muted mt-1">完成第一个交易日后，这里将出现你的净值曲线。</p>
      </div>
    );
  }
  const padL = 6;
  const padR = 46;
  const padT = 14;
  const padB = 22;
  const plotW = Math.max(0, width - padL - padR);
  const plotH = Math.max(40, height - padT - padB);
  const baseIndex = points[0]?.index || 3200;
  const bench = data.map((p) => (p.index / baseIndex) * capital);
  const values = [...data.map((d) => d.nav), ...(showBenchmark ? bench : []), capital];
  let min = Math.min(...values);
  let max = Math.max(...values);
  const pad = (max - min) * 0.22 || capital * 0.01;
  min -= pad;
  max += pad;
  const x = (i: number) => padL + (i / (data.length - 1)) * plotW;
  const y = (v: number) => padT + (1 - (v - min) / (max - min)) * plotH;
  const navPoints: [number, number][] = data.map((d, i) => [x(i), y(d.nav)]);
  const navPath = linePath(navPoints);
  const lastPoint = navPoints[navPoints.length - 1];
  const areaPath = `${navPath} L${lastPoint[0].toFixed(2)},${padT + plotH} L${padL},${padT + plotH} Z`;
  const benchPath = linePath(data.map((d, i) => [x(i), y((d.index / baseIndex) * capital)]));
  const hoverPoint = hover !== null ? data[hover] : null;
  const navUp = data[data.length - 1].nav >= capital;

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height }}>
      {width > 0 ? (
        <svg
          width={width}
          height={height}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHover(clamp(Math.round(((e.clientX - rect.left - padL) / plotW) * (data.length - 1)), 0, data.length - 1));
          }}
          role="img"
          aria-label="账户净值曲线"
        >
          <defs>
            <linearGradient id="nav-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={navUp ? GOLD : JADE} stopOpacity="0.3" />
              <stop offset="100%" stopColor={navUp ? GOLD : JADE} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0, 0.33, 0.66, 1].map((f, i) => (
            <line
              key={i}
              x1={padL}
              x2={padL + plotW}
              y1={padT + f * plotH}
              y2={padT + f * plotH}
              stroke="#f3ede0"
              strokeOpacity={0.16}
              strokeDasharray="2 5"
            />
          ))}
          <path d={areaPath} fill="url(#nav-fill)" />
          {showBenchmark ? (
            <path d={benchPath} fill="none" stroke="#c9c2b2" strokeOpacity="0.55" strokeWidth={1} strokeDasharray="4 4" />
          ) : null}
          <path d={navPath} fill="none" stroke={navUp ? "#d9bb7b" : "#86b99d"} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={lastPoint[0]} cy={lastPoint[1]} r={3.4} fill={navUp ? "#e5ca90" : "#a3ccb4"} />
          <circle cx={lastPoint[0]} cy={lastPoint[1]} r={7} fill="none" stroke={navUp ? "#e5ca90" : "#a3ccb4"} strokeOpacity="0.28" />
          <text x={lastPoint[0]} y={clamp(lastPoint[1] - 10, 12, height - 6)} textAnchor="end" fontSize="10" fill="#f0e6d2" className="num">
            {fmt(lastPoint[0] ? data[data.length - 1].nav : 0, 0)}
          </text>
          {hover !== null && hoverPoint ? (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={padT} y2={padT + plotH} stroke="#f4efe4" strokeOpacity="0.25" strokeDasharray="3 3" />
              <circle cx={x(hover)} cy={y(hoverPoint.nav)} r={3} fill="#d9bb7b" />
              <g transform={`translate(${clamp(x(hover) - 66, padL, padL + plotW - 130)}, ${padT + 2})`}>
                <rect width="126" height="44" rx={4} fill="#0c2c22" stroke="#456b56" strokeOpacity="0.7" />
                <text x="9" y="15" fontSize="9" fill="#aebcaf">
                  {hoverPoint.label} · 第 {Math.ceil(hoverPoint.session)} 日
                </text>
                <text x="9" y="31" fontSize="11" fill="#f2e6ce" className="num">
                  ¥{fmt(hoverPoint.nav, 0)}
                </text>
                <text x="72" y="31" fontSize="9.5" fill="#a9c6b4" className="num">
                  {fmt(((hoverPoint.nav / capital) - 1) * 100)}%
                </text>
              </g>
            </g>
          ) : null}
          {[0, data.length - 1].map((i) => (
            <text key={i} x={x(i)} y={height - 5} textAnchor={i === 0 ? "start" : "end"} fontSize="9" fill="#a9b3a7">
              {data[i].label}
            </text>
          ))}
        </svg>
      ) : (
        <div className="skeleton h-full w-full rounded-lg" />
      )}
    </div>
  );
}

/* ─────────────────────────── Donut ─────────────────────────── */

export function Donut({
  segments,
  size = 172,
  stroke = 18,
  center,
  sub,
}: {
  segments: { label: string; value: number; color: string }[];
  size?: number;
  stroke?: number;
  center?: React.ReactNode;
  sub?: React.ReactNode;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="relative inline-flex items-center justify-center flex-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="ring-progress">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ece5d6" strokeWidth={stroke} />
        {segments.map((seg) => {
          const len = (seg.value / total) * c;
          const dash = `${Math.max(0, len - 1.5)} ${c}`;
          const el = (
            <circle
              key={seg.label}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={dash}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          );
          offset += len;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {center}
        {sub}
      </div>
    </div>
  );
}

/* ─────────────────────────── Breadth bar ─────────────────────────── */

export function BreadthBar({ up, down, flat }: { up: number; down: number; flat: number }) {
  const total = Math.max(1, up + down + flat);
  return (
    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-line-soft">
      <div style={{ width: `${(up / total) * 100}%` }} className="bg-up/80" />
      <div style={{ width: `${(flat / total) * 100}%` }} className="bg-line" />
      <div style={{ width: `${(down / total) * 100}%` }} className="bg-down/75" />
    </div>
  );
}

/* ─────────────────────────── Mini spark bars (AI season) ─────────────────────────── */

export function ReturnBars({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values.map((v) => Math.abs(v)), 0.01);
  return (
    <div className={cn("flex items-end gap-[3px] h-8", className)}>
      {values.map((v, i) => (
        <div
          key={i}
          className={cn("w-[5px] rounded-sm", v >= 0 ? "bg-gold/70" : "bg-down/50")}
          style={{ height: `${Math.max(12, (Math.abs(v) / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}
