import { asset } from "../engine/media";
import { W, lineStart, sceneRange, seg, eo3, eo5, eio, eio5, lerp, VO } from "../engine/core";
import { ERAS, SUILING } from "../data/world";
import { Brush, Wipe, Seal, SceneShell, drawProps } from "./kit";

const GOLD = "#e3c98d", GOLD2 = "#c8a35a", RED = "#c0402e", RED2 = "#e0674f", SILK = "#d6ccb2";

/* ───────────── 十 · 七账期（手卷横移） ───────────── */
export function Eras({ t }: { t: number }) {
  const r = sceneRange("eras");
  const l0 = lineStart("eras", 0), l1 = lineStart("eras", 1), l2 = lineStart("eras", 2);
  const tSi = W("eras", 1, "撕"), tQing = W("eras", 1, "天倾"), tMing = W("eras", 2, "名字");
  const CW = 430, GAP = 50, X0 = 200;
  const cx = (i: number) => X0 + i * (CW + GAP) + CW / 2;
  // 镜头：横扫六期 → 推近第三期 → 移至第六期
  const keys: [number, number, number][] = [[r.start, cx(0) + 300, 0.82], [l0 + 0.2, cx(0) + 380, 0.82], [l1 - 0.9, cx(5), 0.82], [l1 + 0.4, cx(2), 1.18], [l2 - 0.6, cx(2), 1.22], [l2 + 0.8, cx(5), 1.18], [r.end + 1, cx(5) + 120, 1.14]];
  let camX = keys[0][1], sc = keys[0][2];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, xa, sa] = keys[i], [tb, xb, sb] = keys[i + 1];
    if (t >= ta && t <= tb) { const p = eio(seg(t, ta, tb)); camX = lerp(xa, xb, p); sc = lerp(sa, sb, p); break; }
    if (t > tb) { camX = xb; sc = sb; }
  }
  const quake = seg(t, tSi, tSi + 1.6) > 0 && seg(t, tSi, tSi + 1.6) < 1 ? (1 - seg(t, tSi, tSi + 1.6)) * 9 : 0;
  const qx = Math.sin(t * 61) * quake, qy = Math.cos(t * 53) * quake;
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      <div style={{ position: "absolute", left: 140, top: 70 }}>
        <Brush text="历纪 · 七账期" t={t} at={l0 - 0.3} per={0.1} className="f-brush" style={{ fontSize: 60, color: GOLD }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 3600, height: 1080, transform: `translate(${960 - camX * sc + qx}px, ${qy}px) scale(${sc})`, transformOrigin: "0 540px" }}>
        <svg width={3600} height={1080} style={{ position: "absolute", inset: 0 }}>
          <line x1={120} y1={250} x2={3500} y2={250} stroke={GOLD2} strokeWidth={6} {...drawProps(t, r.start, 2.4, eio)} />
          <line x1={120} y1={830} x2={3500} y2={830} stroke={GOLD2} strokeWidth={6} {...drawProps(t, r.start + 0.2, 2.4, eio)} />
        </svg>
        {ERAS.map((E, i) => {
          const x = X0 + i * (CW + GAP);
          const app = eo5(seg(t, r.start + 0.4 + i * 0.22, r.start + 1.2 + i * 0.22));
          const crack = i === 2 ? eo5(seg(t, tSi - 0.05, tSi + 0.6)) : 0;
          const erase = i === 5 ? eo3(seg(t, tMing - 0.2, tMing + 1.2)) : 0;
          const live = i === 6;
          const crackPath = "M 230 0 L 205 90 L 250 170 L 200 260 L 245 360 L 210 450 L 240 540";
          return (
            <div key={i} style={{ position: "absolute", left: x, top: 280, width: CW, height: 520, clipPath: `inset(${(1 - app) * 100}% 0 0 0)` }}>
              {[0, 1].map((half) => (
                <div key={half} style={{
                  position: "absolute", inset: 0,
                  clipPath: crack > 0 ? (half === 0 ? "polygon(0 0, 53% 0, 48% 17%, 58% 33%, 46% 50%, 57% 67%, 49% 83%, 56% 100%, 0 100%)" : "polygon(53% 0, 100% 0, 100% 100%, 56% 100%, 49% 83%, 57% 67%, 46% 50%, 58% 33%, 48% 17%)") : half === 0 ? undefined : "inset(0 0 0 100%)",
                  transform: crack > 0 ? `translate(${(half ? 1 : -1) * crack * 22}px, ${crack * (half ? 14 : -6)}px) rotate(${(half ? 1 : -1) * crack * 2.5}deg)` : undefined,
                  background: live ? "linear-gradient(180deg, rgba(60,18,14,.6), rgba(14,15,18,.85))" : "linear-gradient(180deg, rgba(24,22,20,.92), rgba(14,15,18,.85))",
                  border: `1px solid ${live ? "rgba(224,103,79,.6)" : "rgba(200,163,90,.35)"}`, padding: "34px 32px",
                }}>
                  <div className="f-kai" style={{ fontSize: 26, color: GOLD, letterSpacing: 6 }}>{E.no}</div>
                  <div className="f-brush" style={{ fontSize: 96, color: live ? RED2 : SILK, lineHeight: 1.2 }}>{E.name}</div>
                  <div className="f-kai" style={{ fontSize: 26, color: "rgba(214,204,178,.6)", letterSpacing: 4 }}>{E.span}</div>
                  <div style={{ height: 1, background: "rgba(200,163,90,.35)", margin: "24px 0" }} />
                  <div className="f-kai" style={{ fontSize: 30, color: SILK, lineHeight: 1.6 }}>
                    {i === 5 ? (<>篡录门一夜改去<span style={{ display: "inline-block", color: RED2, filter: `blur(${erase * 10}px)`, opacity: 1 - erase, transform: `translateY(${-erase * 30}px) scale(${1 + erase * 0.4})` }}>一城之名</span><span style={{ opacity: erase, color: "rgba(214,204,178,.35)" }}>{erase > 0.5 ? "　□□" : ""}</span></>) : E.ev}
                  </div>
                </div>
              ))}
              {i === 2 && crack > 0 && (
                <svg width={CW} height={520} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
                  <path d={crackPath} stroke={RED2} strokeWidth={5} fill="none" style={{ filter: "drop-shadow(0 0 12px #e0674f)" }} opacity={1 - seg(t, tSi + 0.5, tSi + 2)} />
                </svg>
              )}
              {i === 2 && <div style={{ position: "absolute", left: 20, top: 420 }}><Seal t={t} at={tQing} text="十不存一" size={100} /></div>}
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
}

/* ───────────── 十一 · 岁令 ───────────── */
const ORDERS = ["旧账封存，新账开张", "秤不校，一年的粮账都是斜的", "水账对得上，船才许开", "只晒，不誊", "昼要入库，账要入册", "出山入山，都对一遍针",
  "亡者销账，生者不签", "檐灯照差，满者灭灯", "声能过河，人不过河", "桩动一步，账挪一里", "开库放昼，昼各有主", "小年糊嘴，除夜结账"];
export function Suiling({ t }: { t: number }) {
  const r = sceneRange("suiling");
  const l0 = lineStart("suiling", 0), l1 = lineStart("suiling", 1);
  const words = VO.lines.find((l) => l.scene === "suiling" && l.k === 1)!.words.filter((w) => w.w.replace(/[，。、\s]/g, "").length > 0);
  // 按字展开（edge-tts 可能把两字并成一词）
  const charTimes: number[] = [];
  words.forEach((w) => { const cs = [...w.w.replace(/[，。、\s]/g, "")]; cs.forEach((_, j) => charTimes.push(w.t + (w.d / cs.length) * j)); });
  const tAt = (i: number) => charTimes[i] ?? l1 + i * 0.55;
  let cur = -1; for (let i = 0; i < 12; i++) if (t >= tAt(i) - 0.05) cur = i;
  const R = 320, cx = 960, cy = 520;
  const rot = (t - r.start) * -1.5;
  const ringIn = eo5(seg(t, l0 + 0.3, l0 + 2.6));
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      <div style={{ position: "absolute", left: 140, top: 90 }}>
        <Brush text="岁令" t={t} at={W("suiling", 0, "岁令") - 0.2} per={0.2} className="f-brush" style={{ fontSize: 120, color: GOLD }} />
        <div className="f-kai" style={{ fontSize: 26, color: "rgba(214,204,178,.65)", letterSpacing: 6, marginTop: 8, clipPath: `inset(0 ${(1 - eo3(seg(t, W("suiling", 0, "黄历") - 0.3, W("suiling", 0, "黄历") + 0.8))) * 100}% 0 0)` }}>中界不印黄历</div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={cx} cy={cy} r={R + 110} fill="none" stroke={GOLD2} strokeOpacity={0.35} {...drawProps(t, l0, 2.2, eio)} transform={`rotate(-90 ${cx} ${cy})`} />
        <circle cx={cx} cy={cy} r={R - 70} fill="none" stroke={GOLD2} strokeOpacity={0.3} {...drawProps(t, l0 + 0.3, 2.2, eio)} transform={`rotate(-90 ${cx} ${cy})`} />
        <g transform={`rotate(${rot} ${cx} ${cy})`}>
          {SUILING.map(([m, name, ch], i) => {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
            const lit = eo3(seg(t, tAt(i) - 0.05, tAt(i) + 0.3));
            const xo = cx + Math.cos(a) * (R + 72), yo = cy + Math.sin(a) * (R + 72);
            const show = seg(t, l0 + 0.5 + i * 0.12, l0 + 1 + i * 0.12) * ringIn;
            return (
              <g key={i} opacity={show}>
                <circle cx={x} cy={y} r={44} fill={lit > 0.5 ? "rgba(192,64,46,.22)" : "rgba(14,15,18,.7)"} stroke={lit > 0.5 ? RED2 : GOLD2} strokeWidth={lit > 0.5 ? 3 : 1.5} />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={48 + lit * 8} fill={lit > 0.5 ? GOLD : "rgba(214,204,178,.5)"} className="f-brush" transform={`rotate(${-rot} ${x} ${y})`}>{ch}</text>
                <text x={xo} y={yo} textAnchor="middle" dominantBaseline="central" fontSize={19} fill="rgba(214,204,178,.6)" className="f-kai" transform={`rotate(${-rot} ${xo} ${yo})`}>{m}·{name}</text>
              </g>
            );
          })}
        </g>
      </svg>
      <div style={{ position: "absolute", left: cx - 220, top: cy - 120, width: 440, textAlign: "center" }}>
        {cur >= 0 ? (
          <div key={cur}>
            <div className="f-kai" style={{ fontSize: 28, color: GOLD, letterSpacing: 8 }}>{SUILING[cur][0]} · {SUILING[cur][1]}</div>
            <div className="f-brush" style={{ fontSize: 120, color: SILK, lineHeight: 1.15 }}><Brush text={SUILING[cur][2]} t={t} at={tAt(cur) - 0.05} dur={0.3} className="f-brush" /></div>
            <div className="f-kai" style={{ fontSize: 24, color: "rgba(214,204,178,.7)", clipPath: `inset(0 ${(1 - eo3(seg(t, tAt(cur), tAt(cur) + 0.5))) * 100}% 0 0)` }}>{ORDERS[cur]}</div>
          </div>
        ) : (
          <div style={{ paddingTop: 50 }}><Brush text="一年 · 一笔年账" t={t} at={W("suiling", 0, "一年")} per={0.08} className="f-brush" style={{ fontSize: 58, color: SILK }} /></div>
        )}
      </div>
    </SceneShell>
  );
}

/* ───────────── 十二 · 年结 ───────────── */
export function Nianjie({ t }: { t: number }) {
  const r = sceneRange("nianjie");
  const l0 = lineStart("nianjie", 0), l1 = lineStart("nianjie", 1);
  const tMing = W("nianjie", 0, "自鸣"), tJie = W("nianjie", 0, "年结"), tDa = W("nianjie", 1, "改天"), tYan = W("nianjie", 1, "人烟");
  const strikes = [tMing, tMing + 2.2, tMing + 4.4];
  let swing = 0; strikes.forEach((s) => { const p = t - s; if (p > 0 && p < 4) swing += Math.sin(p * 5) * 7 * Math.exp(-p * 1.1); });
  const tilt = eio5(seg(t, tDa - 0.2, tDa + 1.0)) * (1 - eo3(seg(t, tDa + 1.5, tDa + 3)));
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      <img src={asset("img/last-lanterns.webp")} alt="" style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: .62, transform: `scale(${1+eo3(seg(t,r.start,r.end))*.025})`, transformOrigin: "50% 75%" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(6,9,13,.35),transparent 55%,rgba(6,9,13,.1))" }} />
      <div style={{ position: "absolute", left: 140, top: 110 }}>
        <Brush text="除夜 · 子时" t={t} at={l0} per={0.12} className="f-brush" style={{ fontSize: 72, color: SILK }} />
        <div className="f-kai" style={{ fontSize: 26, color: GOLD, letterSpacing: 6, marginTop: 6, opacity: seg(t, W("nianjie", 0, "钟京"), W("nianjie", 0, "钟京") + 0.6) }}>钟京 · 十二律楼 · 无人敲而自鸣</div>
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="bellg" cx=".4" cy=".35"><stop offset="0" stopColor="#7a5a28" /><stop offset="1" stopColor="#1c140c" /></radialGradient></defs>
        {strikes.map((s, k) => [0, 1, 2].map((j) => {
          const p = seg(t, s + j * 0.18, s + j * 0.18 + 3.2);
          if (p <= 0 || p >= 1) return null;
          return <circle key={`${k}${j}`} cx={960} cy={430} r={160 + eo3(p) * 900} fill="none" stroke={j === 0 ? GOLD : SILK} strokeOpacity={(1 - p) * 0.5} strokeWidth={3 - j} />;
        }))}
        <g transform={`rotate(${swing} 960 150)`} opacity={eo3(seg(t, l0, l0 + 1.4))}>
          <line x1={960} y1={60} x2={960} y2={150} stroke={GOLD2} strokeWidth={6} />
          <path d="M 960 150 C 870 150 860 230 850 330 C 842 410 800 450 780 480 L 1140 480 C 1120 450 1078 410 1070 330 C 1060 230 1050 150 960 150 Z" fill="url(#bellg)" stroke={GOLD} strokeWidth={3} />
          <path d="M 810 440 L 1110 440 M 840 300 L 1080 300" stroke={GOLD2} strokeOpacity={0.6} strokeWidth={2} />
          {Array.from({ length: 5 }).map((_, i) => <circle key={i} cx={880 + i * 40} cy={370} r={7} fill={GOLD2} opacity={0.7} />)}
          <text x={960} y={250} textAnchor="middle" fontSize={56} fill={GOLD} className="f-brush">律</text>
        </g>
      </svg>
      {/* A foreground household lantern is extinguished while its empty frame remains. */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, transform: `rotate(${tilt * -1.2}deg)`, transformOrigin: "50% 100%" }}>
        <defs><radialGradient id="last-lantern-glow"><stop stopColor="#f2b76c" stopOpacity=".6" /><stop offset="1" stopColor="#f2b76c" stopOpacity="0" /></radialGradient></defs>
        <g transform={`translate(1630 645) rotate(${Math.sin((t-r.start)*.85)*2})`}>
          <line x1={0} y1={-60} x2={0} y2={25} stroke="#8d7453" strokeWidth={2} />
          <circle cx={0} cy={90} r={145} fill="url(#last-lantern-glow)" opacity={1-eo3(seg(t,tYan-.2,tYan+1.4))} />
          <path d="M -39 36 Q -65 90 -39 148 L 39 148 Q 65 90 39 36 Z" fill="#2a1d17" stroke="#a37b4d" strokeWidth={2} />
          <path d="M -34 41 Q -56 90 -34 142 L 34 142 Q 56 90 34 41 Z" fill="#d58c42" opacity={.82*(1-eo3(seg(t,tYan-.2,tYan+1.4)))} />
          <path d="M -40 35 L 40 35 M -40 150 L 40 150 M 0 150 L 0 172" stroke="#a07542" strokeWidth={4} />
          <text x={0} y={105} fontSize={44} textAnchor="middle" fill="#2c1610" className="f-brush" opacity={1-eo3(seg(t,tYan-.2,tYan+1.4))}>差</text>
        </g>
      </svg>
      <Wipe t={t} at={tJie - 0.1} dur={0.8} out={l1 - 0.3} style={{ position: "absolute", left: 1320, top: 160 }}>
        <div className="f-brush" style={{ fontSize: 140, color: RED2, textShadow: "0 0 40px rgba(224,103,79,.4)" }}>年结</div>
        <div className="f-kai" style={{ fontSize: 28, color: SILK, letterSpacing: 6 }}>民间呼为 · 除夕</div>
      </Wipe>
      <Wipe t={t} at={l1 - 0.1} dur={0.8} style={{ position: "absolute", left: 1150, top: 170 }}>
        <div className="f-brush" style={{ fontSize: 76, color: SILK }}>大冲销 · 改天换地</div>
        <div className="f-brush" style={{ fontSize: 76, color: "rgba(214,204,178,.75)", marginTop: 10, clipPath: `inset(0 ${(1 - eo3(seg(t, W("nianjie", 1, "小冲销") - 0.2, W("nianjie", 1, "小冲销") + 0.8))) * 100}% 0 0)` }}>小冲销 · 少口人烟</div>
      </Wipe>
    </SceneShell>
  );
}

