import React, { useMemo } from "react";
import katex from "katex";

interface MathTexProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export const MathTex: React.FC<MathTexProps> = React.memo(
  ({ tex, display = false, className = "" }) => {
    const html = useMemo(() => {
      try {
        return katex.renderToString(tex, {
          displayMode: display,
          throwOnError: false,
          strict: false,
          trust: true,
        });
      } catch {
        return tex;
      }
    }, [tex, display]);

    if (display) {
      return (
        <div
          className={`overflow-x-auto max-w-full ${className}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }

    return (
      <span
        className={`inline-block align-baseline ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
);

MathTex.displayName = "MathTex";

interface RichMathProps {
  text: string;
  className?: string;
}

/**
 * Renders prose seamlessly mixing $$display$$ math, $inline$ math, and **strong** emphasis.
 */
export const RichMath: React.FC<RichMathProps> = React.memo(
  ({ text, className = "" }) => {
    const tokens = useMemo(() => {
      const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\*\*[^*]+?\*\*|`[^`\n]+?`|\*[^*\n]+?\*)/g;
      const parts: Array<{
        type: "text" | "display" | "inline" | "bold" | "code" | "italic";
        value: string;
      }> = [];
      let lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          parts.push({ type: "text", value: text.slice(lastIndex, match.index) });
        }
        const raw = match[0];
        if (raw.startsWith("$$") && raw.endsWith("$$")) {
          parts.push({ type: "display", value: raw.slice(2, -2).trim() });
        } else if (raw.startsWith("$") && raw.endsWith("$")) {
          parts.push({ type: "inline", value: raw.slice(1, -1) });
        } else if (raw.startsWith("**") && raw.endsWith("**")) {
          parts.push({ type: "bold", value: raw.slice(2, -2) });
        } else if (raw.startsWith("`") && raw.endsWith("`")) {
          parts.push({ type: "code", value: raw.slice(1, -1) });
        } else if (raw.startsWith("*") && raw.endsWith("*")) {
          parts.push({ type: "italic", value: raw.slice(1, -1) });
        }
        lastIndex = regex.lastIndex;
      }

      if (lastIndex < text.length) {
        parts.push({ type: "text", value: text.slice(lastIndex) });
      }
      return parts;
    }, [text]);

    return (
      <span className={className}>
        {tokens.map((tok, i) => {
          if (tok.type === "display") {
            return <MathTex key={i} tex={tok.value} display className="my-2.5" />;
          }
          if (tok.type === "inline") {
            return <MathTex key={i} tex={tok.value} className="mx-[0.06em]" />;
          }
          if (tok.type === "bold") {
            return (
              <strong
                key={i}
                className="font-semibold"
                style={{ color: "var(--ink-primary)" }}
              >
                <RichMath text={tok.value} />
              </strong>
            );
          }
          if (tok.type === "code") {
            return (
              <code
                key={i}
                className="font-mono-code text-[0.88em] px-1 py-[0.05em] rounded mx-[0.08em]"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  border: "1px solid var(--rule)",
                  color: "var(--ink-primary)",
                }}
              >
                {tok.value}
              </code>
            );
          }
          if (tok.type === "italic") {
            return (
              <em key={i} className="italic">
                <RichMath text={tok.value} />
              </em>
            );
          }
          const lines = tok.value.split(/<br\s*\/?>|\n/);
          if (lines.length === 1) {
            return <React.Fragment key={i}>{tok.value}</React.Fragment>;
          }
          return (
            <React.Fragment key={i}>
              {lines.map((line, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
            </React.Fragment>
          );
        })}
      </span>
    );
  }
);

RichMath.displayName = "RichMath";
