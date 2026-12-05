import { Fragment } from "react";
import type { Block, Node } from "../content/model";
import { Blocks } from "../components/Blocks";

/**
 * 附注「侵犯行为的溯源分析模板」— the three consecutive tests drawn as a flow.
 * Every list item of the original is rendered verbatim inside its gate.
 */
export function Gates({ gates, pass }: { gates: Node[]; pass?: boolean }) {
  return (
    <div className="gates col-break">
      <div className="start">{pass ? "被分析行为 · 逐关检验" : "被质疑的行为 · 进入检验"}</div>
      <div className="flow">
        {gates.map((g, i) => {
          const m = g.text.match(/^(第[一二三]关)[：:]\s*(.*)$/);
          return (
            <Fragment key={g.id}>
              <section id={g.id} className={"gate" + (pass ? " pass" : "")}>
                <div className="gh">
                  <span className="n">{m ? m[1] : ""}</span>
                  <span className="t">{m ? m[2] : g.text}</span>
                  {pass && <span className="stamp">通过</span>}
                </div>
                <div className="gb prose">
                  <Blocks blocks={g.children.filter((c): c is Block => !("id" in c))} />
                </div>
                {!pass && (
                  <div className="gf">
                    <span className="y">是{i < 2 ? ` · 第${["二", "三"][i]}关` : " · 判定为侵犯"}</span>
                    <span className="n">否</span>
                  </div>
                )}
              </section>
              {i < gates.length - 1 && <div className="conn">{pass ? "通过 · 下一关" : "是 · 下一关"}</div>}
            </Fragment>
          );
        })}
      </div>
      {!pass && (
        <div className="end">
          <div className="in">
            <span className="k">三关皆“是”</span>
            <span>最终被判定为法理意义上的“侵犯”</span>
          </div>
          <div>
            <span className="k">任一关“否”</span>
            <span>不构成侵犯：第一关出 → 非侵犯性社会的强大解决方案；第二关出 → 合法的自卫行为；第三关出 → 经同意的行为</span>
          </div>
        </div>
      )}
    </div>
  );
}
