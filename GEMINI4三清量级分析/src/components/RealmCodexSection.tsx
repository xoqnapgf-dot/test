import React from 'react';
import { RealmData } from '../data/originalText';
import { M, Sup, Sub, renderMathText, parseFormulaTokens } from './MathFormula';
import {
  SteleReflectionSandbox,
  CantorDiagonalSandbox,
  RamseyWanxianSandbox,
  KalpaSubtleIneffableSandbox,
} from './InteractiveSandboxes';
import { BottomToTopLadder } from './BottomToTopLadder';
import { ZoomIn } from 'lucide-react';

interface RealmCodexSectionProps {
  realm: RealmData;
  viewMode: 'both' | 'math' | 'original';
  onZoomImage: (src: string, alt: string) => void;
}

export const RealmCodexSection: React.FC<RealmCodexSectionProps> = ({
  realm,
  viewMode,
  onZoomImage,
}) => {
  const showMath = viewMode === 'both' || viewMode === 'math';
  const showOriginal = viewMode === 'both' || viewMode === 'original';

  const volumeMeta = {
    zizaitian: {
      vol: '卷一',
      accentText: 'text-[#365E6D]',
      accentBorder: 'border-l-[#365E6D]',
      sealBg: 'bg-[#365E6D]/10 text-[#284A57] border-[#365E6D]/35',
    },
    yuyutian: {
      vol: '卷二',
      accentText: 'text-[#8C3B2B]',
      accentBorder: 'border-l-[#8C3B2B]',
      sealBg: 'bg-[#8C3B2B]/10 text-[#7A2F20] border-[#8C3B2B]/35',
    },
    qingweitian: {
      vol: '卷三',
      accentText: 'text-[#2E476B]',
      accentBorder: 'border-l-[#2E476B]',
      sealBg: 'bg-[#2E476B]/10 text-[#223754] border-[#2E476B]/35',
    },
  }[realm.id];

  return (
    <article
      id={`realm-${realm.id}`}
      className="my-12 rounded-sm border border-[#D5CFC0] bg-[#FCFBF8] shadow-sm overflow-hidden"
    >
      {/* 原文方位判词栏（若有则严格原句呈现） */}
      {realm.positionText && (
        <div className="border-b border-[#DFD8C8] bg-[#F2EFE6] px-5 sm:px-9 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm sm:text-base font-bold text-[#7A2E22]">
            {realm.positionText}
          </span>
          <span className="text-xs text-[#6A6F77]">
            〔原典方位识语 · 大基数谱系坐标〕
          </span>
        </div>
      )}

      {/* 卷首导读与册页画作 */}
      <div className="p-6 sm:p-9 border-b border-[#E2DDD0] bg-[#FAF8F3]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`border px-2.5 py-0.5 text-xs font-bold ${volumeMeta.sealBg}`}>
                {volumeMeta.vol}
              </span>
              <span className="text-xs sm:text-sm text-[#5A5F66]">
                {realm.taoistTitle}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-bold text-[#181B1E] tracking-wide">
              {realm.name}
            </h2>

            {/* 原文卷首总括（100% 严格原句） */}
            <p className="text-base sm:text-lg text-[#1E2022] leading-[1.85] border-l-[3px] border-[#943024]/60 pl-4">
              {realm.introSummary}
            </p>

            {/* 经文引语（《周易》/《度人经》） */}
            {realm.epigraph && (
              <blockquote className="rounded-sm border border-[#DFD8C8] bg-[#F4F1EA] px-4 py-3 text-sm sm:text-base text-[#2C3035]">
                <p>{realm.epigraph.quote}</p>
                <footer className="mt-1 text-xs sm:text-sm text-[#666B73]">
                  —— {realm.epigraph.source}
                </footer>
              </blockquote>
            )}

            {/* 数理量级定标框 */}
            {showMath && (
              <div
                className={`rounded-sm border border-[#DCD4C4] border-l-[3px] ${volumeMeta.accentBorder} bg-[#FDFCF9] p-4 space-y-2`}
              >
                <div className="text-xs font-bold text-[#943024]">
                  〔本卷数学量级定标〕
                </div>
                <div className="text-base sm:text-lg font-bold text-[#181B1E]">
                  {parseFormulaTokens(realm.mathGrade)}
                </div>
                <div className="rounded-sm border border-[#E5DFD2] bg-[#F5F2EA] px-3 py-2 text-xs sm:text-sm text-[#1A1D20] math-serif [overflow-wrap:anywhere]">
                  {parseFormulaTokens(realm.mainFormula)}
                </div>
                <p className="text-xs sm:text-sm text-[#3E434A] leading-relaxed">
                  {parseFormulaTokens(realm.mathEquivalent)}
                </p>
              </div>
            )}
          </div>

          {/* 右侧：宋画宣纸册页装裱 */}
          <div className="lg:col-span-5">
            <figure
              onClick={() => onZoomImage(realm.imagePath, `${realm.name} · ${realm.taoistTitle}`)}
              className="group rounded-sm border border-[#D4CEC0] bg-[#F2EEE4] p-3 cursor-pointer transition-colors hover:border-[#943024]/50"
            >
              <div className="overflow-hidden border border-[#DED8CA] bg-[#FAF8F3]">
                <img
                  src={realm.imagePath}
                  alt={`${realm.name}宣纸水墨淡设色图`}
                  className="w-full h-72 sm:h-84 object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between text-xs text-[#555A60] px-1">
                <span>《{realm.name}意象图》· 主尊：{realm.master}</span>
                <span className="inline-flex items-center gap-1 text-[#8C3B2B] font-medium">
                  <ZoomIn className="h-3.5 w-3.5" /> 展卷细看
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* 卷一专属：「自下而上」九级阶梯 */}
      {realm.id === 'zizaitian' && (
        <div className="px-5 sm:px-9 pt-2">
          <BottomToTopLadder />
        </div>
      )}

      {/* 第一节：设定总纲（左经右疏版式） */}
      <div className="p-5 sm:p-9 border-b border-[#E5DFD2]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5DFD2] pb-3 mb-6">
          <div className="flex items-baseline gap-3">
            <h3 className="text-xl sm:text-2xl font-bold text-[#181B1E]">
              设定总纲
            </h3>
            <span className="text-xs sm:text-sm text-[#6A6F77]">
              共 {realm.generalOutline.length} 节 · 原文全录与集合论逐段疏证
            </span>
          </div>
        </div>

        <div className="divide-y divide-[#EAE4D8]">
          {realm.generalOutline.map((para, idx) => (
            <div
              key={para.id}
              className="py-5 first:pt-1 last:pb-1 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start"
            >
              {/* 左栏：原典正文 */}
              {showOriginal && (
                <div className={showMath ? 'lg:col-span-5' : 'lg:col-span-12'}>
                  <div className="text-xs text-[#7A7F87] mb-1.5">
                    原文第 {idx + 1} 节
                  </div>
                  <p className="text-base sm:text-[17px] text-[#181B1E] leading-[1.9]">
                    {para.original}
                  </p>
                </div>
              )}

              {/* 右栏：集合论疏证 */}
              {showMath && (
                <div
                  className={`${
                    showOriginal
                      ? 'lg:col-span-7 lg:border-l lg:border-[#E5DFD2] lg:pl-7'
                      : 'lg:col-span-12'
                  } space-y-2`}
                >
                  <div className={`text-xs sm:text-sm font-bold ${volumeMeta.accentText}`}>
                    〔疏证 {idx + 1}〕{parseFormulaTokens(para.mathTitle)}
                  </div>
                  <div className="rounded-sm border border-[#E2DDD0] bg-[#F6F3EC] px-3 py-1.5 text-xs sm:text-sm text-[#1A1D20] math-serif [overflow-wrap:anywhere]">
                    {parseFormulaTokens(para.mathFormula)}
                  </div>
                  <p className="text-xs sm:text-sm text-[#33373D] leading-[1.8]">
                    {renderMathText(para.analysis)}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 嵌入各卷专属交互式数理图版 */}
        {showMath && realm.id === 'zizaitian' && <SteleReflectionSandbox />}
        {showMath && realm.id === 'yuyutian' && (
          <>
            <CantorDiagonalSandbox />
            <RamseyWanxianSandbox />
          </>
        )}
        {showMath && realm.id === 'qingweitian' && <KalpaSubtleIneffableSandbox />}
      </div>

      {/* 第二节：地方 */}
      <div className="p-5 sm:p-9 border-b border-[#E5DFD2] bg-[#FAF8F3]/70">
        <div className="flex items-baseline gap-3 border-b border-[#E5DFD2] pb-3 mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-[#181B1E]">地方</h3>
          <span className="text-xs sm:text-sm text-[#6A6F77]">
            空间层次与子模型拓扑结构
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {realm.places.map((place) => (
            <div
              key={place.id}
              className="rounded-sm border border-[#DCD5C7] bg-[#FDFCF9] p-5 flex flex-col justify-between space-y-3.5"
            >
              {showOriginal && (
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#ECE6DA] pb-2">
                    <h4 className="text-lg font-bold text-[#181B1E]">{place.name}</h4>
                    {showMath && (
                      <span className={`text-xs font-bold ${volumeMeta.accentText}`}>
                        {parseFormulaTokens(place.mathConcept)}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-sm sm:text-base text-[#1E2022] leading-[1.85]">
                    {place.original}
                  </p>
                </div>
              )}

              {showMath && (
                <div className="rounded-sm border border-[#E6E0D3] bg-[#F6F3EC] p-3.5 space-y-1.5">
                  {!showOriginal && (
                    <div className="font-bold text-sm text-[#181B1E]">
                      {place.name} · {parseFormulaTokens(place.mathConcept)}
                    </div>
                  )}
                  <div className="text-xs sm:text-sm text-[#1A1D20] math-serif [overflow-wrap:anywhere]">
                    {parseFormulaTokens(place.mathFormula)}
                  </div>
                  <p className="text-xs sm:text-sm text-[#3A3E45] leading-relaxed">
                    {renderMathText(place.analysis)}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 第三节：人物 */}
      <div className="p-5 sm:p-9 border-b border-[#E5DFD2]">
        <div className="flex items-baseline gap-3 border-b border-[#E5DFD2] pb-3 mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-[#181B1E]">人物</h3>
          <span className="text-xs sm:text-sm text-[#6A6F77]">
            各量级观测者与集合论算子映射
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {realm.characters.map((char) => (
            <div
              key={char.id}
              className="rounded-sm border border-[#DCD5C7] bg-[#FAF8F3]/80 p-5 flex flex-col justify-between space-y-3.5"
            >
              {showOriginal && (
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E6E0D3] pb-2">
                    <div>
                      <h4 className="text-lg font-bold text-[#181B1E]">{char.name}</h4>
                      {char.title && (
                        <div className="text-xs sm:text-sm text-[#7A2E22] mt-0.5">
                          {char.title}
                        </div>
                      )}
                    </div>
                    {showMath && (
                      <span className={`text-xs font-bold ${volumeMeta.accentText}`}>
                        {parseFormulaTokens(char.mathConcept)}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 space-y-2 text-sm sm:text-base text-[#1E2022] leading-[1.85]">
                    {char.original.split('\n').map((line, lIdx) => (
                      <p key={lIdx}>{line}</p>
                    ))}
                  </div>
                </div>
              )}

              {showMath && (
                <div className="rounded-sm border border-[#E5DFD2] bg-[#FDFCF9] p-3.5 space-y-1.5">
                  {!showOriginal && (
                    <div className="font-bold text-sm text-[#181B1E]">
                      {char.name} — {parseFormulaTokens(char.mathConcept)}
                    </div>
                  )}
                  <div className="text-xs sm:text-sm text-[#8C3B2B] math-serif [overflow-wrap:anywhere]">
                    {parseFormulaTokens(char.mathFormula)}
                  </div>
                  <p className="text-xs sm:text-sm text-[#3A3E45] leading-relaxed">
                    {renderMathText(char.analysis)}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 第四节：故事与诗偈 */}
      <div className="p-5 sm:p-9">
        <div className="flex flex-wrap items-baseline gap-3 border-b border-[#E5DFD2] pb-3 mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-[#181B1E]">故事</h3>
          <span className="text-sm sm:text-base text-[#4E535A]">{realm.storiesIntro}</span>
        </div>

        <div className="space-y-4">
          {realm.stories.map((st) => (
            <div
              key={st.id}
              className="rounded-sm border border-[#DED8C9] bg-[#FAF8F3]/60 p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
            >
              {showOriginal && (
                <div className={showMath ? 'lg:col-span-6' : 'lg:col-span-12'}>
                  <h4 className="text-base sm:text-lg font-bold text-[#181B1E] mb-2">
                    {st.num}　{st.title}。
                  </h4>
                  <p className="text-sm sm:text-base text-[#1E2022] leading-[1.85]">
                    {st.original}
                  </p>
                </div>
              )}

              {showMath && (
                <div
                  className={`${
                    showOriginal ? 'lg:col-span-6 lg:border-l lg:border-[#E2DDD0] lg:pl-6' : 'lg:col-span-12'
                  } space-y-2`}
                >
                  <div className={`text-xs sm:text-sm font-bold ${volumeMeta.accentText}`}>
                    〔定理映射 · {st.num}〕{parseFormulaTokens(st.mathTheorem)}
                  </div>
                  <div className="rounded-sm border border-[#E2DDD0] bg-[#FDFCF9] px-3 py-1.5 text-xs sm:text-sm text-[#1A1D20] math-serif [overflow-wrap:anywhere]">
                    {parseFormulaTokens(st.mathFormula)}
                  </div>
                  <p className="text-xs sm:text-sm text-[#3A3E45] leading-relaxed">
                    {renderMathText(st.analysis)}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* 自在天入口碑背四句诗 */}
        {realm.poem && (
          <div className="mt-8 rounded-sm border-2 border-double border-[#B8B0A0] bg-[#F5F2EA] p-6 sm:p-8 text-center">
            <div className="text-xs text-[#6A6F77] tracking-widest mb-3">
              〔自在天入口碑背铭诗 · 骑青牛老人留字 · 道人刻石〕
            </div>
            <div className="space-y-2 text-lg sm:text-2xl font-bold text-[#181B1E] tracking-wider">
              {realm.poem.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
            </div>
            {showMath && (
              <p className="mt-4 text-xs sm:text-sm text-[#4A4F55] max-w-2xl mx-auto leading-relaxed">
                疏证结语：「东南西北各无边」言共尾度与外延无界（<M>cf(κ) = κ</M>）；「往去由来不问缘」言纯外延累积层级不设局部门槛；「大罗无量自在天」标明此天凌驾于金身罗汉之连续统「大无量（<M>2<Sup>ℵ<Sub>0</Sub></Sup></M>）」之上，定标于弱紧（<M>Π<Sup>1</Sup><Sub>1</Sub></M>-不可描述）大基数道场 <M>V<Sub>κ</Sub></M>。
              </p>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
