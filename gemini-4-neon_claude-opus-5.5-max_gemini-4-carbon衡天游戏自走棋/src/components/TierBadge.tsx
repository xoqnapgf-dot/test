import React from 'react';

/**
 * 渲染原始量级定级字符串，并将科学记数法与基数下标规范转换为 <sup>/<sub> 标签
 * （例如 10^44 -> 10<sup>44</sup>，2^ℵ₀ -> 2<sup>ℵ<sub>0</sub></sup>，ℵ₀ -> ℵ<sub>0</sub>）
 */
export const FormattedTier: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  const tokens = text.split(/(2\^ℵ₀|10\^44|ℵ₀)/g);
  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok === '10^44') {
          return (
            <span key={i}>
              10<sup className="text-[0.72em] leading-none">44</sup>
            </span>
          );
        }
        if (tok === '2^ℵ₀') {
          return (
            <span key={i}>
              2
              <sup className="text-[0.75em] leading-none">
                ℵ<sub className="text-[0.75em] leading-none">0</sub>
              </sup>
            </span>
          );
        }
        if (tok === 'ℵ₀') {
          return (
            <span key={i}>
              ℵ<sub className="text-[0.75em] leading-none">0</sub>
            </span>
          );
        }
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      })}
    </span>
  );
};
