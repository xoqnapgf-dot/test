import React, { useState } from "react";
import { ChapterBanner, FishtailMark, WorkbenchCorners } from "./BookOrnaments";
import {
  Aleph0,
  Del12,
  Eps,
  Eta,
  GammaOrd,
  KleeneO,
  M,
  OmegaOrd,
  OrdQ,
  Phi,
  Pi11,
  Pi12,
  PsiB,
  PsiM,
  W1,
  W1CK,
  W2CK,
  WwCK,
  Zeta,
} from "./MathGlyph";

interface IndexRow {
  story: string;
  chapter: string;
  canonical: string;
  notation: React.ReactNode;
  nature: string;
  theory: React.ReactNode;
}

const INDEX_ROWS: IndexRow[] = [
  {
    story: "初定碑",
    chapter: "序",
    canonical: "伊普西隆零",
    notation: <><Eps sub="0" /> = <Phi args="1, 0" /></>,
    nature: "可数 · 可计算",
    theory: <>皮亚诺算术 PA / ACA<sub>0</sub> 的证明论序数</>,
  },
  {
    story: "自吻碑",
    chapter: "序 / 一",
    canonical: "泽塔零",
    notation: <><Zeta sub="0" /> = <Phi args="2, 0" /></>,
    nature: "可数 · 可计算",
    theory: "朱砂排队号首次追上碑身自己",
  },
  {
    story: "青金碑",
    chapter: "一",
    canonical: "伊塔零",
    notation: <><Eta sub="0" /> = <Phi args="3, 0" /></>,
    nature: "可数 · 可计算",
    theory: "玄墨排队号首次追上自己",
  },
  {
    story: "百墨不侵碑",
    chapter: "一",
    canonical: "二元维布伦天门项",
    notation: <Phi args="ω, 0" />,
    nature: "可数 · 可计算",
    theory: "对一切有限号墨色不动（仍是两环，远小于闭环碑）",
  },
  {
    story: "闭环碑",
    chapter: "二",
    canonical: "费弗曼–许特序数",
    notation: <><GammaOrd sub="0" /> = <Phi args="1, 0, 0" /></>,
    nature: "可数 · 可计算",
    theory: <>ATR<sub>0</sub> 的证明论序数（经典直谓界，有争议）</>,
  },
  {
    story: "四轮孤碑",
    chapter: "三",
    canonical: "阿克曼序数（1951）",
    notation: <Phi args="1, 0, 0, 0" />,
    nature: "可数 · 可计算",
    theory: "四环首项（严别于部分文献指代小维布伦）",
  },
  {
    story: "有限匣尽头",
    chapter: "三",
    canonical: "小维布伦序数",
    notation: <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>ω</sup></sup></>} />,
    nature: "可数 · 可计算",
    theory: "任意有限多环上限；克鲁斯卡尔有限树定理标尺",
  },
  {
    story: "万槽碑",
    chapter: "三",
    canonical: "大维布伦序数",
    notation: <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></>} />,
    nature: "可数 · 可计算",
    theory: "序数编槽位上限（须守有限支集）",
  },
  {
    story: "初钟之影",
    chapter: "四",
    canonical: "巴赫曼–霍华德序数",
    notation: <><PsiM arg={<Eps sub={<><OmegaOrd /> + 1</>} />} /> / <PsiB sub="0" arg={<OmegaOrd sub="2" />} /></>,
    nature: "可数 · 可计算",
    theory: <>KPω（带无穷公理）与 ID<sub>1</sub> 的证明论序数</>,
  },
  {
    story: "群钟碑",
    chapter: "五",
    canonical: "布赫霍尔茨序数",
    notation: <PsiB sub="0" arg={<OmegaOrd sub="ω" />} />,
    nature: "可数 · 可计算",
    theory: <><Pi11 />-CA<sub>0</sub> 与 ID<sub>&lt;ω</sub> 的证明论序数</>,
  },
  {
    story: "群钟塔影",
    chapter: "五",
    canonical: "塔凯蒂–费弗曼–布赫霍尔茨序数",
    notation: <PsiB sub="0" arg={<Eps sub={<><OmegaOrd sub="ω" /> + 1</>} />} />,
    nature: "可数 · 可计算",
    theory: <><Pi11 />-CA + BI 与 ID<sub>ω</sub> 的证明论序数</>,
  },
  {
    story: "借山折影碑",
    chapter: "五",
    canonical: "大基数辅助折叠序数",
    notation: <>借 <M>I, M, K</M> 等折叠</>,
    nature: "可数 · 可计算",
    theory: <>KPi（<Del12 />-CA+BI）、KPM、<Pi12 />-CA<sub>0</sub> 层面</>,
  },
  {
    story: "无名白雾线",
    chapter: "六",
    canonical: "丘奇–克莱尼序数",
    notation: <W1CK />,
    nature: "可数 · 不可计算",
    theory: (
      <>
        KPω 最小 <M>L</M> 模型高度（KPω 证不出它成集；ZFC 能证它存在，唯 <M>|ZFC| &lt; </M><W1CK />）
      </>
    ),
  },
  {
    story: "后续雾墙",
    chapter: "跋",
    canonical: "高阶可容许序数及其极限",
    notation: <><W2CK />，…，<WwCK />，…</>,
    nature: "可数 · 不可计算",
    theory: <><WwCK /> 为前 <M>ω</M> 道可容许序数极限，本身不可容许</>,
  },
  {
    story: "第一座悬钟",
    chapter: "四 / 跋",
    canonical: "第一个不可数序数",
    notation: <><W1 />（亦记 <OmegaOrd /> 或 <OmegaOrd sub="1" />）</>,
    nature: "不可数（正则，需可数选择）",
    theory: "装下全部可数序数的真正大门",
  },
];

