import { Fragment } from "react";
import { Cite } from "./Cite";

/** 解析 [[key]] / [[key|y]] / [[a;b]] 引注与 **强调** 标记 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((s, i) => {
        if (s.startsWith("[[")) {
          const inner = s.slice(2, -2);
          const [ks, flag] = inner.split("|");
          return <Cite key={i} keys={ks.split(";")} yearOnly={flag === "y"} />;
        }
        if (s.startsWith("**")) return <strong key={i}>{s.slice(2, -2)}</strong>;
        return <Fragment key={i}>{s}</Fragment>;
      })}
    </>
  );
}
