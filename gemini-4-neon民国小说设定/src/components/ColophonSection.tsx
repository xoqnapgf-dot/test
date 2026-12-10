import React from 'react';
import { ArrowUp } from 'lucide-react';
import { SealStamp } from './SealStamp';

interface ColophonSectionProps {
  onJumpTo: (id: string) => void;
}

export const ColophonSection: React.FC<ColophonSectionProps> = ({ onJumpTo }) => {
  return (
    <footer
      id="vol-7"
      className="kraft-surface py-14 sm:py-18 px-4 sm:px-6 lg:px-10 xl:pr-16 border-t-2 border-ink/30"
    >
      <div className="max-w-[1280px] mx-auto">
        <div className="bg-[#FAF6ED] border-2 border-ink/75 p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-ink/25">
            <div>
              <div className="font-mono text-[12px] text-vermilion font-semibold tracking-[0.14em]">
                VOL.07 / COLOPHON · 归档封底
              </div>
              <h2 className="font-serif font-bold text-[24px] sm:text-[28px] text-ink mt-1">
                编纂说明与虚实边界索引
              </h2>
            </div>
            <SealStamp text="校勘完毕 · 存底" variant="vermilion" size="md" rotate={-3} />
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5 text-[14px] leading-[1.72]">
            <div className="p-4 bg-paper border border-ink/20">
              <h3 className="font-serif font-bold text-[15px] text-cobalt mb-2">
                一 · 已核实之真实历史锚点
              </h3>
              <p className="text-ink-soft">
                全卷所涉历史人物生卒日期、本名字号（如李尧棠/芾甘、徐章垿/槱森、朱自华/实秋、蔡元培/孑民、梅兰芳/畹华、林徽音1935年改名）及关键史实（1911.10.10首义与10.28黄兴抵汉、1916.6.6袁世凯病逝、1917.7.7紫禁城空袭、1918.5.15首用笔名鲁迅、1918.12波士顿结识赵元任、1919.3.4庄士敦入宫、1928.6.28北京改名北平）均经多源检索核对并留存底稿。
              </p>
            </div>

            <div className="p-4 bg-paper border border-ink/20">
              <h3 className="font-serif font-bold text-[15px] text-vermilion mb-2">
                二 · 原案保留与架空混搭声明
              </h3>
              <p className="text-ink-soft">
                本档案纯属架空历史世界观设定集（非历史教科书亦非小说正文）。近代文人说唱对战、现代电子通讯与监控设备、五道口地下五十米演出厅、劫狱营救、纽约“飞”酒吧、溥仪夜涂天安门及御花园偷种罂粟等情节均为艺术虚构与荒诞讽刺创作，不涉及任何现实违法引导。
              </p>
            </div>

            <div className="p-4 bg-paper border border-ink/20">
              <h3 className="font-serif font-bold text-[15px] text-emerald mb-2">
                三 · 档案体例与字体版权
              </h3>
              <p className="text-ink-soft">
                内文与标题采用思源宋体可变字体（Noto Serif SC，OFL-1.1），地下手写批注采用霞鹜文楷（LXGW WenKai，OFL-1.1），编号与电报代码采用 IBM Plex Mono（OFL-1.1），均按实际用字子集化离线内联。配图10幅为本项目原创定制生成，音频由浏览器 Web Audio API 本地合成。
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-dashed border-ink/30 flex flex-wrap items-center justify-between gap-4 text-[13px] text-ink-soft">
            <div className="font-mono text-[12px]">
              档号：PEK-1919-JIA-001 · 民国异史×地下嘻哈世界观设定全书 · 离线完整版
            </div>
            <button
              type="button"
              onClick={() => onJumpTo('cover')}
              className="px-4 py-1.5 bg-ink hover:bg-vermilion text-[#FAF6ED] font-serif font-bold text-[13px] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>返回卷首封面</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
