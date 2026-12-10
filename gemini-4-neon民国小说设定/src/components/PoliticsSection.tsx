import React from 'react';
import { ArrowRight, Clock, UserCheck } from 'lucide-react';
import { FACTION_PROFILES, SOCIAL_ISSUES, RESCUE_STEPS } from '../data/world';
import type { ViewMode } from '../types/archive';
import { SectionHeader } from './SealStamp';
import { CensoredBoard } from './CensoredBoard';

interface PoliticsSectionProps {
  viewMode: ViewMode;
  onSelectCharacter: (id: string) => void;
}

const RESISTANCE_STEPS = [
  {
    step: '阶段 01',
    title: '声浪启蒙与文化破壁',
    subtitle: '说唱 · 涂鸦 · 地下演出',
    detail: '以自由式说唱、中英双语格律、京剧融合曲目与街头涂鸦揭露腐败、唤醒民众，打破旧礼教与应试教育的沉默铁屋。',
    keyPeople: '徐志摩 · 梁启超 · 闻一多 · 朱自清 · 溥仪'
  },
  {
    step: '阶段 02',
    title: '信息游击与舆论分流',
    subtitle: '留言板双簧 · 短波 · 伪装',
    detail: '利用官方留言板“小号双簧战”吸引军警火力，靠短波电台、养心殿电话与教育部内部暗线提前截获抓捕风声，并伪造离京通行证。',
    keyPeople: '钱玄同 · 李尧棠 · 周树人 · 陆小曼 · 庄士敦'
  },
  {
    step: '阶段 03',
    title: '秘道行动与非致命营救',
    subtitle: '断电控摄 · 烟雾闪光 · 接应',
    detail: '遇同伴被捕等极端危机时启动秘密营救：切断街道与监狱监控、投掷烟雾弹与闪光弹、以格斗/电击枪/麻醉针管突破，摩托与越野车分头撤离。',
    keyPeople: '梅贻琦 · 徐志摩 · 胡适 · 梁启超 · 藏疆义勇'
  }
];

