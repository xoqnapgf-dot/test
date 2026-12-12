import React from 'react';

/**
 * 将位格字符串中的科学记数法与基数上下标转为规范 HTML <sup>/<sub> 标签，
 * 避免 Unicode 上下标字符在中文混排中造成字距错乱。
 */
export const TierText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const parts: React.ReactNode[] = [];
  const pattern = /(2\^ℵ₀|10\^\d+|ℵ₀)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(<React.Fragment key={key++}>{text.slice(lastIdx, match.index)}</React.Fragment>);
    }
    const tok = match[0];
    if (tok === '2^ℵ₀') {
      parts.push(
        <span key={key++} className="inline-flex items-baseline whitespace-nowrap">
          2<sup className="text-[0.72em] leading-none ml-[1px]">ℵ<sub className="text-[0.75em] leading-none">0</sub></sup>
        </span>,
      );
    } else if (tok === 'ℵ₀') {
      parts.push(
        <span key={key++} className="inline-flex items-baseline whitespace-nowrap">
          ℵ<sub className="text-[0.72em] leading-none ml-[1px]">0</sub>
        </span>,
      );
    } else if (tok.startsWith('10^')) {
      const exp = tok.slice(3);
      parts.push(
        <span key={key++} className="inline-flex items-baseline whitespace-nowrap">
          10<sup className="text-[0.72em] leading-none ml-[1px]">{exp}</sup>
        </span>,
      );
    }
    lastIdx = match.index + tok.length;
  }

  if (lastIdx < text.length) {
    parts.push(<React.Fragment key={key++}>{text.slice(lastIdx)}</React.Fragment>);
  }

  return <span className={className}>{parts}</span>;
};
