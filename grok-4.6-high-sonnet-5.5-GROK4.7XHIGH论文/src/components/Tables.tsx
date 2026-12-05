import { analysisTable, compare, propositions } from "../content/paper";
import { Figure } from "./Figure";

export function TableCompare() {
  return (
    <Figure
      no="表 1"
      title="四格比较：判准、前提与反馈结构"
      en="A four-cell comparison of criteria, premises and feedback"
      note="比较在盲目与理性两层之内分别进行：每一层内，爱国主义一侧的认知效率低于个人主义一侧。"
    >
      <div className="scroll-x -mx-2 overflow-x-auto px-2">
        <table className="booktabs min-w-[660px]">
          <thead>
            <tr>
              <th rowSpan={2} className="border-b border-[var(--ink)] text-left align-bottom">
                比较维度
              </th>
              <th colSpan={2} className="border-b border-[var(--rule-strong)] text-center">
                盲目层
              </th>
              <th colSpan={2} className="border-b border-[var(--rule-strong)] text-center">
                理性层
              </th>
            </tr>
            <tr>
              {compare.headers.slice(1).map((h, i) => (
                <th
                  key={h}
                  className={`text-left ${i === 3 ? "text-[var(--blue)]" : ""} ${
                    i === 0 || i === 2 ? "text-[var(--vermillion)]" : ""
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.rows.map((row) => (
              <tr key={row[0]}>
                <td className="font-semibold tracking-[0.06em] whitespace-nowrap">{row[0]}</td>
                {row.slice(1).map((c, i) => (
                  <td key={i} className="text-[var(--ink-soft)]">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="font-semibold tracking-[0.06em] whitespace-nowrap">认知效率（层内）</td>
              {compare.pairs[0].map((c, i) => (
                <td
                  key={i}
                  className={`font-semibold ${i % 2 === 0 ? "text-[var(--vermillion)]" : "text-[var(--blue)]"}`}
                >
                  {c}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="sans mt-2 text-center text-[11px] tracking-[0.2em] text-[var(--ink-faint)] sm:hidden">
        ← 左右滑动查看完整表格 →
      </div>
    </Figure>
  );
}

export function TableAnalysis() {
  return (
    <Figure
      no="表 2"
      title="分析结构：四层研究设计"
      en="Analytical layers and their theoretical resources"
    >
      <div className="scroll-x -mx-2 overflow-x-auto px-2">
        <table className="booktabs min-w-[600px]">
          <thead>
            <tr>
              {analysisTable.headers.map((h) => (
                <th key={h} className="text-left">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {analysisTable.rows.map((row) => (
              <tr key={row[0]}>
                <td className="font-semibold tracking-[0.06em] whitespace-nowrap">{row[0]}</td>
                <td className="text-[var(--ink-soft)]">{row[1]}</td>
                <td className="text-[var(--ink-soft)]">{row[2]}</td>
                <td className="text-[var(--vermillion)]">{row[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sans mt-2 text-center text-[11px] tracking-[0.2em] text-[var(--ink-faint)] sm:hidden">
        ← 左右滑动查看完整表格 →
      </div>
    </Figure>
  );
}

export function Equation() {
  return (
    <div className="my-8">
      <div className="flex items-center justify-between gap-4 px-2 sm:px-10">
        <span className="w-8" aria-hidden="true" />
        <div className="latin text-[1.5rem] italic tracking-wide sm:text-[1.9rem]">
          E = f ( A<sup className="text-[0.6em] not-italic">−</sup>, S
          <sup className="text-[0.6em] not-italic">−</sup>, G
          <sup className="text-[0.6em] not-italic">−</sup>, R
          <sup className="text-[0.6em] not-italic">+</sup> )
        </div>
        <span className="latin w-8 text-right text-[15px] text-[var(--ink-faint)]">(1)</span>
      </div>
      <div className="sans mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[12px] tracking-[0.1em] text-[var(--ink-faint)]">
        <span>E　认知效率</span>
        <span>A　情感强度</span>
        <span>S　神圣化程度</span>
        <span>G　群体闭合度</span>
        <span>R　前提可修正性</span>
      </div>
    </div>
  );
}

export function Propositions() {
  return (
    <div className="my-8 border border-[var(--rule)] bg-[var(--card)] px-5 py-5 sm:px-8">
      <div className="sans mb-3 text-[12px] tracking-[0.28em] text-[var(--vermillion)]">
        核心命题
      </div>
      <ol className="space-y-2">
        {propositions.map((p, i) => (
          <li key={p} className="flex gap-4 text-[0.98rem] leading-8 tracking-[0.03em]">
            <span className="latin shrink-0 text-[17px] italic text-[var(--gold)]">H{i + 1}</span>
            <span>{p}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
