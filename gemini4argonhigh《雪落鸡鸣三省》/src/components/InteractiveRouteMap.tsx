import React, { useState } from 'react';
import { LONG_MARCH_ROUTE_STOPS, RouteStop } from '../data/novelData';
import { Compass, GitBranch, MapPin, Navigation, ZoomIn, RotateCcw, ArrowRight } from 'lucide-react';

interface InteractiveRouteMapProps {
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
}

export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({
  activeChapterId,
  onSelectChapter,
}) => {
  const initialStop =
    LONG_MARCH_ROUTE_STOPS.find((s) => s.chapterId === activeChapterId) ||
    LONG_MARCH_ROUTE_STOPS[0];

  const [selectedStop, setSelectedStop] = useState<RouteStop>(initialStop);
  const [cameraZoomed, setCameraZoomed] = useState<boolean>(false);

  // Object-bound camera computation (Table-VideoSOP: camera = anchor - (targetScreen - center)/scale)
  const scale = cameraZoomed ? 1.75 : 1.0;
  const centerX = 50;
  const centerY = 52;
  const translateX = cameraZoomed ? (centerX - selectedStop.coords.x) * 0.65 : 0;
  const translateY = cameraZoomed ? (centerY - selectedStop.coords.y) * 0.65 : 0;

  return (
    <div className="rounded-xl border border-amber-900/30 bg-[#14181d] text-stone-100 shadow-2xl overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 py-4 border-b border-amber-900/30 bg-[#1a2027] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Compass className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-base font-bold tracking-wide text-amber-100">
              一九三五年一至二月 · 赤水—鸡鸣三省—娄山关行军与时间线分歧沙盘
            </h3>
            <p className="text-xs text-stone-400">
              点击地图节点可推近检视史实底座与小说时间线分歧（含川南游击纵队与赤水河谷联庄）
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCameraZoomed((z) => !z)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 transition"
          >
            <ZoomIn className="w-3.5 h-3.5" />
            {cameraZoomed ? '拉开全局总览' : '推近当前节点'}
          </button>
          {cameraZoomed && (
            <button
              type="button"
              onClick={() => setCameraZoomed(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-stone-800 hover:bg-stone-700 text-stone-300 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              复位镜头
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: SVG Tactical Map with Object-Bound Camera */}
        <div className="lg:col-span-7 relative bg-[#0f1419] min-h-[340px] sm:min-h-[400px] overflow-hidden border-b lg:border-b-0 lg:border-r border-amber-900/25">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="xMidYMid slice"
            className="w-full h-full min-h-[340px] sm:min-h-[400px] select-none"
          >
            <defs>
              <radialGradient id="mapGlow" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#263340" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0c1015" stopOpacity="0.95" />
              </radialGradient>
              <filter id="glowFilter">
                <feGaussianBlur stdDeviation="0.8" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width="100" height="100" fill="url(#mapGlow)" />

            {/* Camera Transform Group */}
            <g
              style={{
                transform: `translate(${translateX}px, ${translateY}px) scale(${scale})`,
                transformOrigin: `${selectedStop.coords.x}% ${selectedStop.coords.y}%`,
                transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Topographic contour grid lines */}
              {[15, 30, 45, 60, 75, 90].map((pos) => (
                <React.Fragment key={pos}>
                  <line
                    x1={pos}
                    y1={0}
                    x2={pos}
                    y2={100}
                    stroke="rgba(180, 160, 120, 0.05)"
                    strokeWidth="0.2"
                  />
                  <line
                    x1={0}
                    y1={pos}
                    x2={100}
                    y2={pos}
                    stroke="rgba(180, 160, 120, 0.05)"
                    strokeWidth="0.2"
                  />
                </React.Fragment>
              ))}

              {/* Three-Province Border Lines (川 / 滇 / 黔) meeting at Jimingsansheng */}
              <path
                d="M 28 58 L 8 42 M 28 58 L 48 95 M 28 58 L 58 20"
                stroke="rgba(217, 179, 112, 0.25)"
                strokeWidth="0.45"
                strokeDasharray="1.5 1.2"
                fill="none"
              />

              {/* Province Labels */}
              <text x="16" y="25" fill="rgba(214, 199, 172, 0.28)" fontSize="3.8" fontWeight="bold">
                四川省（川南·刘湘防区）
              </text>
              <text x="6" y="88" fill="rgba(214, 199, 172, 0.28)" fontSize="3.8" fontWeight="bold">
                云南省（滇东北·龙云防区）
              </text>
              <text x="58" y="88" fill="rgba(214, 199, 172, 0.28)" fontSize="3.8" fontWeight="bold">
                贵州省（黔北·王家烈防区）
              </text>

              {/* Chishui River & Weishui River (赤水河与渭水河水系) */}
              <path
                d="M 25 62 Q 36 56 48 49 T 65 44 T 78 20"
                stroke="rgba(76, 154, 188, 0.45)"
                strokeWidth="1.2"
                fill="none"
              />
              <text x="53" y="42" fill="rgba(125, 196, 224, 0.65)" fontSize="2.5">
                赤水河
              </text>

              {/* Main Red Army Route Path (一渡赤水 -> 石厢子 -> 水田寨 -> 扎西 -> 二渡赤水 -> 娄山关) */}
              <path
                d="M 72 42 L 64 45 L 46 36 L 32 44 L 24 60 L 18 74 Q 52 76 86 68"
                stroke="rgba(239, 68, 68, 0.75)"
                strokeWidth="0.9"
                fill="none"
                filter="url(#glowFilter)"
              />

              {/* Novel Divergence Sanctuary Zone: 赤水河谷—黄荆老林互助联庄 & 摩尼夜袭线 */}
              <path
                d="M 18 74 Q 28 52 46 36"
                stroke="rgba(56, 189, 248, 0.7)"
                strokeWidth="0.65"
                strokeDasharray="1.2 0.8"
                fill="none"
              />
              <circle
                cx="36"
                cy="53"
                r="6.2"
                fill="rgba(56, 189, 248, 0.1)"
                stroke="rgba(56, 189, 248, 0.55)"
                strokeWidth="0.4"
                strokeDasharray="1 0.8"
              />
              <text x="29" y="53.5" fill="#7dd3fc" fontSize="2.2" fontWeight="bold">
                ★ 赤水河谷互助联庄
              </text>

              {/* Route Stops */}
              {LONG_MARCH_ROUTE_STOPS.map((stop, idx) => {
                const isSelected = stop.id === selectedStop.id;
                return (
                  <g
                    key={stop.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedStop(stop)}
                  >
                    {isSelected && (
                      <circle
                        cx={stop.coords.x}
                        cy={stop.coords.y}
                        r="3.8"
                        fill="rgba(245, 158, 11, 0.25)"
                        stroke="#f59e0b"
                        strokeWidth="0.4"
                      />
                    )}
                    <circle
                      cx={stop.coords.x}
                      cy={stop.coords.y}
                      r={isSelected ? '2.1' : '1.5'}
                      fill={isSelected ? '#fbbf24' : '#ef4444'}
                      stroke="#fff"
                      strokeWidth="0.35"
                    />
                    <text
                      x={stop.coords.x + 2.6}
                      y={stop.coords.y + 0.9}
                      fill={isSelected ? '#fde68a' : '#e7e5e4'}
                      fontSize={isSelected ? '2.7' : '2.3'}
                      fontWeight={isSelected ? 'bold' : 'normal'}
                    >
                      {idx + 1}. {stop.name.split(' · ')[0]}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Map Legend Overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-black/70 backdrop-blur-sm border border-stone-700/60 text-[11px] text-stone-300">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-red-500 inline-block" />
                中央红军主力一渡、二渡赤水路线
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-sky-400 inline-block border-b border-dashed" />
                李君夜袭摩尼与赤水河谷联庄分歧线
              </span>
            </div>
            <span className="text-amber-300/90">
              当前锚点：{selectedStop.name}（{selectedStop.lunarDate}）
            </span>
          </div>
        </div>

        {/* Right: Detailed Node Comparison Card */}
        <div className="lg:col-span-5 p-5 flex flex-col justify-between bg-[#161b22]">
          <div className="space-y-4">
            {/* Stop Selector Pills */}
            <div className="flex flex-wrap gap-1.5">
              {LONG_MARCH_ROUTE_STOPS.map((stop, index) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => setSelectedStop(stop)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                    selectedStop.id === stop.id
                      ? 'bg-amber-500 text-stone-950 font-semibold shadow'
                      : 'bg-stone-800/90 text-stone-300 hover:bg-stone-700'
                  }`}
                >
                  {index + 1}. {stop.name.split(' · ')[0]}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-stone-800">
              <div className="flex items-center justify-between text-xs text-amber-400/90 mb-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {selectedStop.province} · {selectedStop.elevation}
                </span>
                <span>
                  {selectedStop.date}（{selectedStop.lunarDate}）
                </span>
              </div>
              <h4 className="text-lg font-bold text-amber-100">{selectedStop.name}</h4>
            </div>

            {/* Historical Fact Box */}
            <div className="p-3.5 rounded-lg bg-stone-900/90 border border-stone-700/70 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-300">
                <Navigation className="w-3.5 h-3.5 text-red-400" />
                1935年现实历史底座
              </div>
              <p className="text-xs leading-relaxed text-stone-300">
                {selectedStop.historicalFact}
              </p>
            </div>

            {/* Novel Plot & Intervention Box */}
            <div className="p-3.5 rounded-lg bg-sky-950/30 border border-sky-500/30 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                <GitBranch className="w-3.5 h-3.5 text-sky-400" />
                小说剧情与李君介入
              </div>
              <p className="text-xs leading-relaxed text-stone-200">
                {selectedStop.novelEvent}
              </p>
              {selectedStop.divergenceNote && (
                <div className="mt-2 pt-2 border-t border-sky-500/20 text-xs text-amber-300 leading-relaxed">
                  {selectedStop.divergenceNote}
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-stone-800 flex items-center justify-between">
            <span className="text-xs text-stone-400">
              对应章节：{selectedStop.chapterId === 'epilogue' ? '尾声' : `第 ${selectedStop.chapterId.replace('ch', '')} 章`}
            </span>
            <button
              type="button"
              onClick={() => onSelectChapter(selectedStop.chapterId)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-stone-950 transition"
            >
              跳转阅读该章正文
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