/* ───────────── 十三 · 今纪 · 未结 ───────────── */
export function Now({ t }: { t: number }) {
  const r = sceneRange("now");
  const l0 = lineStart("now", 0), l1 = lineStart("now", 1), l2 = lineStart("now", 2), l3 = lineStart("now", 3);
  const t8 = W("now", 2, "八张"), t9 = W("now", 2, "第九");
  const recede = eio(seg(t, l3 - 0.6, l3 + 0.8));
  const chips = [{ w: "慢钟", d: "昭京", x: 200, y: 560 }, { w: "多昼", d: "白京", x: 620, y: 640 }, { w: "无字京", d: "来客", x: 1060, y: 560, ww: "来客" }, { w: "异闻", d: "四起", x: 1500, y: 640 }];
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      <img src={asset("img/last-lanterns.webp")} alt="" style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: .22*(1-recede*.65) }} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - recede * 0.85, filter: recede ? `blur(${recede * 4}px)` : undefined, transform: `scale(${1 - recede * 0.06})` }}>
        <div style={{ position: "absolute", left: 0, width: 1920, top: lerp(330, 110, eio5(seg(t, l1 - 0.6, l1 + 0.4))), textAlign: "center" }}>
          <div className="f-kai" style={{ fontSize: 30, color: GOLD, letterSpacing: 14, opacity: seg(t, l0, l0 + 0.6) }}>今纪</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 40 }}>
            <Brush text="第七账期" t={t} at={W("now", 0, "第七") - 0.1} per={0.12} className="f-brush" style={{ fontSize: 150, color: SILK }} />
            <Seal t={t} at={W("now", 0, "未结")} text="未结" size={140} />
          </div>
        </div>
        {chips.map((c, i) => {
          const at = W("now", 1, c.w);
          return (
            <Wipe key={i} t={t} at={at - 0.1} dur={0.7} dir="up" out={l2 - 0.5} style={{ position: "absolute", left: c.x, top: c.y - 160 }}>
              <div style={{ padding: "18px 30px", borderTop: `3px solid ${RED}`, background: "linear-gradient(180deg, rgba(14,15,18,.85), rgba(14,15,18,.3))" }}>
                <div className="f-kai" style={{ fontSize: 24, color: GOLD, letterSpacing: 6 }}>{c.d}</div>
                <div className="f-brush" style={{ fontSize: 72, color: SILK }}>{c.w}</div>
              </div>
            </Wipe>
          );
        })}
        {/* 天账庭梁上：八张「等」字号牌 + 第九张悬而未刻 */}
        {t > l2 - 0.8 && (
          <div style={{ position: "absolute", left: 0, top: 380, width: 1920, height: 500 }}>
            <svg width={1920} height={60} style={{ position: "absolute", left: 0, top: 0 }}>
              <rect x={260} y={10} width={1400} height={34} fill="#1d140e" stroke={GOLD2} strokeWidth={2} style={{ clipPath: `inset(0 ${(1 - eio(seg(t, l2 - 0.6, l2 + 0.6))) * 100}% 0 0)` }} />
            </svg>
            {Array.from({ length: 9 }).map((_, i) => {
              const at = i < 8 ? Math.min(t8 - .4, l2 + .1) + i * .09 : t9;
              const p = seg(t, at, at + 0.4);
              if (p <= 0) return null;
              const dt = t - at;
              const sw = Math.sin(dt * 4.2 + i) * 22 * Math.exp(-dt * (i < 8 ? 1.4 : 0.25)) + (i === 8 ? Math.sin(t * 1.3) * 6 : 0);
              const last = i === 8;
              return (
                <div key={i} style={{ position: "absolute", left: 320 + i * 152, top: 44, width: 100, transformOrigin: "50% 0", transform: `rotate(${sw}deg) translateY(${(1 - eo5(p)) * -80}px)` }}>
                  <div style={{ width: 2, height: 60 + (i % 2) * 20, background: last ? RED2 : GOLD2, margin: "0 auto" }} />
                  <div style={{ width: 100, height: 170, borderRadius: 6, background: last ? "transparent" : "linear-gradient(180deg,#7a4a2a,#4a2a18)", border: last ? `2px dashed ${RED2}` : `2px solid ${GOLD2}`, display: "grid", placeItems: "center", boxShadow: last ? "none" : "inset 0 0 16px rgba(0,0,0,.6)" }}>
                    <span className="f-brush" style={{ fontSize: 72, color: last ? "rgba(224,103,79,.3)" : "#f0d9a8" }}>{last ? "？" : "等"}</span>
                  </div>
                  <div className="f-kai" style={{ textAlign: "center", fontSize: 20, color: last ? RED2 : "rgba(214,204,178,.6)", marginTop: 8 }}>{last ? "第九 · 未刻" : `第${["一", "二", "三", "四", "五", "六", "七", "八"][i]}`}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {t > l3 - 0.4 && (
        <div style={{ position: "absolute", left: 0, top: 360, width: 1920, textAlign: "center" }}>
          <Brush text="平账之后" t={t} at={W("now", 3, "平账") - .1} per={0.14} className="f-brush" style={{ fontSize: 110, color: SILK }} />
          <div style={{ height: 16 }} />
          <Brush text="还有谁记得我们" t={t} at={W("now", 3, "还有") - 0.1} per={0.14} className="f-brush" style={{ fontSize: 110, color: GOLD }} charStyle={(i) => (i >= 3 && i <= 4 ? { color: RED2 } : {})} />
        </div>
      )}
    </SceneShell>
  );
}

/* ───────────── 终 ───────────── */
export function Finale({ t }: { t: number }) {
  const r = sceneRange("finale");
  const l0 = lineStart("finale", 0), l1 = lineStart("finale", 1);
  const tN = W("finale", 1, "万象");
  const lift = eio5(seg(t, l1 - 0.5, l1 + 0.8));
  return (
    <SceneShell t={t} start={r.start} end={r.end + 30}>
      <div style={{ position: "absolute", left: 0, width: 1920, top: lerp(380, 250, lift), textAlign: "center", transform: `scale(${lerp(1, 0.62, lift)})`, transformOrigin: "50% 0" }}>
        <Brush text="账不平，天不活。" t={t} at={l0 - 0.05} per={0.16} dur={0.7} className="f-brush" style={{ fontSize: 190, color: SILK, textShadow: "0 0 60px rgba(227,201,141,.25)" }} charStyle={(i) => (i === 4 || i === 5 ? { color: GOLD } : {})} />
      </div>
      <div style={{ position: "absolute", left: 0, width: 1920, top: 470, display: "flex", justifyContent: "center" }}>
        <Seal t={t} at={tN} text="万象天账" size={210} />
      </div>
      <Wipe t={t} at={W("finale", 1, "第七") - 0.1} dur={1.2} style={{ position: "absolute", left: 0, width: 1920, top: 730, textAlign: "center" }}>
        <div className="f-kai" style={{ fontSize: 40, color: GOLD, letterSpacing: 18 }}>第七账期 · 年结将至</div>
      </Wipe>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <line x1={660} y1={800} x2={1260} y2={800} stroke={RED} strokeWidth={2} {...drawProps(t, W("finale", 1, "年结"), 1.4, eio)} />
      </svg>
    </SceneShell>
  );
}

export { eo5 };