export const PoliticsSection: React.FC<PoliticsSectionProps> = ({
  viewMode,
  onSelectCharacter
}) => {
  return (
    <section
      id="vol-5"
      className="desk-surface text-[#FAF6ED] py-16 sm:py-22 px-4 sm:px-6 lg:px-10 xl:pr-16 border-b-4 border-[#3D352E]"
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionHeader
          folioGlyph="伍"
          volumeNo="卷五 · 政局生态与社会矛盾"
          serial="VOL.05 / SPECIAL BROADSHEET · 北洋形势号外"
          title="统治势力矩阵、劫狱战术与墨涂公论板"
          subtitle="区分1916年袁世凯病逝前后的权力更迭，补入五四时期京师警察厅总监吴炳湘作为直接抓捕者；详列八大社会病灶、1919年5月8日劫狱战术协同，并附截获之“电讯公论板”与养心殿电话监听原件。"
          dark
          stamp="特别号外 · 禁毁本"
        />

        {/* Part A: Beiyang Warlord & Police Power Matrix */}
        <div className="mb-14">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
            <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-[#FAF6ED]">
              壹 · 北洋统治势力与 1919 年威胁评估表
            </h3>
            <span className="font-mono text-[12px] text-[#C9B9A6]">
              横轴：1919年对五道口地下组织的直接压迫指数（架空评估）
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FACTION_PROFILES.map((fac) => {
              const isDeceased = fac.status1919 === '已故遗影';
              return (
                <article
                  key={fac.id}
                  className={`p-4 sm:p-5 border flex flex-col justify-between ${
                    isDeceased
                      ? 'bg-[#1B1815] border-dashed border-[#6E6052]'
                      : 'bg-[#221D19] border-[#4A4036]'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[12px] font-semibold px-1.5 py-0.5 bg-[#383029] text-brass-bright">
                          {fac.code}
                        </span>
                        <span
                          className={`text-[12px] font-serif font-bold px-2 py-0.5 border ${
                            isDeceased
                              ? 'border-[#9E9080] text-[#D6C9B8]'
                              : fac.status1919 === '在京实权' || fac.status1919 === '直接执法'
                              ? 'border-vermilion-bright text-[#F7A69E] bg-vermilion/20'
                              : 'border-brass-bright/75 text-[#F2D28B]'
                          }`}
                        >
                          {fac.status1919}
                        </span>
                      </div>
                      <span className="font-mono text-[12px] text-[#C9B9A6]">
                        {fac.lifespan}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-[20px] text-[#FAF6ED]">
                      {fac.name}
                    </h4>
                    <div className="text-[13px] font-serif text-brass-bright mt-0.5">
                      {fac.clique}
                    </div>

                    {/* Visual Threat Bar + Active Year Span */}
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[12px] font-mono text-[#C9B9A6] mb-1">
                        <span>在位时段：{fac.activeStart}—{fac.activeEnd}</span>
                        <span>1919压迫度：{fac.threatScore}/100</span>
                      </div>
                      <div className="w-full h-2.5 bg-[#120F0D] border border-[#4A4036] overflow-hidden">
                        <div
                          className={`h-full ${
                            isDeceased
                              ? 'bg-[#7D7064]'
                              : fac.threatScore >= 85
                              ? 'bg-vermilion-bright'
                              : 'bg-brass-bright'
                          }`}
                          style={{ width: `${fac.threatScore}%` }}
                        />
                      </div>
                    </div>

                    <p className="mt-3 text-[14px] leading-[1.68] text-[#DDD1C1]">
                      {fac.roleInWorld}
                    </p>
                  </div>

                  {viewMode !== 'official' && (
                    <div
                      className={`mt-3 pt-2.5 border-t border-dashed border-[#4A4036] text-[13px] ${
                        isDeceased || viewMode === 'audit' ? 'text-[#A3CBF8]' : 'text-[#C9B9A6]'
                      }`}
                    >
                      <strong className="font-bold">[史实注]</strong> {fac.auditNote}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Part B: 8 Social Contradictions (Razor-sharp 1px hairline broadsheet grid) */}
        <div className="mb-14">
          <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-[#FAF6ED] mb-4">
            贰 · 八大社会问题与现实批判清单
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#4A4036] border border-[#4A4036]">
            {SOCIAL_ISSUES.map((iss) => (
              <div
                key={iss.code}
                className="p-4 bg-[#1E1A17] flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-[12px] text-vermilion-bright font-semibold">
                    {iss.code}
                  </span>
                  <h4 className="font-serif font-bold text-[17px] text-[#FAF6ED] mt-1">
                    {iss.title}
                  </h4>
                  <p className="mt-2 text-[13.5px] leading-[1.65] text-[#D6C9B8]">
                    {iss.manifestation}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-dashed border-[#4A4036] text-[13px] text-[#A8E6CF] leading-snug">
                  → {iss.counterplay}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part C: 3-Stage Resistance Flow + 1919.05.08 Jailbreak Tactical Breakdown */}
        <div>
          <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-[#FAF6ED] mb-4">
            叁 · 地下抗争三阶机制与“五八劫狱”战术表
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch mb-6">
            {RESISTANCE_STEPS.map((st, idx) => (
              <div
                key={st.step}
                className="p-5 bg-[#241F1A] border border-[#4D4238] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-[12px] font-semibold bg-vermilion text-[#FAF6ED] px-2 py-0.5">
                      {st.step}
                    </span>
                    {idx < 2 && (
                      <ArrowRight className="w-4 h-4 text-brass-bright hidden lg:block" />
                    )}
                  </div>
                  <h4 className="font-serif font-bold text-[19px] text-[#FAF6ED]">
                    {st.title}
                  </h4>
                  <div className="text-[13px] font-mono text-brass-bright mt-0.5">
                    {st.subtitle}
                  </div>
                  <p className="mt-3 text-[14px] leading-[1.7] text-[#DDD1C1]">
                    {st.detail}
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-dashed border-[#4A4036] text-[12.5px] text-[#C9B9A6]">
                  <span className="font-serif font-bold text-[#FAF6ED]">主力：</span>
                  {st.keyPeople}
                </div>
              </div>
            ))}
          </div>

          {/* 5-Step Tactical Operation Sheet: May 8, 1919 Jailbreak */}
          <div className="border border-[#5A4835] bg-[#1C1814] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#3F362E]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-brass-bright" />
                <span className="font-serif font-bold text-[16px] text-[#FAF6ED]">
                  实战案例 · 民国八年五月八日夜“营救闻一多”五步协同表
                </span>
              </div>
              <span className="font-mono text-[12px] text-brass-bright">
                OPERATION: RED CANDLE
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {RESCUE_STEPS.map((rs) => (
                <div
                  key={rs.phase}
                  className="p-3 bg-[#25201B] border border-[#3F362E] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[12px] mb-1">
                      <span className="text-vermilion-bright font-semibold">{rs.phase}</span>
                      <span className="text-[#C9B9A6]">{rs.time}</span>
                    </div>
                    <div className="font-serif font-bold text-[14.5px] text-[#FAF6ED] leading-snug">
                      {rs.title}
                    </div>
                    <p className="mt-1.5 text-[12.5px] leading-[1.6] text-[#D6C9B8]">
                      {rs.detail}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-dashed border-[#3F362E] space-y-1">
                    <button
                      type="button"
                      onClick={() => onSelectCharacter(rs.characterId)}
                      className="inline-flex items-center gap-1 text-[12px] font-serif font-bold text-brass-bright hover:underline cursor-pointer"
                    >
                      <UserCheck className="w-3 h-3" />
                      <span>{rs.operator}</span>
                    </button>
                    <div className="text-[12px] text-[#B9AA98] leading-snug">
                      {rs.gear}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Part D: Intercepted 1919 Bulletin Board & Palace Telephone Log (Interactive Redaction Bars) */}
        <CensoredBoard viewMode={viewMode} onSelectCharacter={onSelectCharacter} />
      </div>
    </section>
  );
};