const SYMBOL_LEGEND: { glyph: React.ReactNode; name: string; note: React.ReactNode }[] = [
  { glyph: <M>ω</M>, name: "天门", note: "第一个无穷序数（指自然数排成的队形位置）。" },
  { glyph: <Aleph0 />, name: "可数无穷", note: <>自然数的「多少」（基数），绝不与序数 <M>ω</M> 混叫。</> },
  { glyph: <Eps sub="α" />, name: "初定碑族", note: <>第 <M>α</M> 号满足 <M>ω</M> 的次方等于自身的序数。</> },
  { glyph: <Zeta sub="α" />, name: "自吻碑族", note: <>第 <M>α</M> 号满足 <M>ε</M> 的下标追上自身的序数。</> },
  { glyph: <Eta sub="α" />, name: "青金碑族", note: <>第 <M>α</M> 号满足 <M>ζ</M> 的下标追上自身的序数（全篇绝不拿 <M>η</M> 表有理数序型）。</> },
  { glyph: <Phi args="…" />, name: "维布伦铜盘/长匣", note: "二元、有限多元与有限支集超限多元的公共不动点枚举函数。" },
  { glyph: <GammaOrd sub="α" />, name: "闭环碑族", note: <>第 <M>α</M> 号满足 <M><Phi args="γ, 0" /> = γ</M> 的强临界序数，等价于 <Phi args="1, 0, α" />。</> },
  {
    glyph: <OmegaOrd />,
    name: "悬钟（单钟）",
    note: (
      <>
        即第一个不可数序数 <W1 />；在群钟尺中记 <M><OmegaOrd sub="0" /> = 1</M>，
        <M><OmegaOrd sub="ν" /> = ℵ<sub>ν</sub></M>（<M>ν ≥ 1</M>）。
      </>
    ),
  },
  {
    glyph: <PsiM arg="α" />,
    name: "折影漏斗（单钟尺）",
    note: (
      <>
        第四折专用的 Madore 式折叠函数，<M><PsiM arg="0" /> = <Eps sub="0" /></M>，
        <M><PsiM arg={<OmegaOrd />} /> = <Zeta sub="0" /></M>。
      </>
    ),
  },
  {
    glyph: <PsiB sub="ν" arg="α" />,
    name: "群钟折影（多钟尺）",
    note: (
      <>
        第五折换用的布赫霍尔茨（1986）函数族，必带下标，<M><PsiB sub="0" arg="0" /> = 1</M>，
        <M><PsiB sub="0" arg={<OmegaOrd sub="1" />} /> = <Eps sub="0" /></M>。
      </>
    ),
  },
  { glyph: <M>I, M, K</M>, name: "远山三境", note: "分别指不可达基数、马洛基数、弱紧基数（第五折作高空折叠脚手架）。" },
  {
    glyph: <KleeneO />,
    name: "克林总目录",
    note: <>Kleene (1938) 收齐全部可计算序数的自然数暗码集，本身为 <Pi11 />-完全集。</>,
  },
  { glyph: <W1CK />, name: "无名白雾线", note: "丘奇–克莱尼序数，全体可计算序数的上确界（最小非递归序数）。" },
  {
    glyph: <OrdQ />,
    name: "有理数序型",
    note: <>避开与 <Eta sub="0" /> 撞字母，全篇用 <OrdQ /> 表示有理数的稠密无端排列方式。</>,
  },
];

