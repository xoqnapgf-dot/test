import { useEffect, useRef, useState } from "react";
import { fmtDepth, jumpTo, stops, useDepth, type Stop } from "../lib/depth";

/*
 * 电梯按钮面板：任何位置一步打开，跳到任意一节。
 * 按钮排成一个 U：左列自上而下是下行的五章，右列自下而上是上行的四章，
 * 最上一行是入口和出口，最下一行是井底。
 */
const downCol = stops.filter((s) => !s.up); // 入口、一…五
const upCol = stops.filter((s) => s.up).reverse(); // 出口、九…六、下卷

function place(s: Stop) {
  const li = downCol.indexOf(s);
  if (li >= 0) return { gridColumn: 1, gridRow: li + 1 };
  return { gridColumn: 2, gridRow: upCol.indexOf(s) + 1 };
}

function keyTitle(s: Stop) {
  if (s.id === "cover") return "入口 · 封面";
  return s.title;
}

function keySub(s: Stop) {
  const arrow = s.up ? "↑" : "↓";
  if (s.depth === 0) return `${arrow} 0 m · 地面`;
  if (s.depth === 50) return `${arrow} −50 m · 井底`;
  return `${arrow} −${s.depth} m`;
}

export function Elevator() {
  const [open, setOpen] = useState(false);
  const { depth, currentId, up } = useDepth();
  const fabRef = useRef<HTMLButtonElement>(null);
  const currentKeyRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => currentKeyRef.current?.focus(), 30);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    window.setTimeout(() => fabRef.current?.focus(), 0);
  };

  const go = (id: string) => {
    setOpen(false);
    jumpTo(id);
  };

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className="keypad-fab"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="keypad"
        onClick={() => setOpen((o) => !o)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <rect x="2" y="1" width="12" height="14" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M5 5h6M5 8h6M5 11h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span>目录</span>
        <span className="num" aria-label={`当前${up ? "上行" : "下行"}，深度 ${depth.toFixed(1)} 米`}>
          {fmtDepth(depth, up)}
        </span>
      </button>

      {open && (
        <>
          <div className="keypad-scrim" onClick={close} aria-hidden="true" />
          <div className="keypad" id="keypad" role="dialog" aria-modal="true" aria-label="章节目录">
            <div className="keypad-head">
              <span>电话亭 · 电梯按钮</span>
              <button
                type="button"
                className="font-hei text-ink text-base tracking-normal px-2 -mr-2 cursor-pointer"
                onClick={close}
                aria-label="关闭目录"
              >
                ×
              </button>
            </div>
            <div className="keypad-cols" aria-hidden="true">
              <span>上卷 · 下行 ↓</span>
              <span>↑ 上行 · 下卷</span>
            </div>
            <div className="keypad-grid">
              {stops.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  ref={currentId === s.id ? currentKeyRef : undefined}
                  className={`key ${s.up ? "up" : "down"} ${currentId === s.id ? "current" : ""}`}
                  style={place(s)}
                  onClick={() => go(s.id)}
                  aria-current={currentId === s.id ? "true" : undefined}
                >
                  <span className="k-num">{s.num}</span>
                  <span className="k-title">{keyTitle(s)}</span>
                  <span className="k-sub">{keySub(s)}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
