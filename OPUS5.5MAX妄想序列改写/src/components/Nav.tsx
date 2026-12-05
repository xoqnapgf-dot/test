import { useEffect, useState } from "react";

export type NavItem = { id: string; label: string; sub?: string; group?: string };

export function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState<string>(ids[0] ?? "");
  useEffect(() => {
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((e): e is HTMLElement => Boolean(e));
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-30% 0px -65% 0px", threshold: 0 }
    );
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

function NavList({ items, active, onPick }: { items: NavItem[]; active: string; onPick?: () => void }) {
  let lastGroup = "";
  return (
    <ol className="nav-list">
      {items.map((it) => {
        const showGroup = it.group && it.group !== lastGroup;
        if (it.group) lastGroup = it.group;
        return (
          <li key={it.id}>
            {showGroup ? <div className="nav-group">{it.group}</div> : null}
            <a
              href={`#${it.id}`}
              onClick={onPick}
              className={`nav-link${active === it.id ? " is-active" : ""}`}
              aria-current={active === it.id ? "true" : undefined}
            >
              <span className="nav-dot" aria-hidden="true" />
              <span className="nav-label">{it.label}</span>
              {it.sub ? <span className="nav-sub">{it.sub}</span> : null}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function Rail({ items, active }: { items: NavItem[]; active: string }) {
  return (
    <nav className="rail" aria-label="目录">
      <div className="rail-title">目录</div>
      <NavList items={items} active={active} />
    </nav>
  );
}

export function MobileNav({ items, active }: { items: NavItem[]; active: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  const current = items.find((i) => i.id === active);
  return (
    <>
      <button className="mnav-btn" onClick={() => setOpen(true)} aria-label="打开目录">
        <span className="mnav-btn-k">目录</span>
        {current ? <span className="mnav-btn-v">{current.label}</span> : null}
      </button>
      {open ? (
        <div className="mnav-sheet" role="dialog" aria-modal="true" aria-label="目录">
          <div className="mnav-top">
            <span className="rail-title">目录</span>
            <button className="mnav-close" onClick={() => setOpen(false)} aria-label="关闭目录">
              关闭
            </button>
          </div>
          <div className="mnav-body">
            <NavList items={items} active={active} onPick={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}
