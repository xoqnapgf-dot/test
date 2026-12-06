import React from 'react';

interface RichTextProps {
  text: string;
}

/**
 * Safely renders inline **bold** and `code` stamp markers inside story prose.
 */
export const RichText: React.FC<RichTextProps> = ({ text }) => {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {tokens.map((tok, i) => {
        if (tok.startsWith('**') && tok.endsWith('**')) {
          return (
            <strong
              key={i}
              className="font-bold tracking-wide"
              style={{ color: 'var(--ink-primary)' }}
            >
              {tok.slice(2, -2)}
            </strong>
          );
        }
        if (tok.startsWith('`') && tok.endsWith('`')) {
          return (
            <span
              key={i}
              className="font-mono-code inline-block px-1.5 py-0.5 mx-0.5 text-[0.86em] font-bold tracking-wider border align-baseline"
              style={{
                borderColor: 'var(--vermilion)',
                color: 'var(--vermilion)',
                backgroundColor: 'rgba(181, 38, 30, 0.08)',
              }}
            >
              {tok.slice(1, -1)}
            </span>
          );
        }
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      })}
    </>
  );
};
