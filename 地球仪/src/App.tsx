import { useEffect, useMemo, useRef, useState } from "react";
import { GlobeEngine, type HoverInfo, type Layers, type Mode, type TickInfo } from "./globe/GlobeEngine";
import type { Country } from "./globe/geo";
import { fmtHM, fmtLat, fmtLon, localSolarTime, seasonName, solarElevation } from "./globe/astro";

const LAYER_DEFS: { key: keyof Layers; zh: string; en: string }[] = [
  { key: "clouds", zh: "云层", en: "Clouds" },
  { key: "atmosphere", zh: "大气散射", en: "Atmosphere" },
  { key: "night", zh: "城市灯光", en: "Night lights" },
  { key: "borders", zh: "国界 · 海岸线", en: "Borders" },
  { key: "grid", zh: "经纬网 · 回归线", en: "Graticule" },
  { key: "labels", zh: "城市与当地时间", en: "Cities" },
  { key: "autoRotate", zh: "自动旋转", en: "Auto-rotate" },
];

const SPEEDS: { v: number; label: string }[] = [
  { v: 1, label: "1×" },
  { v: 600, label: "10分/秒" },
  { v: 3600, label: "1时/秒" },
  { v: 86400, label: "1日/秒" },
];

function dayOfYearUTC(d: Date) {
  return Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000) + 1;
}

