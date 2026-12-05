import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Atlas, type AtlasHandle, type Insets } from "./components/Atlas";
import { Panel, type TabKey } from "./components/Panel";
import { Intro } from "./components/Intro";
import { PLACES, pathTo, DEPTH_NAMES, TOUR } from "./data/world";
import { PLATES } from "./plates";
import { fontCss, paperUrl } from "./assets/media";
import type { CSSProperties } from "react";

const TRUNK = ["zhutian", "renjian", "shihai", "xianjie", "biguandi", "yaozunta", "sanshiliu", "qingle", "jingan", "chengyang", "yuanan"];

function useViewport() {
  const [v, setV] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const f = () => setV({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return v;
}

export default function App() {
  const atlas = useRef<AtlasHandle>(null);
  const vp = useViewport();
  const mobile = vp.w < 820;
  const [place, setPlace] = useState("zhutian");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<TabKey>("geo");
  const [panelOpen, setPanelOpen] = useState(() => window.innerWidth >= 1100);
  const crumbsRef = useRef<HTMLOListElement>(null);
  const [sheet, setSheet] = useState<"peek" | "full">("peek");
  const [talisman, setTalisman] = useState(false);
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const [spot, setSpot] = useState<{ n: string; d: string; x: number; y: number } | null>(null);
  const [tour, setTour] = useState<{ i: number; playing: boolean } | null>(null);
  const [intro, setIntro] = useState(true);
  const [toast, setToast] = useState(false);
  useEffect(() => {
    if (intro) return;
    setToast(true);
    const t = setTimeout(() => setToast(false), 4200);
    return () => clearTimeout(t);
  }, [intro]);

  const insets: Insets = useMemo(() => {
    if (mobile) return { left: 6, right: 6, top: 100, bottom: 204 + (tour ? 168 : 0) };
    return { left: 92, right: panelOpen ? (vp.w < 1200 ? 372 : 440) : 30, top: 92, bottom: tour ? 190 : 78 };
  }, [mobile, panelOpen, tour, vp.w]);
  useEffect(() => {
    const el = crumbsRef.current;
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
  }, [place]);

  const go = useCallback((id: string) => {
    setSpot(null);
    if (id === "fudi") setTalisman(true);
    if (mobile) setSheet("peek");
    atlas.current?.navigate(id);
  }, [mobile]);

  const onPlace = useCallback((id: string) => { setPlace(id); setSpot(null); }, []);
  const onBusy = useCallback((b: boolean) => setBusy(b), []);
  const onSpot = useCallback((n: string, d: string, x: number, y: number) => setSpot({ n, d, x, y }), []);
  const onHover = useCallback((id: string | null, x: number, y: number) => setHover(id ? { id, x, y } : null), []);

  useEffect(() => {
    (window as unknown as { __atlasGo: (id: string) => void }).__atlasGo = (id: string) => atlas.current?.navigate(id);
  }, []);

  /* 行迹 */
  useEffect(() => {
    if (!tour) return;
    const stop = TOUR[tour.i];
    if (stop.place === "fudi") setTalisman(true);
    atlas.current?.navigate(stop.place);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour?.i]);
  useEffect(() => {
    if (!tour || !tour.playing || busy) return;
    if (place !== TOUR[tour.i].place) return;
    const t = setTimeout(() => {
      setTour((s) => (s ? (s.i < TOUR.length - 1 ? { ...s, i: s.i + 1 } : { ...s, playing: false }) : s));
    }, 7200);
    return () => clearTimeout(t);
  }, [tour, busy, place]);

  /* 键盘 */
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (intro) { if (e.key === "Enter" || e.key === " ") setIntro(false); return; }
      if (e.key === "Escape") {
        if (spot) return setSpot(null);
        if (tour) return setTour(null);
        const p = PLACES[place].parent;
        if (p) go(p);
      } else if (e.key === "+" || e.key === "=") atlas.current?.zoom(1.5);
      else if (e.key === "-") atlas.current?.zoom(1 / 1.5);
      else if (e.key === "h" || e.key === "H") go("zhutian");
      else if (tour && e.key === "ArrowRight") setTour({ ...tour, i: Math.min(TOUR.length - 1, tour.i + 1) });
      else if (tour && e.key === "ArrowLeft") setTour({ ...tour, i: Math.max(0, tour.i - 1) });
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go, intro, place, spot, tour]);

  const path = pathTo(place);
  const p = PLACES[place];
  const depth = path.length - 1;
  const hoverPlace = hover ? PLACES[hover.id] : null;

  const spotPos = spot && (() => {
    const w = Math.min(300, vp.w - 24);
    let x = spot.x + 16, y = spot.y + 16;
    if (x + w > vp.w - 12) x = spot.x - w - 16;
    if (x < 12) x = 12;
    if (y + 160 > vp.h - (mobile ? 160 : 12)) y = Math.max(12, spot.y - 170);
    return { left: x, top: y, width: w };
  })();

  return (
    <div
      className={`app ${mobile ? "is-m" : "is-d"} ${busy ? "is-busy" : ""}`}
      style={{ "--paper-texture": `url("${paperUrl}")` } as CSSProperties}
    >
      <style>{fontCss}</style>
      <div className="paper" aria-hidden />
      <div className="stage" onClick={() => setSpot(null)}>
        <Atlas ref={atlas} insets={insets} talisman={talisman} onPlace={onPlace} onBusy={onBusy} onSpot={onSpot} onHover={onHover} />
      </div>
      <div className="vignette" aria-hidden />

      {/* 题签 */}
      <header className="brand">
        <div className="brand-seal f-brush">殇</div>
        <div className="brand-t">
          <h1 className="f-brush">葬天殇</h1>
          <p>界 域 全 图</p>
        </div>
      </header>

      {/* 路径 */}
      <nav className="crumbs" aria-label="界域路径">
        <ol ref={crumbsRef}>
          {path.map((id, i) => {
            const maxN = mobile ? 99 : 5;
            const hidden = path.length > maxN && i > 0 && i < path.length - (maxN - 2);
            if (hidden) {
              if (i !== 1) return null;
              return (
                <li key="more">
                  <span className="sep">›</span>
                  <button className="more" title={path.slice(1, path.length - (maxN - 2)).map((x) => PLACES[x].name).join(" › ")} onClick={() => { setTab("tree"); setPanelOpen(true); }}>
                    ⋯ {path.length - maxN + 1} 重
                  </button>
                </li>
              );
            }
            return (
              <li key={id}>
                {i > 0 && <span className="sep">›</span>}
                <button className={id === place ? "cur" : ""} onClick={() => go(id)} disabled={id === place}>{PLACES[id].name}</button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* 深度尺 */}
      {!mobile && (
        <aside className="ladder" aria-label="深度">
          <div className="ladder-cap">深</div>
          <ol>
            {TRUNK.map((tid, d) => {
              const id = path[d] ?? tid;
              const on = d < path.length;
              return (
                <li key={d} className={`${d === depth ? "cur" : ""} ${on ? "on" : ""}`}>
                  <button onClick={() => go(id)} title={PLACES[id].name}>
                    <i>{DEPTH_NAMES[d]}</i>
                    <span>{PLACES[id].name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="ladder-cap">浅</div>
        </aside>
      )}

      {/* 控制 */}
      <div className="ctl">
        <button className="cb" onClick={() => go("zhutian")} title="复归全图 (H)">归</button>
        <button className="cb" onClick={() => p.parent && go(p.parent)} disabled={!p.parent} title="上溯 (Esc)">上</button>
        <button className="cb" onClick={() => atlas.current?.zoom(1.5)} title="近 (+)">近</button>
        <button className="cb" onClick={() => atlas.current?.zoom(1 / 1.5)} title="远 (−)">远</button>
        <button className={`cb wide tal ${talisman ? "on" : ""}`} aria-pressed={talisman} onClick={() => setTalisman((t) => !t)} title="通行符 · 显现福地">通行符</button>
        <button className={`cb wide ${tour ? "on" : ""}`} onClick={() => setTour(tour ? null : { i: 0, playing: true })} title="孟古行迹">{tour ? "止行" : "行迹"}</button>
      </div>

      {/* 卷宗 */}
      {mobile ? (
        <aside className={`sheet ${sheet}`}>
          <button className="sheet-grip" onClick={() => setSheet(sheet === "peek" ? "full" : "peek")} aria-label="展开卷宗">
            <span className="grip" />
            <span className="sheet-name f-brush">{p.name}</span>
            <span className="sheet-alias">{p.alias}</span>
            <span className="sheet-tog">{sheet === "peek" ? "展卷 ▲" : "收卷 ▼"}</span>
          </button>
          <Panel place={place} tab={tab} setTab={(t) => { setTab(t); setSheet("full"); }} go={go} talisman={talisman} />
        </aside>
      ) : (
        <>
          <aside className={`panel ${panelOpen ? "open" : ""}`}>
            <Panel place={place} tab={tab} setTab={setTab} go={go} talisman={talisman} />
          </aside>
          <button className={`panel-tog ${panelOpen ? "open" : ""}`} onClick={() => setPanelOpen(!panelOpen)} aria-expanded={panelOpen}>
            {panelOpen ? "收卷" : "卷宗"}
          </button>
        </>
      )}

      {/* 悬停 */}
      {hoverPlace && hover && !busy && (
        <div className="tip" style={{ left: hover.x + 18, top: hover.y + 18 }}>
          <b>{hoverPlace.name}</b>
          <span>{hoverPlace.alias}</span>
          <em>{PLATES[hover.id] ? "点击深入 · 或持续滚轮推进" : ""}</em>
        </div>
      )}

      {/* 注记 */}
      {spot && spotPos && (
        <div className="pop" style={spotPos} onClick={(e) => e.stopPropagation()}>
          <button className="pop-x" onClick={() => setSpot(null)} aria-label="关闭">×</button>
          <b className="f-brush">{spot.n}</b>
          {spot.d && <p>{spot.d}</p>}
          <small>{p.name}</small>
        </div>
      )}

      {/* 行迹 */}
      {tour && (
        <div className="tour">
          <div className="tour-top">
            <span className="tour-k">孟古行迹 · {String(tour.i + 1).padStart(2, "0")}/{TOUR.length}</span>
            <span className="tour-realm">{TOUR[tour.i].realm}</span>
          </div>
          <h3 className="f-brush">{TOUR[tour.i].title}<small>{PLACES[TOUR[tour.i].place].name}</small></h3>
          <p>{TOUR[tour.i].text}</p>
          <div className="tour-bar">
            <button onClick={() => setTour({ ...tour, i: Math.max(0, tour.i - 1) })} disabled={tour.i === 0}>‹ 前</button>
            <button onClick={() => setTour({ ...tour, playing: !tour.playing })}>{tour.playing ? "暂停" : "续行"}</button>
            <button onClick={() => setTour({ ...tour, i: Math.min(TOUR.length - 1, tour.i + 1) })} disabled={tour.i === TOUR.length - 1}>后 ›</button>
            <div className="tour-dots">
              {TOUR.map((_, i) => <i key={i} className={i === tour.i ? "on" : i < tour.i ? "past" : ""} onClick={() => setTour({ ...tour, i })} />)}
            </div>
            <button className="tour-x" onClick={() => setTour(null)} aria-label="关闭行迹">×</button>
          </div>
          {tour.playing && !busy && place === TOUR[tour.i].place && <div className="tour-prog" key={tour.i} />}
        </div>
      )}

      {!mobile && !tour && (
        <div className="foot-hint">点选即深入 · 滚轮推到尽头可穿层 · 拖曳观览 · Esc 上溯</div>
      )}

      {toast && mobile && <div className="toast">双指缩放细看 · 点选界域深入 · 上滑卷宗</div>}

      {intro && <Intro onOpen={() => setIntro(false)} />}
    </div>
  );
}
