import { asset } from "../engine/media";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Book3D, camAt, mapToWorld, type CamKey } from "../engine/book3d";
import { W, lineStart, sceneRange, seg, eo3, eo5, eio, eio5 } from "../engine/core";
import { CITIES, ROADS, TOUR } from "../data/world";
import { Brush, Wipe, drawProps } from "./kit";

const GOLD = "#e3c98d", RED = "#c0402e", SILK = "#d6ccb2";
const NUM = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十", "十一", "十二", "十三"];

let KEYS: CamKey[] | null = null;
function keys(): CamKey[] {
  if (KEYS) return KEYS;
  const bs = sceneRange("book").start, b0 = lineStart("book", 0), b2 = lineStart("book", 2);
  const tYin = W("book", 1, "阴页"), tYang = W("book", 1, "阳页"), tGou = W("book", 1, "金沟");
  const k: CamKey[] = [
    { t: bs, pos: [0, 15, 11], tgt: [0, 0, 0] },
    { t: b0 + 2.8, pos: [0, 9.6, 8.2], tgt: [0, 0, 0.6] },
    { t: tYin - 0.5, pos: [-0.4, 9.1, 7.7], tgt: [-0.3, 0, 0.5] },
    { t: tYin + 1.0, pos: [-4.4, 6.3, 5.6], tgt: [-2.6, 0, 0] },
    { t: tYang - 0.35, pos: [-4.1, 6.0, 5.3], tgt: [-2.5, 0, 0] },
    { t: tYang + 1.0, pos: [4.4, 6.3, 5.6], tgt: [2.6, 0, 0] },
    { t: tGou - 0.7, pos: [4.1, 6.0, 5.3], tgt: [2.5, 0, 0] },
    { t: tGou + 1.5, pos: [0.4, 1.3, 5.6], tgt: [0, 0.12, -0.6] },
    { t: b2 - 0.3, pos: [0.2, 1.05, 4.5], tgt: [0, 0.12, -1.6] },
    { t: b2 + 2.6, pos: [0, 10.6, 7.6], tgt: [0, 0, 0.45] },
  ];
  let last = k[k.length - 1];
  TOUR.forEach((c, i) => {
    const ct = lineStart("cities", i);
    const city = CITIES.find((x) => x.id === c.id)!;
    const p = mapToWorld(city.pos[0], city.pos[1]);
    const sx = p.x < 0 ? 1.25 : -1.25;
    k.push({ t: ct - 1.0, pos: last.pos, tgt: last.tgt });
    last = { t: ct + 0.9, pos: [p.x + sx * 0.25, 3.3, p.z + 3.5], tgt: [p.x + sx, 0, p.z + 0.25] };
    k.push(last);
  });
  const w0 = lineStart("wuzi", 0), we = sceneRange("wuzi").end;
  k.push({ t: w0 - 1.1, pos: last.pos, tgt: last.tgt });
  k.push({ t: w0 + 1.8, pos: [0, 4.8, 7.8], tgt: [0, 0, 1.7] });
  k.push({ t: we + 1, pos: [0, 2.9, 5.3], tgt: [0, 0, 2.45] });
  KEYS = k;
  return k;
}

