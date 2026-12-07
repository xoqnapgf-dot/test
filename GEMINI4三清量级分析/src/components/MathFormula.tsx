import React from 'react';

/**
 * 学术数学公式排印组件（白底墨字·数学衬线体）
 * - 上下标严格使用 HTML <sup> 与 <sub>，不使用 Unicode 上下标字符；
 * - 文本中的 **粗体** 标记转为 <strong>，不会以星号形式露出；
 * - 公式容器允许换行，不产生横向滚动条。
 */
export const M: React.FC<{ children: React.ReactNode; className?: string; block?: boolean }> = ({
  children,
  className = '',
  block = false,
}) => {
  if (block) {
    return (
      <div
        className={`my-3 rounded-sm border border-[#DCD4C4] border-l-[3px] border-l-[#8B3A2B] bg-[#F5F1E7] px-4 py-2.5 text-[15px] leading-relaxed text-[#1A1D20] math-serif [overflow-wrap:anywhere] ${className}`}
      >
        {children}
      </div>
    );
  }
  return (
    <span className={`math-serif text-[0.97em] text-[#181B1E] [overflow-wrap:anywhere] ${className}`}>
      {children}
    </span>
  );
};

export const Sup: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <sup className="text-[0.73em] leading-none ml-[1px] math-serif">{children}</sup>
);

export const Sub: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <sub className="text-[0.73em] leading-none ml-[1px] math-serif">{children}</sub>
);

const BOLD_SPLIT = /(\*\*[^*]+?\*\*)/;
const MATH_SPLIT = /(\[\[MATH:[\s\S]+?\]\])/;

/** 将公式记号（如 X_{a}^{b}、X_a）转换为 sup / sub 节点 */
function tokenizeFormula(expr: string, keyBase: string): React.ReactNode[] {
  const result: React.ReactNode[] = [];
  const tokenRegex =
    /([_^]\{[^}]+\}|[_^][a-zA-Z0-9αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΦΨΩℵℶ#∞+<>=−-]+|[^_^]+)/g;
  let match: RegExpExecArray | null;
  let i = 0;
  while ((match = tokenRegex.exec(expr)) !== null) {
    const token = match[0];
    const k = `${keyBase}-t${i++}`;
    if (token.startsWith('_{') && token.endsWith('}')) {
      result.push(<Sub key={k}>{token.slice(2, -1)}</Sub>);
    } else if (token.startsWith('^{') && token.endsWith('}')) {
      result.push(<Sup key={k}>{token.slice(2, -1)}</Sup>);
    } else if (token.startsWith('_')) {
      result.push(<Sub key={k}>{token.slice(1)}</Sub>);
    } else if (token.startsWith('^')) {
      result.push(<Sup key={k}>{token.slice(1)}</Sup>);
    } else {
      result.push(<React.Fragment key={k}>{token}</React.Fragment>);
    }
  }
  return result;
}

/** 处理一个不含粗体标记的文本段：[[MATH:...]] 记号转公式，其余按需做上下标解析 */
function renderSegment(seg: string, keyBase: string, tokenizeText: boolean): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  seg.split(MATH_SPLIT).forEach((part, i) => {
    const k = `${keyBase}-m${i}`;
    if (part.startsWith('[[MATH:') && part.endsWith(']]')) {
      out.push(<M key={k}>{tokenizeFormula(part.slice(7, -2), k)}</M>);
    } else if (part.length === 0) {
      return;
    } else if (tokenizeText) {
      out.push(...tokenizeFormula(part, k));
    } else {
      out.push(<React.Fragment key={k}>{part}</React.Fragment>);
    }
  });
  return out;
}

function renderRich(text: string, tokenizeText: boolean): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  text.split(BOLD_SPLIT).forEach((part, i) => {
    const k = `r${i}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      nodes.push(
        <strong key={k} className="font-bold text-[#181B1E]">
          {renderSegment(part.slice(2, -2), k, tokenizeText)}
        </strong>
      );
    } else {
      nodes.push(...renderSegment(part, k, tokenizeText));
    }
  });
  return nodes;
}

/**
 * 渲染含 [[MATH:...]] 与 **粗体** 标记的叙述文本（叙述中的普通文字不做上下标改写）
 */
export function renderMathText(text: string): React.ReactNode[] {
  return renderRich(text, false);
}

/**
 * 渲染公式式文本：对全部字符做上下标解析，并支持 **粗体** 与 [[MATH:...]]
 */
export function parseFormulaTokens(expr: string): React.ReactNode[] {
  return renderRich(expr, true);
}
