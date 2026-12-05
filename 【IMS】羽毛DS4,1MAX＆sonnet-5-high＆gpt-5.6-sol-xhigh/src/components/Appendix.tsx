import { useMemo, useState } from "react";
import { Icon } from "./Icons";
import { Reveal, SectionHead, Stamp, Tag } from "./Primitives";
import { colophon, glossary, meta, references } from "@/data/dossier";
import { cn } from "@/utils/cn";

const revisions = [
  { v: "v01", year: "1946", title: "编目建立", note: "法美联合接收，首次使用“反照率”代号。" },
  { v: "v03", year: "1958", title: "设施转移", note: "样本迁入内利斯 SL-9 前身；照明参数首次成文。" },
  { v: "v05", year: "1962", title: "BEDTIME 后修订", note: "加入主动暗场禁令与“物理遮盖即事故”条款。" },
  { v: "v07", year: "1974", title: "取样禁令", note: "物镜气化事件后，禁止一切破坏性分析。" },
  { v: "v08", year: "1982", title: "材料初报", note: "LLNL 结论“无法归类”；加入微结构图版。" },
  { v: "v10", year: "1991", title: "现址与事件", note: "电梯事件；运输方案废止；现址参数生效。" },
  { v: "v11", year: "2003", title: "阴影积分", note: "2 mm 阴影事件后加入“无影度”与点光源清零。" },
  { v: "v12", year: "2019", title: "DAYLIGHT-4", note: "无影灯改验收；替换全部光度量传感器。" },
  { v: "v13", year: "2023", title: "影像随访", note: "11 人随访结果入档；伦理限制继续有效。" },
  { v: "v14", year: "2026", title: "现行版", note: "合并暴雨事件；重新核对 1944 年复本；保留三处矛盾。" },
];

