import React, { useState } from 'react';

interface DiagramProps {
  onJumpToParagraph?: (id: string) => void;
}

/**
 * 图谱一（紧随 §07）：起跑点主客观统一 vs. 自然规律演化后果边界图
 */
export const OriginBoundaryDiagram: React.FC<DiagramProps> = ({ onJumpToParagraph }) => {
  const [caseMode, setCaseMode] = useState<'primitive' | 'runner'>('runner');

  const activeCase =
    caseMode === 'primitive'
      ? {
          badge: '原始状态实例（§04 · §06）',
          will: '本能意愿：想要杀人、掠夺、裸奔、杀人放火等',
          ability: '物理能力：自身生理机能、力量与自然环境足以支撑执行',
          unity: '起动瞬间毫无抽象规则阻碍，本能意志在客观现实中直接贯彻',
          consequences: [
            '被杀者的同类同样行使绝对自由进行反杀与复仇',
            '遭遇大自然的直接反噬与物理暴力反馈',
            '承受自然界或其他人类实体带来的客观物理后果',
          ],
          verdict:
            '暴力反馈属于物理世界规律在人类互动中的直接映射；结果导向的论调不能在逻辑和事实上否定其具备绝对自由。',
          refId: 'sec-06',
          refLabel: '回看 §06 原文',
        }
      : {
          badge: '现代类比实例（§07 一千米奔跑）',
          will: '主观目的：想要去跑一千米',
          ability: '客观条件：具备相应的体力与生理机能去跑',
          unity: '起跑时即拥有“主观目的与客观现实相统一”的绝对自由',
          consequences: [
            '奔跑途中因意外摔跤而未能完成目标',
            '奔跑过程中突发心脏病被迫中断',
            '跑完后因被查出使用兴奋剂等客观原因，结局与初衷产生巨大偏差',
          ],
          verdict:
            '后续的“结果”与“意外”属于自然规律演化范畴，完全无法逆向否定他在起跑瞬间所拥有的绝对自由。',
          refId: 'sec-07',
          refLabel: '回看 §07 原文',
        };

  return (
    <figure
      className="my-12 border border-[#CEC7B8] bg-[#F8F6F1] text-[#181715] overflow-hidden"
      aria-label="绝对自由的判定切面与物理后果辨析图"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#CEC7B8] bg-[#EBE6DC]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase px-2 py-0.5 bg-[#B84A27] text-[#F8F6F1]">
            FIG. 01 · 逻辑边界切分
          </span>
          <span className="text-sm font-semibold tracking-wide text-[#181715]">
            “起跑点主客观统一”与“后续物理后果”的范畴切割
          </span>
        </div>
        <div className="flex items-center border border-[#B8B0A0] bg-[#F8F6F1] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setCaseMode('runner')}
            className={`px-3 py-1 transition-colors cursor-pointer ${
              caseMode === 'runner'
                ? 'bg-[#181715] text-[#F8F6F1] font-medium'
                : 'text-[#57534E] hover:text-[#181715]'
            }`}
          >
            一千米奔跑类比 (§07)
          </button>
          <button
            type="button"
            onClick={() => setCaseMode('primitive')}
            className={`px-3 py-1 transition-colors cursor-pointer ${
              caseMode === 'primitive'
                ? 'bg-[#181715] text-[#F8F6F1] font-medium'
                : 'text-[#57534E] hover:text-[#181715]'
            }`}
          >
            原始互动反杀实例 (§06)
          </button>
        </div>
      </div>

      {/* Main Spatial Split */}
      <div className="p-5 sm:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: t0 Freedom Determination */}
          <div className="lg:col-span-5 border-2 border-[#B84A27] bg-[#FBF9F5] p-5 flex flex-col justify-between relative">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono text-xs font-semibold text-[#B84A27] tracking-wider">
                  t₀ · 自由判定的唯一界碑
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 bg-[#B84A27]/10 text-[#B84A27]">
                  绝对自由成立域
                </span>
              </div>

              <div className="space-y-2.5 my-3">
                <div className="p-3 bg-[#F2EFE9] border-l-2 border-[#B84A27]">
                  <div className="text-[11px] font-mono text-[#6E6A63] mb-0.5">主观维度 · WILL</div>
                  <div className="text-sm leading-relaxed font-medium">{activeCase.will}</div>
                </div>
                <div className="flex items-center justify-center text-xs font-mono text-[#B84A27] py-0.5">
                  ∩ 主客观物理统一（无抽象规则阻断）
                </div>
                <div className="p-3 bg-[#F2EFE9] border-l-2 border-[#B84A27]">
                  <div className="text-[11px] font-mono text-[#6E6A63] mb-0.5">客观维度 · CAPACITY</div>
                  <div className="text-sm leading-relaxed font-medium">{activeCase.ability}</div>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-[#E2DDD2] text-xs text-[#44403C] leading-relaxed">
              <strong className="text-[#B84A27]">核心判定：</strong>
              “确实可以做到，并且也想要去做”——{activeCase.unity}。
            </div>
          </div>

          {/* Center Cut Line */}
          <div className="lg:col-span-2 flex lg:flex-col items-center justify-center gap-2 py-2 lg:py-0">
            <div className="h-px w-full lg:w-px lg:h-full bg-dashed border-t lg:border-t-0 lg:border-l-2 border-dashed border-[#8C8578]" />
            <div className="shrink-0 px-2.5 py-1.5 bg-[#181715] text-[#F2EFE9] text-[11px] font-mono text-center leading-tight tracking-wider">
              逻辑切割线
              <span className="block text-[10px] text-[#D96B43] mt-0.5">后果 ⇏ 否定起点</span>
            </div>
            <div className="h-px w-full lg:w-px lg:h-full border-t lg:border-t-0 lg:border-l-2 border-dashed border-[#8C8578]" />
          </div>

          {/* Right Zone: t1 -> t2 Physical Evolution */}
          <div className="lg:col-span-5 border border-[#9AA6B0] bg-[#F2F4F6] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono text-xs font-semibold text-[#2E4A5B] tracking-wider">
                  t₁ → t₂ · 自然规律演化范畴
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 bg-[#2E4A5B]/10 text-[#2E4A5B]">
                  非对自由的剥夺
                </span>
              </div>

              <div className="text-xs font-mono text-[#57646E] mb-2">{activeCase.badge}后续演化：</div>
              <ul className="space-y-2">
                {activeCase.consequences.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm leading-relaxed bg-white/80 p-2.5 border border-[#D5DCE2]"
                  >
                    <span className="font-mono text-xs text-[#2E4A5B] mt-0.5">0{idx + 1}</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 pt-3 border-t border-[#D5DCE2] text-xs text-[#33414B] leading-relaxed">
              {activeCase.verdict}
            </div>
          </div>
        </div>

        {/* Bottom Boundary Bar: Surreal Fantasy Warning */}
        <div className="mt-5 p-3.5 border border-dashed border-[#9E978B] bg-[#EFECE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs leading-relaxed text-[#44403C]">
            <span className="font-mono uppercase tracking-wider px-1.5 py-0.5 bg-[#44403C] text-[#F8F6F1] mr-2">
              界外谬误警示
            </span>
            若要求一种“连自然规律都可以无视、连物理后果都可以豁免”的自由，便脱离了现实人类的自由探讨，陷入连原始人也不会产生的<strong>纯粹超现实幻想</strong>。
          </div>
          {onJumpToParagraph && (
            <button
              type="button"
              onClick={() => onJumpToParagraph(activeCase.refId)}
              className="shrink-0 self-start sm:self-center font-mono text-xs text-[#B84A27] hover:underline cursor-pointer"
            >
              ↗ {activeCase.refLabel}
            </button>
          )}
        </div>
      </div>
    </figure>
  );
};

/**
 * 图谱二（紧随 §12）：“后自由时代”双重规训闸门与抽象构念的物理嫁接机制图
 */
export const DualDisciplineDiagram: React.FC<DiagramProps> = ({ onJumpToParagraph }) => {
  const [selectedLayer, setSelectedLayer] = useState<'gate1' | 'gate2' | 'graft'>('gate1');

  return (
    <figure
      className="my-12 border border-[#B9C4CC] bg-[#F4F6F8] text-[#181715]"
      aria-label="后自由时代双重规训与抽象嫁接机制图"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#B9C4CC] bg-[#E3E9EE]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase px-2 py-0.5 bg-[#2E4A5B] text-white">
            FIG. 02 · 规训拓扑解剖
          </span>
          <span className="text-sm font-semibold tracking-wide text-[#181715]">
            “后自由时代”的双重截断链路与物理执行实体嫁接
          </span>
        </div>
        <span className="font-mono text-xs text-[#4A5D6B]">对应原文 §08 – §12</span>
      </div>

      <div className="p-5 sm:p-7 space-y-6">
        {/* Contrast Track 1: Primitive Unblocked Flow */}
        <div className="p-4 bg-[#FBF9F5] border border-[#D8D2C5]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs text-[#B84A27] font-semibold">
              对照基准 · 原始自然状态直通链路（§03–§05）
            </span>
            <span className="font-mono text-[11px] text-[#6E6A63]">仅受生理机能与自然环境考验</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-5 items-center gap-2 text-xs sm:text-sm">
            <div className="px-3 py-2 bg-[#F2EFE9] border border-[#D8D2C5] font-medium text-center">
              本能冲动 / 随性喜好
            </div>
            <div className="text-center font-mono text-[#B84A27]">━━━▶</div>
            <div className="px-3 py-2 bg-[#F2EFE9] border border-[#D8D2C5] font-medium text-center">
              自身物理力量支撑
            </div>
            <div className="text-center font-mono text-[#B84A27]">━━━▶</div>
            <div className="px-3 py-2 bg-[#B84A27]/10 border border-[#B84A27] text-[#8E3519] font-semibold text-center">
              客观现实直接贯彻
            </div>
          </div>
        </div>

        {/* Contrast Track 2: Post-Freedom Dual Severance */}
        <div className="space-y-3">
          <div className="font-mono text-xs text-[#2E4A5B] font-semibold uppercase tracking-wider">
            现代社会（“后自由时代”）双重抹杀机制 —— 点击任一环节查看深层结构：
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Gate 1 */}
            <button
              type="button"
              onClick={() => setSelectedLayer('gate1')}
              className={`text-left p-4 border transition-all cursor-pointer ${
                selectedLayer === 'gate1'
                  ? 'border-2 border-[#2E4A5B] bg-white shadow-sm'
                  : 'border-[#C5CFD6] bg-[#EDF1F4] hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs px-2 py-0.5 bg-[#2E4A5B] text-white">
                  闸门 I · 动机产生起点
                </span>
                <span className="font-mono text-xs text-[#57646E]">§10</span>
              </div>
              <div className="font-semibold text-base mb-1.5 text-[#181715]">思想预检与自我阉割</div>
              <p className="text-xs text-[#475569] leading-relaxed">
                法律威慑 + 道德谴责 + 良心拷问内化为心理机制，在萌芽起因处抹杀自由欲望。
              </p>
            </button>

            {/* Gate 2 */}
            <button
              type="button"
              onClick={() => setSelectedLayer('gate2')}
              className={`text-left p-4 border transition-all cursor-pointer ${
                selectedLayer === 'gate2'
                  ? 'border-2 border-[#2E4A5B] bg-white shadow-sm'
                  : 'border-[#C5CFD6] bg-[#EDF1F4] hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs px-2 py-0.5 bg-[#2E4A5B] text-white">
                  闸门 II · 能力施展环节
                </span>
                <span className="font-mono text-xs text-[#57646E]">§11</span>
              </div>
              <div className="font-semibold text-base mb-1.5 text-[#181715]">无形规则切断能力与结果</div>
              <p className="text-xs text-[#475569] leading-relaxed">
                即便冲破道德防线且四肢资金俱全，抽象法律秩序仍剥夺施展条件（如管制区买不到普通菜刀）。
              </p>
            </button>

            {/* Ontological Grafting */}
            <button
              type="button"
              onClick={() => setSelectedLayer('graft')}
              className={`text-left p-4 border transition-all cursor-pointer ${
                selectedLayer === 'graft'
                  ? 'border-2 border-[#B84A27] bg-white shadow-sm'
                  : 'border-[#C5CFD6] bg-[#EDF1F4] hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs px-2 py-0.5 bg-[#8E3519] text-white">
                  本体嫁接与理性侵蚀
                </span>
                <span className="font-mono text-xs text-[#57646E]">§12</span>
              </div>
              <div className="font-semibold text-base mb-1.5 text-[#181715]">物理执行体嫁接与真理扭曲</div>
              <p className="text-xs text-[#475569] leading-relaxed">
                借警察、法院、监狱将主观构念嫁接于物理事件，经数千年把压迫扭曲为“天经地义的真理”。
              </p>
            </button>
          </div>

          {/* Expanded Structural Anatomy Panel */}
          <div className="p-5 bg-white border border-[#B9C4CC]">
            {selectedLayer === 'gate1' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm text-[#2E4A5B]">
                    第一重规训解剖：心理机制层面的起因抹杀（对应 §10）
                  </h4>
                  {onJumpToParagraph && (
                    <button
                      type="button"
                      onClick={() => onJumpToParagraph('sec-10')}
                      className="font-mono text-xs text-[#2E4A5B] hover:underline cursor-pointer"
                    >
                      ↗ 定位至 §10 原文
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs leading-relaxed">
                  <div className="p-3 bg-[#F4F6F8] border-l-2 border-[#B84A27]">
                    <div className="font-mono text-[11px] text-[#6E6A63] mb-1">01 · 原始冲动萌发</div>
                    偏离社会轨道的本能念头（如杀人或夺取他人财产）
                  </div>
                  <div className="p-3 bg-[#F4F6F8] border-l-2 border-[#2E4A5B]">
                    <div className="font-mono text-[11px] text-[#2E4A5B] mb-1">02 · 三重迎头拦截</div>
                    法律的威慑 + 道德的谴责 + 自我良心的拷问
                  </div>
                  <div className="p-3 bg-[#F4F6F8] border-l-2 border-[#2E4A5B]">
                    <div className="font-mono text-[11px] text-[#2E4A5B] mb-1">03 · 理性利弊计算</div>
                    对稳定生活的依恋 · 对漫长刑期的恐惧 · 不愿亡命天涯
                  </div>
                  <div className="p-3 bg-[#2E4A5B] text-white">
                    <div className="font-mono text-[11px] text-[#A9C2D1] mb-1">04 · 结局：自我否定</div>
                    非因物理客观不允许，而在起因处主动阉割自由欲望
                  </div>
                </div>
              </div>
            )}

            {selectedLayer === 'gate2' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm text-[#2E4A5B]">
                    第二重规训解剖：外部规则网络对物理能力的架空（对应 §11“买菜刀”例证）
                  </h4>
                  {onJumpToParagraph && (
                    <button
                      type="button"
                      onClick={() => onJumpToParagraph('sec-11')}
                      className="font-mono text-xs text-[#2E4A5B] hover:underline cursor-pointer"
                    >
                      ↗ 定位至 §11 原文
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs leading-relaxed">
                  <div className="p-3 bg-[#FBF9F5] border border-[#D8D2C5]">
                    <div className="font-mono text-[11px] text-[#B84A27] mb-1">已具备的主客观物理条件</div>
                    主观已冲破道德防线 + 充足资金 + 健全四肢 + 正常物理行走能力 + 语言沟通能力
                  </div>
                  <div className="p-3 bg-[#EDF1F4] border border-[#9AA6B0]">
                    <div className="font-mono text-[11px] text-[#2E4A5B] mb-1">介入阻断的非物理因素</div>
                    人类后天凭空捏造出的抽象法律秩序与严格管制规则网络
                  </div>
                  <div className="p-3 bg-[#181715] text-[#F2EFE9]">
                    <div className="font-mono text-[11px] text-[#D96B43] mb-1">现实物理断路结果</div>
                    无法在商店里直接购买到一把普通的菜刀——物理能力与现实结果被强行切断
                  </div>
                </div>
              </div>
            )}

            {selectedLayer === 'graft' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm text-[#8E3519]">
                    本体论倒置闭环：抽象构念如何干预物理世界并篡改理性（对应 §12）
                  </h4>
                  {onJumpToParagraph && (
                    <button
                      type="button"
                      onClick={() => onJumpToParagraph('sec-12')}
                      className="font-mono text-xs text-[#B84A27] hover:underline cursor-pointer"
                    >
                      ↗ 定位至 §12 原文
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs leading-relaxed">
                  <div className="p-3 bg-[#F4F6F8] border border-[#C5CFD6]">
                    <div className="font-mono text-[11px] text-[#2E4A5B] mb-1">来源 · 非天然实体</div>
                    统治阶级需要 + 特定群体偏好 + 理性互动妥协 → 产出法律、道德、伦理
                  </div>
                  <div className="p-3 bg-[#F4F6F8] border border-[#C5CFD6]">
                    <div className="font-mono text-[11px] text-[#2E4A5B] mb-1">媒介 · 物理执行实体</div>
                    创造警察、法院、监狱等切实物理实体作为暴力中介
                  </div>
                  <div className="p-3 bg-[#F4F6F8] border border-[#C5CFD6]">
                    <div className="font-mono text-[11px] text-[#8E3519] mb-1">动作 · 强行嫁接</div>
                    将抽象主观规则强行嫁接于真实物理事件与人类整体之上
                  </div>
                  <div className="p-3 bg-[#8E3519] text-white">
                    <div className="font-mono text-[11px] text-[#F5D0C2] mb-1">终局 · 理性侵蚀</div>
                    数千年演变后面对绝对自由本能恐惧，将压迫力量扭曲为“天经地义的真理”
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </figure>
  );
};

/**
 * 图谱三（紧随 §15）：人类文明演化的自由耗散斜率图
 */
export const CivilizationSlopeDiagram: React.FC<DiagramProps> = () => {
  const [activeChainIndex, setActiveChainIndex] = useState<number>(0);

  const mechanisms = [
    {
      name: '法条',
      x: 478,
      y: 165,
      note: '以成文规则固化权利边界，实则将自然个体纳入后天法定许可框架，缓和奴役痛感却锁定失去的自由。',
    },
    {
      name: '宗教教义',
      x: 545,
      y: 176,
      note: '以内在神圣戒律抚慰现实窒息，引导个体在精神与伦理层面顺从对本能自由的自我分割。',
    },
    {
      name: '工会组织',
      x: 612,
      y: 187,
      note: '在既有建构秩序内部寻求局部集体议价，放缓压迫加剧的速度，却默认了整体规训结构的合法性。',
    },
    {
      name: '民主投票',
      x: 679,
      y: 198,
      note: '以程序性多数决替代赤裸强权，用理性逻辑兜圈子制造参与幻觉，本质仍是铸造禁锢个体绝对自由的新锁链。',
    },
    {
      name: '自然法学说',
      x: 750,
      y: 209,
      note: '试图以先验理性概念挽救些许自由，但仍属为否定和禁锢无边界绝对自由而量身定制的抽象构念。',
    },
  ];

  return (
    <figure
      className="my-12 border border-[#C9C0AE] bg-[#F7F4EC] text-[#181715]"
      aria-label="人类文明史自由耗散斜率对比图"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#C9C0AE] bg-[#EAE4D7]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase px-2 py-0.5 bg-[#181715] text-[#F7F4EC] shrink-0">
            FIG. 03 · 历史演化斜率
          </span>
          <span className="text-sm font-semibold tracking-wide">
            文明演进中的自由单向流失曲线：放缓消失进度 ≠ 恢复自由
          </span>
        </div>
        <span className="font-mono text-xs text-[#6E6A63]">对应原文 §13 – §15</span>
      </div>

      <div className="p-4 sm:p-7">
        {/* Desktop / Tablet High-Precision Geometric Slope SVG */}
        <div className="hidden sm:block w-full overflow-hidden bg-[#FCFBF8] border border-[#DDD6C7] p-4 sm:p-5">
          <svg
            viewBox="0 0 820 286"
            className="w-full h-auto block select-none"
            role="img"
            aria-label="自由度随文明演化单调递减、五大保障机制仅减缓下降斜率的几何示意图"
          >
            {/* Grid Lines */}
            <line x1="112" y1="34" x2="792" y2="34" stroke="#E6E0D3" strokeWidth="1" />
            <line x1="112" y1="100" x2="792" y2="100" stroke="#E6E0D3" strokeWidth="1" />
            <line x1="112" y1="166" x2="792" y2="166" stroke="#E6E0D3" strokeWidth="1" />
            <line x1="112" y1="232" x2="792" y2="232" stroke="#181715" strokeWidth="1.2" />
            <line x1="112" y1="24" x2="112" y2="232" stroke="#181715" strokeWidth="1.2" />

            {/* Y-axis labels with ample 102px left clearance */}
            <text x="100" y="38" textAnchor="end" fontSize="11.5" fill="#B84A27" fontWeight="600">
              完整绝对自由
            </text>
            <text x="100" y="136" textAnchor="end" fontSize="11" fill="#6E6A63">
              自我分割区
            </text>
            <text x="100" y="229" textAnchor="end" fontSize="11" fill="#2E4A5B">
              彻底消失极限
            </text>

            {/* Stage vertical dividers */}
            <line x1="258" y1="28" x2="258" y2="232" stroke="#D5CEBF" strokeDasharray="4 4" />
            <line x1="418" y1="28" x2="418" y2="232" stroke="#D5CEBF" strokeDasharray="4 4" />

            {/* Stage headers */}
            <text x="185" y="256" textAnchor="middle" fontSize="11.5" fill="#44403C" fontWeight="600">
              原始时代（自然状态）
            </text>
            <text x="338" y="256" textAnchor="middle" fontSize="11.5" fill="#44403C" fontWeight="600">
              恐惧混乱 · 主动社会建构
            </text>
            <text x="605" y="256" textAnchor="middle" fontSize="11.5" fill="#2E4A5B" fontWeight="600">
              理性察觉窒息 · 发明五大“缓痛新锁链”
            </text>

            {/* Illusionary upward curve (secular myth) */}
            <path
              d="M 128 192 Q 395 146 775 56"
              fill="none"
              stroke="#9CA3AF"
              strokeWidth="1.5"
              strokeDasharray="6 5"
            />
            <text x="768" y="48" textAnchor="end" fontSize="11" fill="#78716C">
              世俗错觉：“文明进步带来更多自由”（原文证伪）
            </text>

            {/* Unmitigated rapid disappearance projection */}
            <path
              d="M 418 154 Q 515 206 635 228"
              fill="none"
              stroke="#C2BBAE"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <text x="558" y="224" fontSize="10" fill="#8C8578">
              未加缓痛机制的急速湮灭斜率
            </text>

            {/* Actual Historical Freedom Curve (Monotonically Decreasing, Slope Flattened) */}
            <path
              d="M 122 36 L 238 38 C 290 44, 348 124, 418 154 C 492 170, 622 190, 778 214"
              fill="none"
              stroke="#B84A27"
              strokeWidth="3"
            />

            {/* Origin Node */}
            <circle cx="140" cy="36" r="5" fill="#B84A27" />
            <text x="148" y="56" fontSize="10.5" fill="#8E3519">
              伴随绝对混乱与不确定性
            </text>

            {/* Inflection Node at Rationality (cleanly separated from chain labels) */}
            <circle cx="418" cy="154" r="5" fill="#181715" />
            <text x="406" y="178" textAnchor="end" fontSize="10.5" fill="#181715" fontWeight="600">
              未摧毁樊笼，转而编织新锁链 ↗
            </text>

            {/* 5 Guarantee Mechanisms along the flattened negative slope */}
            {mechanisms.map((m, idx) => {
              const isActive = idx === activeChainIndex;
              return (
                <g
                  key={m.name}
                  onClick={() => setActiveChainIndex(idx)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={m.x}
                    cy={m.y}
                    r={isActive ? 7.5 : 5.5}
                    fill={isActive ? '#2E4A5B' : '#FCFBF8'}
                    stroke="#2E4A5B"
                    strokeWidth="2.2"
                  />
                  <text
                    x={m.x}
                    y={m.y - 13}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isActive ? '700' : '500'}
                    fill={isActive ? '#181715' : '#2E4A5B'}
                  >
                    {m.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile High-Legibility Vertical Slope Schematic */}
        <div className="sm:hidden space-y-2.5 bg-[#FCFBF8] border border-[#DDD6C7] p-3.5 text-xs">
          <div className="p-2.5 border border-dashed border-[#A8A29E] bg-[#F5F4F0] text-[#57534E]">
            <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#78716C] text-white mr-1.5">
              证伪假象
            </span>
            世俗误以为“通过文明进步获得更多自由”（斜率向上 ↗）
          </div>

          <div className="p-3 border-l-4 border-[#B84A27] bg-[#FBF6F3]">
            <div className="font-mono text-[11px] text-[#B84A27] font-semibold">
              起点 · 原始自然状态（完整绝对自由）
            </div>
            <div className="text-[#44403C] mt-0.5 leading-relaxed">
              伴随绝对混乱与不确定性；人类出于极度恐惧主动开启社会建构。
            </div>
          </div>

          <div className="pl-3 font-mono text-[11px] text-[#B84A27]">
            ↓ 自由持续流失（自我分割、压制并抹杀自由）
          </div>

          <div className="p-3 border-l-4 border-[#2E4A5B] bg-[#EEF3F6]">
            <div className="font-mono text-[11px] text-[#2E4A5B] font-semibold">
              拐点 · 理性察觉窒息后编织五类“缓痛新锁链”
            </div>
            <div className="text-[#33414B] mt-0.5 leading-relaxed">
              未摧毁樊笼恢复本原，仅<strong>放缓自由彻底消失的下降斜率</strong>（方向仍单向趋零 ↘）。
            </div>
          </div>
        </div>

        {/* Interactive selector for the 5 "New Chains" */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-[#6E6A63] mr-1">点击查看五类“保障机制”实质：</span>
          {mechanisms.map((m, idx) => (
            <button
              key={m.name}
              type="button"
              onClick={() => setActiveChainIndex(idx)}
              className={`px-3 py-1 text-xs border transition-colors cursor-pointer ${
                activeChainIndex === idx
                  ? 'bg-[#2E4A5B] text-white border-[#2E4A5B] font-medium'
                  : 'bg-[#FCFBF8] text-[#44403C] border-[#CFC7B6] hover:border-[#2E4A5B]'
              }`}
            >
              0{idx + 1} · {m.name}
            </button>
          ))}
        </div>

        <div className="mt-3 p-3.5 bg-[#EFECE4] border-l-2 border-[#2E4A5B] text-xs sm:text-sm leading-relaxed text-[#292524]">
          <strong className="text-[#2E4A5B]">【{mechanisms[activeChainIndex].name}】斜率解析：</strong>
          {mechanisms[activeChainIndex].note}
        </div>
      </div>
    </figure>
  );
};

/**
 * 图谱四（紧随 §19）：秩序维持二难、双向瓦解闭环与奥派/安资的“逻辑断裂”解剖
 */
export const CritiqueFractureDiagram: React.FC<DiagramProps> = ({ onJumpToParagraph }) => {
  return (
    <figure
      className="my-12 border border-[#C8C3B8] bg-[#FAF9F5] text-[#181715]"
      aria-label="秩序二难、双向瓦解与奥派安资逻辑断裂解剖图"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#C8C3B8] bg-[#ECE9E0]">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase px-2 py-0.5 bg-[#B84A27] text-white">
            FIG. 04 · 理论极限与逻辑断裂
          </span>
          <span className="text-sm font-semibold tracking-wide">
            物理接触界定难题：从“双向瓦解”到奥派/安资阵营的内部同构批判
          </span>
        </div>
        <span className="font-mono text-xs text-[#6E6A63]">对应原文 §16 – §19</span>
      </div>

      <div className="p-5 sm:p-7 space-y-6">
        {/* Top Row: Dilemma + Mutual Dissolution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Dilemma (7 cols) */}
          <div className="lg:col-span-7 border border-[#D6D1C6] bg-white p-5">
            <div className="font-mono text-xs text-[#6E6A63] mb-2">A · 维持最低限度秩序的二难分岔（§16）</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div className="p-3.5 bg-[#F7F5F0] border-t-2 border-[#B84A27]">
                <div className="font-mono text-[11px] text-[#B84A27] mb-1">路径甲 · 回归原始状态</div>
                <div className="text-sm font-semibold mb-1">彻底抛弃后天人类构念</div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  纯粹遵循客观物理原理，进行赤裸裸的掠夺与防卫。
                </p>
              </div>
              <div className="p-3.5 bg-[#F2F5F7] border-t-2 border-[#2E4A5B]">
                <div className="font-mono text-[11px] text-[#2E4A5B] mb-1">路径乙 · 交错处理机制三要件</div>
                <div className="text-sm font-semibold mb-1">处理自然物理与主观构念交错</div>
                <ul className="text-xs text-[#475569] space-y-1 leading-relaxed">
                  <li>① 必须起始于客观的物理现实</li>
                  <li>② 建立在人类建构之上</li>
                  <li>③ 任何时候具备绝对普适性与一致性</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Mutual Dissolution Paradox (5 cols) */}
          <div className="lg:col-span-5 border border-[#D6D1C6] bg-[#1C1B19] text-[#EDE9E0] p-5 flex flex-col justify-between">
            <div>
              <div className="font-mono text-xs text-[#D96B43] mb-2">B · 逻辑的双向瓦解死循环（§17）</div>
              <div className="space-y-2.5 text-xs leading-relaxed mt-3">
                <div className="p-2.5 bg-[#282623] border-l-2 border-[#6B93A8]">
                  若凭空构建的“权利观念 / 法定规则”可直接<strong>全盘否定</strong>物理上切实发生的行为
                </div>
                <div className="text-center font-mono text-[#D96B43]">⇅ 对称反噬</div>
                <div className="p-2.5 bg-[#282623] border-l-2 border-[#D96B43]">
                  则直接暴力的“物理行为”亦可在物理上<strong>无情否定</strong>一切契约、权利与法律
                </div>
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#36332E] text-xs text-[#C7C1B5]">
              结论：必须对<strong>人与人之间发生物理接触的具体内容</strong>做出清晰、一致界定（§18）。
            </div>
          </div>
        </div>

        {/* Bottom Row: X-Ray Comparison of Austrian / Anarcho-Capitalism Fracture */}
        <div className="border-2 border-[#181715] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="font-mono text-xs text-[#B84A27] font-semibold block">
                C · 自由阵营内部的“逻辑断裂”X光对比（§19）
              </span>
              <h4 className="text-base font-bold mt-0.5">
                为何奥地利经济学派与安那其资本主义在实质上与“国家主义强权”同构？
              </h4>
            </div>
            {onJumpToParagraph && (
              <button
                type="button"
                onClick={() => onJumpToParagraph('sec-19')}
                className="font-mono text-xs text-[#B84A27] hover:underline cursor-pointer"
              >
                ↗ 对照 §19 原文检视
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
            {/* Camp 1: Austrian / AnCap */}
            <div className="lg:col-span-6 border border-[#C8C3B8] p-4 bg-[#FAF9F5]">
              <div className="font-mono text-xs font-semibold text-[#181715] mb-3">
                奥地利经济学派 / 安那其资本主义阵营
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
                <div className="p-3 bg-[#FBF6F3] border border-[#B84A27]">
                  <div className="font-mono text-[10px] text-[#B84A27] mb-1">前半截 · 物理实在立场</div>
                  <div className="text-xs leading-relaxed">
                    激烈承认<strong>物理实在性</strong>，抗拒任何公权力的强制干预。
                  </div>
                </div>
                <div className="p-3 bg-[#EEF3F6] border border-[#2E4A5B] relative">
                  <div className="font-mono text-[10px] text-[#2E4A5B] mb-1">
                    ⚡ 断裂处 · 强行引入主观构念
                  </div>
                  <div className="text-xs leading-relaxed">
                    引入<strong>“互不侵犯原则”</strong>与<strong>“自我所有权”</strong>（强烈主观偏好与后天构念）。
                  </div>
                </div>
              </div>
            </div>

            {/* Structural Isomorphism Symbol */}
            <div className="lg:col-span-1 text-center font-mono">
              <div className="inline-block px-2.5 py-1 bg-[#B84A27] text-white text-xs font-bold">
                实质同构 ≡
              </div>
            </div>

            {/* Camp 2: Statist Coercion */}
            <div className="lg:col-span-4 border border-[#9AA6B0] p-4 bg-[#EEF3F6]">
              <div className="font-mono text-xs font-semibold text-[#2E4A5B] mb-2">
                其所猛烈批判的“国家主义强权”
              </div>
              <p className="text-xs leading-relaxed text-[#33414B]">
                以特定统治意志或私人口味、道德偏见确立全社会运行原则，<strong>同样是以抽象概念对个人物理自由的变相侵害</strong>。
              </p>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
};

/**
 * 图谱五（嵌入终章 §22 之后）：“追求/争取”与“恢复”的词义先在性对照铭牌
 */
export const LexicalClarificationPlate: React.FC = () => {
  return (
    <figure
      className="my-10 border border-[#33302B] bg-[#1B1A18] text-[#EDE9E0]"
      aria-label="追求与恢复的词义先在性对照铭牌"
    >
      <div className="px-5 py-3 border-b border-[#33302B] flex flex-wrap items-center justify-between gap-2 bg-[#22201D]">
        <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#D96B43]">
          FIG. 05 · 终章语义清算（§22）
        </span>
        <span className="font-mono text-xs text-[#9C9588]">谁先在于谁：奴役先在论 vs. 物理自由先在论</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#33302B]">
        {/* Left: Pursue / Seek */}
        <div className="p-6 bg-[#181A1C]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg font-bold text-[#8FAEC0] line-through decoration-[#D96B43] decoration-2">
              “追求” / “寻找” / “争取”自由
            </span>
            <span className="font-mono text-[11px] px-2 py-0.5 border border-[#4A5E6B] text-[#8FAEC0]">
              隐性臣服框架
            </span>
          </div>
          <dl className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#B8B2A6]">
            <div>
              <dt className="font-mono text-[11px] text-[#7B93A4]">词义隐含假定</dt>
              <dd>暗示自由是一种虚无缥缈的新权利，是有待社会赐予、有待契约批准的后天建构物。</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-[#7B93A4]">本体论后果</dt>
              <dd className="text-[#E2DDD2]">在无形中默认并承认了“统治与奴役的先在性”。</dd>
            </div>
          </dl>
        </div>

        {/* Right: Restore */}
        <div className="p-6 bg-[#1F1B18]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-lg font-bold text-[#E67A52]">“恢复”原本拥有的绝对自由</span>
            <span className="font-mono text-[11px] px-2 py-0.5 bg-[#B84A27] text-white">
              物理事实宣告
            </span>
          </div>
          <dl className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[#D6D0C4]">
            <div>
              <dt className="font-mono text-[11px] text-[#D96B43]">词义事实指向</dt>
              <dd>并非索取新权利，仅仅是取回人类最初在自然状态下本就拥有、后被夺走的完整自由。</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-[#D96B43]">本体论根基</dt>
              <dd className="text-white font-medium">
                宣告绝对自由是每一个自然个体与生俱来的、最基本的物理实然状态。
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </figure>
  );
};