export function BookScenes({ t, fontsReady }: { t: number; fontsReady: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const book = useRef<Book3D | null>(null);
  const labels = useRef<Record<string, HTMLDivElement | null>>({});
  const [initialized, setInitialized] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const start = sceneRange("book").start, end = sceneRange("wuzi").end;
  const active = t > start - 0.1 && t < end + 1.2;

  useEffect(() => {
    if (!cv.current) return;
    book.current = new Book3D(cv.current);
    setWebglOk(book.current.ok);
    if (new URLSearchParams(location.search).has("debug")) {
      const hook = (window as unknown as { __wx?: Record<string, unknown> }).__wx;
      if (hook) hook.book = book.current;
    }
    setInitialized(true);
    const onR = () => { const r = cv.current!.getBoundingClientRect(); book.current?.resize(Math.max(2, r.width), Math.max(2, r.height)); };
    onR(); window.addEventListener("resize", onR);
    return () => { window.removeEventListener("resize", onR); book.current?.dispose(); book.current = null; };
  }, []);
  useEffect(() => { if (fontsReady) book.current?.setFont(`"WX Kai", "Kaiti SC", "STKaiti", serif`); }, [fontsReady]);

  const b2 = lineStart("book", 2);
  const tourIdx = TOUR.findIndex((_, i) => t >= lineStart("cities", i) - 0.3 && (i === TOUR.length - 1 ? t < lineStart("wuzi", 0) - 0.6 : t < lineStart("cities", i + 1) - 0.3));
  useLayoutEffect(() => {
    const B = book.current; if (!B || !active) return;
    const r = cv.current!.getBoundingClientRect();
    if (Math.abs(B.camera.aspect - r.width / r.height) > 0.01) B.resize(r.width, r.height);
    const b0 = lineStart("book", 0), b2 = lineStart("book", 2);
    const open = eio5(seg(t, b0 - 0.2, b0 + 2.6));
    const cam = camAt(keys(), t, eio);
    const ign: Record<string, number> = {};
    CITIES.forEach((c, i) => { ign[c.id] = c.id === "wuzi" ? eo3(seg(t, lineStart("wuzi", 0), lineStart("wuzi", 0) + 1.5)) * 0.6 : eo5(seg(t, b2 + i * 0.22, b2 + i * 0.22 + 0.8)); });
    let act: string | null = null;
    TOUR.forEach((c, i) => { if (t >= lineStart("cities", i) - 0.3) act = c.id; });
    if (t >= lineStart("wuzi", 0) - 0.5) act = "wuzi";
    if (t < lineStart("cities", 0) - 0.3) act = null;
    B.render(t, open, cam, ign, act);
    if (!B.ok) { if (webglOk) setWebglOk(false); return; }
    CITIES.forEach((c) => {
      const el = labels.current[c.id]; if (!el) return;
      const p = B.project(c.id), isAct = TOUR[tourIdx]?.id === c.id;
      el.style.left = `${p.x}px`; el.style.top = `${p.y - (isAct ? 120 : 46)}px`;
      const touring = tourIdx >= 0;
      const cardLeft = touring && CITIES.find((x) => x.id === TOUR[tourIdx].id)!.pos[0] < 500 ? 1150 : 150;
      const underCard = touring && !isAct && p.x > cardLeft - 40 && p.x < cardLeft + 690 && p.y > 170 && p.y < 720;
      el.style.visibility = p.vis && p.x > 50 && p.x < 1870 && p.y > 145 && p.y < 980 && !underCard ? "visible" : "hidden";
    });
  }, [t, active, initialized, tourIdx, webglOk]);

  const po = seg(t, end - 0.15, end + 1.0);
  const clip = po > 0 ? `polygon(${eo3(po) * 120 - 20}% 0, 100% 0, 100% 100%, ${eo3(po) * 120 - 45}% 100%)` : undefined;
  const pi = eo3(seg(t, start, start + 1.2));
  return (
    <div style={{ position: "absolute", inset: 0, visibility: active ? "visible" : "hidden", clipPath: clip, WebkitClipPath: clip }}>
      <canvas ref={cv} style={{ position: "absolute", inset: 0, width: 1920, height: 1080, clipPath: `circle(${pi * 120}% at 50% 50%)` }} />
      {active && (
        <>
          {!webglOk && <BookMapFallback tourIndex={tourIdx} />}
          {/* 京名：随账图投影浮在城上 */}
          {CITIES.filter((c) => c.id !== "wuzi").map((c, i) => {
            const at = c.id === "wuzi" ? lineStart("wuzi", 0) + 0.6 : b2 + i * 0.22 + 0.2;
            const isAct = TOUR[tourIdx]?.id === c.id;
            const touring = tourIdx >= 0;
            return (
              <div ref={(el) => { labels.current[c.id] = el; }} key={c.id} style={{ position: "absolute", left: 0, top: 0, visibility: webglOk ? undefined : "hidden", transform: "translateX(-50%)", whiteSpace: "nowrap", textShadow: "0 3px 14px #000, 0 0 2px #000" }}>
                {touring && !isAct
                  ? <span className="f-kai" style={{ fontSize: 24, color: "rgba(214,204,178,.55)" }}>{c.name}</span>
                  : <Brush text={c.name} t={t} at={at} per={0.07} dur={0.4} className="f-brush" style={{ fontSize: isAct ? 64 : 34, color: isAct ? GOLD : SILK }} />}
              </div>
            );
          })}
          {/* 阴页 · 阳页 · 金沟 题签 */}
          <BookCaptions t={t} />
          {/* 巡游卡 */}
          {TOUR.map((c, i) => <CityCard key={c.id} i={i} t={t} />)}
          <Wuzi t={t} />
        </>
      )}
    </div>
  );
}

function BookMapFallback({ tourIndex }: { tourIndex: number }) {
  const byId = Object.fromEntries(CITIES.map((c) => [c.id, c]));
  const cardLeft = tourIndex < 0 ? -10000 : byId[TOUR[tourIndex].id].pos[0] < 500 ? 1150 : 150;
  return (
    <svg viewBox="0 0 1000 760" preserveAspectRatio="none" width={1920} height={1080} style={{ position: "absolute", inset: 0 }} aria-label="中界世界账图">
      <defs>
        <linearGradient id="fallback-paper" x1="0" x2="1"><stop stopColor="#15171b" /><stop offset=".49" stopColor="#211e18" /><stop offset=".5" stopColor="#0b0c0e" /><stop offset=".51" stopColor="#211e18" /><stop offset="1" stopColor="#15171b" /></linearGradient>
        <linearGradient id="fallback-gutter" x1="0" x2="1"><stop stopColor="#4d3714" stopOpacity="0" /><stop offset=".5" stopColor="#edc364" /><stop offset="1" stopColor="#4d3714" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1000" height="760" fill="url(#fallback-paper)" />
      {[...Array(19)].map((_, i) => <line key={`x${i}`} x1={i * 50} y1="0" x2={i * 50} y2="760" stroke="#c8a35a" strokeOpacity={i % 5 ? .1 : .22} />)}
      {[...Array(16)].map((_, i) => <line key={`y${i}`} x1="0" y1={i * 50} x2="1000" y2={i * 50} stroke="#c8a35a" strokeOpacity={i % 5 ? .1 : .22} />)}
      <rect x="38" y="40" width="428" height="680" fill="none" stroke="#c0402e" strokeOpacity=".4" />
      <rect x="534" y="40" width="428" height="680" fill="none" stroke="#c0402e" strokeOpacity=".4" />
      <rect x="472" y="0" width="56" height="760" fill="url(#fallback-gutter)" opacity=".78" />
      {ROADS.map(([a, b, kind], i) => {
        const A = byId[a], B = byId[b];
        return <line key={i} x1={A.pos[0]} y1={A.pos[1]} x2={B.pos[0]} y2={B.pos[1]} stroke={kind === "桥" ? "#e3c98d" : kind === "脊" ? "#c0402e" : "#d6ccb2"} strokeOpacity={kind === "道" ? .42 : .7} strokeWidth={kind === "道" ? 1.5 : 2.2} strokeDasharray={kind === "脊" ? "7 6" : kind === "桥" ? "2 5" : undefined} />;
      })}
      {CITIES.map((c) => <g key={c.id}>
        <circle cx={c.pos[0]} cy={c.pos[1]} r={c.id === "wuzi" ? 17 : 14} fill="rgba(10,10,12,.8)" stroke={c.id === "wuzi" ? "#d6ccb2" : "#c8a35a"} strokeWidth="2" strokeDasharray={c.id === "wuzi" ? "4 4" : undefined} />
        {c.id !== "wuzi" && <rect x={c.pos[0] - 4} y={c.pos[1] - 4} width="8" height="8" fill="#c0402e" />}
        {!(c.pos[0] * 1.92 > cardLeft - 45 && c.pos[0] * 1.92 < cardLeft + 690 && (c.pos[1] - 24) * 1080 / 760 > 145 && (c.pos[1] - 24) * 1080 / 760 < 720) && <text x={c.pos[0]} y={c.pos[1] - 24} fill="#e3c98d" fontSize="17" textAnchor="middle" className="f-kai">{c.name}</text>}
      </g>)}
      <text x="500" y="236" textAnchor="middle" fill="#e3c98d" fontSize="18" className="f-kai">金沟 · 装订线</text>
      <text x="45" y="742" textAnchor="start" fill="#d6ccb2" fillOpacity=".6" fontSize="13" className="f-kai">WebGL 不可用 · 以平面账图继续开册</text>
    </svg>
  );
}

function BookCaptions({ t }: { t: number }) {
  const tYin = W("book", 1, "阴页"), tYang = W("book", 1, "阳页"), tGou = W("book", 1, "金沟"), b0 = lineStart("book", 0), b2 = lineStart("book", 2);
  return (
    <>
      <Wipe t={t} at={b0 + 0.6} dur={1} out={tYin - 0.6} style={{ position: "absolute", left: 140, top: 110 }}>
        <div className="f-kai" style={{ fontSize: 26, color: GOLD, letterSpacing: 10 }}>中界 · 世界账图</div>
        <div className="f-brush" style={{ fontSize: 88, color: SILK }}>一本摊开的旧账册</div>
      </Wipe>
      <Wipe t={t} at={tYin - 0.1} dur={0.8} out={tYang - 0.4} style={{ position: "absolute", left: 1280, top: 300 }}>
        <div className="f-brush" style={{ fontSize: 130, color: SILK }}>阴页</div>
        <div className="f-kai" style={{ fontSize: 30, color: GOLD, letterSpacing: 6 }}>左 · 六京</div>
      </Wipe>
      <Wipe t={t} at={tYang - 0.1} dur={0.8} dir="left" out={tGou - 0.5} style={{ position: "absolute", left: 280, top: 300 }}>
        <div className="f-brush" style={{ fontSize: 130, color: SILK }}>阳页</div>
        <div className="f-kai" style={{ fontSize: 30, color: GOLD, letterSpacing: 6 }}>右 · 六京</div>
      </Wipe>
      <Wipe t={t} at={tGou + 0.4} dur={1} dir="down" out={b2 + 0.2} style={{ position: "absolute", left: 1390, top: 190, textAlign: "left" }}>
        <div className="f-brush" style={{ fontSize: 120, color: "#f3d27a", textShadow: "0 0 30px rgba(243,210,122,.55)" }}>金沟</div>
        <div className="f-kai" style={{ fontSize: 30, color: SILK, letterSpacing: 4, lineHeight: 1.6 }}>两页之间的装订线<br />宽百丈 · 水色如熔金<br /><span style={{ color: "rgba(214,204,178,.6)", fontSize: 24 }}>传言沟底有路，直通灰廊</span></div>
      </Wipe>
      <Wipe t={t} at={b2 + 1.6} dur={1} out={lineStart("cities", 0) - 0.6} style={{ position: "absolute", left: 510, top: 70, width: 900, textAlign: "center" }}>
        <div className="f-brush" style={{ fontSize: 72, color: GOLD }}>十三京 · 星布</div>
      </Wipe>
    </>
  );
}

function CityCard({ i, t }: { i: number; t: number }) {
  const c = TOUR[i];
  const city = CITIES.find((x) => x.id === c.id)!;
  const ct = lineStart("cities", i);
  const out = i < TOUR.length - 1 ? lineStart("cities", i + 1) - 0.75 : lineStart("wuzi", 0) - 0.9;
  const left = city.pos[0] < 500;
  const x = left ? 1150 : 150;
  const idx = CITIES.indexOf(city);
  if (t < ct - 0.6 || t > out + 1) return null;
  const lt = t - ct;
  return (
    <Wipe t={t} at={ct - 0.25} dur={0.9} dir={left ? "left" : "right"} out={out} style={{ position: "absolute", left: x, top: 170, width: 640 }}>
      <div style={{ padding: "34px 40px 36px", background: "linear-gradient(160deg, rgba(10,13,17,.97), rgba(10,13,17,.93))", border: "1px solid rgba(200,163,90,.45)", boxShadow: "0 30px 80px rgba(0,0,0,.6), inset 0 0 0 6px rgba(200,163,90,.06)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div className="f-kai" style={{ fontSize: 22, color: GOLD, letterSpacing: 3, whiteSpace: "nowrap" }}>第{NUM[idx]}京 · {city.page}页 · {city.tag}</div>
            <div className="f-brush" style={{ fontSize: 132, lineHeight: 1.1, color: SILK }}>{city.name}</div>
            <div className="f-kai" style={{ fontSize: 28, color: "rgba(214,204,178,.8)" }}>塔：{city.tower}</div>
          </div>
          <CityIcon kind={c.icon} lt={lt} />
        </div>
        <div style={{ height: 1, background: `linear-gradient(90deg, ${RED}, transparent)`, margin: "22px 0 18px", transform: `scaleX(${eo3(seg(lt, 0.3, 1.2))})`, transformOrigin: "left" }} />
        <div className="f-brush" style={{ fontSize: 50, color: GOLD }}><Brush text={c.note} t={t} at={ct + 0.7} per={0.08} className="f-brush" /></div>
        <div className="f-kai" style={{ fontSize: 26, color: "rgba(214,204,178,.75)", marginTop: 10, letterSpacing: 2 }}>{c.sub}</div>
        <div className="f-kai" style={{ fontSize: 24, color: "rgba(200,163,90,.75)", marginTop: 16 }}>京训：{city.motto}</div>
      </div>
    </Wipe>
  );
}

function CityIcon({ kind, lt }: { kind: string; lt: number }) {
  const S = 190, c = S / 2;
  const st = { stroke: GOLD, fill: "none", strokeWidth: 3 } as const;
  if (kind === "clock") {
    // 秒针每走一格都慢半拍：顿一下再追
    const tick = Math.floor(lt * 1.2); const frac = (lt * 1.2) % 1; const lag = frac < 0.65 ? 0 : eo3((frac - 0.65) / 0.35);
    const a = ((tick + lag) / 60) * Math.PI * 2 * 5 - Math.PI / 2;
    return (
      <svg width={S} height={S}>
        <circle cx={c} cy={c} r={80} {...st} {...drawProps(lt, 0, 1)} transform={`rotate(-90 ${c} ${c})`} />
        {Array.from({ length: 12 }).map((_, i) => { const q = (i / 12) * Math.PI * 2; return <line key={i} x1={c + Math.cos(q) * 70} y1={c + Math.sin(q) * 70} x2={c + Math.cos(q) * 78} y2={c + Math.sin(q) * 78} stroke={GOLD} strokeWidth={2} />; })}
        <line x1={c} y1={c} x2={c + Math.cos(a) * 64} y2={c + Math.sin(a) * 64} stroke={RED} strokeWidth={3} strokeLinecap="round" />
        <line x1={c} y1={c} x2={c + Math.cos(-1.2) * 40} y2={c + Math.sin(-1.2) * 40} stroke={SILK} strokeWidth={5} strokeLinecap="round" />
        <text x={c} y={c + 44} textAnchor="middle" fill={RED} fontSize={20} className="f-kai">−1 息</text>
      </svg>
    );
  }
  if (kind === "scale") {
    const tilt = Math.sin(lt * 2.2) * 14 * Math.exp(-lt * 0.35);
    return (
      <svg width={S} height={S}>
        <line x1={c} y1={30} x2={c} y2={170} {...st} />
        <g transform={`rotate(${tilt} ${c} 50)`}>
          <line x1={20} y1={50} x2={170} y2={50} {...st} />
          <path d="M 20 50 L 6 110 L 34 110 Z M 170 50 L 156 110 L 184 110 Z" {...st} strokeWidth={2} />
          <text x={20} y={140} textAnchor="middle" fill={GOLD} fontSize={28} className="f-brush" transform={`rotate(${-tilt} 20 130)`}>丰</text>
          <text x={170} y={140} textAnchor="middle" fill={SILK} fontSize={28} className="f-brush" transform={`rotate(${-tilt} 170 130)`}>歉</text>
        </g>
      </svg>
    );
  }
  if (kind === "stars") {
    const pts = [[30, 140], [60, 70], [100, 110], [140, 40], [165, 95], [120, 160]];
    return (
      <svg width={S} height={S}>
        <path d={pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ")} {...st} strokeWidth={1.6} {...drawProps(lt, 0.2, 2.2)} />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4 + 2 * Math.sin(lt * 3 + i)} fill={GOLD} opacity={seg(lt, i * 0.3, i * 0.3 + 0.3)} />)}
        <circle cx={c} cy={c} r={88} stroke={GOLD} strokeOpacity={0.3} fill="none" strokeDasharray="3 6" transform={`rotate(${lt * 10} ${c} ${c})`} />
      </svg>
    );
  }
  if (kind === "sun") {
    const p = eo3(seg(lt, 0.4, 3.5)); const ex = eo3(seg(lt, 3.8, 5.0));
    return (
      <svg width={S} height={S}>
        <path d={`M 15 120 A 80 80 0 0 1 175 120`} stroke={GOLD} strokeOpacity={0.4} fill="none" strokeWidth={2} />
        <circle cx={c + Math.cos(Math.PI - p * Math.PI) * 80} cy={120 - Math.sin(p * Math.PI) * 80} r={13} fill="#f3d27a" />
        <rect x={15} y={150} width={160} height={14} fill="none" stroke={SILK} strokeOpacity={0.6} />
        <rect x={15} y={150} width={80} height={14} fill={GOLD} opacity={0.7} />
        <rect x={95} y={150} width={80 * (1 - ex * 0)} height={14} fill="#223" />
        <rect x={175 - 13 * ex} y={150} width={13 * ex} height={14} fill={RED} />
        <text x={c} y={185} textAnchor="middle" fill={RED} fontSize={18} className="f-kai" opacity={ex}>＋一月</text>
      </svg>
    );
  }
  if (kind === "brush") {
    return (
      <svg width={S} height={S}>
        {["某甲", "某乙", "某丙"].map((n, i) => (
          <g key={i}>
            <text x={40 + i * 55} y={40} fill={SILK} fontSize={34} className="f-song" style={{ writingMode: "vertical-rl" }}>{n}</text>
            <line x1={52 + i * 55} y1={30} x2={52 + i * 55} y2={120} stroke={RED} strokeWidth={4} {...drawProps(lt, 0.8 + i * 0.9, 0.5)} />
          </g>
        ))}
      </svg>
    );
  }
  // stake
  return (
    <svg width={S} height={S}>
      <defs><linearGradient id="fogg" x1="0" x2="1"><stop offset="0" stopColor="#bbb" stopOpacity="0" /><stop offset=".5" stopColor="#ccc" stopOpacity=".35" /><stop offset="1" stopColor="#ddd" stopOpacity=".6" /></linearGradient></defs>
      <rect x={c} y={10} width={c} height={170} fill="url(#fogg)" transform={`translate(${Math.sin(lt) * 4} 0)`} />
      <path d={`M ${c - 14} 160 L ${c - 14} 50 L ${c} 30 L ${c + 14} 50 L ${c + 14} 160 Z`} fill="#2a2420" stroke={GOLD} strokeWidth={2.5} />
      <text x={c} y={110} textAnchor="middle" fill={RED} fontSize={22} className="f-song" fontWeight={900}>存</text>
      <text x={40} y={175} fill={GOLD} fontSize={20} className="f-kai">账</text>
      <text x={150} y={175} fill={SILK} fontSize={20} className="f-kai">雾</text>
    </svg>
  );
}

function Wuzi({ t }: { t: number }) {
  const w0 = lineStart("wuzi", 0), w1 = lineStart("wuzi", 1);
  const tXiao = W("wuzi", 1, "字消"), tYue = W("wuzi", 1, "曰");
  const fog = eo3(seg(t, w0 - 0.6, w0 + 2.5));
  if (t < w0 - 1) return null;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: fog * 0.9, background: `radial-gradient(60% 50% at ${50 + Math.sin(t * 0.2) * 8}% 70%, rgba(190,190,185,.0) 20%, rgba(150,150,145,.28) 60%, rgba(20,22,26,.7) 100%)` }} />
      <img src={asset("img/mountains.webp")} alt="" style={{ position: "absolute", left: -200 + (t - w0) * 12, top: 560, width: 2400, opacity: fog * 0.28, filter: "blur(6px)", transform: "scaleY(-1)" }} />
      <Wipe t={t} at={w0 + 0.1} dur={1} style={{ position: "absolute", left: 160, top: 160 }}>
        <div className="f-kai" style={{ fontSize: 28, color: "rgba(214,204,178,.7)", letterSpacing: 10 }}>第十三京 · 两页之间 · 方位存疑</div>
      </Wipe>
      <div style={{ position: "absolute", left: 160, top: 220 }}>
        <Brush text="无字京" t={t} at={W("wuzi", 0, "十三京") + 0.2} per={0.18} className="f-brush" style={{ fontSize: 150, color: "rgba(214,204,178,.9)" }} out={W("wuzi", 0, "空白")} outDur={1.6} />
      </div>
      <div style={{ position: "absolute", left: 1150, top: 200, height: 640 }}>
        <Brush text="其京曰——" t={t} at={w1 + 0.1} per={0.2} vertical className="f-brush" style={{ fontSize: 108, color: SILK, lineHeight: 1.05 }} out={tXiao - 0.1} outDur={1.4} />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <circle cx={1340} cy={260} r={6} fill={RED} opacity={seg(t, tYue, tYue + 0.3) * (1 - seg(t, tXiao, tXiao + 1))} />
      </svg>
      <Wipe t={t} at={tXiao + 1.2} dur={1.2} style={{ position: "absolute", left: 160, top: 760 }}>
        <div className="f-kai" style={{ fontSize: 34, color: "rgba(214,204,178,.75)", letterSpacing: 6 }}>京谚：账要平，别记我。</div>
        <div className="f-kai" style={{ fontSize: 24, color: "rgba(200,163,90,.6)", marginTop: 10, letterSpacing: 4 }}>护城河名墨池 · 没人认领的字，都沉在池底</div>
      </Wipe>
    </>
  );
}
