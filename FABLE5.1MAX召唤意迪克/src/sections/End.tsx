import Section from "../components/Section";
import { SOURCES } from "../data/content";

const VERIFIED = [
  "CTBTO 监测网规模、2006 年朝鲜试验的探测台站数与定位时间（多来源一致：CTBTO 官方、Arms Control Association、Physics Today、UCS）。",
  "Planet Labs 星座规模、分辨率、重访频率（Planet 官方产品页与 NASA CSDA 页面一致）。",
  "收入与幸福的三轮研究及 2023 年调和结论的核心数字（PNAS 原文摘要与多家报道一致）。",
  "Bostrom 四类「种姓」的定义与各自的控制特性（原书第 10 章及多份读书笔记一致）。",
  "《证券法》第五十、五十二、五十三条文本；司法解释中「明显异常且无正当信息来源」的表述（律所专业文章与法条全文一致）。",
  "Joan Ginther 案的基本事实：四次中奖、总额 2,040 万美元、未被立案、被统计学家与媒体追查。",
  "小说基本设定：书名、作者、主角成神、安娜为其妻、基金会与地海的收容逻辑（书评与目录页交叉）。所有引文逐字核对截图。",
];

const ESTIMATED = [
  "响应时间线（T+0 到 T+4 周）——基于探测能力与常规处置节奏的推断，非统计数据。",
  "服从阶梯的百分比、五种策略的 0–10 评分——主观估计，用于排序而非精度。",
  "光环作用半径、它借用生物质的偏好、「回报率压在 30–40% 以内」——基于文本与经验的判断，无法核实。",
  "「单次灾难概率 p」——无法先验得知，这正是协议要求第一次召唤去测量的量。",
];

const NOT_DONE = [
  "没有、也不可能验证这种存在在现实中的任何属性；全部推演以截图文本为唯一事实来源。",
  "视觉：已在桌面（1440px）与移动（390px）宽度下截图检查版式、重叠与对比度；未在真机 Safari / 微信内置浏览器上测试。",
  "音频：本页没有声音。",
];

export default function End() {
  return (
    <Section
      id="end"
      n="10"
      kicker="结论与来源"
      title="最后，把问题答完整"
      thesis="你问的是两件事：会怎样，以及怎样利益最大化。"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="hairline bg-ink-2/60 border p-6 md:p-8" data-reveal>
          <div className="kicker">会怎样</div>
          <p className="text-bone mt-4 text-[1.02rem] leading-[1.9]">
            如果你按直觉来——让它出手、让它保护你、让它「证明」自己——那么在它第一次显形后的几分钟内就会有伤亡，几小时内被标定，几周内被识别；
            而它在那之前早已离场。你会以一个无法解释自己的普通人的身份，面对一个有充分理由把你永久收容的国家。
            这不是悲观，是把 E01–E12 放进现实的探测与决策系统后的默认输出。
          </p>
        </div>
        <div className="border-pupil/60 bg-pupil/[0.05] border p-6 md:p-8" data-reveal>
          <div className="kicker">怎样利益最大化</div>
          <ol className="text-bone mt-4 space-y-3 text-[1.02rem] leading-[1.85]">
            <li className="flex gap-3">
              <span className="mono text-pupil shrink-0 pt-[4px] text-[0.72rem]">01</span>
              <span>把它当<strong>神谕</strong>：只问，不让它做；让它看最小的范围；人类执行。</span>
            </li>
            <li className="flex gap-3">
              <span className="mono text-pupil shrink-0 pt-[4px] text-[0.72rem]">02</span>
              <span>把自己当<strong>永久目标</strong>：无人之地、无人知晓、不留方法、不靠它保护。</span>
            </li>
            <li className="flex gap-3">
              <span className="mono text-pupil shrink-0 pt-[4px] text-[0.72rem]">03</span>
              <span>把每次召唤当一次<strong>掷骰子</strong>：第一次只测 p，之后批量问、少召唤，达到预先写好的「够了」就停。</span>
            </li>
            <li className="flex gap-3">
              <span className="mono text-pupil shrink-0 pt-[4px] text-[0.72rem]">04</span>
              <span>要的东西按这个顺序：<strong>健康、风险规避、可转化的知识、低频的财务优势</strong>——而不是反过来。</span>
            </li>
          </ol>
        </div>
      </div>

      <p className="serif text-bone-2 mx-auto my-16 max-w-[820px] text-center text-[1.25rem] leading-[1.8] md:text-[1.5rem]" data-reveal>
        利益最大化的真实形态不是「要到最多」，而是「<span className="text-pupil-2">在它还听话、你还没被发现、世界还没注意到的时候</span>，拿到足够的东西，然后停下」。
      </p>

      {/* sources */}
      <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div className="min-w-0" data-reveal>
          <div className="kicker">来源 · 均已打开阅读，非仅看标题</div>
          <ol className="mt-5 space-y-5">
            {SOURCES.map((s) => (
              <li key={s.n} className="grid min-w-0 grid-cols-[2em_minmax(0,1fr)] gap-3">
                <span className="mono text-mute pt-[3px] text-[0.7rem]">[{s.n}]</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-bone text-[0.95rem] leading-[1.6]">{s.label}</span>
                    <span className="mono text-pupil border-pupil/40 border px-[6px] py-[1px] text-[0.58rem]">{s.kind}</span>
                  </div>
                  <p className="text-bone-2 mt-1 text-[0.86rem] leading-[1.75]">{s.detail}</p>
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mono text-mute hover:text-pupil mt-1 block max-w-full text-[0.68rem] break-all underline-offset-4 transition-colors hover:underline"
                    >
                      {s.url}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="min-w-0 space-y-8" data-reveal>
          <div>
            <div className="kicker">已核实</div>
            <ul className="mt-3 space-y-2">
              {VERIFIED.map((v) => (
                <li key={v} className="text-bone-2 flex gap-3 text-[0.86rem] leading-[1.75]">
                  <span className="bg-pupil mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full" />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="kicker text-bone-2">属于推测（已在正文标注）</div>
            <ul className="mt-3 space-y-2">
              {ESTIMATED.map((v) => (
                <li key={v} className="text-bone-2 flex gap-3 text-[0.86rem] leading-[1.75]">
                  <span className="bg-bone/40 mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full" />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="kicker text-blood-2">没有做到的验证</div>
            <ul className="mt-3 space-y-2">
              {NOT_DONE.map((v) => (
                <li key={v} className="text-bone-2 flex gap-3 text-[0.86rem] leading-[1.75]">
                  <span className="bg-blood-2 mt-[10px] h-[5px] w-[5px] shrink-0 rounded-full" />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