export const ReferenceAppendix: React.FC = () => {
  const [legendOpen, setLegendOpen] = useState(true);

  return (
    <section
      id="appendix"
      className="surface-paper book-margin-lines border-t-2 border-[#967843] px-5 py-20 sm:px-8 sm:py-26"
    >
      <div className="mx-auto max-w-[66rem]">
        <div className="max-w-[44rem]">
          <ChapterBanner
            seal="录"
            kicker="考工总刻 · 附录"
            title="全卷十五路标与记号总表"
            subtitle="从上往下严格按真实序数从小到大排列；留意倒数第三行与最末一行的两次断层。"
            gist="倒数第三行「无名白雾线」断掉的是「可计算性（有限图纸写不出来了）」，但它依然装在可数竹筐里；直到最末一行「第一座悬钟」，才真正迈出可数世界。"
          />
        </div>

        {/* Desktop Wuyingdian double-ruled woodblock ledger table (lg+) */}
        <div className="hidden border-t-[2.5px] border-b-[2.5px] border-x border-t-[#7a5820] border-b-[#7a5820] border-x-[#c5b69a] bg-[#faf6ed] lg:block">
          <div className="border-t border-b border-[#cabca2] p-[2px]">
            <table className="w-full border-collapse text-left text-[0.9rem]">
              <thead>
                <tr className="border-b-2 border-[#b7a484] bg-[#ebe2cf] text-[0.82rem] tracking-[0.08em] text-[#453e32]">
                  <th className="whitespace-nowrap border-r border-[#d5c8b0] px-4 py-3">故事器物</th>
                  <th className="whitespace-nowrap border-r border-[#d5c8b0] px-3 py-3 text-center">折次</th>
                  <th className="border-r border-[#d5c8b0] px-4 py-3">规范中文名</th>
                  <th className="border-r border-[#d5c8b0] px-4 py-3">标准记法</th>
                  <th className="whitespace-nowrap border-r border-[#d5c8b0] px-4 py-3">可数 / 可算</th>
                  <th className="px-4 py-3">对应刻度与关键划界</th>
                </tr>
              </thead>
              <tbody>
                {INDEX_ROWS.map((row, idx) => {
                  const isMistLine = row.story === "无名白雾线";
                  const isUncountable = row.story === "第一座悬钟";
                  return (
                    <tr
                      key={row.story}
                      className={`border-b border-[#e2d8c5] last:border-b-0 ${
                        isMistLine
                          ? "bg-[#e5eeec] font-bold"
                          : isUncountable
                            ? "bg-[#dde9ed]"
                            : idx % 2 === 1
                              ? "bg-[#f5efe2]/75"
                              : "bg-[#faf6ed]"
                      }`}
                    >
                      <td className="whitespace-nowrap border-r border-[#e6decb] px-4 py-3 font-bold text-[#1d1b17]">
                        {row.story}
                      </td>
                      <td className="whitespace-nowrap border-r border-[#e6decb] px-3 py-3 text-center text-[0.82rem] text-[#6b6254]">
                        {row.chapter}
                      </td>
                      <td className="border-r border-[#e6decb] px-4 py-3 text-[#2a2620]">
                        {row.canonical}
                      </td>
                      <td className="border-r border-[#e6decb] px-4 py-3 text-[#1f4754]">
                        {row.notation}
                      </td>
                      <td className="whitespace-nowrap border-r border-[#e6decb] px-4 py-3">
                        <span
                          className={`inline-block border px-2 py-0.5 text-[0.78rem] ${
                            isUncountable
                              ? "border-[#1d3e49] bg-[#285360] text-[#faf6ed]"
                              : row.nature.includes("不可计算")
                                ? "border-[#9ab5bc] bg-[#d7e5e4] text-[#1c3e45]"
                                : "border-[#d1c1a3] bg-[#ede4d2] text-[#5c441b]"
                          }`}
                        >
                          {row.nature}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-normal text-[#3f3a31]">{row.theory}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile & tablet zero-horizontal-scroll woodblock slips */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
          {INDEX_ROWS.map((row) => {
            const isMistLine = row.story === "无名白雾线";
            const isUncountable = row.story === "第一座悬钟";
            return (
              <div
                key={row.story}
                className={`border-y border-r border-l-[3px] p-4 ${
                  isMistLine
                    ? "border-y-[#91aeb3] border-r-[#91aeb3] border-l-[#285360] bg-[#e6efed]"
                    : isUncountable
                      ? "border-y-[#7c9ea9] border-r-[#7c9ea9] border-l-[#1d3e49] bg-[#dfe9ed]"
                      : "border-y-[#cabca2] border-r-[#cabca2] border-l-[#876429] bg-[#faf6ed]"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[1rem] font-bold text-[#1d1b17]">{row.story}</h3>
                  <span className="text-[0.78rem] text-[#665d50]">
                    {row.chapter === "序"
                      ? "序幕"
                      : row.chapter === "跋"
                        ? "尾声"
                        : row.chapter === "四 / 跋"
                          ? "第四折 / 尾声"
                          : row.chapter === "序 / 一"
                            ? "序幕 / 第一折"
                            : `第${row.chapter}折`}
                  </span>
                </div>
                <p className="mt-0.5 mb-0 text-[0.86rem] text-[#453f35]">{row.canonical}</p>
                <p className="mt-2 mb-0 text-[0.92rem] text-[#1f4754]">{row.notation}</p>
                <div className="mt-2.5 space-y-1.5 text-[0.81rem]">
                  <span
                    className={`inline-block border px-2 py-0.5 ${
                      isUncountable
                        ? "border-[#1d3e49] bg-[#285360] text-[#faf6ed]"
                        : row.nature.includes("不可计算")
                          ? "border-[#9ab5bc] bg-[#d6e4e2] text-[#1c3e45]"
                          : "border-[#d1c1a3] bg-[#ede4d2] text-[#5c441b]"
                    }`}
                  >
                    {row.nature}
                  </span>
                  <p className="m-0 leading-[1.68] text-[#494339]">{row.theory}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* One-symbol-one-meaning legend */}
        <div className="workbench-paper mt-12">
          <WorkbenchCorners />
          <button
            type="button"
            aria-expanded={legendOpen}
            onClick={() => setLegendOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent px-5 py-4 text-left sm:px-7"
          >
            <div>
              <div className="flex items-center gap-2 text-[0.76rem] font-bold tracking-[0.2em] text-[#7a5820]">
                <span>记号纪律</span>
                <FishtailMark className="text-[#b5a17d]" />
              </div>
              <h3 className="mt-0.5 text-[1.06rem] font-bold text-[#1d1b17]">
                全卷「一字母一义」核对表
              </h3>
            </div>
            <span className="border border-[#c2b398] bg-[#faf6ed] px-2.5 py-1 text-[0.82rem] text-[#5a5245]">
              {legendOpen ? "收起" : "展开"}
            </span>
          </button>

          {legendOpen && (
            <div className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-[#cfc2aa] bg-[#faf6ed] px-5 py-5 text-[0.88rem] sm:grid-cols-2 sm:px-7">
              {SYMBOL_LEGEND.map((item) => (
                <div key={item.name} className="flex items-baseline gap-3 border-b border-[#e4dac7] pb-2.5">
                  <span className="min-w-[4.4rem] shrink-0 text-[0.98rem] font-bold text-[#1f4754]">
                    {item.glyph}
                  </span>
                  <span className="text-[#353129]">
                    <strong className="mr-1.5 text-[#1d1b17]">{item.name}</strong>
                    {item.note}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quiet archival colophon */}
        <footer className="mt-16 border-t border-[#cabda5] pt-8 text-[0.84rem] leading-[1.88] text-[#5e5649]">
          <p className="m-0">
            《无名之雾 · 刻碑记事》为独立创作的数学文学长卷，未摘录或拼合任何既有小说设定与人物。
            卷内数学脉络与证明论节点依次对应维布伦（1908）、根岑（1936）、克莱尼（1938）、巴赫曼（1950）、阿克曼（1951）、斯佩克特（1955）、克鲁斯卡尔（1960）、费弗曼与许特（1964/1965）、哈里森（1968）、霍华德（1972）、布赫霍尔茨（1986）、拉特延与魏尔曼（1993）及拉特延、新井敏康后续序数分析成果。
          </p>
        </footer>
      </div>
    </section>
  );
};
