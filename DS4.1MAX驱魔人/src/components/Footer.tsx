import { ArrowUpRight } from "lucide-react";

const links = [
  { label: "决策摘要", id: "decision" },
  { label: "分集", id: "episodes" },
  { label: "世界观", id: "world" },
  { label: "改编", id: "adaptation" },
  { label: "成本模型", id: "budget" },
  { label: "制作", id: "production" },
  { label: "阵容", id: "cast" },
  { label: "附录", id: "appendix" },
];

export function Footer() {
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <footer className="footer">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mono text-[var(--muted)]">A LIMITED SERIES PROPOSAL / 2026</div>
            <div className="footer-title mt-3">
              留美怪谈<span className="text-[var(--red)]">.</span>
            </div>
            <p className="mt-3 max-w-xl text-[11px] leading-[1.95] text-[var(--bone-dim)]">
              两个留学生，一个天使，一条从佛罗里达墓园通往天堂的线。
              一份以 17 小时成片、9,240 个视效镜头、38 个月为约束的完整影视化企划。
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={() => go("budget")}>
                重读成本模型 <ArrowUpRight size={12} />
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
                打印整本企划
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 lg:pl-10">
            <div className="mono text-[var(--muted)]">CONTENTS</div>
            <div className="mt-4 grid grid-cols-2 gap-x-6">
              {links.map((link, i) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  className="group flex items-baseline justify-between border-b border-[var(--line-soft)] py-2.5 text-left text-[12px] text-[var(--bone-dim)] transition-colors hover:text-[var(--gilt)]"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-[8px] text-[var(--muted)]">0{i + 1}</span>
                </button>
              ))}
            </div>
            <div className="mt-7 border border-[var(--line)] p-4">
              <div className="mono text-[var(--gilt)]">GREENLIGHT AT A GLANCE</div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="font-serif text-[13px]">推荐全口径</span>
                <span className="font-display text-[1.55rem] text-[var(--bone)]">$1.395B</span>
              </div>
              <div className="mt-1 flex items-baseline justify-between border-t border-[var(--line-soft)] pt-1.5">
                <span className="text-[10px] text-[var(--muted)]">净额 / 基准返税后</span>
                <span className="font-mono text-[11px] text-[var(--celadon)]">$1.233B</span>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 PROJECT DOSSIER · 非官方、非商业性影视化提案演示</span>
          <span>本企划基于宸彬《留美怪谈之驱魔人手记Ⅰ》；原著版权归作者与出版方所有。</span>
          <span>IMAGES: LOCAL AI CONCEPT BOARDS / NO AI VIDEO IN FINAL PRODUCTION</span>
        </div>
      </div>
    </footer>
  );
}
