import { toc } from "../content/paper";

export function TOC({ active, onJump }: { active: string; onJump: (id: string) => void }) {
  const idx = toc.findIndex((t) => t.id === active);
  return (
    <nav aria-label="论文目录" className="no-print">
      <div className="sans mb-5 text-[11px] tracking-[0.34em] text-[var(--vermillion)]">目 录</div>
      <ol className="relative ml-[3px] border-l border-[var(--rule-strong)]">
        {toc.map((t, i) => (
          <li key={t.id} className="py-1">
            <button
              type="button"
              onClick={() => onJump(t.id)}
              aria-current={active === t.id ? "true" : undefined}
              className={`toc-item sans text-[13px] leading-6 tracking-[0.06em] ${i < idx ? "done" : ""}`}
            >
              {t.label}
              <span className="latin block text-[13.5px] italic leading-4 opacity-90">{t.en}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
