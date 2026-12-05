import { useEffect, useRef, useState } from "react";
import { SECS } from "../meta";

/*
  导航是一把剑。
  「背着剑，是为了告诉别人鞘里有剑。」——页面一开始它完全在鞘里；
  往下读，剑一寸一寸出鞘，读过的每一节刻在露出来的剑身上（点它可以回去）；
  剑柄随时可点，打开整张目录。读到最后一节，剑身才全部出来。
*/

type Props = {
  still: boolean;
  setStill: (v: boolean) => void;
  skyOk: boolean;
};

export default function Nav({ still, setStill, skyOk }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [starts, setStarts] = useState<number[]>(SECS.map((_, i) => i / SECS.length));
  const [shown, setShown] = useState(1); // 已经出鞘的刻度数
  const startsRef = useRef(starts);
  startsRef.current = starts;
  const railRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    let tops: number[] = [];
    let max = 1;
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      tops = SECS.map((s) => {
        const el = document.getElementById(s.id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      });
      // 每一节在剑身上的刻度位置 = 它开头时的阅读进度；最后一节刻在剑尖
      const st = tops.map((t, i) => (i === tops.length - 1 ? 1 : Math.min(1, t / max)));
      // 刻度之间至少隔开一段，免得相邻两节的字叠在一起
      const GAP = 0.052;
      st[0] = 0.03;
      for (let i = 1; i < st.length; i++) st[i] = Math.max(st[i], st[i - 1] + GAP);
      st[st.length - 1] = 1;
      for (let i = st.length - 2; i >= 0; i--) st[i] = Math.min(st[i], st[i + 1] - GAP);
      setStarts((old) => (old.every((v, i) => Math.abs(v - st[i]) < 0.001) ? old : st));
      update();
    };
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const p = Math.min(1, Math.max(0, y / max));
      railRef.current?.style.setProperty("--p", p.toFixed(4));
      barRef.current?.style.setProperty("--p", p.toFixed(4));
      const probe = y + window.innerHeight * 0.42;
      let idx = 0;
      for (let i = 0; i < tops.length; i++) if (probe >= tops[i]) idx = i;
      if (y >= max - 2) idx = tops.length - 1;
      setActive(idx);
      // 剑身出到哪儿，哪儿的刻度才露出来
      let n = 0;
      for (const s of startsRef.current) if (p >= s - 0.012) n++;
      setShown(Math.max(1, n));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("toc-open", open);
    if (open) closeRef.current?.focus();
    return () => document.documentElement.classList.remove("toc-open");
  }, [open]);

  const cur = SECS[active];
  const dark = active === SECS.length - 1;
  const rowH = 4.1; // rem，目录每行的高度，云高折线按它对齐

  return (
    <>
      {/* 宽屏：左侧的剑 */}
      <div className={"rail" + (dark ? " is-dark" : "")} ref={railRef} aria-label="阅读进度与章节">
        <div className="sword">
          <button className="hilt" onClick={() => setOpen(true)} aria-label="打开目录" title="打开目录">
            <span className="pommel" />
            <span className="grip" />
            <span className="guard" />
            <span className="hilt-tag">目录</span>
          </button>
          <div className="blade">
            {SECS.map((s, i) => (
              <a
                key={s.id}
                href={"#" + s.id}
                className={"mark" + (i === active ? " on" : "") + (i < shown ? " out" : "")}
                style={{ top: `calc(${starts[i]} * var(--D))` }}
                title={`${s.num}　${s.title}`}
                tabIndex={i < shown ? 0 : -1}
                aria-hidden={i < shown ? undefined : true}
              >
                <i />
                <b>{s.num}</b>
                <em>{s.title}</em>
              </a>
            ))}
          </div>
        </div>
        <div className="scabbard" aria-hidden="true">
          <span className="mouth" />
          <span className="band" />
        </div>
      </div>

      {/* 窄屏：底边一道剑光 + 一枚按钮 */}
      <div className={"bar" + (dark ? " is-dark" : "")} ref={barRef}>
        <span className="bar-blade" aria-hidden="true" />
        <button className="bar-btn" onClick={() => setOpen(true)} aria-label="打开目录">
          <span className="bar-hilt" aria-hidden="true" />
          <b>{cur.num}</b>
          <span>{cur.title}</span>
          <i>目录</i>
        </button>
      </div>

      {/* 目录：始终在 DOM 里，关着的时候不可见、不可聚焦 */}
      <div
        className={"toc" + (open ? " open" : "")}
        role="dialog"
        aria-modal="true"
        aria-label="目录"
        aria-hidden={!open}
        inert={!open}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="toc-in">
          <div className="toc-head">
            <p className="toc-title">
              目录<span>共九页 · 现在在第{cur.num}页</span>
            </p>
            <button ref={closeRef} className="toc-close" onClick={() => setOpen(false)}>
              合上
            </button>
          </div>
          <div className="toc-body">
            <ol className="toc-list" style={{ ["--row" as string]: rowH + "rem" }}>
              {SECS.map((s, i) => (
                <li key={s.id} className={i === active ? "on" : ""}>
                  <a href={"#" + s.id} onClick={() => setOpen(false)}>
                    <b>{s.num}</b>
                    <span className="t">
                      <strong>{s.title}</strong>
                      <small>{s.gist}</small>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
            {/* 云底高度：每一页的天有多高。帝君那两页是全书唯一抬起来的地方 */}
            <div className="toc-cloud" aria-hidden="true">
              <p>
                云底<span>低</span>
                <span>高</span>
              </p>
              <svg
                viewBox={`0 0 100 ${SECS.length * 100}`}
                preserveAspectRatio="none"
                style={{ height: SECS.length * rowH + "rem" }}
              >
                <polyline
                  points={SECS.map((s, i) => `${8 + s.sky.lift * 84},${i * 100 + 50}`).join(" ")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              {SECS.map((s, i) => (
                <span
                  key={s.id}
                  className={"dot" + (i === active ? " on" : "") + (s.sky.lift > 0.5 ? " r" : "")}
                  style={{ left: 8 + s.sky.lift * 84 + "%", top: `calc(${i + 0.5} * ${rowH}rem + 1.9rem)` }}
                >
                  <em>{s.state}</em>
                </span>
              ))}
            </div>
          </div>
          <div className="toc-foot">
            <button
              className="toc-toggle"
              onClick={() => setStill(!still)}
              aria-pressed={still}
              disabled={!skyOk}
            >
              <span className={"sw" + (still ? "" : " on")} aria-hidden="true" />
              {skyOk ? (still ? "天停住了（点一下让云继续走）" : "云在走（点一下让天停住）") : "此设备画不出云，已改用静止底色"}
            </button>
            <p>仿宋带「」的是作者原文；宋体是评语。</p>
          </div>
        </div>
      </div>
    </>
  );
}
