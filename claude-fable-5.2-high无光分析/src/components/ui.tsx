import type { ReactNode } from "react";
import { SECS, skyCss } from "../meta";

/** 作者原文：仿宋体，「」由样式加。里面的字必须与原文一字不差。 */
export function Q({ children }: { children: ReactNode }) {
  // 原文里自带「」的句子，外面不再套一层，改用细底线标出
  const bare = typeof children === "string" && children.includes("「");
  return <q className={"yw" + (bare ? " bare" : "")}>{children}</q>;
}

/** 把握印：确 / 近 / 猜 / 反 / 疑 */
export function Seal({ k }: { k: "确" | "近" | "猜" | "反" | "疑" }) {
  const label = {
    确: "确：史料可查",
    近: "近：对得上，但不是唯一解",
    猜: "猜：我的推测",
    反: "反：与原型或设定相抵",
    疑: "疑：我判断不了",
  }[k];
  return (
    <span className={"seal seal-" + k} title={label} aria-label={label}>
      {k}
    </span>
  );
}

/** 一节：负责天色数据、无 WebGL 时的底色、账页式的节头 */
export function Section({
  index,
  children,
  className = "",
}: {
  index: number;
  children: ReactNode;
  className?: string;
}) {
  const s = SECS[index];
  const prev = SECS[index - 1];
  const bg = skyCss(s.sky.lum);
  const from = prev ? skyCss(prev.sky.lum) : bg;
  return (
    <section
      id={s.id}
      className={"sec " + className}
      data-lum={s.sky.lum}
      data-lift={s.sky.lift}
      data-glow={s.sky.glow}
      style={{ background: `linear-gradient(to bottom, ${from}, ${bg} 28vh)` }}
    >
      <div className="wrap">
        {index > 0 && (
          <header className="sh">
            <div className="sh-num" aria-hidden="true">
              {s.num}
            </div>
            <div className="sh-main">
              <p className="sh-kicker">
                <span>第{s.num}页</span>
                <span className="sh-sky">天：{s.state}</span>
              </p>
              <h2>{s.title}</h2>
              <p className="sh-gist">{s.gist}</p>
            </div>
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

/** 正文 + 边注。宽屏时边注站在右边，窄屏时跟在段落下面。 */
export function Row({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className={"row" + (note ? " has-note" : "")}>
      <div className="prose">{children}</div>
      {note && <aside className="note">{note}</aside>}
    </div>
  );
}

export function H3({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <h3 className="h3">
      {n && <span className="h3-n">{n}</span>}
      <span>{children}</span>
    </h3>
  );
}
