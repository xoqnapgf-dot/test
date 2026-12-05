import { asset } from "../engine/media";
import { W, lineStart, lineEnd, sceneRange, seg, eo3, eo5, eio, eio5, hash, lerp } from "../engine/core";
import { GANS, ZHIS, LAYERS } from "../data/world";
import { Brush, Wipe, Seal, SceneShell, drawProps, Label } from "./kit";

const GOLD = "#e3c98d", GOLD2 = "#c8a35a", RED = "#c0402e", SILK = "#d6ccb2";

/* ───────────── 序 · 天不造物 ───────────── */
export function Prologue({ t }: { t: number }) {
  const r = sceneRange("prologue");
  const l0 = lineStart("prologue", 0), l1 = lineStart("prologue", 1), l2 = lineStart("prologue", 2);
  const drop = seg(t, 0, 0.62);
  // 镜头：两列大字先居中，第三句时退到右侧让出画面
  const shift = eio5(seg(t, l2 - 0.4, l2 + 1.4));
  const tShan = W("prologue", 2, "山川"), tFeng = W("prologue", 2, "风雨"), tBei = W("prologue", 2, "悲喜"), tZhang = W("prologue", 2, "账上");
  const ruleXs = [180, 330, 480, 630, 780, 930, 1080];
  return (
    <SceneShell t={t} start={r.start} end={r.end} enter={0.01}>
      {t < 4.5 && <img src={asset("img/ledger-realm.webp")} alt="" style={{ position: "absolute", inset: 0, width: 1920, height: 1080, objectFit: "cover", opacity: .34*(1-eo3(seg(t,1.5,4.2))), filter: "saturate(.45)", transform: `scale(${1+t*.012})` }} />}
      {/* 墨滴 */}
      {drop < 1 && (
        <div style={{ position: "absolute", left: 960 - 7, top: lerp(-40, 520, drop * drop), width: 14, height: 14 + drop * 20, borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%", background: "#050607", boxShadow: "0 0 0 1px rgba(227,201,141,.35)" }} />
      )}
      {/* 远山：第三句由下而上卷入 */}
      <Wipe t={t} at={tShan - 0.5} dur={2.2} dir="up" style={{ position: "absolute", left: 0, top: 420, width: 1920, height: 660 }}>
        <img src={asset("img/mountains.webp")} alt="" style={{ width: 1920, height: 820, objectFit: "cover", opacity: 0.62, transform: `translateY(${-60 + (t - tShan) * -3}px)`, filter: "sepia(.5) brightness(1.05)" }} />
      </Wipe>
      {/* 账册朱栏：竖线自上而下描出，山川被“记入”账页 */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {ruleXs.map((x, i) => (
          <line key={i} x1={x} y1={90} x2={x} y2={930} stroke={RED} strokeOpacity={0.5} strokeWidth={i % 3 === 0 ? 2.2 : 1.2} {...drawProps(t, tShan - 0.2 + i * 0.09, 1.4, eio)} />
        ))}
        <line x1={150} y1={150} x2={1110} y2={150} stroke={RED} strokeOpacity={0.6} strokeWidth={2} {...drawProps(t, tShan, 1.2)} />
        {/* 风雨：斜线雨丝 */}
        {Array.from({ length: 46 }).map((_, i) => {
          const x = 160 + hash(i) * 960, y = 170 + hash(i + 9) * 420, L = 50 + hash(i + 3) * 60;
          return <line key={i} x1={x} y1={y} x2={x - L * 0.35} y2={y + L} stroke={SILK} strokeOpacity={0.35} strokeWidth={1.3} {...drawProps(t, tFeng - 0.1 + hash(i + 5) * 0.6, 0.5)} />;
        })}
        {/* “落在账上”：朱笔一勾 */}
        <path d="M 520 870 L 560 905 L 650 820" fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" {...drawProps(t, tZhang, 0.45)} />
      </svg>
      {/* 分录标签 */}
      {[{ at: tShan, x: 230, y: 610, a: "山川", b: "分录 · 其一" }, { at: tFeng, x: 700, y: 260, a: "风雨", b: "分录 · 其二" }, { at: tBei, x: 400, y: 790, a: "一念悲喜", b: "分录 · 其三" }].map((o, i) => (
        <Wipe key={i} t={t} at={o.at} dur={0.7} style={{ position: "absolute", left: o.x, top: o.y }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, padding: "8px 18px", borderLeft: `3px solid ${RED}`, background: "linear-gradient(90deg, rgba(10,10,12,.75), rgba(10,10,12,0))" }}>
            <span className="f-brush" style={{ fontSize: 54, color: GOLD }}>{o.a}</span>
            <span className="f-kai" style={{ fontSize: 22, color: SILK, letterSpacing: 4 }}>{o.b}</span>
          </div>
        </Wipe>
      ))}
      {/* 两列大字（竖排，右起） */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${shift * 470}px, ${shift * 70}px) scale(${1 - shift * 0.42})`, transformOrigin: "1500px 140px" }}>
        <div style={{ position: "absolute", left: 1030, top: 130 }}>
          <Brush text="天不造物" t={t} at={l0 - 0.05} per={0.2} dur={0.6} vertical className="f-brush" style={{ fontSize: 168, color: SILK, lineHeight: 1.05 }} />
        </div>
        <div style={{ position: "absolute", left: 780, top: 130 }}>
          <Brush text="天只记账" t={t} at={l1 - 0.05} per={0.2} dur={0.6} vertical className="f-brush" style={{ fontSize: 168, color: SILK, lineHeight: 1.05 }} charStyle={(i) => (i >= 2 ? { color: GOLD, textShadow: "0 0 30px rgba(227,201,141,.45)" } : {})} />
        </div>
        <div style={{ position: "absolute", left: 660, top: 690 }}><Seal t={t} at={W("prologue", 1, "记账") + 0.25} text="天账" size={92} /></div>
      </div>
    </SceneShell>
  );
}

/* ───────────── 一 · 墨序 ───────────── */
export function Moxu({ t }: { t: number }) {
  const r = sceneRange("moxu");
  const tm = W("moxu", 0, "墨序");
  const l1 = lineStart("moxu", 1);
  const neg = [{ w: "神", x: 360, y: 300 }, { w: "人", x: 1460, y: 300 }, { w: "器", x: 1460, y: 700 }];
  const tShan = W("moxu", 1, "善恶"), tQi = W("moxu", 1, "祈祷"), tZhang = W("moxu", 1, "账目");
  const ring = (R: number, items: string[], at: number, speed: number, size: number, col: string) => {
    const p = eo5(seg(t, at, at + 1.6));
    const rot = (t - r.start) * speed;
    return (
      <g transform={`rotate(${rot} 960 520)`}>
        <circle cx={960} cy={520} r={R} fill="none" stroke={col} strokeOpacity={0.55} strokeWidth={1.4} {...drawProps(t, at, 1.6, eio)} transform={`rotate(-90 960 520)`} />
        {items.map((s, i) => {
          const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
          const show = seg(t, at + 0.3 + (i / items.length) * 1.1, at + 0.6 + (i / items.length) * 1.1);
          return (
            <text key={i} x={960 + Math.cos(a) * (R - size * 0.95)} y={520 + Math.sin(a) * (R - size * 0.95)} fontSize={size} fill={col} textAnchor="middle" dominantBaseline="central"
              className="f-song" style={{ opacity: show * p }} transform={`rotate(${(a * 180) / Math.PI + 90} ${960 + Math.cos(a) * (R - size * 0.95)} ${520 + Math.sin(a) * (R - size * 0.95)})`}>{s}</text>
          );
        })}
      </g>
    );
  };
  const ticks = (R: number, n: number, at: number, speed: number) => (
    <g transform={`rotate(${(t - r.start) * speed} 960 520)`}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2; const L = i % 5 === 0 ? 22 : 10;
        const s = seg(t, at + (i / n) * 1.4, at + (i / n) * 1.4 + 0.2);
        return <line key={i} x1={960 + Math.cos(a) * R} y1={520 + Math.sin(a) * R} x2={960 + Math.cos(a) * (R - L * s)} y2={520 + Math.sin(a) * (R - L * s)} stroke={GOLD2} strokeOpacity={0.7} strokeWidth={i % 5 === 0 ? 2 : 1} />;
      })}
    </g>
  );
  const push = eio(seg(t, l1 - 0.5, l1 + 2.5));
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + push * 0.08})`, transformOrigin: "960px 520px" }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="mxglow"><stop offset="0" stopColor="#e3c98d" stopOpacity=".28" /><stop offset="1" stopColor="#e3c98d" stopOpacity="0" /></radialGradient>
          </defs>
          <circle cx={960} cy={520} r={330 * eo5(seg(t, tm - 0.4, tm + 1.5))} fill="url(#mxglow)" />
          {ticks(470, 60, tm - 0.6, 1.2)}
          {ring(445, Array.from({ length: 60 }, (_, i) => GANS[i % 10] + ZHIS[i % 12]), tm - 0.2, -2.2, 15, GOLD2)}
          {ring(360, ZHIS, tm + 0.2, 4.2, 34, SILK)}
          {ring(270, GANS, tm + 0.5, -6, 30, GOLD)}
          {ticks(205, 40, tm + 0.8, 9)}
          <circle cx={960} cy={520} r={190} fill="rgba(8,9,11,.6)" stroke={RED} strokeOpacity={0.6} strokeWidth={2} {...drawProps(t, tm + 0.6, 1.2)} />
        </svg>
        <div style={{ position: "absolute", left: 760, top: 390, width: 400, textAlign: "center" }}>
          <Brush text="墨序" t={t} at={tm - 0.1} per={0.25} dur={0.7} className="f-brush" style={{ fontSize: 150, color: GOLD, textShadow: "0 0 40px rgba(227,201,141,.4)" }} />
          <div className="f-song" style={{ fontSize: 20, letterSpacing: 10, color: SILK, opacity: seg(t, tm + 0.8, tm + 1.6), clipPath: `inset(0 ${(1 - eo3(seg(t, tm + 0.8, tm + 1.8))) * 100}% 0 0)` }}>THE INK ORDER</div>
        </div>
        {/* 非神 非人 非器：先写出，再被朱笔划去 */}
        {neg.map((o, i) => {
          const at = W("moxu", 1, o.w);
          return (
            <div key={i} style={{ position: "absolute", left: o.x, top: o.y }}>
              <Brush text={"不是" + o.w} t={t} at={at - 0.35} per={0.08} className="f-brush" style={{ fontSize: 64, color: SILK }} />
              <svg width={260} height={90} style={{ position: "absolute", left: -20, top: 0 }}>
                <path d="M 6 52 Q 120 30 230 46" stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" {...drawProps(t, at + 0.35, 0.3)} />
              </svg>
            </div>
          );
        })}
        <Label style={{ left: 330, top: 690 }}><Brush text="无善恶" t={t} at={tShan - 0.2} className="f-kai" style={{ fontSize: 40, color: "rgba(214,204,178,.75)", letterSpacing: 6 }} /></Label>
        <Label style={{ left: 600, top: 850 }}><Brush text="不应祈祷" t={t} at={tQi - 0.3} className="f-kai" style={{ fontSize: 40, color: "rgba(214,204,178,.75)", letterSpacing: 6 }} /></Label>
        <div style={{ position: "absolute", left: 1150, top: 820 }}><Seal t={t} at={tZhang} text="只认账目" size={130} /></div>
      </div>
    </SceneShell>
  );
}

/* ───────────── 二 · 五层（俯瞰 → 逐层下潜） ───────────── */
const LH = 900;
export function Layers({ t }: { t: number }) {
  const r = sceneRange("layers");
  const l3 = lineStart("layers", 3);
  const keys: [number, number][] = [
    [r.start, -1], [W("layers", 1, "总账") - 0.5, -1], [W("layers", 1, "总账") + 0.5, 0], [W("layers", 1, "天账庭") - 0.3, 0], [W("layers", 1, "天账庭") + 0.7, 1],
    [W("layers", 2, "中界") - 0.4, 1], [W("layers", 2, "中界") + 0.6, 2], [W("layers", 2, "三途") - 0.6, 2], [W("layers", 2, "三途") + 0.5, 3],
    [l3 - 0.4, 3], [l3 + 0.9, 4],
  ];
  // 镜头：-1 为全景（看见五层叠成一柱），0..4 为逐层特写
  let f = -1;
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, fa] = keys[i], [tb, fb] = keys[i + 1];
    if (t >= ta && t <= tb) { f = lerp(fa, fb, eio5(seg(t, ta, tb))); break; }
    if (t > tb) f = fb;
  }
  const overview = Math.max(0, -f); // 1=全景
  const focusY = f < 0 ? 2 * LH + LH / 2 : f * LH + LH / 2;
  const camY = lerp(f < 0 ? 0 * LH + LH / 2 : focusY, 2 * LH + LH / 2, overview);
  const s = lerp(1, 0.205, overview);
  const ty = 520 - camY * s;
  const tPit = W("layers", 2, "冲销坑"), tSea = W("layers", 2, "废账海"), tLang = W("layers", 2, "灰廊"), tPage = W("layers", 3, "第一页");
  const titleOut = seg(t, W("layers", 1, "总账") - 0.6, W("layers", 1, "总账") + 0.2);
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      {/* 全景题签 */}
      <div style={{ position: "absolute", left: 220, top: 380, opacity: 1 - titleOut, transform: `translateX(${-titleOut * 60}px)` }}>
        <Brush text="墨序之下" t={t} at={lineStart("layers", 0)} per={0.12} className="f-brush" style={{ fontSize: 96, color: GOLD }} />
        <div style={{ height: 12 }} />
        <Brush text="分作五层" t={t} at={W("layers", 0, "五层") - 0.3} per={0.12} className="f-brush" style={{ fontSize: 96, color: SILK }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: LH * 5, transform: `translate(${overview * 280}px, ${ty}px) scale(${s})`, transformOrigin: "960px 0px" }}>
        {LAYERS.map((L, i) => {
          const y0 = i * LH;
          const focus = Math.max(0, 1 - Math.abs(f - i));
          return (
            <div key={i} style={{ position: "absolute", left: 0, top: y0, width: 1920, height: LH, borderTop: `${overview > 0.3 ? 8 : 1}px solid rgba(200,163,90,${0.25 + overview * 0.4})` }}>
              <div style={{ position: "absolute", left: 140, top: 110, opacity: 0.35 + focus * 0.65 + overview * 0.65 }}>
                <div className="f-song" style={{ fontSize: overview > 0.5 ? 90 : 26, color: GOLD2, letterSpacing: 6 }}>{L.key}</div>
                <div className="f-brush" style={{ fontSize: overview > 0.5 ? 220 : 110, color: i === 4 ? "#e0674f" : SILK, lineHeight: 1.1, whiteSpace: "nowrap" }}>{L.name}</div>
                <div className="f-kai" style={{ fontSize: overview > 0.5 ? 70 : 32, color: "rgba(214,204,178,.75)", marginTop: 10, letterSpacing: 4 }}>{L.text}</div>
              </div>
              <div style={{ position: "absolute", left: 1600, top: 120, opacity: focus + overview }}>
                <div style={{ width: 110, height: 110, border: `4px solid ${RED}`, borderRadius: 8, display: "grid", placeItems: "center", color: "#d8513a", transform: "rotate(-5deg)", background: "rgba(192,64,46,.1)" }}>
                  <span className="f-song" style={{ fontSize: L.status.length > 1 ? 38 : 62, fontWeight: 900, writingMode: "vertical-rl" }}>{L.status}</span>
                </div>
              </div>
              <LayerArt i={i} t={t} focus={focus} tPit={tPit} tSea={tSea} tLang={tLang} tPage={tPage} />
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
}

function LayerArt({ i, t, focus, tPit, tSea, tLang, tPage }: { i: number; t: number; focus: number; tPit: number; tSea: number; tLang: number; tPage: number }) {
  const cx = 1060;
  if (i === 0) {
    // 总账：无人可读的底稿——密密的蝇头小字从中心向外漫开
    const rows = 26;
    return (
      <svg width={1920} height={900} style={{ position: "absolute", inset: 0 }}>
        <rect x={700} y={120} width={760} height={680} fill="rgba(227,201,141,.04)" stroke={GOLD2} strokeOpacity={0.5} strokeWidth={2} />
        <rect x={714} y={134} width={732} height={652} fill="none" stroke={GOLD2} strokeOpacity={0.25} />
        {Array.from({ length: rows }).map((_, r) => (
          <text key={r} x={735} y={170 + r * 24} fontSize={17} fill={SILK} fillOpacity={0.12 + 0.3 * focus * hash(r)} className="f-song" style={{ letterSpacing: 3 }}>
            {Array.from({ length: 30 }).map((_, k) => "借贷旧管新收开除实在存还结勾平赊销启立盈"[(r * 13 + k * 7) % 21]).join("")}
          </text>
        ))}
        <rect x={700} y={120} width={760} height={680} fill="url(#none)" />
      </svg>
    );
  }
  if (i === 1) {
    const fl = 0.55 + 0.45 * Math.sin(t * 7) * Math.sin(t * 2.3);
    return (
      <svg width={1920} height={900} style={{ position: "absolute", inset: 0, opacity: 0.35 + 0.65 * fl * focus + 0.2 }}>
        <g fill="none" stroke={GOLD} strokeWidth={3} strokeDasharray="14 10" strokeOpacity={0.8}>
          <path d={`M ${cx - 380} 330 Q ${cx} 230 ${cx + 380} 330`} />
          <path d={`M ${cx - 330} 330 L ${cx - 330} 700 M ${cx + 330} 330 L ${cx + 330} 700 M ${cx - 140} 330 L ${cx - 140} 700 M ${cx + 140} 330 L ${cx + 140} 700`} />
          <path d={`M ${cx - 420} 700 L ${cx + 420} 700 M ${cx - 380} 740 L ${cx + 380} 740`} />
          <path d={`M ${cx - 260} 260 Q ${cx} 170 ${cx + 260} 260`} />
        </g>
        <text x={cx} y={520} fontSize={64} textAnchor="middle" fill={GOLD} fillOpacity={0.5} className="f-brush">存</text>
      </svg>
    );
  }
  if (i === 2) {
    return (
      <svg width={1920} height={900} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${cx - 420} 250 L ${cx - 10} 300 L ${cx - 10} 720 L ${cx - 470} 660 Z`} fill="rgba(214,204,178,.05)" stroke={GOLD2} strokeOpacity={0.7} strokeWidth={2} />
        <path d={`M ${cx + 420} 250 L ${cx + 10} 300 L ${cx + 10} 720 L ${cx + 470} 660 Z`} fill="rgba(214,204,178,.05)" stroke={GOLD2} strokeOpacity={0.7} strokeWidth={2} />
        <line x1={cx} y1={300} x2={cx} y2={720} stroke="#f0c060" strokeWidth={8} strokeOpacity={0.8} />
        {Array.from({ length: 12 }).map((_, k) => {
          const side = k < 6 ? -1 : 1, j = k % 6, col = j % 2, row = Math.floor(j / 2);
          const x = cx + side * (120 + col * 160), y = 360 + row * 120 + col * 10;
          return <circle key={k} cx={x} cy={y} r={11} fill="#c0402e" stroke={GOLD} strokeWidth={2} />;
        })}
        <circle cx={cx} cy={760} r={14} fill="none" stroke={SILK} strokeDasharray="4 4" strokeWidth={2} />
      </svg>
    );
  }
  if (i === 3) {
    const pp = eo3(seg(t, tPit - 0.3, tPit + 1)), sp = eo3(seg(t, tSea - 0.3, tSea + 1)), lp = eo3(seg(t, tLang - 0.3, tLang + 1));
    return (
      <svg width={1920} height={900} style={{ position: "absolute", inset: 0 }}>
        <g opacity={0.25 + pp * 0.75} transform={`rotate(${t * 20} 760 480)`}>
          <path d={Array.from({ length: 200 }).map((_, k) => { const a = k * 0.16, rr = 4 + a * 5.2 * pp; return `${k ? "L" : "M"} ${760 + Math.cos(a) * rr} ${480 + Math.sin(a) * rr * 0.6}`; }).join(" ")} fill="none" stroke={RED} strokeWidth={2.5} />
        </g>
        <text x={760} y={700} textAnchor="middle" fontSize={44} fill={SILK} opacity={0.3 + pp} className="f-brush">冲销坑</text>
        <g opacity={0.25 + sp * 0.75}>
          {Array.from({ length: 7 }).map((_, k) => (
            <path key={k} d={Array.from({ length: 60 }).map((_, x) => `${x ? "L" : "M"} ${980 + x * 5} ${410 + k * 26 + Math.sin(x * 0.4 + t * 1.6 + k) * 7}`).join(" ")} fill="none" stroke="#79cfc4" strokeOpacity={0.6} strokeWidth={2} />
          ))}
          {Array.from({ length: 5 }).map((_, k) => <rect key={k} x={1000 + k * 55} y={380 + Math.sin(t * 1.3 + k) * 14 + (k % 2) * 60} width={34} height={44} fill="rgba(214,204,178,.18)" stroke={SILK} strokeOpacity={0.5} transform={`rotate(${Math.sin(t + k) * 18} ${1017 + k * 55} 400)`} />)}
        </g>
        <text x={1130} y={700} textAnchor="middle" fontSize={44} fill={SILK} opacity={0.3 + sp} className="f-brush">废账海</text>
        <g opacity={0.25 + lp * 0.75}>
          {Array.from({ length: 6 }).map((_, k) => {
            const d = k / 6; const w = 70 * (1 - d * 0.8);
            return <g key={k}><rect x={1400 - w - 30 * (1 - d)} y={330 + d * 120} width={w * 0.5} height={300 - d * 220} fill="none" stroke={SILK} strokeOpacity={0.6 - d * 0.4} />
              <rect x={1500 + 30 * (1 - d) + w * 0.5} y={330 + d * 120} width={w * 0.5} height={300 - d * 220} fill="none" stroke={SILK} strokeOpacity={0.6 - d * 0.4} /></g>;
          })}
          <line x1={1450} y1={640} x2={1450} y2={440} stroke={GOLD} strokeDasharray="6 8" strokeOpacity={0.7} />
        </g>
        <text x={1450} y={700} textAnchor="middle" fontSize={44} fill={SILK} opacity={0.3 + lp} className="f-brush">灰廊</text>
      </svg>
    );
  }
  // 失页：撕下的第一页，毛边发朱光
  const p = eo3(seg(t, tPage - 1.0, tPage + 0.6));
  const jag = Array.from({ length: 24 }).map((_, k) => `${1240 + (hash(k + 4) - 0.5) * 30} ${200 + k * 22}`).join(" L ");
  return (
    <svg width={1920} height={900} style={{ position: "absolute", inset: 0 }}>
      <defs><filter id="pglow"><feGaussianBlur stdDeviation="8" /></filter></defs>
      <g transform={`translate(${Math.sin(t * 0.7) * 10}, ${Math.sin(t * 0.9) * 8}) rotate(${-6 + Math.sin(t * 0.5) * 3} 1060 460)`} opacity={0.4 + 0.6 * p}>
        <path d={`M 880 200 L ${jag} L 880 706 Z`} fill="rgba(240,228,200,.08)" stroke="#e0674f" strokeWidth={6} filter="url(#pglow)" opacity={0.8} />
        <path d={`M 880 200 L ${jag} L 880 706 Z`} fill="rgba(240,228,200,.06)" stroke="#e0674f" strokeWidth={2} />
        <text x={1060} y={500} textAnchor="middle" fontSize={180} fill="#e0674f" fillOpacity={0.15 + p * 0.5} className="f-brush">壹</text>
      </g>
      <text x={1060} y={790} textAnchor="middle" fontSize={34} fill={SILK} opacity={p} className="f-kai" letterSpacing={8}>所缺之第一页 · 所记为何，无人知晓</text>
    </svg>
  );
}

export { lineEnd };