export function Appendix({
  onExport,
  onPrint,
}: {
  onExport: () => void;
  onPrint: () => void;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({ 反向暗室: true, 白偿: true });
  const informalCount = glossary.filter((item) => !item.formal).length;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return glossary;
    return glossary.filter((g) =>
      `${g.term}${g.en}${g.def}`.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <section className="section content" id="appendix" aria-labelledby="appendix-title">
      <SectionHead
        num="07"
        eyebrow="APPENDIX / METHOD"
        title={
          <span id="appendix-title">
            术语、版本，<br />
            以及一份虚构声明。
          </span>
        }
        sub="这一页不解释异常。它解释我们如何为无法解释的东西命名、存档，以及如何避免让一个漂亮的故事替代证据。"
        aside={`${glossary.length}`}
        asideLabel="GLOSSARY ENTRIES"
      />

      <div className="appendix-grid">
        <Reveal className="glossary-panel">
          <div className="glossary-head">
            <div>
              <span className="mono">07.G / GLOSSARY</span>
              <h3>内部术语</h3>
            </div>
            <div className="glossary-search">
              <Icon name="search" size={14} />
              <label htmlFor="glossary-input" className="sr-only">
                搜索术语
              </label>
              <input
                id="glossary-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索术语、英文名或定义…"
                autoComplete="off"
              />
              {query ? (
                <button type="button" onClick={() => setQuery("")} aria-label="清空搜索">
                  <Icon name="close" size={13} />
                </button>
              ) : null}
            </div>
          </div>
          <div className="glossary-count mono">
            {filtered.length} 条 / 全表 {glossary.length} 条 / 其中 {informalCount} 条为非正式或历史用语
          </div>
          {filtered.length === 0 ? (
            <div className="glossary-empty">
              <span className="mono">NO MATCH</span>
              <p>没有找到这个词。也许它还没有被允许拥有名字。</p>
              <button type="button" className="btn ghost small" onClick={() => setQuery("")}>
                返回全部术语
              </button>
            </div>
          ) : (
            <div className="glossary-list">
              {filtered.map((g) => {
                const isOpen = query ? true : Boolean(open[g.term]);
                return (
                  <div className={cn("glossary-item", isOpen && "is-open")} key={g.term}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen((prev) => ({ ...prev, [g.term]: !prev[g.term] }))}
                    >
                      <span className="gloss-term">{g.term}</span>
                      <span className="gloss-en mono">{g.en}</span>
                      {!g.formal ? <Tag>非正式</Tag> : null}
                      <Icon name="plus" size={13} />
                    </button>
                    <div className="gloss-body" hidden={!isOpen}>
                      <p>{g.def}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Reveal>

        <Reveal className="version-panel" delay={70}>
          <div className="panel-head">
            <b>版本记录 / REVISIONS</b>
            <span>精选 {revisions.length} / 14 次修订</span>
          </div>
          <ol className="version-list">
            {revisions.map((r) => (
              <li key={r.v} className={cn(r.v === "v14" && "is-current")}>
                <span className="mono">{r.v}</span>
                <b>{r.year}</b>
                <div>
                  <span>{r.title}</span>
                  <small>{r.note}</small>
                </div>
              </li>
            ))}
          </ol>
          <div className="version-foot">
            <Stamp small="2026 / 14">现行</Stamp>
            <span className="mono">其余版本因篇幅从略 · 最后核对：{meta.archived}</span>
          </div>
        </Reveal>
      </div>

      <div className="section-minihead" style={{ marginTop: 52 }}>
        <span className="mono">07.M / METHOD & SOURCES</span>
        <h3>编制说明</h3>
        <span className="minihead-line" />
        <span className="mono" style={{ color: "var(--subtle)" }}>
          READ THE COLOPHON
        </span>
      </div>

      <div className="method-grid">
        <Reveal className="method-panel">
          <div className="method-head">
            <Icon name="file" size={16} />
            <span className="mono">真实世界参照 / REALITY ANCHORS</span>
          </div>
          <p>
            下列资料用于校准照度数量级、阿登战役的时间线与内利斯基地的基本事实。它们没有也不会证明本档案中的任何虚构内容。
          </p>
          <ol className="ref-list">
            {references.map((r, i) => (
              <li key={r}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <p>{r}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="colophon-panel" delay={80}>
          <div className="colophon-head">
            <span className="mono">COLOPHON / 虚构声明</span>
            <Tag tone="signal">必读</Tag>
          </div>
          <h3>这是一个虚构作品。</h3>
          <div className="colophon-copy">
            {colophon.map((c) => (
              <p key={c}>{c}</p>
            ))}
          </div>
          <div className="method-facts">
            <div>
              <span className="mono">字体</span>
              <b>自托管中文衬线 / 无衬线 / 等宽子集</b>
            </div>
            <div>
              <span className="mono">图片</span>
              <b>项目内生成与存放，无外链</b>
            </div>
            <div>
              <span className="mono">请求</span>
              <b>0 个第三方资源</b>
            </div>
            <div>
              <span className="mono">离线</span>
              <b>构建后可直接打开</b>
            </div>
          </div>
          <div className="method-actions">
            <button type="button" className="btn ghost small" onClick={onPrint}>
              <Icon name="print" size={13} /> 打印本卷宗
            </button>
            <button type="button" className="btn ghost small" onClick={onExport}>
              <Icon name="download" size={13} /> 导出摘要
            </button>
          </div>
        </Reveal>
      </div>

      <Reveal className="end-band">
        <div className="end-band-mark" aria-hidden="true">
          <span>044</span>
          <i />
        </div>
        <div className="end-band-copy">
          <span className="mono">END OF FILE / 卷宗十四</span>
          <h3>请在明亮处阅读。</h3>
          <p>
            本卷宗第 44、51、57、63 页为空白编号页。原件中同样存在。未删页。
            如果你读到这里，说明灯还亮着。
          </p>
          <div className="end-band-sign">
            <div>
              <span className="mono">JCOA ARCHIVE · SL-9</span>
              <b>值班档案员 / 2026-02-11</b>
            </div>
            <div className="barcode" style={{ width: 124, height: 24 }} aria-hidden="true" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
