import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";
import { ArrowUpRight } from "./ui";

const NAV = [
  { id: "thesis", label: "命题", number: "01" },
  { id: "moves", label: "棋法", number: "02" },
  { id: "lab", label: "推演", number: "03" },
  { id: "factions", label: "阵营", number: "04" },
  { id: "conditions", label: "引信", number: "05" },
  { id: "protocol", label: "落子", number: "06" },
  { id: "verdict", label: "判词", number: "07" },
];

export function Header() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sections = NAV.map((item) => document.getElementById(item.id)).filter(
      (node): node is HTMLElement => Boolean(node)
    );

    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);

      let current = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top < window.innerHeight * 0.38) {
          current = section.id;
        }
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

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a href="#main" className="skip-link">
        跳至主要内容
      </a>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand" href="#top" aria-label="逆势推演室，回到顶部">
            <span className="brand__seal" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="brand__type">
              <b>逆势</b>
              <em>REVERSAL FIELD</em>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="章节导航">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={cn("desktop-nav__link", active === item.id && "is-active")}
                aria-current={active === item.id ? "true" : undefined}
              >
                <sup>{item.number}</sup>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="header-edge">
            <span className="header-edge__status">
              <i aria-hidden="true" />
              推演进行中
            </span>
            <a className="header-edge__verdict" href="#verdict">
              直接读判词
              <ArrowUpRight />
            </a>
            <button
              type="button"
              className={cn("menu-toggle", open && "is-open")}
              aria-label={open ? "关闭菜单" : "打开菜单"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
        <div className="scroll-progress" aria-hidden="true">
          <i style={{ transform: `scaleX(${progress})` }} />
        </div>
      </header>

      <div id="mobile-menu" className={cn("mobile-menu", open && "is-open")} aria-hidden={!open}>
        <div className="mobile-menu__top">
          <span className="label">目录 / CONTENTS</span>
          <span className="mobile-menu__meta">逆势备忘录 · No. 03</span>
        </div>
        <nav aria-label="移动端章节导航">
          {NAV.map((item, index) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${120 + index * 45}ms` : "0ms" }}
            >
              <span>{item.number}</span>
              {item.label}
              <ArrowUpRight />
            </a>
          ))}
        </nav>
        <p className="mobile-menu__note">
          一手逆转全部，
          <br />
          更可能是愿望，而不是结构。
        </p>
      </div>
    </>
  );
}
