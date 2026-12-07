import React, { useState } from 'react';
import { ZIZAITIAN_LADDER } from '../data/originalText';
import { M, Sub, renderMathText } from './MathFormula';

const CN_LEVELS = ['', '第一级', '第二级', '第三级', '第四级', '第五级', '第六级', '第七级', '第八级', '第九级'];

export const BottomToTopLadder: React.FC = () => {
  // 默认展示顶层第九级「自在天·道场」（与原稿默认展开段落一致），点击任意一级切换
  const [selectedLevel, setSelectedLevel] = useState<number>(9);

  const orderedTopToBottom = [...ZIZAITIAN_LADDER].sort((a, b) => b.level - a.level);
  const currentStep = ZIZAITIAN_LADDER.find((s) => s.level === selectedLevel) || ZIZAITIAN_LADDER[8];

  return (
    <section
      id="section-ladder"
      className="my-8 rounded-sm border border-[#D8D0C0] bg-[#FAF8F3] p-5 sm:p-7"
    >
      {/* 标题栏：严格保留原稿文字 */}
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#DED7C8] pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-block border border-[#943024]/50 bg-[#943024]/8 px-2 py-0.5 text-xs font-bold text-[#943024]">
              图版一 · 九级阶梯
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[#1C1E21]">
              自下而上
            </h3>
          </div>
          <p className="mt-1.5 text-sm sm:text-base text-[#4A4F55]">
            在自在天里出现过的，从低到高。点一级看。
          </p>
        </div>

        <div className="text-xs sm:text-sm text-[#5A5F66]">
          当前检视：<strong className="text-[#1C1E21]">{CN_LEVELS[currentStep.level]} · {currentStep.title}（{currentStep.tag}）</strong>
        </div>
      </div>

      {/* 主体：左列九级阶梯，右列单级详考 */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#6E737B] px-1 pb-1">
            <span>↑ 高处（大基数道场）</span>
            <span>点击任一级查阅数理定标</span>
          </div>

          {orderedTopToBottom.map((step) => {
            const isSelected = step.level === selectedLevel;
            const isLargeCardinal = step.level >= 6;
            const showInaccessibleDivider = step.level === 6;

            return (
              <React.Fragment key={step.level}>
                <button
                  type="button"
                  onClick={() => setSelectedLevel(step.level)}
                  className={`w-full text-left rounded-sm border px-3.5 py-2.5 transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'border-[#365E6D] bg-[#EAF1F3] text-[#181B1E]'
                      : isLargeCardinal
                      ? 'border-[#D5CFC0] bg-[#FDFCF9] text-[#22252A] hover:border-[#365E6D]/60'
                      : 'border-[#E2DDD0] bg-[#F5F2EA] text-[#33373D] hover:border-[#B8B0A0]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`shrink-0 px-1.5 py-0.5 text-xs font-bold border ${
                        isSelected
                          ? 'border-[#365E6D] bg-[#365E6D] text-white'
                          : isLargeCardinal
                          ? 'border-[#365E6D]/40 bg-[#365E6D]/10 text-[#2C4F5C]'
                          : 'border-[#C8C1B2] bg-[#EAE5D9] text-[#555A60]'
                      }`}
                    >
                      {CN_LEVELS[step.level]}
                    </span>
                    <div className="truncate">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-bold text-sm sm:text-base text-[#1A1D20]">
                          {step.title}
                        </span>
                        <span className="text-xs sm:text-sm text-[#5A5F66]">
                          {step.tag}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`text-xs shrink-0 ${
                      isSelected ? 'font-bold text-[#365E6D]' : 'text-[#767B82]'
                    }`}
                  >
                    {isSelected ? '当前检视' : '查阅 →'}
                  </span>
                </button>

                {/* 在第六级（最小洞天 δ_0）与第五级（大胖球）之间标出 ZFC 强不可达分界线 */}
                {showInaccessibleDivider && (
                  <div className="my-2 flex items-center gap-2 py-1">
                    <div className="h-px flex-1 bg-[#943024]/35" />
                    <span className="text-xs font-bold text-[#943024] px-2 py-0.5 bg-[#F7ECEA] border border-[#943024]/30 rounded-sm">
                      ▲ 强不可达基数天堑 <M>δ<Sub>0</Sub></M>（下界 ZFC 运算不可逾越）
                    </span>
                    <div className="h-px flex-1 bg-[#943024]/35" />
                  </div>
                )}
              </React.Fragment>
            );
          })}

          <div className="flex items-center justify-between text-xs text-[#6E737B] px-1 pt-1">
            <span>↓ 低处（外界局部起点）</span>
            <span>共九级完整序列</span>
          </div>
        </div>

        {/* 右侧：当前选中层级的考据卡片 */}
        <div className="lg:col-span-7 rounded-sm border border-[#D5CFC0] bg-[#FDFCF9] p-5 sm:p-6 space-y-4">
          <div className="border-b border-[#E5DFD2] pb-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#365E6D]">
                {CN_LEVELS[currentStep.level]}（共九级） · {currentStep.cardinalClass}
              </span>
              <span className="rounded-sm border border-[#DCD4C4] bg-[#F5F1E7] px-2.5 py-0.5 text-xs text-[#3E434A]">
                共尾特征：{renderMathText(`[[MATH:${currentStep.cofinality}]]`)}
              </span>
            </div>
            <h4 className="mt-2 text-xl sm:text-2xl font-bold text-[#181B1E]">
              {currentStep.title} <span className="text-base font-normal text-[#5A5F66]">· {currentStep.tag}</span>
            </h4>
          </div>

          {/* 数学量级表达式 */}
          <div className="rounded-sm border border-[#DCD4C4] border-l-[3px] border-l-[#365E6D] bg-[#F4F6F7] px-4 py-3">
            <div className="text-xs font-bold text-[#365E6D] mb-1">
              对应集合论量级与符号记法
            </div>
            <div className="text-sm sm:text-base text-[#181B1E]">
              {renderMathText(`[[MATH:${currentStep.mathSymbol}]]`)}
            </div>
          </div>

          {/* 原文段落 */}
          <div className="rounded-sm border border-[#E6E0D3] bg-[#FAF8F3] p-4">
            <div className="text-xs font-bold text-[#6A6F77] mb-1">〔原典记述〕</div>
            <p className="text-sm sm:text-base text-[#1E2022] leading-relaxed">
              {currentStep.originalSummary}
            </p>
          </div>

          {/* 形式化解析 */}
          <div className="space-y-1.5">
            <div className="text-xs sm:text-sm font-bold text-[#1E2022]">
              〔公理集合论解析〕
            </div>
            <p className="text-sm text-[#2F3338] leading-relaxed">
              {renderMathText(currentStep.mathDefinition)}
            </p>
          </div>

          {/* 跨越门槛 */}
          <div className="rounded-sm border border-[#DEC9C3] bg-[#FBF4F2] p-3.5">
            <div className="text-xs sm:text-sm font-bold text-[#8C3B2B] mb-1">
              〔向上一级跨越的数理门槛〕
            </div>
            <p className="text-xs sm:text-sm text-[#3A2B28] leading-relaxed">
              {renderMathText(currentStep.barrierToNext)}
            </p>
          </div>

          {/* 翻级按钮 */}
          <div className="flex items-center justify-between pt-2 border-t border-[#EAE4D7]">
            <button
              type="button"
              disabled={selectedLevel <= 1}
              onClick={() => setSelectedLevel((l) => Math.max(1, l - 1))}
              className="rounded-sm border border-[#CFC8B8] bg-[#F6F3EC] px-3.5 py-1.5 text-xs sm:text-sm text-[#2C3035] disabled:opacity-40 hover:bg-[#ECE7DC] cursor-pointer"
            >
              ↓ 下一级（更低量级）
            </button>
            <button
              type="button"
              disabled={selectedLevel >= 9}
              onClick={() => setSelectedLevel((l) => Math.min(9, l + 1))}
              className="rounded-sm border border-[#365E6D] bg-[#365E6D] px-3.5 py-1.5 text-xs sm:text-sm font-bold text-white disabled:opacity-40 hover:bg-[#2B4C59] cursor-pointer"
            >
              ↑ 上一级（更高量级）
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
