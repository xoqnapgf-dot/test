import React, { useState } from 'react';
import { Compass, Layers, Shield, MapPin, ZoomIn } from 'lucide-react';
import { BUNKER_LEVELS, REGION_STAGES } from '../data/world';
import type { ViewMode } from '../types/archive';
import type { LightboxImage } from './LightboxModal';
import { SectionHeader } from './SealStamp';

interface LocationsSectionProps {
  viewMode: ViewMode;
  onOpenLightbox: (img: LightboxImage) => void;
}

export const LocationsSection: React.FC<LocationsSectionProps> = ({
  viewMode,
  onOpenLightbox
}) => {
  const [activeLevelIdx, setActiveLevelIdx] = useState<number>(3); // Default to -50m Livehouse
  const [activeRegionId, setActiveRegionId] = useState<string>('beijing');

  const activeLevel = BUNKER_LEVELS[activeLevelIdx];
  const activeRegion =
    REGION_STAGES.find((r) => r.id === activeRegionId) || REGION_STAGES[0];

  const tagBadgeCls = (tag: string) => {
    if (tag === '新增秘境') return 'border-[#6FD6B2] text-[#A8F0D5] bg-[#1B5444]/40';
    if (tag === '勘误并置') return 'border-[#F0C875] text-[#FAE0A8] bg-[#7F5B18]/35';
    return 'border-[#BFE0FF]/60 text-[#E6F3FF] bg-[#173B5C]/70';
  };

  return (
    <section
      id="vol-4"
      className="blueprint-surface text-[#EDF5FC] py-16 sm:py-22 px-4 sm:px-6 lg:px-10 xl:pr-16 border-b-4 border-[#091827]"
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionHeader
          folioGlyph="肆"
          volumeNo="卷四 · 核心据点与空间测绘"
          serial="VOL.04 / CYANOTYPE SURVEY & ATLAS"
          title="五道口地下五十米晒图与跨国舞台"
          subtitle="梁思成与梅贻琦联合测绘之氰版工程蓝图：将原案“清朝多人防空洞”勘误重构为“清末废弃地下火药库/冰窖，1917年7月紫禁城空袭后加固改建”。下方另附北京、剑桥、纽约与国内暗线四大舞台档案。"
          blueprint
          stamp="比例尺 1:250 · 晒图本"
        />

        {/* Part A: 50m Vertical Cross-Section + Underground Photo */}
        <div className="border-2 border-[#BFE0FF]/60 p-4 sm:p-6 bg-[#0D2338]/75 mb-14">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-5 border-b border-[#8FC2EE]/35">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#BFE0FF]" />
              <h3 className="font-serif font-bold text-[18px] sm:text-[20px] text-[#FAF6ED]">
                图一 · 五道口地下避难所与演出厅竖向剖面图
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[12px] text-[#BFE0FF]">
                点击各深度层级切换测绘详表
              </span>
              <svg
                viewBox="0 0 32 32"
                className="hidden sm:block w-7 h-7 stroke-[#FAE0A8] fill-none shrink-0"
                strokeWidth="1.2"
                aria-hidden="true"
              >
                <circle cx="16" cy="16" r="12" strokeOpacity="0.55" />
                <polygon points="16,3 19,16 16,14 13,16" fill="#FAE0A8" stroke="none" />
                <polygon points="16,29 19,16 16,18 13,16" fill="none" stroke="#BFE0FF" />
                <line x1="3" y1="16" x2="29" y2="16" stroke="#BFE0FF" strokeOpacity="0.6" />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Interactive Vertical Cross-Section Schematic (Zero micro-text!) */}
            <div className="lg:col-span-6 flex flex-col justify-between border border-[#8FC2EE]/45 bg-[#102B44] p-3 sm:p-4">
              <div className="relative">
                {/* Vertical Elevator Shaft Visual Spine (scoped strictly to L0..L3 levels) */}
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute left-[38px] top-4 bottom-4 w-4 border-x border-dashed border-[#F0C875]/55 bg-[#F0C875]/5 pointer-events-none"
                />

                <div className="space-y-3 relative z-10">
                {BUNKER_LEVELS.map((lvl, idx) => {
                  const isActive = idx === activeLevelIdx;
                  return (
                    <button
                      key={lvl.depth}
                      type="button"
                      onClick={() => setActiveLevelIdx(idx)}
                      aria-pressed={isActive}
                      className={`w-full text-left border transition-all cursor-pointer p-3 sm:p-3.5 flex items-stretch gap-3 ${
                        isActive
                          ? 'bg-[#1C4A73] border-[#F0C875] shadow-[inset_0_0_0_1px_rgba(240,200,117,0.45)]'
                          : 'bg-[#0F2840]/90 border-[#8FC2EE]/35 hover:border-[#BFE0FF]'
                      }`}
                    >
                      {/* Depth Elevation Ruler */}
                      <div className="w-14 shrink-0 flex flex-col justify-center items-center border-r border-dashed border-[#8FC2EE]/40 pr-2">
                        <span
                          className={`font-mono font-semibold text-[15px] leading-none ${
                            isActive ? 'text-[#FAE0A8]' : 'text-[#BFE0FF]'
                          }`}
                        >
                          {lvl.depth}
                        </span>
                        <span className="font-mono text-[12px] text-[#9AC5EB] mt-1">
                          L{idx}
                        </span>
                      </div>

                      {/* Schematic SVG Icon + Room Label */}
                      <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-mono text-[12px] text-[#BFE0FF] tracking-[0.04em]">
                            {lvl.code}
                          </div>
                          <div className="font-serif font-bold text-[16px] text-[#FAF6ED] leading-snug mt-0.5">
                            {lvl.name}
                          </div>
                          <div className="text-[13px] text-[#CFE5F8] mt-0.5">
                            {lvl.subtitle}
                          </div>
                        </div>

                        {/* Pure geometric blueprint mini-motif (no text inside SVG) */}
                        <svg
                          viewBox="0 0 64 40"
                          className="hidden sm:block w-16 h-10 shrink-0 stroke-[#BFE0FF] fill-none"
                          strokeWidth="1.4"
                          aria-hidden="true"
                        >
                          {idx === 0 && (
                            <>
                              <line x1="2" y1="32" x2="62" y2="32" />
                              <rect x="8" y="14" width="22" height="18" />
                              <polygon points="6,14 19,6 32,14" />
                              <rect x="42" y="10" width="12" height="22" stroke="#F0C875" />
                              <line x1="48" y1="32" x2="48" y2="39" strokeDasharray="2 2" stroke="#F0C875" />
                            </>
                          )}
                          {idx === 1 && (
                            <>
                              <rect x="4" y="6" width="56" height="28" strokeDasharray="4 2" />
                              <rect x="14" y="12" width="16" height="16" />
                              <circle cx="44" cy="20" r="8" stroke="#F0C875" />
                              <line x1="44" y1="12" x2="44" y2="28" stroke="#F0C875" />
                              <line x1="36" y1="20" x2="52" y2="20" stroke="#F0C875" />
                            </>
                          )}
                          {idx === 2 && (
                            <>
                              <path d="M 4 34 L 4 18 Q 32 2 60 18 L 60 34 Z" />
                              <rect x="20" y="24" width="24" height="3" />
                              <line x1="23" y1="27" x2="23" y2="34" />
                              <line x1="41" y1="27" x2="41" y2="34" />
                              <circle cx="32" cy="21" r="2.5" stroke="#F0C875" />
                            </>
                          )}
                          {idx === 3 && (
                            <>
                              <path d="M 3 35 L 3 16 Q 32 0 61 16 L 61 35 Z" />
                              <rect x="12" y="22" width="10" height="13" />
                              <rect x="42" y="22" width="10" height="13" />
                              <line x1="32" y1="18" x2="32" y2="35" stroke="#F0C875" />
                              <circle cx="32" cy="15" r="3" stroke="#F0C875" />
                            </>
                          )}
                        </svg>
                      </div>
                    </button>
                  );
                })}
                </div>
              </div>

              {/* Engineering Spec Table to balance vertical density with right column */}
              <div className="mt-4 grid grid-cols-2 gap-2 text-[12.5px]">
                <div className="p-2.5 bg-[#0C2135] border border-[#8FC2EE]/30">
                  <div className="font-mono text-[12px] text-[#9AC5EB]">最大埋深</div>
                  <div className="font-mono font-semibold text-[#FAE0A8] mt-0.5">约 50.0 m</div>
                </div>
                <div className="p-2.5 bg-[#0C2135] border border-[#8FC2EE]/30">
                  <div className="font-mono text-[12px] text-[#9AC5EB]">旧库结构</div>
                  <div className="font-serif font-bold text-[#EDF5FC] mt-0.5">清末 2m 青砖拱券</div>
                </div>
                <div className="p-2.5 bg-[#0C2135] border border-[#8FC2EE]/30">
                  <div className="font-mono text-[12px] text-[#9AC5EB]">反侦屏蔽</div>
                  <div className="font-serif font-bold text-[#EDF5FC] mt-0.5">铜网法拉第夹层</div>
                </div>
                <div className="p-2.5 bg-[#0C2135] border border-[#8FC2EE]/30">
                  <div className="font-mono text-[12px] text-[#9AC5EB]">备用撤离</div>
                  <div className="font-serif font-bold text-[#EDF5FC] mt-0.5">清华园 / 荷清路暗道</div>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-dashed border-[#8FC2EE]/35 flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-[#9AC5EB]">
                <span>垂直通道：电话亭升降轿厢（全程约50m）</span>
                <span>测绘：梁思成 / 梅贻琦</span>
              </div>
            </div>

            {/* Right: Active Level Spec Sheet + Clean Archival Photo */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      src: './images/scene-underground.jpg',
                      alt: '五道口地下五十米避难所与演出厅：清末砖券白墙、前景木桌青花茶具与后方双打碟机、话筒及爱迪生灯泡舞台',
                      plateNo: 'PLATE 04 · 地下城实景',
                      caption: '五道口地下五十米 L3 主厅 · 砖券白墙、木桌青花茶具与双唱盘舞台'
                    })
                  }
                  className="block w-full border border-[#BFE0FF]/55 bg-[#0A1D30] p-1.5 cursor-zoom-in group"
                  aria-label="放大查验五道口地下城实景原片"
                >
                  <img
                    src="./images/scene-underground.jpg"
                    alt="五道口地下五十米避难所与演出厅：清末砖券白墙、前景木桌青花茶具与后方双打碟机、话筒及爱迪生灯泡舞台"
                    className="w-full aspect-video object-cover block group-hover:brightness-[1.05] transition-[filter] duration-300"
                  />
                </button>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[12px] text-[#9AC5EB]">
                  <span>PLATE 04 // L2–L3 砖券空间影像</span>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        src: './images/scene-underground.jpg',
                        alt: '五道口地下五十米避难所与演出厅',
                        plateNo: 'PLATE 04 · 地下城实景',
                        caption: '五道口地下五十米 L3 主厅 · 砖券白墙、木桌青花茶具与双唱盘舞台'
                      })
                    }
                    className="inline-flex items-center gap-1 text-[#FAE0A8] hover:underline cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>放大原片</span>
                  </button>
                </div>
              </div>

              <div className="border border-[#F0C875]/65 bg-[#12314E] p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-3 border-b border-[#8FC2EE]/35">
                    <span className="font-mono text-[13px] font-semibold text-[#FAE0A8]">
                      当前检视：{activeLevel.depth} · {activeLevel.code}
                    </span>
                    <span className="font-mono text-[12px] text-[#BFE0FF]">
                      {activeLevel.subtitle}
                    </span>
                  </div>
                  <h4 className="font-serif font-bold text-[19px] text-[#FAF6ED]">
                    {activeLevel.name}
                  </h4>
                  <p className="mt-1.5 text-[14px] leading-[1.68] text-[#D3E8FA]">
                    {activeLevel.origin}
                  </p>

                  <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeLevel.facilities.map((f) => (
                      <li
                        key={f}
                        className="text-[13.5px] leading-snug text-[#EDF5FC] bg-[#0D243A]/80 border border-[#8FC2EE]/30 px-2.5 py-1.5"
                      >
                        + {f}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-3 flex items-start gap-2 text-[13.5px] text-[#FAE0A8] leading-relaxed">
                    <Shield className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{activeLevel.securityNote}</span>
                  </div>
                </div>

                {viewMode === 'all' && (
                  <div className="mt-3 pt-2.5 border-t border-dashed border-[#6FD6B2]/40">
                    <p className="font-hand text-[14.5px] text-[#A8F0D5] leading-snug">
                      “{activeLevel.marginNote}”
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Part B: Four Global / Domestic Stage Switcher */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div>
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#FAE0A8]" />
                <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-[#FAF6ED]">
                  图二 · 海内外四大舞台与据点志
                </h3>
              </div>
              <p className="text-[14px] text-[#CFE5F8] mt-1">
                横跨北京、英国剑桥、美国纽约与国内暗线，串联原案全部地点并新增紫禁城“水晶宫”与御花园秘圃。
              </p>
            </div>

            <span className="font-mono text-[12px] text-[#BFE0FF] shrink-0">
              点击下方航线节点切换舞台详档
            </span>
          </div>

          {/* Transnational Route Corridor Switcher */}
          <div
            role="group"
            aria-label="地理舞台切换"
            className="mb-4 p-2.5 border border-dashed border-[#8FC2EE]/45 bg-[#0A1E31]/80 grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-[12.5px]"
          >
            {[
              { id: 'newyork', label: '北美 · 纽约 / 波士顿', link: '← 编曲母盘与华埠暗桩' },
              { id: 'cambridge', label: '英伦 · 剑桥 / 伦敦', link: '↔ 庄士敦黑胶与密信线' },
              { id: 'beijing', label: '京师 · 五道口 / 紫禁城', link: '★ 声浪风暴核心枢纽' },
              { id: 'domestic', label: '国内 · 武昌 / 上海 / 西域', link: '→ 避难港与军械走廊' }
            ].map((node) => {
              const isCur = node.id === activeRegion.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveRegionId(node.id)}
                  className={`text-left px-3 py-2 border cursor-pointer transition-colors ${
                    isCur
                      ? 'bg-[#19446A] border-[#FAE0A8] text-[#FAF6ED]'
                      : 'bg-[#0F2942] border-[#8FC2EE]/25 text-[#CFE5F8] hover:border-[#BFE0FF]/60'
                  }`}
                >
                  <div className="font-serif font-bold text-[13.5px]">{node.label}</div>
                  <div className="font-mono text-[12px] text-[#FAE0A8]/90 mt-0.5">{node.link}</div>
                </button>
              );
            })}
          </div>

          <div className="border-2 border-[#8FC2EE]/55 bg-[#0D2338]/85 p-5 sm:p-7">
            <div className="pb-4 mb-5 border-b border-[#8FC2EE]/35 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
              <div>
                <div className="font-mono text-[12px] text-[#FAE0A8] tracking-[0.12em]">
                  {activeRegion.code} // {activeRegion.enSubtitle}
                </div>
                <h4 className="font-serif font-bold text-[24px] sm:text-[26px] text-[#FAF6ED] mt-1">
                  {activeRegion.name}
                </h4>
                <p className="text-[15px] text-[#D3E8FA] mt-1.5 max-w-3xl leading-[1.7]">
                  {activeRegion.summary}
                </p>
              </div>
              <div className="lg:max-w-xs p-3 border border-dashed border-[#8FC2EE]/45 bg-[#12314E]/60 text-[13px] text-[#E6F3FF] leading-relaxed">
                <span className="font-mono text-[12px] text-[#FAE0A8] block mb-0.5">
                  空间基调：
                </span>
                {activeRegion.atmosphere}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeRegion.spots.map((spot, idx) => (
                <article
                  key={spot.name}
                  className={`p-4 bg-[#12304C] border border-[#8FC2EE]/35 flex flex-col justify-between ${
                    activeRegion.spots.length % 2 === 1 && idx === 0 ? 'md:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h5 className="font-serif font-bold text-[17px] text-[#FAF6ED] flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#FAE0A8] shrink-0" />
                        <span>{spot.name}</span>
                      </h5>
                      <span
                        className={`text-[12px] font-serif font-bold px-2 py-0.5 border ${tagBadgeCls(
                          spot.tag
                        )}`}
                      >
                        {spot.tag}
                      </span>
                    </div>
                    <p className="text-[14px] leading-[1.7] text-[#E1EFFB]">
                      {spot.description}
                    </p>
                  </div>

                  {viewMode !== 'official' && (
                    <p
                      className={`mt-3 pt-2.5 border-t border-dashed border-[#8FC2EE]/30 text-[13px] leading-relaxed ${
                        viewMode === 'audit' ? 'text-[#FAE0A8]' : 'text-[#BFE0FF]'
                      }`}
                    >
                      <strong className="font-bold">[考证]</strong> {spot.auditNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
