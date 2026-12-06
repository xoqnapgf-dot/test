import React, { useState } from 'react';
import { Compass, ArrowUpRight, MapPin } from 'lucide-react';
import { TIMELINE_STOPS, type TimelineStop } from '../data/archive';

interface RouteTimelineProps {
  onJumpTo: (id: string) => void;
}

export const RouteTimeline: React.FC<RouteTimelineProps> = ({ onJumpTo }) => {
  const [selectedId, setSelectedId] = useState<string>(TIMELINE_STOPS[4].id);
  const active: TimelineStop =
    TIMELINE_STOPS.find((s) => s.id === selectedId) || TIMELINE_STOPS[0];

  return (
    <section
      id="timeline-section"
      className="scroll-mt-14 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20"
    >
      {/* Header */}
      <div className="broadsheet-rule-top pt-4 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Compass className="w-4 h-4" style={{ color: 'var(--vermilion)' }} />
            <span className="font-mono-code text-xs font-bold tracking-[0.2em]" style={{ color: 'var(--vermilion)' }}>
              ARCHIVE 01 · 跨洲航线与年表
            </span>
          </div>
          <h2 className="font-serif-display text-2xl sm:text-4xl" style={{ color: 'var(--ink-primary)' }}>
            1910—1919 · 九年地下音轨图
          </h2>
        </div>
        <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--ink-muted)' }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 inline-block bg-[#B5261E]" />
            <span>架空重制节点</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 inline-block rounded-full bg-[#B47E19]" />
            <span>真实历史锚点</span>
          </span>
        </div>
      </div>

      {/* Desktop interactive telegraph map (hidden below lg so SVG text never shrinks below 13px) */}
      <div
        className="hidden lg:block border-2 p-5 relative"
        style={{
          borderColor: 'var(--rule-strong)',
          backgroundColor: 'var(--bg-elevated)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <svg
          viewBox="0 0 920 385"
          className="w-full h-auto block"
          role="img"
          aria-label="1910至1919年北平、武昌、剑桥与纽约跨洲故事路线图"
        >
          {/* Vintage latitude / longitude grid */}
          <g stroke="var(--rule-soft)" strokeWidth="0.8" strokeDasharray="3 5">
            <line x1="0" y1="84" x2="920" y2="84" />
            <line x1="0" y1="168" x2="920" y2="168" />
            <line x1="0" y1="252" x2="920" y2="252" />
            <line x1="0" y1="322" x2="920" y2="322" />
            <line x1="275" y1="0" x2="275" y2="322" />
            <line x1="535" y1="0" x2="535" y2="322" />
          </g>

          {/* Subtle ornamental compass rose in lower-left ocean margin */}
          <g transform="translate(56, 286)" stroke="var(--rule-soft)" strokeWidth="1" fill="none" aria-hidden="true">
            <circle r="18" />
            <circle r="13" strokeDasharray="2 2" />
            <path d="M 0 -22 L 4 0 L 0 22 L -4 0 Z" fill="var(--bg-surface)" />
            <path d="M -22 0 L 0 -4 L 22 0 L 0 4 Z" fill="var(--bg-surface)" />
          </g>

          {/* Hand-curved stylized continent silhouettes */}
          {/* North America East Coast */}
          <path
            d="M 48 76 C 85 56, 178 52, 224 72 C 254 88, 240 132, 218 164 C 198 194, 186 226, 146 244 C 102 252, 62 232, 42 192 C 28 156, 26 98, 48 76 Z"
            fill="var(--bg-surface)"
            stroke="var(--rule-soft)"
            strokeWidth="1.3"
          />
          {/* British Isles & Western Europe */}
          <path
            d="M 358 84 C 386 60, 444 58, 474 86 C 498 112, 496 158, 474 190 C 446 218, 392 214, 362 190 C 338 164, 336 108, 358 84 Z"
            fill="var(--bg-surface)"
            stroke="var(--rule-soft)"
            strokeWidth="1.3"
          />
          {/* China / East Asia */}
          <path
            d="M 594 64 C 668 42, 796 42, 858 68 C 892 106, 898 188, 868 242 C 836 292, 742 308, 656 296 C 594 278, 560 220, 566 152 C 570 108, 574 82, 594 64 Z"
            fill="var(--bg-surface)"
            stroke="var(--rule-soft)"
            strokeWidth="1.3"
          />

          {/* Voyage / Flight Arcs */}
          {/* Domestic early loop: 1910 -> 1911 -> 1912 -> 1915 -> 1917 */}
          <path
            d="M 696 144 Q 722 204 742 266 Q 782 234 798 196 Q 716 206 626 204 Q 640 138 676 84"
            fill="none"
            stroke="var(--brass)"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          {/* 1917.06 Beiping -> Cambridge */}
          <path
            d="M 676 84 Q 542 18 406 126"
            fill="none"
            stroke="#2D5875"
            strokeWidth="2.6"
            strokeDasharray="8 5"
          />
          {/* 1918 Winter Cambridge -> NYC */}
          <path
            d="M 406 126 Q 278 62 152 168"
            fill="none"
            stroke="#C96120"
            strokeWidth="2.6"
            strokeDasharray="8 5"
          />
          {/* 1919.05.07 Return Flight NYC -> Beiping (sweeping cleanly below Europe) */}
          <path
            d="M 152 168 C 310 318, 565 326, 822 112"
            fill="none"
            stroke="#B5261E"
            strokeWidth="2.8"
          />

          {/* Arc labels with clean pill backgrounds */}
          <g transform="translate(536, 40)">
            <rect x="-66" y="-11" width="132" height="22" rx="2" fill="var(--bg-elevated)" stroke="var(--cambridge)" strokeWidth="0.9" opacity="0.95" />
            <text y="4" textAnchor="middle" fontSize="12" fill="var(--cambridge)" fontWeight="700">
              1917.06 赴英避风头
            </text>
          </g>
          <g transform="translate(274, 86)">
            <rect x="-56" y="-11" width="112" height="22" rx="2" fill="var(--bg-elevated)" stroke="var(--nyc)" strokeWidth="0.9" opacity="0.95" />
            <text y="4" textAnchor="middle" fontSize="12" fill="var(--nyc)" fontWeight="700">
              1918冬 渡海纽约
            </text>
          </g>
          <g transform="translate(418, 286)">
            <rect x="-126" y="-12" width="252" height="24" rx="2" fill="var(--bg-elevated)" stroke="var(--vermilion)" strokeWidth="1" opacity="0.97" />
            <text y="4" textAnchor="middle" fontSize="12.5" fill="var(--vermilion)" fontWeight="700">
              1919.05.07 “起风了，归” → 急飞返京
            </text>
          </g>

          {/* Interactive Station Nodes with non-overlapping pill tags */}
          {TIMELINE_STOPS.map((stop) => {
            const isSelected = stop.id === active.id;
            const isReal = stop.kind === '史实锚点';
            const shortLabel = `${stop.year} ${stop.place.split(' ')[0]}`;
            const pillW = Math.max(88, shortLabel.length * 10.6 + 14);
            const labelY =
              stop.id === 't-1917a'
                ? -24
                : stop.id === 't-1910'
                ? -22
                : stop.id === 't-1911'
                ? 24
                : stop.id === 't-1915'
                ? 24
                : stop.id === 't-1912'
                ? 24
                : stop.id === 't-1919'
                ? -24
                : stop.id === 't-1917b'
                ? 26
                : -24;

            return (
              <g
                key={stop.id}
                transform={`translate(${stop.x}, ${stop.y})`}
                onClick={() => setSelectedId(stop.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(stop.id);
                  }
                }}
                aria-label={`${stop.dateLabel} ${stop.place} ${stop.title}`}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle
                    r="16"
                    fill="none"
                    stroke={isReal ? '#B47E19' : '#B5261E'}
                    strokeWidth="2"
                    strokeDasharray="3 2"
                  />
                )}
                {isReal ? (
                  <circle
                    r={isSelected ? 9.5 : 7.5}
                    fill={isSelected ? '#B47E19' : 'var(--bg-page)'}
                    stroke="#B47E19"
                    strokeWidth="2.5"
                  />
                ) : (
                  <rect
                    x={isSelected ? -8.5 : -6.5}
                    y={isSelected ? -8.5 : -6.5}
                    width={isSelected ? 17 : 13}
                    height={isSelected ? 17 : 13}
                    fill={isSelected ? '#B5261E' : 'var(--bg-page)'}
                    stroke="#B5261E"
                    strokeWidth="2.5"
                  />
                )}
                <g transform={`translate(0, ${labelY})`}>
                  <rect
                    x={-pillW / 2}
                    y="-10"
                    width={pillW}
                    height="20"
                    rx="2"
                    fill="var(--bg-elevated)"
                    fillOpacity="0.92"
                    stroke={isSelected ? 'var(--vermilion)' : 'var(--rule-soft)'}
                    strokeWidth={isSelected ? 1.2 : 0.7}
                  />
                  <text
                    y="4"
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill={isSelected ? 'var(--vermilion)' : 'var(--ink-primary)'}
                  >
                    {shortLabel}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Clean dedicated bottom axis strip for the 3 region headers (zero overlap guaranteed!) */}
          <line x1="0" y1="336" x2="920" y2="336" stroke="var(--rule-strong)" strokeWidth="1.2" />
          <text x="138" y="362" textAnchor="middle" fontSize="13.5" fill="var(--ink-secondary)" fontWeight="700">
            北美 · 纽约下曼哈顿
          </text>
          <text x="406" y="362" textAnchor="middle" fontSize="13.5" fill="var(--ink-secondary)" fontWeight="700">
            英伦 · 剑桥康河
          </text>
          <text x="728" y="362" textAnchor="middle" fontSize="13.5" fill="var(--ink-secondary)" fontWeight="700">
            华夏 · 北平 / 武昌 / 南京
          </text>
        </svg>

        {/* Bottom quick-select year ribbon */}
        <div className="mt-4 pt-4 border-t grid grid-cols-4 xl:grid-cols-8 gap-2" style={{ borderColor: 'var(--rule-soft)' }}>
          {TIMELINE_STOPS.map((stop) => {
            const isSelected = stop.id === active.id;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => setSelectedId(stop.id)}
                className="px-2.5 py-2 text-left border transition-colors"
                style={{
                  borderColor: isSelected ? 'var(--vermilion)' : 'var(--rule-soft)',
                  backgroundColor: isSelected ? 'var(--vermilion)' : 'var(--bg-surface)',
                  color: isSelected ? '#FAF4E8' : 'var(--ink-primary)',
                }}
              >
                <div className="font-mono-code text-xs font-bold">{stop.year}</div>
                <div className="text-xs truncate mt-0.5 opacity-90">{stop.place.split(' ')[0]}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Station Detail Box (Desktop) */}
      <div
        className="hidden lg:flex mt-4 border-2 p-6 items-center justify-between gap-6"
        style={{
          borderColor: 'var(--rule-strong)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span
              className="font-mono-code text-xs px-2 py-0.5 font-bold text-[#FAF4E8]"
              style={{ backgroundColor: active.kind === '史实锚点' ? '#B47E19' : '#B5261E' }}
            >
              {active.kind}
            </span>
            <span className="font-mono-code text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
              {active.dateLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <MapPin className="w-3.5 h-3.5" />
              {active.place}
            </span>
          </div>
          <h3 className="font-serif-display text-xl sm:text-2xl" style={{ color: 'var(--ink-primary)' }}>
            {active.title}
          </h3>
          <p className="mt-1.5 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            {active.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onJumpTo(active.chapterId)}
          className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold border-2 shrink-0 transition-colors"
          style={{
            borderColor: 'var(--rule-strong)',
            backgroundColor: 'var(--ink-primary)',
            color: 'var(--bg-page)',
          }}
        >
          <span>跳至第{active.chapterNumeral}回</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Mobile & Tablet Vertical Telegraph Rail (guaranteed >= 12px crisp text, zero shrinking!) */}
      <div className="lg:hidden relative pl-6 border-l-2 space-y-4" style={{ borderColor: 'var(--vermilion)' }}>
        {TIMELINE_STOPS.map((stop) => {
          const isReal = stop.kind === '史实锚点';
          return (
            <div
              key={stop.id}
              className="relative p-4 border"
              style={{
                borderColor: 'var(--rule-strong)',
                backgroundColor: 'var(--bg-elevated)',
              }}
            >
              <span
                className={`absolute -left-[31px] top-5 w-3.5 h-3.5 border-2 ${isReal ? 'rounded-full' : ''}`}
                style={{
                  backgroundColor: isReal ? '#B47E19' : '#B5261E',
                  borderColor: 'var(--bg-page)',
                }}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono-code text-xs font-bold" style={{ color: 'var(--vermilion)' }}>
                    {stop.dateLabel}
                  </span>
                  <span
                    className="text-xs px-1.5 py-0.5 font-bold text-[#FAF4E8]"
                    style={{ backgroundColor: isReal ? '#B47E19' : '#B5261E' }}
                  >
                    {stop.kind}
                  </span>
                </div>
                <span className="text-xs font-mono-code" style={{ color: 'var(--ink-muted)' }}>
                  {stop.region}
                </span>
              </div>
              <h3 className="font-serif-display text-base sm:text-lg" style={{ color: 'var(--ink-primary)' }}>
                {stop.title}
              </h3>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {stop.summary}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--ink-muted)' }}>
                  <MapPin className="w-3.5 h-3.5" />
                  {stop.place}
                </span>
                <button
                  type="button"
                  onClick={() => onJumpTo(stop.chapterId)}
                  className="inline-flex items-center gap-1 font-bold underline underline-offset-4"
                  style={{ color: 'var(--vermilion)' }}
                >
                  <span>第{stop.chapterNumeral}回</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
