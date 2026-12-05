import { useEffect, useState } from "react";
import { STATIONS } from "../ui";

const short = (n: string) => n.split("：")[0].replace("范文《必经》", "范文").replace("山外，与名目", "山外");

function useActive() {
  const [active, setActive] = useState("top");
  useEffect(() => {
    const ids = STATIONS.map((s) => s.id);
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        let cur = "top";
        const line = window.innerHeight * 0.38;
        for (const id of ids) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= line) cur = id;
        }
        // 到底时算作最后一节
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = ids[ids.length - 1];
        setActive(cur);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  return active;
}

function go(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  try { history.replaceState(null, "", `#${id}`); } catch { /* 在某些框架里不允许改地址 */ }
}

function Map({ active, onPick, big = false }: { active: string; onPick: (id: string) => void; big?: boolean }) {
  const mountain = STATIONS.filter((s) => s.group === "mountain").slice().reverse(); // 自上（山顶）而下
  const desk = STATIONS.filter((s) => s.group === "desk");
  const idxAll = STATIONS.findIndex((s) => s.id === active);
  const mountainIds = mountain.map((m) => m.id);
  const activeInMountain = mountainIds.indexOf(active); // 0 = 山顶
  const climbed = (id: string) => {
    const i = STATIONS.findIndex((s) => s.id === id);
    return idxAll >= 0 && i <= idxAll;
  };

  const Item = ({ id, num, name, gap }: { id: string; num: string; name: string; gap: number }) => {
    const on = active === id;
    const passed = climbed(id);
    return (
      <li style={{ marginTop: gap }}>
        <button
          type="button"
          onClick={() => onPick(id)}
          className={`group relative flex items-center w-full text-left ${big ? "gap-4 py-2.5" : "gap-3 py-[3px]"}`}
          aria-current={on ? "location" : undefined}
        >
          <span className="relative grid place-items-center shrink-0" style={{ width: big ? 18 : 13, height: big ? 18 : 13 }}>
            {on && <span className="absolute inset-[-6px] rounded-full flicker" style={{ background: "color-mix(in srgb, var(--amber) 30%, transparent)" }} />}
            <span
              className="relative block rounded-full transition-all"
              style={{
                width: on ? (big ? 12 : 10) : big ? 9 : 7,
                height: on ? (big ? 12 : 10) : big ? 9 : 7,
                background: on ? "var(--amber)" : passed ? "var(--acc)" : "var(--bg)",
                border: `1.5px solid ${on ? "var(--amber)" : passed ? "var(--acc)" : "var(--mute)"}`,
              }}
            />
          </span>
          <span className={`leading-tight whitespace-nowrap transition-colors ${big ? "text-[1.0625rem]" : "text-[0.875rem]"}`} style={{ color: on ? "var(--ink)" : "var(--mute)" }}>
            <span className="head text-[0.75rem] mr-1.5 tracking-wider" style={{ color: on ? "var(--acc)" : "inherit" }}>{num}</span>
            <span className="group-hover:underline underline-offset-4">{big ? name : short(name)}</span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <nav aria-label="登程图：全部卷目">
      <div className={`head tracking-[0.3em] ${big ? "text-[1rem] mb-3" : "text-[0.8125rem] mb-2"}`} style={{ color: "var(--acc)" }}>登程图</div>
      <div className={`${big ? "text-[0.875rem]" : "text-[0.8125rem]"} mb-1`} style={{ color: "var(--mute)" }}>山顶</div>
      <div className="relative">
        {/* 山脊线 */}
        <span aria-hidden="true" className="absolute top-2 bottom-2" style={{ left: big ? 8.5 : 6, width: 1, background: "var(--line)" }} />
        {activeInMountain >= 0 && (
          <span aria-hidden="true" className="absolute bottom-2 transition-all duration-500" style={{ left: big ? 8.5 : 6, width: 1.5, background: "var(--acc)", top: `${(activeInMountain / (mountain.length - 1)) * 100}%` }} />
        )}
        {activeInMountain < 0 && STATIONS.findIndex((s) => s.id === active) > 0 && (
          <span aria-hidden="true" className="absolute top-2 bottom-2" style={{ left: big ? 8.5 : 6, width: 1.5, background: "var(--acc)" }} />
        )}
        <ul className="relative">
          {mountain.map((s, i) => (
            <Item key={s.id} id={s.id} num={s.num} name={s.name} gap={i === 0 ? 0 : Math.round((big ? 2 : 4) + i * (big ? 0 : 2.2))} />
          ))}
        </ul>
      </div>
      <div className={`${big ? "text-[0.875rem]" : "text-[0.8125rem]"} mt-1`} style={{ color: "var(--mute)" }}>山脚</div>

      <div className={`flex items-center gap-2 ${big ? "mt-6 mb-1 text-[0.875rem]" : "mt-5 mb-1 text-[0.75rem]"}`} style={{ color: "var(--mute)" }}>
        <span className="h-px flex-1" style={{ background: "var(--line)" }} />
        <span className="tracking-[0.2em] whitespace-nowrap">回到案头</span>
        <span className="h-px flex-1" style={{ background: "var(--line)" }} />
      </div>
      <ul>
        {desk.map((s) => (
          <Item key={s.id} id={s.id} num={s.num} name={s.name} gap={big ? 0 : 3} />
        ))}
      </ul>
    </nav>
  );
}

export default function Rail() {
  const active = useActive();
  const [open, setOpen] = useState(false);
  const st = STATIONS.find((s) => s.id === active);
  const theme = st?.theme ?? "paper";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      {/* 大屏：左侧登程图 */}
      <div className={`t-${theme} hidden lg:flex fixed left-0 top-0 bottom-0 z-40 w-[10.5rem] xl:w-[11.5rem] flex-col justify-center pl-6 xl:pl-8 pr-3 transition-colors duration-500 border-r`} style={{ color: "var(--ink)", background: "color-mix(in srgb, var(--bg) 94%, transparent)", borderColor: "var(--line)", backdropFilter: "blur(6px)" }}>
        <Map active={active} onPick={go} />
      </div>

      {/* 小屏：底部提灯按钮 */}
      <div className={`t-${theme} lg:hidden fixed left-0 right-0 bottom-0 z-40 flex justify-center pointer-events-none`} style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="pointer-events-auto flex items-center gap-2.5 rounded-full border pl-3 pr-4 py-2 shadow-[0_6px_24px_-8px_rgba(0,0,0,.35)] transition-colors duration-500"
          style={{ background: "var(--bg)", borderColor: "var(--line)", color: "var(--ink)" }}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <span className="block w-2.5 h-2.5 rounded-full flicker" style={{ background: "var(--amber)", boxShadow: "0 0 0 4px color-mix(in srgb, var(--amber) 25%, transparent)" }} />
          <span className="text-[0.9375rem]">
            <span className="head mr-1.5" style={{ color: "var(--acc)" }}>{st ? st.num : "题"}</span>
            {st ? short(st.name) : "必经之城"}
          </span>
          <span className="text-[0.8125rem] pl-2 border-l" style={{ color: "var(--mute)", borderColor: "var(--line)" }}>登程图</span>
        </button>
      </div>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="登程图">
          <button type="button" aria-label="关闭登程图" className="absolute inset-0 w-full h-full" style={{ background: "rgba(10,12,16,.45)" }} onClick={() => setOpen(false)} />
          <div className={`t-${theme} absolute left-0 right-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[14px] px-6 pt-5 pb-8`} style={{ background: "var(--bg)", color: "var(--ink)", paddingBottom: "max(2rem, env(safe-area-inset-bottom))" }}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[0.875rem]" style={{ color: "var(--mute)" }}>往下读，便是往上走。</span>
              <button type="button" onClick={() => setOpen(false)} className="btn-seal !py-1 !px-3 !text-[0.875rem]">合上</button>
            </div>
            <Map active={active} onPick={(id) => { setOpen(false); setTimeout(() => go(id), 30); }} big />
          </div>
        </div>
      )}
    </>
  );
}
