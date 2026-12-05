import { useEffect, useState } from "react";
import { Assumptions, Conflicts, Labels, Refs, SelfCheck } from "./content/back";
import { Anchors, Hero, Numbers, SUMMARY, Summary } from "./content/front";
import { Q1, Q2, Q3, Q4 } from "./content/q1q4";
import { Q5, Q6, Q7, Q8 } from "./content/q5q8";
import { cn } from "./utils/cn";

const toc: { id: string; no: string; label: string; sub?: boolean }[] = [
  { id: "summary", no: "01", label: "结论摘要" },
  { id: "numbers", no: "02", label: "关键数字表" },
  { id: "anchors", no: "03", label: "锚点复核" },
  { id: "q1", no: "Q1", label: "力大砖飞成立吗" },
  { id: "q2", no: "Q2", label: "多少钱、多大" },
  { id: "q3", no: "Q3", label: "自迭代闭环" },
  { id: "q4", no: "Q4", label: "技术边界三层" },
  { id: "q5", no: "Q5", label: "完整初始体" },
  { id: "q6", no: "Q6", label: "100M 上下文" },
  { id: "q7", no: "Q7", label: "输出速度" },
  { id: "q8", no: "Q8", label: "人格与指令" },
  { id: "assumptions", no: "04", label: "假设与敏感性" },
  { id: "calc", no: "", label: "重算器", sub: true },
  { id: "conflicts", no: "05", label: "冲突值清单" },
  { id: "labels", no: "06", label: "事实 / 推演 / 假设" },
  { id: "selfcheck", no: "07", label: "自检" },
  { id: "refs", no: "08", label: "参考资料" },
];

function useActive() {
  const [active, setActive] = useState("summary");
  useEffect(() => {
    const els = toc.map((t) => document.getElementById(t.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-12% 0px -78% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return active;
}

function TocList({ active, onPick }: { active: string; onPick?: () => void }) {
  return (
    <ol className="text-[0.88rem]">
      {toc.map((t) => {
        const on = active === t.id;
        return (
          <li key={t.id}>
            <a
              href={`#${t.id}`}
              onClick={onPick}
              aria-current={on ? "location" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 border-l-2 py-1.5 pr-2 leading-snug transition-colors lg:min-h-0 lg:py-[0.36rem]",
                t.sub ? "pl-9" : "pl-3",
                on ? "border-accent font-medium text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {t.no ? <span className={cn("num w-6 shrink-0 text-[0.72rem]", on ? "text-accent" : "text-muted")}>{t.no}</span> : null}
              <span>{t.label}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function App() {
  const active = useActive();
  const [open, setOpen] = useState(false);
  const current = toc.find((t) => t.id === active);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <a href="#summary" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">
        跳到正文
      </a>

      {/* 手机顶栏 */}
      <div className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-5 sm:px-8">
          <div className="min-w-0 truncate text-[0.85rem]">
            <span className="font-serif font-black">力大砖飞</span>
            {current ? <span className="ml-2 text-muted">{current.no ? `${current.no} · ` : ""}{current.label}</span> : null}
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="toc-panel"
            className="-mr-2 flex min-h-12 shrink-0 items-center gap-2 px-2 text-[0.88rem] font-medium"
          >
            <span aria-hidden="true" className="flex w-4 flex-col gap-[3px]">
              <span className={cn("h-px bg-ink transition-transform", open && "translate-y-[4px] rotate-45")} />
              <span className={cn("h-px bg-ink transition-opacity", open && "opacity-0")} />
              <span className={cn("h-px bg-ink transition-transform", open && "-translate-y-[4px] -rotate-45")} />
            </span>
            目录
          </button>
        </div>
        {open ? (
          <nav id="toc-panel" aria-label="目录" className="max-h-[72vh] overflow-y-auto border-t border-line bg-paper px-5 py-2 sm:px-8">
            <TocList active={active} onPick={() => setOpen(false)} />
          </nav>
        ) : null}
      </div>

      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-14 lg:px-10">
        <aside className="hidden lg:block">
          <nav aria-label="目录" className="sticky top-0 max-h-screen overflow-y-auto py-12">
            <div className="mb-5 pl-3">
              <div className="font-serif text-[1.05rem] font-black">力大砖飞</div>
              <div className="num mt-0.5 text-[0.7rem] tracking-[0.12em] text-muted">研究备忘 · 2026-11</div>
            </div>
            <TocList active={active} />
          </nav>
        </aside>

        <main className="min-w-0 pb-16">
          <Hero />
          <Summary />
          <Numbers />
          <Anchors />
          <Q1 />
          <Q2 />
          <Q3 />
          <Q4 />
          <Q5 />
          <Q6 />
          <Q7 />
          <Q8 />
          <Assumptions />
          <Conflicts />
          <Labels />
          <SelfCheck summaryLen={[...SUMMARY].length} />
          <Refs />
          <footer className="mt-4 border-t border-line pt-6 text-[0.82rem] leading-[1.8] text-muted">
            <p className="max-w-[46rem]">
              本页是技术边界分析。版权、商业、伦理与合规约束在现实中真实存在，文中估算不构成可执行方案，也不是投资建议。所有外部数字的可靠性以其来源为限。
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
