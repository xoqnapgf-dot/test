import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ZoomIn, X } from "lucide-react";

/* ---------- 省略标记（IMS 式：保密须说明理由与复核时间） ---------- */
const REASONS: Record<string, string> = {
  人员隐私: "依《手册》必要保密条款 · 人员隐私 · 不设复核期",
  设施安全: "依《手册》必要保密条款 · 设施核心配置 · 复核 2028-04",
  待复核: "尚未通过独立复核的内容暂不列入正式记录 · 复核 2027-10",
  外部协议: "受合作机构协议约束 · 复核时随协议期限",
};
export function Elide({ reason = "人员隐私", bar }: { reason?: keyof typeof REASONS; bar?: boolean }) {
  if (bar) {
    return (
      <span className="redacted" title={REASONS[reason]} aria-label={`已略去：${reason}`}>
        {"\u00A0\u00A0"}
      </span>
    );
  }
  return (
    <span className="elide" title={REASONS[reason]}>
      〔略·{reason}〕
    </span>
  );
}

/* ---------- 章节标题 ---------- */
export function SectionHeading({ index, title, en, access }: { index: string; title: string; en?: string; access?: "L2" | "L3" }) {
  return (
    <div className="mb-7">
      <div className="mb-2 flex flex-wrap items-center gap-2.5">
        <span className="mono text-[10px] tracking-[0.3em] text-[var(--accent)]">§{index}</span>
        {en && <span className="microlabel">{en}</span>}
        {access && (
          <span className={`chip ml-auto py-[3px]! text-[9px]! ${access === "L3" ? "chip-danger" : ""}`}>
            访问级别 {access} / {access === "L3" ? "受限" : "专项"}
          </span>
        )}
      </div>
      <h2 className="m-0 border-b border-[var(--border)] pb-4 text-[24px] font-semibold leading-tight tracking-wide text-[var(--text)]">
        {title}
      </h2>
    </div>
  );
}