function fmtArea(km2: number) {
  if (km2 >= 1e4) return `${(km2 / 1e4).toFixed(km2 >= 1e6 ? 0 : 1)} 万 km²`;
  return `${Math.round(km2).toLocaleString()} km²`;
}

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const [progress, setProgress] = useState({ p: 0, label: "准备中" });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("planet");
  const [layers, setLayers] = useState<Layers>({
    clouds: true, borders: true, grid: false, night: true, labels: true, atmosphere: true, autoRotate: true,
  });
  const [tick, setTick] = useState<TickInfo | null>(null);
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const [selected, setSelected] = useState<Country | null>(null);
  const [query, setQuery] = useState("");
  const [countries, setCountries] = useState<Country[]>([]);
  const [panelOpen, setPanelOpen] = useState(() => window.innerWidth > 900);

  useEffect(() => {
    const host = hostRef.current!;
    const labels = labelRef.current!;
    const eng = new GlobeEngine(host, labels, {
      onProgress: (p, label) => setProgress({ p, label }),
      onHover: (h) => setHover(h),
      onSelect: (c) => setSelected(c),
      onTick: (t) => setTick(t),
    });
    engineRef.current = eng;
    eng
      .init()
      .then(() => {
        if (engineRef.current !== eng) return;
        setCountries([...eng.countries].sort((a, b) => b.areaKm2 - a.areaKm2));
        setTimeout(() => setReady(true), 350);
      })
      .catch((e) => {
        console.error(e);
        setError(String(e?.message ?? e));
      });
    return () => {
      eng.dispose();
      if (engineRef.current === eng) engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "g" || e.key === "G") switchMode(mode === "planet" ? "globe" : "planet");
      if (e.key === "Escape") engineRef.current?.select(0, false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const switchMode = (m: Mode) => {
    setMode(m);
    engineRef.current?.setMode(m);
  };
  const toggleLayer = (k: keyof Layers) => {
    setLayers((L) => {
      const n = { ...L, [k]: !L[k] };
      engineRef.current?.setLayer(k, n[k]);
      return n;
    });
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return countries
      .filter((c) => c.nameZh.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, countries]);

  const date = tick?.date ?? new Date();
  const sun = tick?.sun;
  const doy = dayOfYearUTC(date);
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60;
  const setDayHour = (d: number, h: number) => {
    const y = date.getUTCFullYear();
    engineRef.current?.setTime(Date.UTC(y, 0, 1) + (d - 1) * 86400000 + h * 3600000);
  };

  const selInfo = useMemo(() => {
    if (!selected || !sun) return null;
    const [lon, lat] = selected.centroid;
    const elev = solarElevation(lat, lon, sun);
    return {
      lat, lon, elev,
      lst: localSolarTime(lon, sun),
      state: elev > 0 ? "白昼" : elev > -6 ? "民用晨昏" : elev > -12 ? "航海晨昏" : elev > -18 ? "天文晨昏" : "黑夜",
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, sun?.lat, sun?.lon]);

  const hoverElev = hover && sun ? solarElevation(hover.lat, hover.lon, sun) : 0;
  const isGlobe = mode === "globe";

  return (
    <div className={`app ${isGlobe ? "is-globe" : "is-planet"} ${selected ? "has-sel" : ""}`}>
      <div ref={hostRef} className="absolute inset-0" />
      <div ref={labelRef} className="label-layer" />

      {/* ───────── Title ───────── */}
      <header className="pointer-events-none absolute left-5 top-5 z-20 select-none sm:left-8 sm:top-7">
        <div className="eyebrow">TERRA · GLOBUS TERRESTRIS</div>
        <h1 className="title">地球仪</h1>
        <div className="subtitle">
          {isGlobe ? "古典图书馆地球仪 · 黄铜子午圈 · 胡桃木支架" : "实时日照 · NASA 卫星影像 · 物理大气"}
        </div>
      </header>

      {/* ───────── Mode switch ───────── */}
      <div className="absolute left-1/2 top-5 z-30 -translate-x-1/2 sm:top-7">
        <div className="seg">
          <button className={!isGlobe ? "on" : ""} onClick={() => switchMode("planet")}>
            <span className="dot planet" />卫星实景
          </button>
          <button className={isGlobe ? "on" : ""} onClick={() => switchMode("globe")}>
            <span className="dot globe" />古典地球仪
          </button>
          <i className="seg-thumb" style={{ transform: `translateX(${isGlobe ? "100%" : "0"})` }} />
        </div>
      </div>

      {/* ───────── Right panel ───────── */}
      <button className="panel-toggle z-30" onClick={() => setPanelOpen((v) => !v)} aria-label="图层">
        {panelOpen ? "✕" : "☰"}
      </button>
      <aside className={`panel right-panel z-20 ${panelOpen ? "open" : ""}`}>
        <div className="panel-h">
          <span>检索</span>
          <em>Search</em>
        </div>
        <div className="search">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="国家或地区 · 中文 / English"
            spellCheck={false}
          />
          {results.length > 0 && (
            <ul>
              {results.map((c) => (
                <li key={c.index}>
                  <button
                    onClick={() => {
                      engineRef.current?.select(c.index, true);
                      setQuery("");
                    }}
                  >
                    <b>{c.nameZh}</b>
                    <span>{c.nameEn}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="panel-h mt-5">
          <span>图层</span>
          <em>Layers</em>
        </div>
        <div className="flex flex-col gap-1">
          {LAYER_DEFS.map((l) => {
            const disabled = isGlobe && (l.key === "clouds" || l.key === "atmosphere" || l.key === "night" || l.key === "labels");
            return (
              <button key={l.key} className={`row-toggle ${layers[l.key] ? "on" : ""} ${disabled ? "dim" : ""}`} onClick={() => toggleLayer(l.key)}>
                <span className="sw" />
                <span className="lbl">{l.zh}</span>
                <span className="en">{l.en}</span>
              </button>
            );
          })}
        </div>
        <div className="hint">
          拖拽旋转 · 滚轮缩放 · 点击国家查看详情
          <br />
          <kbd>G</kbd> 切换模式 · <kbd>Esc</kbd> 取消选择
        </div>
      </aside>

      {/* ───────── Time machine ───────── */}
      <section className="panel time-panel z-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="panel-h !mb-1">
              <span>时间</span>
              <em>{tick?.live ? "Live · 实时" : `Simulated · ${tick?.speed ?? 1}×`}</em>
            </div>
            <div className="clock">
              {date.toISOString().slice(0, 10)} <b>{date.toISOString().slice(11, 19)}</b> <small>UTC</small>
            </div>
            <div className="sub">
              本地 {date.toLocaleString("zh-CN", { hour12: false, month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })}
              {sun && <> · {seasonName(sun)}</>}
            </div>
          </div>
          <button className={`live ${tick?.live ? "on" : ""}`} onClick={() => engineRef.current?.setLive()}>
            <i />实时
          </button>
        </div>

        <div className="speeds">
          {SPEEDS.map((s) => (
            <button
              key={s.v}
              className={!tick?.live && tick?.speed === s.v ? "on" : ""}
              onClick={() => {
                if (s.v === 1) engineRef.current?.setSpeed(1), engineRef.current?.setTime(engineRef.current.getTime());
                else engineRef.current?.setSpeed(s.v);
              }}
            >
              {s.label}
            </button>
          ))}
          <button
            className={!tick?.live && tick?.speed === 0 ? "on" : ""}
            onClick={() => engineRef.current?.setSpeed(0)}
            title="暂停"
          >
            ❚❚
          </button>
        </div>

        <label className="slider">
          <span>日期</span>
          <input type="range" min={1} max={365} value={doy} onChange={(e) => setDayHour(+e.target.value, utcHours)} />
          <em>第 {doy} 天</em>
        </label>
        <label className="slider">
          <span>时刻</span>
          <input type="range" min={0} max={23.99} step={0.05} value={utcHours} onChange={(e) => setDayHour(doy, +e.target.value)} />
          <em>{fmtHM(utcHours)} UTC</em>
        </label>

        {sun && (
          <div className="sunbox">
            <div>
              <span>直射点</span>
              <b>{fmtLat(sun.lat)} · {fmtLon(sun.lon)}</b>
            </div>
            <div>
              <span>日地距离</span>
              <b>{sun.distAU.toFixed(4)} AU</b>
            </div>
            <div>
              <span>均时差</span>
              <b>{sun.eqt >= 0 ? "+" : "−"}{Math.abs(sun.eqt).toFixed(1)} 分</b>
            </div>
          </div>
        )}
      </section>

      {/* ───────── Selected country dossier ───────── */}
      {selected && selInfo && (
        <section className="panel dossier z-20" key={selected.index}>
          <button className="close" onClick={() => engineRef.current?.select(0, false)} aria-label="关闭">✕</button>
          <div className="eyebrow">{selected.iso ? `ISO 3166-1 · ${String(selected.iso).padStart(3, "0")}` : "Natural Earth"}</div>
          <h2>{selected.nameZh}</h2>
          <div className="en">{selected.nameEn}</div>
          <div className="grid2">
            <div><span>面积（球面积分）</span><b>约 {fmtArea(selected.areaKm2)}</b></div>
            <div><span>几何中心</span><b>{fmtLat(selInfo.lat, 1)} {fmtLon(selInfo.lon, 1)}</b></div>
            <div><span>当地视太阳时</span><b>{fmtHM(selInfo.lst)}</b></div>
            <div><span>太阳高度角</span><b>{selInfo.elev.toFixed(1)}°</b></div>
          </div>
          <div className={`daystate ${selInfo.elev > 0 ? "day" : "night"}`}>
            <i />{selInfo.state}
          </div>
          <div className="note">面积依据 Natural Earth 1:50m 多边形在 WGS84 平均半径球面上积分，含离岛，与官方统计可能略有出入。</div>
        </section>
      )}

      {/* ───────── Hover tooltip ───────── */}
      {hover && ready && (
        <div className="tooltip z-40" style={{ transform: `translate3d(${hover.x + 18}px, ${hover.y + 14}px, 0)` }}>
          {hover.country ? (
            <>
              <b>{hover.country.nameZh}</b>
              <span>{hover.country.nameEn}</span>
            </>
          ) : (
            <b className="sea">海洋</b>
          )}
          <em>
            {fmtLat(hover.lat)} {fmtLon(hover.lon)}
            {sun && !isGlobe && <> · 太阳高度 {hoverElev.toFixed(1)}°</>}
          </em>
        </div>
      )}

      {/* ───────── Credits ───────── */}
      <footer className="credits z-10">
        影像 NASA Blue Marble / Black Marble · 地形 SRTM 衍生 · 疆界 Natural Earth 1:50m · 太阳历表 USNO 近似算法（≈1′）
        {tick && <span className="fps"> · {Math.round(tick.fps)} fps</span>}
      </footer>

      {/* ───────── Loader ───────── */}
      <div className={`loader ${ready ? "done" : ""}`}>
        <div className="loader-inner">
          <svg className="loader-globe" viewBox="0 0 120 120" aria-hidden>
            <circle cx="60" cy="60" r="44" />
            <ellipse cx="60" cy="60" rx="18" ry="44" />
            <ellipse cx="60" cy="60" rx="34" ry="44" />
            <line x1="16" y1="60" x2="104" y2="60" />
            <path d="M22 38 H98 M22 82 H98" />
            <circle cx="60" cy="60" r="54" className="ring" />
          </svg>
          <div className="eyebrow">TERRA · GLOBUS TERRESTRIS</div>
          <div className="loader-title">地球仪</div>
          <div className="bar"><i style={{ width: `${Math.round(progress.p * 100)}%` }} /></div>
          <div className="loader-step">{error ? `加载失败：${error}` : progress.label}</div>
        </div>
      </div>
    </div>
  );
}
