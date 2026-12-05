import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Icon } from "./Icons";
import {
  documents,
  glossary,
  incidents,
  navItems,
  people,
  timeline,
  type DossierDoc,
} from "@/data/dossier";
import { formatLux, type LightReadout } from "@/lib/light";
import { cn } from "@/utils/cn";

type SearchItem = {
  key: string;
  group: string;
  title: string;
  sub: string;
  snippet: string;
  action: () => void;
};

function keepFocusInside(event: ReactKeyboardEvent<HTMLElement>, root: HTMLElement | null) {
  if (event.key !== "Tab" || !root) return;
  const focusable = Array.from(
    root.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hasAttribute("hidden") && el.getClientRects().length > 0);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

const sectionBlurbs: Record<string, { sub: string; snippet: string }> = {
  overview: { sub: "ABSTRACT", snippet: "先把灯打开，再谈它是什么。编目摘要、三条红线、风险台账与阅读须知。" },
  containment: { sub: "CONTAINMENT", snippet: "反向暗室、SL-9 纵剖面、三路供电、MK-IV 防护、光照控制台与撤离程序。" },
  anomaly: { sub: "BEHAVIOUR", snippet: "白偿、影债、1976 年的静默、三种竞争模型、目击者转写与神经影像随访。" },
  materials: { sub: "MATERIALS", snippet: "阿登回收、转运链、SEM 微结构、测量表、元素构成与三处未解矛盾。" },
  records: { sub: "RECORDS", snippet: "八十二年时间线、九起事故、全卷 20 份附件中 7 份已数字化为可调阅副本。" },
  people: { sub: "CUSTODY", snippet: "值守人员、累计暴露台账、轮值原则与保留的空缺岗位。" },
  appendix: { sub: "APPENDIX", snippet: "术语表、版本记录、真实世界参照、虚构声明与编制说明。" },
};

export function SearchOverlay({
  open,
  onClose,
  onNavigate,
  onOpenDoc,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
  onOpenDoc: (doc: DossierDoc) => void;
}) {
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setQ("");
    setCursor(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 80);
    return () => {
      window.clearTimeout(t);
      returnFocusRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  const items: SearchItem[] = useMemo(() => {
    const sections: SearchItem[] = navItems.map((n) => ({
      key: `sec-${n.id}`,
      group: "章节",
      title: `${n.num} · ${n.label}`,
      sub: n.en,
      snippet: sectionBlurbs[n.id]?.snippet ?? n.en,
      action: () => onNavigate(n.id),
    }));
    const docs: SearchItem[] = documents.map((d) => ({
      key: d.id,
      group: "文件",
      title: d.title,
      sub: `${d.no} · ${d.date} · ${d.kind}`,
      snippet: d.summary,
      action: () => onOpenDoc(d),
    }));
    const terms: SearchItem[] = glossary.map((g) => ({
      key: `g-${g.term}`,
      group: "术语",
      title: g.term,
      sub: g.en,
      snippet: g.def,
      action: () => onNavigate("appendix"),
    }));
    const incs: SearchItem[] = incidents.map((i) => ({
      key: i.id,
      group: "事故",
      title: i.title,
      sub: `${i.date} · ${i.grade}`,
      snippet: i.summary,
      action: () => onNavigate("records"),
    }));
    const tls: SearchItem[] = timeline.map((t, i) => ({
      key: `tl-${i}`,
      group: "时间线",
      title: `${t.year} · ${t.title}`,
      sub: `${t.date} · ${t.cat}`,
      snippet: t.text,
      action: () => onNavigate("records"),
    }));
    const team: SearchItem[] = people.map((p) => ({
      key: p.id,
      group: "人员",
      title: `${p.name} / ${p.role}`,
      sub: `${p.id} · ${p.tenure}`,
      snippet: p.quote,
      action: () => onNavigate("people"),
    }));
    return [...sections, ...docs, ...terms, ...incs, ...tls, ...team];
  }, [onNavigate, onOpenDoc]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items.filter((i) => i.group === "章节");
    return items
      .filter((i) => `${i.group}${i.title}${i.sub}${i.snippet}`.toLowerCase().includes(needle))
      .slice(0, 16);
  }, [items, q]);

  useEffect(() => {
    setCursor((c) => (results.length ? Math.min(c, results.length - 1) : 0));
  }, [results]);

  useEffect(() => {
    if (!open || !results[cursor]) return;
    document.getElementById(`sr-${results[cursor].key}`)?.scrollIntoView({ block: "nearest" });
  }, [cursor, open, results]);

  if (!open) return null;

  const run = (item: SearchItem) => {
    onClose();
    window.setTimeout(() => item.action(), 40);
  };

  return (
    <div className="search-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="search-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        ref={dialogRef}
        onKeyDown={(event) => keepFocusInside(event, dialogRef.current)}
      >
        <div className="search-top">
          <span className="mono" id="search-title">
            JCOA / ARCHIVE SEARCH
          </span>
          <button type="button" className="icon-btn" onClick={onClose} ref={closeRef} aria-label="关闭搜索">
            <Icon name="close" size={16} />
          </button>
        </div>
        <div className="search-inputrow">
          <Icon name="search" size={17} />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setCursor((c) => Math.min(c + 1, results.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setCursor((c) => Math.max(c - 1, 0));
              } else if (e.key === "Enter" && results[cursor]) {
                e.preventDefault();
                run(results[cursor]);
              } else if (e.key === "Escape") {
                onClose();
              }
            }}
            aria-controls="search-result-list"
            aria-activedescendant={results[cursor] ? `sr-${results[cursor].key}` : undefined}
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            placeholder="搜索项目、术语、文件、事故或人员…"
            aria-label="搜索档案"
            autoComplete="off"
          />
          <kbd className="mono">↕</kbd>
          <kbd className="mono">ESC</kbd>
        </div>
        <div className="search-meta mono">
          <span>{q ? `${results.length} 条结果` : "快速章节"}</span>
          <span>{q ? "Enter 打开当前项" : "试试：白偿 / 1976 / 电梯 / MK-IV"}</span>
        </div>
        <div className="search-results">
          {results.length === 0 ? (
            <div className="search-empty">
              <span className="mono">NO RESULT</span>
              <p>档案里没有这个条目。也许它被删掉了；也许它还没有发生。</p>
              <button
                type="button"
                className="btn ghost small"
                onClick={() => {
                  setQ("");
                  inputRef.current?.focus();
                }}
              >
                清空并返回章节
              </button>
            </div>
          ) : (
            <ul id="search-result-list" role="listbox" aria-label="搜索结果">
              {results.map((r, i) => (
                <li key={r.key} role="option" aria-selected={i === cursor} id={`sr-${r.key}`}>
                  <button
                    type="button"
                    onClick={() => run(r)}
                    onMouseEnter={() => setCursor(i)}
                    onFocus={() => setCursor(i)}
                    className={i === cursor ? "is-cursor" : undefined}
                  >
                    <span className="sr-group mono">{r.group}</span>
                    <span className="sr-body">
                      <span className="sr-title">
                        {r.title}
                        <em className="mono">{r.sub}</em>
                      </span>
                      <span className="sr-snippet">{r.snippet}</span>
                    </span>
                    <Icon name="right" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="search-foot mono">
          <span>↑↓ 浏览</span>
          <span>ENTER 打开</span>
          <span>ESC 关闭</span>
          <span>JCOA-044 / REV.14</span>
        </div>
      </div>
    </div>
  );
}

export function DocumentReader({
  doc,
  onClose,
  onPrev,
  onNext,
}: {
  doc: DossierDoc;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => returnFocusRef.current?.focus({ preventScroll: true });
  }, [doc.id]);

  return (
    <div className="doc-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <article
        className="doc-reader"
        role="dialog"
        aria-modal="true"
        aria-labelledby="doc-title"
        ref={dialogRef}
        onKeyDown={(event) => keepFocusInside(event, dialogRef.current)}
      >
        <div className="doc-reader-head">
          <div className="doc-reader-meta mono">
            <span>{doc.no}</span>
            <span>{doc.date}</span>
            <span>{doc.kind}</span>
            <span className="dr-class">{doc.classification}</span>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} ref={closeRef} aria-label="关闭文件">
            <Icon name="close" size={17} />
          </button>
        </div>

        <div className="doc-reader-scroll">
          <div className="doc-reader-titleblock">
            <span className="mono">{doc.en}</span>
            <h2 id="doc-title">{doc.title}</h2>
            <p className="doc-reader-summary">{doc.summary}</p>
            <div className="doc-reader-facts">
              <div>
                <span className="mono">来源</span>
                <b>{doc.source}</b>
              </div>
              <div>
                <span className="mono">页数</span>
                <b>{doc.pages}</b>
              </div>
              <div>
                <span className="mono">脱敏</span>
                <b>{doc.redactions} 处</b>
              </div>
            </div>
          </div>

          <div className="doc-paper">
            <div className="doc-paper-top mono">
              <span>JCOA-044 / READABLE COPY</span>
              <span>{doc.date}</span>
            </div>
            {doc.body.map((b, i) => (
              <div className={cn("doc-block", b.note && "is-note")} key={i}>
                {b.h ? <h3>{b.h}</h3> : null}
                {b.p ? <p>{b.p}</p> : null}
                {b.note ? (
                  <div className="doc-margin-note">
                    <span className="mono">边注</span>
                    <p>{b.note}</p>
                  </div>
                ) : null}
              </div>
            ))}
            <div className="doc-paper-bottom">
              <div className="doc-redact-row">
                <span className="mono">脱敏处</span>
                {Array.from({ length: doc.redactions || 1 }).map((_, i) => (
                  <i key={i} aria-hidden="true" />
                ))}
                <span className="mono">{doc.redactions ? "已按保管级遮盖" : "无脱敏"}</span>
              </div>
              <div className="doc-signature mono">
                <span>JCOA / ARCHIVE COPY</span>
                <span>不得作为现实证据引用</span>
              </div>
            </div>
          </div>
        </div>

        <div className="doc-reader-foot">
          <button type="button" className="btn ghost small" onClick={onPrev}>
            <Icon name="right" size={12} style={{ transform: "rotate(180deg)" }} /> 上一份
          </button>
          <span className="mono doc-foot-center">
            {doc.no} / 电子阅读副本
          </span>
          <div className="doc-foot-right">
            <button type="button" className="btn ghost small" onClick={onNext}>
              下一份 <Icon name="right" size={12} />
            </button>
            <button type="button" className="btn small" onClick={onClose}>
              关闭
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}

export function BloomOverlay({
  open,
  source,
  radius,
  light,
  onClose,
  onRestore,
}: {
  open: boolean;
  source: "dark" | "shadow";
  radius: number;
  light: LightReadout;
  onClose: () => void;
  onRestore: () => void;
}) {
  const [left, setLeft] = useState(9);
  const primaryRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    setLeft(9);
    primaryRef.current?.focus();
    const t = window.setInterval(() => {
      setLeft((v) => {
        if (v <= 0.1) {
          window.clearInterval(t);
          onClose();
          return 0;
        }
        return Math.round((v - 0.1) * 10) / 10;
      });
    }, 100);
    return () => {
      window.clearInterval(t);
      returnFocusRef.current?.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="bloom-overlay" role="alertdialog" aria-modal="true" aria-labelledby="bloom-title" aria-describedby="bloom-desc">
      <div className="bloom-veil" aria-hidden="true" />
      <div className="bloom-rings" aria-hidden="true">
        <i />
        <i />
        <i />
        <span />
      </div>
      <div
        className="bloom-card"
        ref={dialogRef}
        onKeyDown={(event) => keepFocusInside(event, dialogRef.current)}
      >
        <div className="bloom-top mono">
          <span>JCOA-044 / SIMULATED EVENT</span>
          <span>NO. 044-{source === "dark" ? "D" : "S"}</span>
        </div>
        <div className="bloom-eyebrow mono">
          <i />
          {source === "dark" ? "ILLUMINANCE BELOW THRESHOLD" : "SHADOW INTEGRAL EXCEEDED"}
        </div>
        <h2 id="bloom-title">白偿</h2>
        <div className="bloom-en">WHITE REPAYMENT</div>
        <p id="bloom-desc" className="bloom-desc">
          {source === "dark"
            ? "模拟照度已低于 10 lx。在本作品的设定中，项目将周围的暗域替换为一种无方向的白色介质。"
            : "模拟检测到一个可计阴影体积。即使平均照度充足，局部暗域仍被判定为触发条件。"}
        </p>
        <div className="bloom-stats">
          <div>
            <span className="mono">当前照度</span>
            <b>{formatLux(light.lux)} lx</b>
          </div>
          <div>
            <span className="mono">{source === "shadow" ? "局部估算半径" : "估算半径"}</span>
            <b>{radius} m</b>
          </div>
          <div>
            <span className="mono">状态</span>
            <b>激活</b>
          </div>
        </div>
        <div className="bloom-actions">
          <button type="button" className="btn signal" onClick={onRestore} ref={primaryRef}>
            <Icon name="sun" size={13} /> 恢复照明
          </button>
          <button type="button" className="btn ghost" onClick={onClose}>
            关闭模拟
          </button>
        </div>
        <div className="bloom-auto">
          <div className="bloom-progress">
            <i style={{ width: `${(left / 9) * 100}%` }} />
          </div>
          <span className="mono">{left.toFixed(1)} s · 此模拟不会改变真实环境</span>
        </div>
        <div className="bloom-note mono">
          进入人员应保持镜具佩戴，不要寻找光源，不要奔跑，不要用身体遮挡。见 02 / 撤离程序。
        </div>
      </div>
    </div>
  );
}