/* ---------- 小节 ---------- */
export function SubHead({ code, title }: { code: string; title: string }) {
  return (
    <h3 className="mb-3 mt-11 flex items-baseline gap-3 text-[16px] font-semibold tracking-wide text-[var(--text)]">
      <span className="mono text-[10px] tracking-[0.2em] text-[var(--accent)]">{code}</span>
      {title}
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="my-5 text-[14.5px] leading-[2.1] tracking-[0.015em] text-[var(--body)]">{children}</p>;
}

/* ---------- 记录要素框：研究者注 / 替代解释 / 少数意见 / 安全 ---------- */
type Kind = "note" | "alt" | "minority" | "safety" | "plain";
const KIND: Record<Kind, { label: string; cls: string; lab: string }> = {
  note: { label: "研究者注", cls: "border-[var(--accent-border)] bg-[var(--accent-bg)]", lab: "text-[var(--accent)]" },
  alt: { label: "替代解释", cls: "border-[var(--info-border)] bg-[var(--info-bg)]", lab: "text-[var(--info)]" },
  minority: { label: "少数意见 · 随正式结论保存", cls: "border-dashed border-[var(--border2)] bg-[var(--panel)]", lab: "text-[var(--muted)]" },
  safety: { label: "安全要求", cls: "border-[var(--danger-border)] bg-[var(--danger-bg)]", lab: "text-[var(--danger)]" },
  plain: { label: "", cls: "border-[var(--border2)] bg-[var(--panel)]", lab: "text-[var(--subtle)]" },
};
export function Box({ kind = "note", label, children }: { kind?: Kind; label?: string; children: ReactNode }) {
  const k = KIND[kind];
  const lab = label ?? k.label;
  return (
    <div data-anim className={`my-6 rounded-[4px] border px-5 py-4 ${k.cls}`}>
      {lab && <div className={`mono mb-2 text-[10px] tracking-[0.28em] ${k.lab}`}>{lab}</div>}
      <div className="text-[13.5px] leading-[2] text-[var(--body)]">{children}</div>
    </div>
  );
}

/* ---------- 字段网格 ---------- */
export function Fields({ items, cols = 2 }: { items: { k: string; v: ReactNode }[]; cols?: 2 | 3 | 4 }) {
  const c = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  return (
    <dl data-anim className={`my-6 grid grid-cols-1 gap-px overflow-hidden rounded-[4px] border border-[var(--border)] bg-[var(--border)] ${c}`}>
      {items.map((it) => (
        <div key={it.k} className="bg-[var(--panel)] px-4 py-3.5">
          <dt className="microlabel mb-1.5">{it.k}</dt>
          <dd className="m-0 text-[13px] leading-relaxed text-[var(--text)]">{it.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- 图版（IMS 要求附采集条件与处理说明） ---------- */
export function Figure({ src, alt, code, caption, cond, maxH }: { src: string; alt: string; code: string; caption: ReactNode; cond: string; maxH?: number }) {
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <figure data-anim className="doc-figure my-7 mx-0">
        <button
          type="button"
          className="relative block w-full cursor-zoom-in overflow-hidden text-left"
          onClick={() => { setZoomed(false); setOpen(true); }}
          aria-label={`放大查看 ${code}`}
        >
          <img src={src} alt={alt} loading="lazy" className="transition-transform duration-700 hover:scale-[1.015]" style={maxH ? { maxHeight: maxH, objectFit: "cover" } : undefined} />
          <span className="chip absolute left-3 top-3 border-[rgba(255,255,255,0.18)]! bg-[rgba(8,8,10,0.72)]! text-[#d9d6ca]! backdrop-blur-sm">{code}</span>
          <span className="fig-zoom-hint"><ZoomIn size={11} /> 放大查看</span>
        </button>
        <figcaption>
          <div>{caption}</div>
          <div className="mono mt-1.5 text-[9.5px] tracking-[0.08em] text-[var(--subtle)]">采集条件与处理：{cond}</div>
        </figcaption>
      </figure>
      {open && createPortal(
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${code} 放大视图`} onClick={() => setOpen(false)}>
          <div className="flex w-full max-w-[94vw] items-center justify-between" onClick={(e) => e.stopPropagation()}>
            <span className="mono text-[10px] tracking-[0.25em] text-[#d9d6ca]">{code} · 原始档案影像</span>
            <button onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-[3px] border border-[rgba(255,255,255,0.2)] px-3 py-1.5 text-[#d9d6ca] transition-colors hover:border-[rgba(255,255,255,0.5)]" aria-label="关闭放大视图">
              <X size={13} /><span className="mono text-[9px] tracking-[0.2em]">关闭 ESC</span>
            </button>
          </div>
          <img
            src={src}
            alt={alt}
            className={zoomed ? "zoomed" : ""}
            onClick={(e) => { e.stopPropagation(); setZoomed((z) => !z); }}
          />
          <div className="mono max-w-[720px] text-center text-[10px] leading-[1.9] tracking-[0.06em] text-[rgba(217,214,202,0.75)]" onClick={(e) => e.stopPropagation()}>
            {cond} · 点击图片切换 ×1.8 细节查看
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

/* ---------- 引文（区分原文 / 译文 / 研究者注释） ---------- */
export function Quote({ children, source, kind = "原文" }: { children: ReactNode; source?: ReactNode; kind?: "原文" | "译文" | "誊录" }) {
  return (
    <blockquote data-anim className="doc-quote my-7 mx-0 rounded-r-[4px]">
      <div className="mono mb-2 text-[9px] tracking-[0.25em] text-[var(--subtle)]">{kind}</div>
      <div>{children}</div>
      {source && <footer className="mono mt-3 text-[10.5px] tracking-[0.1em] text-[var(--subtle)]">—— {source}</footer>}
    </blockquote>
  );
}

/* ---------- 节尾 ---------- */
export function DocEnd({ id }: { id: string }) {
  return (
    <div className="mt-16 flex items-center gap-4 border-t border-[var(--border)] pt-5">
      <span className="microlabel">{id} · 本节终</span>
      <span className="h-px flex-1 bg-[var(--border)]" />
      <span className="microlabel">离线副本不自动获得更新</span>
    </div>
  );
}

/* ---------- 表格 ---------- */
export function Table({ head, rows, hl }: { head: string[]; rows: ReactNode[][]; hl?: (i: number) => boolean }) {
  return (
    <div data-anim className="my-6 overflow-x-auto rounded-[4px] border border-[var(--border)]">
      <table className="doc-table">
        <thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={hl?.(i) ? "bg-[var(--danger-bg)]" : ""}>
              {r.map((c, j) => <td key={j}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
