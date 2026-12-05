import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { Nav, type NavItem } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Overview } from "@/components/Overview";
import { Episodes } from "@/components/Episodes";
import { World } from "@/components/World";
import { Adaptation } from "@/components/Adaptation";
import { Budget } from "@/components/Budget";
import { Production } from "@/components/Production";
import { Cast } from "@/components/Cast";
import { Appendix } from "@/components/Appendix";
import { Footer } from "@/components/Footer";
import {
  ALL_IN_GROSS,
  ALL_IN_NET,
  BUDGET_PRODUCTION,
  BUDGET_TOTAL_DIRECT,
  EPISODES,
  INCENTIVE_BASE,
  MARKETING,
  RUNTIME_MINUTES,
  VFX_SHOTS,
} from "@/data/budget";
import { m, b } from "@/components/ui";

const navItems: NavItem[] = [
  { id: "decision", index: "01", label: "决策摘要" },
  { id: "episodes", index: "02", label: "分集" },
  { id: "world", index: "03", label: "世界观" },
  { id: "adaptation", index: "04", label: "改编" },
  { id: "budget", index: "05", label: "成本" },
  { id: "production", index: "06", label: "制作" },
  { id: "cast", index: "07", label: "阵容" },
  { id: "appendix", index: "08", label: "附录" },
];

function SummaryModal({ onClose }: { onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const text = [
    "《留美怪谈》影视化企划 / 执行摘要",
    "========================================",
    "原著：宸彬《留美怪谈之驱魔人手记Ⅰ》全本（13章）",
    "形式：2季 / 16集 / 双季连拍 / 成片 17小时00分",
    "分级建议：TV-MA / L16",
    "",
    `直接制作：${m(BUDGET_TOTAL_DIRECT, 0)}`,
    `制作成本（含10%应急金）：${m(BUDGET_PRODUCTION, 1)}`,
    `全球发行与宣发：${m(MARKETING, 0)}`,
    `全口径：${m(ALL_IN_GROSS, 1)} / ${b(ALL_IN_GROSS)}`,
    `预估返税（基准）：-${m(INCENTIVE_BASE, 0)}`,
    `净成本基准：${m(ALL_IN_NET, 1)}`,
    `单集直接制作：${m(BUDGET_TOTAL_DIRECT / EPISODES, 2)}`,
    `单集全口径：${m(ALL_IN_GROSS / EPISODES, 2)}`,
    `每分钟直接制作：${m(BUDGET_TOTAL_DIRECT / RUNTIME_MINUTES, 3)}`,
    `视效：${VFX_SHOTS.toLocaleString("en-US")} 镜头 / ${m(280, 0)}`,
    "周期：38个月（标准48–54个月，钱换时间）",
    "拍摄日：248天，2个主机组+2个特殊组",
    "关键原则：不删大情节、不用AI生成成片视频、演员不入AI训练/复制。",
    "",
    "注意：以上为2026年美元概念预算，非正式报价；演员、导演均未签约；",
    "原著影视改编权、返税额度与供应商投标尚待正式核实。",
  ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="modal-shade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="summary-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box">
        <button type="button" className="modal-close" onClick={onClose} aria-label="关闭摘要">
          ×
        </button>
        <div className="mono text-[var(--red)]">EXECUTIVE SUMMARY / 01</div>
        <h2 id="summary-title" className="mt-3 font-serif text-[clamp(1.7rem,4vw,2.4rem)] font-semibold tracking-[-0.03em]">
          留美怪谈 · 执行摘要
        </h2>
        <div className="mt-2 font-display text-[2.9rem] leading-none text-[var(--gilt)]">$1.395B</div>
        <div className="metric-label">全口径 / 2 SEASONS · 16 EPISODES · 17H 00M</div>

        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-[var(--line)] py-3 sm:grid-cols-4">
          <div>
            <div className="mono text-[var(--muted)]">DIRECT</div>
            <div className="mt-1 font-mono text-[12px]">{m(BUDGET_TOTAL_DIRECT)}</div>
          </div>
          <div>
            <div className="mono text-[var(--muted)]">PRODUCTION</div>
            <div className="mt-1 font-mono text-[12px]">{m(BUDGET_PRODUCTION, 1)}</div>
          </div>
          <div>
            <div className="mono text-[var(--muted)]">NET / BASE</div>
            <div className="mt-1 font-mono text-[12px] text-[var(--celadon)]">{m(ALL_IN_NET, 1)}</div>
          </div>
          <div>
            <div className="mono text-[var(--muted)]">SCHEDULE</div>
            <div className="mt-1 font-mono text-[12px]">38 MONTHS</div>
          </div>
        </div>

        <pre className="summary-pre mt-4">{text}</pre>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={copy}>
            {copied ? "已复制" : "复制全部摘要"}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            打印 / 存为 PDF
          </button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            返回企划
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("top");
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
      setShowTop(window.scrollY > 900);
      const at = window.scrollY + window.innerHeight * 0.34;
      let current = "top";
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= at) current = item.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div id="app">
      <a href="#decision" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[var(--bone)] focus:px-3 focus:py-2 focus:text-[var(--ink)]">
        跳至主要内容
      </a>
      <Nav items={navItems} active={active} progress={progress} onSummary={() => setSummary(true)} />
      <Hero onSummary={() => setSummary(true)} />
      <Overview onSummary={() => setSummary(true)} />
      <Episodes />
      <World />
      <Adaptation />
      <Budget onSummary={() => setSummary(true)} />
      <Production />
      <Cast />
      <Appendix onSummary={() => setSummary(true)} />
      <Footer />

      <button
        type="button"
        className={`to-top ${showTop ? "show" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="回到顶部"
      >
        <ArrowUp size={14} />
      </button>

      {summary ? <SummaryModal onClose={() => setSummary(false)} /> : null}
    </div>
  );
}
