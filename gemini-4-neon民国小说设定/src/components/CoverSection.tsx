import React from 'react';
import { ArrowDown, FolderOpen, FileSearch, ZoomIn } from 'lucide-react';
import type { ViewMode } from '../types/archive';
import type { LightboxImage } from './LightboxModal';
import { SealStamp } from './SealStamp';

interface CoverSectionProps {
  viewMode: ViewMode;
  onJumpTo: (id: string) => void;
  onOpenLightbox: (img: LightboxImage) => void;
}

export const CoverSection: React.FC<CoverSectionProps> = ({
  viewMode,
  onJumpTo,
  onOpenLightbox
}) => {
  return (
    <section
      id="cover"
      className="desk-surface pt-20 pb-12 sm:pt-22 sm:pb-14 2xl:min-h-[100svh] 2xl:flex 2xl:items-center px-3 sm:px-6 lg:px-10 xl:pr-16 border-b-4 border-[#3D352E]"
    >
      <div className="max-w-[1280px] w-full mx-auto">
        {/* Top Archival Folder Tab Bar */}
        <div className="flex items-end justify-between gap-2 pl-2 sm:pl-8">
          <div className="inline-flex items-center gap-2 sm:gap-3 bg-[#E6DAC2] text-ink px-3 sm:px-6 py-2 rounded-t-[3px] border-2 border-b-0 border-[#26201A]">
            <span className="w-2.5 h-2.5 rounded-full bg-brass border border-ink/50 shrink-0" />
            <span className="font-mono text-[12px] sm:text-[13px] font-semibold tracking-[0.08em] sm:tracking-[0.12em] whitespace-nowrap">
              <span className="hidden sm:inline">FILE NO. </span>PEK-1919-JIA-001
            </span>
            <span className="text-ink/35">|</span>
            <span className="font-serif font-bold text-[12px] sm:text-[13px] text-vermilion tracking-[0.1em] sm:tracking-[0.14em] whitespace-nowrap">
              甲字绝密<span className="hidden sm:inline"> · 典藏修订本</span>
            </span>
          </div>
          <div className="hidden lg:block font-mono text-[12px] text-[#C9B9A6] pb-1.5 tracking-[0.08em] whitespace-nowrap">
            京师警察厅特务科原档 × 五道口地下城反向校注
          </div>
        </div>

        {/* Main Physical Kraft & Rag-Paper Dossier Cover with Traditional Left Thread Binding */}
        <div className="relative paper-surface ink-double-frame p-4 sm:p-7 lg:p-9 lg:pl-14">
          {/* Authentic 4-Hole Traditional Thread-Binding Spine (线装书脊) */}
          <div
            aria-hidden="true"
            className="hidden lg:flex absolute left-0 top-0 bottom-0 w-9 border-r border-ink/20 bg-gradient-to-r from-[#D9C8A9]/65 to-transparent flex-col justify-between items-center py-14 pointer-events-none"
          >
            <span className="absolute left-1/2 -translate-x-1/2 top-14 bottom-14 w-[1.5px] bg-vermilion/45" />
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="relative z-10 w-2.5 h-2.5 rounded-full bg-[#2A221C] ring-2 ring-[#C5B08B]"
              />
            ))}
          </div>

          {/* Top Formal Bureaucratic Header Line */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-vermilion">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-serif font-bold text-[14px] sm:text-[15px] tracking-[0.22em] text-vermilion">
                中华民国 · 京师警察厅档案室
              </span>
              <span className="font-mono text-[12px] text-ink-soft">
                宣统二年至民国八年（1910—1919）
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <SealStamp text="绝密" variant="vermilion" size="md" rotate={-3.5} />
              {viewMode === 'audit' && (
                <SealStamp text="史实校勘中" variant="cobalt" size="md" rotate={2} />
              )}
              {viewMode === 'all' && (
                <SealStamp text="地下已截获" variant="emerald" size="md" rotate={2.5} />
              )}
            </div>
          </div>

          {/* Editorial Title + Hero Visual Layout */}
          <div className="mt-6 sm:mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Column: Title, Premise, Metadata, CTA */}
            <div className="lg:col-span-5 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[12px] text-ink-soft tracking-[0.1em] uppercase mb-2">
                  <span className="whitespace-nowrap">ALTERNATE-HISTORY DOSSIER</span>
                  <span className="hidden sm:inline">·</span>
                  <span className="whitespace-nowrap">民国异史设定集</span>
                </div>
                <h1 className="font-serif font-bold text-[38px] sm:text-[48px] xl:text-[54px] leading-[1.12] tracking-[0.04em] text-ink">
                  京师地下
                  <br />
                  <span className="text-vermilion">声浪</span>案卷
                </h1>
                <p className="mt-4 text-[15px] leading-[1.78] text-ink-soft">
                  本卷对“1910—1919 民国×嘻哈”架空世界观作系统勘误与扩充：订正<strong className="text-ink font-bold">巴金（李尧棠）名号年龄、北京/北平地名、袁世凯卒年、武昌首义指挥权</strong>等十大要点，保留长衫配留声机、红墙喷涂鸦的荒诞热血气质，并增补<strong className="text-ink font-bold">溥仪、蔡元培、钱玄同、辜鸿铭、庄士敦、陆小曼、赵元任、梅兰芳</strong>共八份特档。
                </p>

                {/* Underground handwritten margin slip (hidden in Official mode) */}
                {viewMode !== 'official' && (
                  <div className="mt-4 p-3.5 margin-note-card">
                    <div className="font-hand text-[15px] leading-[1.6] text-emerald">
                      “吴炳湘的档案室被我们顺手端了。里面把小李师傅的名字写错、把死人写成活人，连小皇上偷种罂粟那档子事都漏了——现由五道口地下城重新批注归档。”
                    </div>
                    <div className="mt-1.5 text-right font-mono text-[12px] text-emerald/90">
                      —— 卷首批注 · 民国八年五月
                    </div>
                  </div>
                )}

                {viewMode === 'audit' && (
                  <div className="mt-3 p-3 audit-box text-[13px] text-cobalt leading-relaxed">
                    <strong className="font-bold">【编纂校勘提示】</strong> 已开启勘误聚焦模式：全卷靛蓝框标注“原案 × 史实 × 修订”对照，并自动揭开全部墨涂审查条。
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onJumpTo('vol-1')}
                  className="px-5 py-2.5 bg-vermilion hover:bg-[#891B14] text-[#FAF6ED] font-serif font-bold text-[15px] tracking-[0.12em] inline-flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>启封阅卷 · 看勘误</span>
                </button>
                <button
                  type="button"
                  onClick={() => onJumpTo('vol-3')}
                  className="px-4 py-2.5 bg-kraft hover:bg-kraft-deep text-ink border border-ink/40 font-serif font-bold text-[15px] tracking-[0.08em] inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <FileSearch className="w-4 h-4 text-vermilion" />
                  <span>直达人物花名册</span>
                </button>
              </div>
            </div>

            {/* Right Column: Clean Unobstructed Hero Archival Plate */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      src: './images/hero-dossier.jpg',
                      alt: '民国八年北京红墙黄昏：身穿中山装、戴圆眼镜的青年诗人立于黄铜留声机与老式摩托车之间，手持复古话筒与漆罐',
                      plateNo: 'PLATE 00 · 卷首原片',
                      caption: '京师红墙黄昏 · 留声机、复古话筒、无标漆罐与二轮汽机车'
                    })
                  }
                  className="block w-full archival-photo-frame cursor-zoom-in group"
                  aria-label="放大查验卷首档案原片"
                >
                  <img
                    src="./images/hero-dossier.jpg"
                    alt="民国八年北京红墙黄昏：身穿中山装、戴圆眼镜的青年诗人立于黄铜留声机与老式摩托车之间，手持复古话筒与漆罐"
                    className="w-full aspect-video object-cover block group-hover:brightness-[1.04] transition-[filter] duration-300"
                  />
                </button>

                {/* Structured Official Registration Grid under photo */}
                <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-4 border border-ink/35 bg-[#FAF6ED]">
                  <div className="p-3 border-b sm:border-b-0 border-r border-ink/25">
                    <div className="font-mono text-[12px] text-ink-muted">时间跨度</div>
                    <div className="font-serif font-bold text-[16px] text-ink mt-0.5">1910—1919</div>
                  </div>
                  <div className="p-3 border-b sm:border-b-0 sm:border-r border-ink/25">
                    <div className="font-mono text-[12px] text-ink-muted">人物档案</div>
                    <div className="font-serif font-bold text-[16px] text-ink mt-0.5">
                      22份 <span className="text-[12px] font-normal text-emerald">(+8新增)</span>
                    </div>
                  </div>
                  <div className="p-3 border-r border-ink/25">
                    <div className="font-mono text-[12px] text-ink-muted">勘误重构</div>
                    <div className="font-serif font-bold text-[16px] text-cobalt mt-0.5">10大专条</div>
                  </div>
                  <div className="p-3">
                    <div className="font-mono text-[12px] text-ink-muted">核心据点</div>
                    <div className="font-serif font-bold text-[16px] text-vermilion mt-0.5">地下 50m</div>
                  </div>
                </div>
              </div>

              {/* Official Archival Sign-off Strip aligned cleanly with left CTAs */}
              <div className="mt-3 px-3.5 py-2.5 bg-[#EFE6D4] border border-ink/25 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[12.5px] text-ink-soft">
                <span>
                  原建档：
                  <span
                    className={
                      viewMode !== 'official'
                        ? 'line-through decoration-vermilion text-ink-muted'
                        : 'text-ink font-bold'
                    }
                  >
                    京师警察厅总监 吴炳湘
                  </span>
                </span>
                <span>
                  复核：
                  <strong className="font-bold text-ink">
                    {viewMode === 'official' ? '特务科档案股' : '五道口地下城 · 校勘组'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      src: './images/hero-dossier.jpg',
                      alt: '民国八年北京红墙黄昏档案原片',
                      plateNo: 'PLATE 00 · 卷首原片',
                      caption: '京师红墙黄昏 · 留声机、复古话筒、无标漆罐与二轮汽机车'
                    })
                  }
                  className="inline-flex items-center gap-1 font-mono text-[12px] text-brass hover:text-vermilion font-semibold cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>查验原片</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Folder Strip: Quick Volume Jump */}
          <div className="mt-6 pt-3.5 border-t border-dashed border-ink/35 flex flex-wrap items-center justify-between gap-3 text-[13px]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-ink-soft">
              <span className="font-serif font-bold text-ink">分卷速览：</span>
              {[
                { id: 'vol-1', label: '壹·勘误总纲' },
                { id: 'vol-2', label: '贰·十年编年' },
                { id: 'vol-3', label: '叁·人物案卷' },
                { id: 'vol-4', label: '肆·空间蓝图' },
                { id: 'vol-5', label: '伍·政局公论' },
                { id: 'vol-6', label: '陆·物证声浪' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onJumpTo(item.id)}
                  className="hover:text-vermilion underline decoration-ink/25 hover:decoration-vermilion underline-offset-4 cursor-pointer transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onJumpTo('vol-1')}
              className="inline-flex items-center gap-1 text-vermilion font-serif font-bold cursor-pointer hover:underline"
            >
              <span>向下翻阅</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
