import { useEffect, useState } from "react";

export interface NavItem {
  id: string;
  code: string;
  label: string;
  num: string;
}

interface Props {
  items: NavItem[];
  active: string;
  progress: number;
  /** 封面还在视口里时不显示“当前节”标签，免得压住案卷标签 */
  showNow: boolean;
  onJump: (id: string) => void;
}

export function Nav({ items, active, progress, showNow, onJump }: Props) {
  const [open, setOpen] = useState(false);
  const current = items.find((i) => i.id === active) ?? items[0];

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div className="progress" style={{ width: `${progress}%` }} aria-hidden="true" />
      {/* 手机/平板：左上角标出读到哪一节 */}
      <div className="now" aria-live="polite" aria-atomic="true" style={showNow ? undefined : { display: "none" }}>
        <span className="mono">{current.code}</span>
        <span>{current.label}</span>
      </div>
      {/* 桌面：右侧文件夹标签 */}
      <nav className="tabs" aria-label="目录">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            className={`tab ${it.id === active ? "active" : ""}`}
            onClick={() => onJump(it.id)}
            aria-current={it.id === active ? "true" : undefined}
            title={`${it.num} ${it.label}`}
          >
            <span className="num">{it.code}</span>
            <span className="lbl">{it.label}</span>
          </button>
        ))}
      </nav>
      {/* 手机/平板：右下角目录按钮 */}
      <button type="button" className="fab" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-label={`打开目录，现在读到：${current.num} ${current.label}`}>
        <span className="bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="lbl">目录</span>
      </button>
      {open && (
        <div className="sheet-modal" role="dialog" aria-modal="true" aria-label="目录" onClick={() => setOpen(false)}>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <div className="panel-head">
              <span className="mono">目录 · 案卷</span>
              <button type="button" onClick={() => setOpen(false)}>
                关闭
              </button>
            </div>
            <ul className="toc">
              {items.map((it) => (
                <li key={it.id} className={it.id === active ? "active" : ""}>
                  <button
                    type="button"
                    onClick={() => {
                      onJump(it.id);
                      setOpen(false);
                    }}
                  >
                    <span className="num">{it.code}</span>
                    <span className="name">{it.label}</span>
                    <span className="sub">{it.num === it.label ? "" : it.num}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
