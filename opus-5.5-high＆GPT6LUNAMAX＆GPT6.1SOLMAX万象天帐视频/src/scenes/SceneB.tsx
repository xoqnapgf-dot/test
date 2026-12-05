import { asset } from "../engine/media";
import { W, lineStart, sceneRange, seg, eo3, eo5, eio, eio5, hash, lerp, back } from "../engine/core";
import { LEVELS, FIVE_Q } from "../data/world";
import { Brush, Wipe, Seal, SceneShell, drawProps } from "./kit";

const GOLD = "#e3c98d", GOLD2 = "#c8a35a", RED = "#c0402e", RED2 = "#e0674f", SILK = "#d6ccb2";
const panel = { background: "linear-gradient(170deg, rgba(14,15,18,.9), rgba(14,15,18,.62))", border: "1px solid rgba(200,163,90,.35)", boxShadow: "0 30px 70px rgba(0,0,0,.5)" } as const;

/* ───────────── 六 · 三律 ───────────── */
export function Laws({ t }: { t: number }) {
  const r = sceneRange("laws");
  const l0 = lineStart("laws", 0), l1 = lineStart("laws", 1), l4 = lineStart("laws", 4);
  const up = eio5(seg(t, l1 - 0.9, l1 + 0.3));
  const dim = eo3(seg(t, l4 - 0.4, l4 + 0.6));
  const laws = [
    { k: 1, no: "壹", name: "守恒律", also: "借贷相等", pro: "天上有掉不下来的横财" },
    { k: 2, no: "贰", name: "证伪律", also: "虚词下限", pro: "牛皮吹破天，账上见真章" },
    { k: 3, no: "叁", name: "勾稽律", also: "账实相符", pro: "账不平则天不活" },
  ];
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      <div style={{ position: "absolute", left: 0, width: 1920, textAlign: "center", top: lerp(380, 50, up), transform: `scale(${lerp(1, 0.5, up)})`, transformOrigin: "50% 0" }}>
        <Brush text="三律" t={t} at={W("laws", 0, "三律") - 0.2} per={0.25} className="f-brush" style={{ fontSize: 220, color: GOLD, textShadow: "0 0 50px rgba(227,201,141,.3)" }} />
        <div className="f-kai" style={{ fontSize: 36, color: SILK, letterSpacing: 16, opacity: 1 - up, clipPath: `inset(0 ${(1 - eo3(seg(t, l0 + 0.5, l0 + 1.5))) * 100}% 0 0)` }}>天地运转 · 只依三律</div>
      </div>
      {laws.map((L, i) => {
        const at = lineStart("laws", L.k);
        const x = 150 + i * 560;
        return (
          <Wipe key={i} t={t} at={at - 0.3} dur={0.9} dir="down" style={{ position: "absolute", left: x, top: 190, width: 500, height: 640, opacity: 1 - dim * 0.72, transition: "none" }}>
            <div style={{ position: "absolute", inset: 0, padding: "36px 36px", borderTop: "1px solid rgba(200,163,90,.45)", borderBottom: "1px solid rgba(200,163,90,.24)", background: "linear-gradient(180deg,rgba(200,163,90,.035),transparent)" }}>
              <div style={{ position: "absolute", right: 30, top: 28 }}><Seal t={t} at={at + 0.05} text={L.no} size={96} /></div>
              <div className="f-brush" style={{ fontSize: 86, color: SILK, lineHeight: 1.1 }}>{L.name}</div>
              <div className="f-kai" style={{ fontSize: 28, color: GOLD, letterSpacing: 8, marginTop: 6 }}>{L.also}</div>
              <div style={{ position: "absolute", left: 30, top: 210, width: 440, height: 300 }}>
                {i === 0 && <ArtConserve t={t} />}
                {i === 1 && <ArtFalsify t={t} />}
                {i === 2 && <ArtReconcile t={t} />}
              </div>
              <div className="f-kai" style={{ position: "absolute", left: 36, bottom: 30, fontSize: 22, color: "rgba(214,204,178,.6)", letterSpacing: 3 }}>谚：{L.pro}</div>
            </div>
          </Wipe>
        );
      })}
      <Expunge t={t} />
    </SceneShell>
  );
}

function ArtConserve({ t }: { t: number }) {
  const tSuo = W("laws", 1, "所得"), tChu = W("laws", 1, "出处"), tBie = W("laws", 1, "别处");
  const lv = eo5(seg(t, tChu - 0.2, tChu + 1.0));
  const tilt = lerp(-16, 0, lv) + Math.sin(t * 3) * (1 - lv) * 2;
  return (
    <svg width={440} height={300}>
      <line x1={220} y1={40} x2={220} y2={250} stroke={GOLD} strokeWidth={3} />
      <path d="M 180 255 L 260 255" stroke={GOLD} strokeWidth={4} />
      <g transform={`rotate(${tilt} 220 60)`}>
        <line x1={60} y1={60} x2={380} y2={60} stroke={GOLD} strokeWidth={4} />
        <path d="M 60 60 L 30 140 L 90 140 Z" fill="none" stroke={GOLD} strokeWidth={2} />
        <path d="M 380 60 L 350 140 L 410 140 Z" fill="none" stroke={GOLD} strokeWidth={2} />
        <text x={60} y={185} textAnchor="middle" fontSize={44} fill={SILK} className="f-brush" transform={`rotate(${-tilt} 60 170)`}>借</text>
        <text x={380} y={185} textAnchor="middle" fontSize={44} fill={GOLD} className="f-brush" transform={`rotate(${-tilt} 380 170)`}>贷</text>
      </g>
      <text x={220} y={292} textAnchor="middle" fontSize={22} fill={RED2} className="f-kai" opacity={seg(t, tSuo, tSuo + 0.4)}>凡增益，必有贷方</text>
      <path d="M 40 250 Q 120 200 60 150" fill="none" stroke={RED} strokeWidth={2.5} {...drawProps(t, tBie - 0.1, 0.8)} />
    </svg>
  );
}
function ArtFalsify({ t }: { t: number }) {
  const tWu = W("laws", 2, "未经"), tLow = W("laws", 2, "最低");
  const shrink = eo5(seg(t, tLow, tLow + 0.9));
  return (
    <div style={{ position: "relative", width: 440, height: 300 }}>
      <div className="f-brush" style={{ position: "absolute", left: 0, top: lerp(20, 150, shrink), width: 440, whiteSpace: "nowrap", textAlign: "center", fontSize: lerp(106, 60, shrink), color: lerp(1, 0, shrink) > 0.5 ? SILK : "rgba(214,204,178,.45)", opacity: seg(t, tWu - 0.6, tWu) }}>「无尽」</div>
      <svg width={440} height={300} style={{ position: "absolute", inset: 0 }}>
        <path d="M 70 70 L 170 170 L 390 20" fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" {...drawProps(t, tLow - 0.35, 0.35)} />
      </svg>
      <div className="f-kai" style={{ position: "absolute", left: 0, top: 240, width: 440, textAlign: "center", fontSize: 26, color: GOLD, clipPath: `inset(0 ${(1 - eo3(seg(t, tLow + 0.6, tLow + 1.4))) * 100}% 0 0)` }}>→ 按最低可证之档入账</div>
    </div>
  );
}
function ArtReconcile({ t }: { t: number }) {
  const at = lineStart("laws", 3), tChong = W("laws", 3, "冲销");
  const A = ["三文", "七钱", "二两", "一贯", "五分"], B = ["三文", "七钱", "二两", "□□", "五分"];
  return (
    <svg width={440} height={300}>
      {A.map((a, i) => {
        const y = 30 + i * 54; const bad = i === 3; const gone = bad ? eo3(seg(t, tChong, tChong + 1)) : 0;
        return (
          <g key={i}>
            <text x={60} y={y + 10} fontSize={30} fill={SILK} className="f-song" textAnchor="middle" opacity={1 - gone} style={{ filter: gone ? `blur(${gone * 6}px)` : undefined }} transform={`translate(${-gone * 30} ${-gone * 20})`}>{a}</text>
            <text x={380} y={y + 10} fontSize={30} fill={bad ? RED2 : SILK} className="f-song" textAnchor="middle">{B[i]}</text>
            <line x1={110} y1={y} x2={330} y2={y} stroke={bad ? RED : GOLD} strokeWidth={bad ? 3 : 1.6} {...drawProps(t, at + 0.4 + i * 0.25, 0.4)} />
            {!bad && <path d={`M 205 ${y - 2} l 8 8 l 16 -16`} stroke={GOLD} strokeWidth={2.5} fill="none" {...drawProps(t, at + 0.8 + i * 0.25, 0.25)} />}
          </g>
        );
      })}
      <text x={220} y={180} textAnchor="middle" fontSize={34} fill={RED2} className="f-brush" opacity={seg(t, tChong, tChong + 0.3)}>冲销</text>
    </svg>
  );
}
function Expunge({ t }: { t: number }) {
  const l4 = lineStart("laws", 4);
  if (t < l4 - 0.5) return null;
  const ws = [{ w: "记忆", n: "沈 · 长 · 庚" }, { w: "记载", n: "沈 · 长 · 庚" }, { w: "因果", n: "沈 · 长 · 庚" }];
  return (
    <Wipe t={t} at={l4 - 0.3} dur={0.9} style={{ position: "absolute", left: 360, top: 300, width: 1200, height: 460 }}>
      <div style={{ ...panel, position: "absolute", inset: 0, background: "rgba(8,9,11,.93)", borderColor: "rgba(192,64,46,.6)" }}>
        <div style={{ position: "absolute", left: 0, top: 36, width: 1200, textAlign: "center" }}>
          <Brush text="冲销 · 即除名" t={t} at={l4} per={0.1} className="f-brush" style={{ fontSize: 88, color: RED2 }} />
        </div>
        {ws.map((o, i) => {
          const at = W("laws", 4, o.w);
          const gone = eo3(seg(t, at + 0.2, at + 1.6));
          return (
            <div key={i} style={{ position: "absolute", left: 90 + i * 360, top: 200, width: 300, textAlign: "center" }}>
              <div className="f-song" style={{ fontSize: 46, color: SILK, height: 70, display: "flex", justifyContent: "center", gap: 6 }}>
                {[..."沈长庚"].map((ch, j) => (
                  <span key={j} style={{ display: "inline-block", transform: `translate(${(hash(i * 9 + j) - 0.5) * 160 * gone}px, ${-gone * (40 + hash(j + i) * 90)}px) rotate(${(hash(j * 3 + i) - 0.5) * 90 * gone}deg)`, filter: `blur(${gone * 8}px)`, opacity: 1 - gone }}>{ch}</span>
                ))}
              </div>
              <div style={{ height: 2, background: RED, margin: "12px 40px", transform: `scaleX(${eo3(seg(t, at - 0.1, at + 0.3))})` }} />
              <div className="f-kai" style={{ fontSize: 36, color: GOLD, letterSpacing: 8 }}>{o.w}</div>
            </div>
          );
        })}
        <div className="f-kai" style={{ position: "absolute", left: 0, bottom: 34, width: 1200, textAlign: "center", fontSize: 24, color: "rgba(214,204,178,.55)", letterSpacing: 6 }}>修士畏之如劫 · 账房谓之年结 · 民间呼为除夕</div>
      </div>
    </Wipe>
  );
}

/* ───────────── 七 · 四柱 ───────────── */
export function Pillars({ t }: { t: number }) {
  const r = sceneRange("pillars");
  const t4 = W("pillars", 0, "四柱");
  const P = [
    { n: "旧管", en: "BROUGHT FORWARD", life: "生来" }, { n: "新收", en: "NEW RECEIPTS", life: "际遇" },
    { n: "开除", en: "DISBURSED", life: "给予" }, { n: "实在", en: "ON HAND", life: "身后" },
  ];
  const ops = [{ s: "＋", w: "加" }, { s: "－", w: "减" }, { s: "＝", w: "等于" }];
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      <div style={{ position: "absolute", left: 140, top: 80 }}>
        <Brush text="灰吏勾稽 · 只算四柱" t={t} at={lineStart("pillars", 0) + 0.2} per={0.08} className="f-brush" style={{ fontSize: 62, color: GOLD }} />
        <div className="f-kai" style={{ fontSize: 24, color: "rgba(214,204,178,.6)", letterSpacing: 6, marginTop: 6, opacity: seg(t, lineStart("pillars", 0) + 1, lineStart("pillars", 0) + 1.6) }}>不用刑 · 不问供</div>
      </div>
      {P.map((p, i) => {
        const x = 230 + i * 400;
        const rise = back(seg(t, t4 - 0.2 + i * 0.18, t4 + 0.9 + i * 0.18), 0.9);
        const tw = W("pillars", 1, p.n);
        const lit = seg(t, tw - 0.1, tw + 0.3);
        const tl = W("pillars", 2, p.n === "实在" ? "实在" : p.n);
        const flip = eio(seg(t, tl - 0.1, tl + 0.5));
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 230, width: 260, height: 600 }}>
            <div style={{ position: "absolute", left: 0, bottom: 0, width: 260, height: 600 * rise, transformOrigin: "bottom", background: `linear-gradient(180deg, rgba(200,163,90,${0.1 + lit * 0.18}), rgba(14,15,18,.85))`, border: `1px solid rgba(200,163,90,${0.4 + lit * 0.5})`, boxShadow: lit ? `0 0 ${60 * lit}px rgba(227,201,141,${0.18 * lit})` : undefined, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: -10, right: -10, top: 0, height: 26, background: GOLD2, opacity: 0.55 }} />
              <div style={{ position: "absolute", left: 0, top: 70, width: 260, display: "flex", justifyContent: "center" }}>
                <div className="f-brush" style={{ fontSize: 120, color: lit > 0.5 ? GOLD : SILK, writingMode: "vertical-rl", lineHeight: 1 }}>{p.n}</div>
              </div>
              <div className="f-song" style={{ position: "absolute", bottom: 120, width: 260, textAlign: "center", fontSize: 15, letterSpacing: 4, color: "rgba(214,204,178,.6)" }}>{p.en}</div>
              <div style={{ position: "absolute", bottom: 30, width: 260, height: 70, perspective: 600 }}>
                <div style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d", transform: `rotateX(${flip * 180}deg)` }}>
                  <div className="f-kai" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 26, color: "rgba(214,204,178,.5)", backfaceVisibility: "hidden" }}>第{["一", "二", "三", "四"][i]}柱</div>
                  <div className="f-brush" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontSize: 52, color: RED2, backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}>{p.life}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {ops.map((o, i) => {
        const at = W("pillars", 1, o.w);
        return <div key={i} style={{ position: "absolute", left: 230 + i * 400 + 260 + 20, top: 480, width: 100, textAlign: "center" }}>
          <Seal t={t} at={at} text={o.s} size={96} round style={{ border: "none", background: "transparent", color: GOLD, filter: "none", boxShadow: "none" }} />
        </div>;
      })}
      {/* 算盘：珠随柱拨 */}
      <svg width={1920} height={120} style={{ position: "absolute", left: 0, top: 870 }}>
        <line x1={230} y1={50} x2={1690} y2={50} stroke={GOLD2} strokeWidth={2} {...drawProps(t, t4, 1.4)} />
        {Array.from({ length: 16 }).map((_, i) => {
          const g = Math.floor(i / 4);
          const tw = W("pillars", 1, P[g].n);
          const mv = eio(seg(t, tw + (i % 4) * 0.06, tw + 0.3 + (i % 4) * 0.06));
          const x = 260 + g * 400 + (i % 4) * 46 + mv * 70;
          return <ellipse key={i} cx={x} cy={50} rx={20} ry={13} fill={mv > 0.5 ? "#8a5a2a" : "#3a2a1c"} stroke={GOLD2} strokeWidth={1.5} opacity={seg(t, t4 + 0.6, t4 + 1.2)} />;
        })}
      </svg>
    </SceneShell>
  );
}

/* ───────────── 八 · 众生 ───────────── */
export function Beings({ t }: { t: number }) {
  const r = sceneRange("beings");
  const l0 = lineStart("beings", 0), l1 = lineStart("beings", 1), l2 = lineStart("beings", 2);
  const tZi = W("beings", 0, "资产"), tFu = W("beings", 0, "负债"), tXiu = W("beings", 0, "修士");
  const tHen = W("beings", 1, "墨痕");
  const trio = [
    { w: "朴子", img: "img/puzi.webp", d: "补账人 · 补的是账，受谢便起新账", x: 120 },
    { w: "篆灵", img: "", d: "账龄成精 · 三十年的秤也记得自己姓什么", x: 720 },
    { w: "白面", img: "img/baimian.webp", d: "除名者 · 递你白纸，求你写个名字", x: 1320 },
  ];
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      {/* 灰吏 */}
      <Wipe t={t} at={l0 - 0.4} dur={1.4} dir="up" out={l1 - 0.6} style={{ position: "absolute", left: 120, top: 70, width: 560, height: 880 }}>
        <img src={asset("img/huili.webp")} alt="" style={{ width: 560, height: 840, objectFit: "contain", transform: `translateY(${(t - l0) * -4}px)` }} />
      </Wipe>
      <Wipe t={t} at={l0 + 0.2} dur={0.9} out={l1 - 0.6} style={{ position: "absolute", left: 640, top: 160 }}>
        <div className="f-brush" style={{ fontSize: 120, color: SILK }}>灰吏</div>
        <div className="f-kai" style={{ fontSize: 28, color: GOLD, letterSpacing: 6 }}>司账人 · 执勾钎 · 百鬼让路</div>
        <div style={{ display: "flex", gap: 14, marginTop: 20 }}>
          {["记 · 录事", "核 · 勾稽", "抹 · 冲销使"].map((s, i) => <div key={i} className="f-kai" style={{ fontSize: 24, padding: "6px 14px", border: `1px solid ${i === 2 ? RED : GOLD2}`, color: i === 2 ? RED2 : SILK, clipPath: `inset(0 ${(1 - eo3(seg(t, l0 + 1 + i * 0.3, l0 + 1.5 + i * 0.3))) * 100}% 0 0)` }}>{s}</div>)}
        </div>
      </Wipe>
      <Wipe t={t} at={tXiu - 0.3} dur={0.9} out={l1 - 0.6} style={{ position: "absolute", left: 1220, top: 360, width: 560 }}>
        <div style={{ ...panel, padding: "28px 34px" }}>
          <div className="f-brush" style={{ fontSize: 64, color: SILK }}>衡人 · 修士</div>
          <div className="f-kai" style={{ fontSize: 24, color: GOLD, letterSpacing: 4, marginBottom: 14 }}>以性命为票号</div>
          {[["修为", "资产", tZi], ["寿元", "负债", tFu], ["业障", "坏账", tFu + 0.9]].map(([a, b, at], i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderTop: "1px solid rgba(200,163,90,.25)", padding: "10px 0" }}>
              <span className="f-brush" style={{ fontSize: 44, color: SILK }}>{a as string}</span>
              <span style={{ flex: 1, margin: "0 18px", height: 1, background: GOLD2, transform: `scaleX(${eo3(seg(t, (at as number) - 0.3, (at as number) + 0.2))})`, transformOrigin: "left" }} />
              <span className="f-brush" style={{ fontSize: 44, color: i === 0 ? GOLD : RED2, clipPath: `inset(0 ${(1 - eo3(seg(t, at as number, (at as number) + 0.4))) * 100}% 0 0)` }}>{b as string}</span>
            </div>
          ))}
        </div>
      </Wipe>
      {/* 墨民之腕 */}
      {t > l1 - 0.8 && t < l2 + 0.6 && (
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(eo3(seg(t, l2 - 0.6, l2 + 0.4))) * 100}% 0 0)` }}>
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            <path d="M 300 760 C 600 700, 900 640, 1180 600 C 1260 590, 1330 560, 1400 520 C 1460 490, 1540 470, 1600 480 M 300 900 C 620 860, 930 790, 1200 730 C 1280 715, 1340 720, 1420 700 C 1500 680, 1560 650, 1620 640" fill="none" stroke={SILK} strokeOpacity={0.7} strokeWidth={3} {...drawProps(t, l1 - 0.5, 1.6, eio)} />
            <path d="M 1180 615 C 1190 660, 1195 690, 1205 722" fill="none" stroke="#0a0a0c" strokeWidth={22} strokeLinecap="round" {...drawProps(t, tHen - 0.2, 0.7)} />
            <path d="M 1180 615 C 1190 660, 1195 690, 1205 722" fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" opacity={0.6} {...drawProps(t, tHen, 0.7)} />
          </svg>
          <div style={{ position: "absolute", left: 300, top: 260 }}>
            <Brush text="墨民" t={t} at={l1} per={0.15} className="f-brush" style={{ fontSize: 130, color: SILK }} />
            <div className="f-kai" style={{ fontSize: 30, color: GOLD, letterSpacing: 6, marginTop: 8, clipPath: `inset(0 ${(1 - eo3(seg(t, tHen, tHen + 1))) * 100}% 0 0)` }}>腕上一道痕 · 一生一笔账</div>
            <div className="f-kai" style={{ fontSize: 22, color: "rgba(214,204,178,.55)", marginTop: 12, letterSpacing: 3, clipPath: `inset(0 ${(1 - eo3(seg(t, tHen + 1, tHen + 2))) * 100}% 0 0)` }}>痕深者命厚，也债重；痕浅者，或「不入账」</div>
          </div>
        </div>
      )}
      {trio.map((o, i) => {
        const at = i === 0 ? l2 - .2 : W("beings", 2, o.w);
        return (
          <Wipe key={i} t={t} at={at - 0.5} dur={1.2} dir="up" style={{ position: "absolute", left: o.x, top: 120, width: 480, height: 820 }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 480, height: 620, display: "grid", placeItems: "center" }}>
              {o.img ? <img src={asset(o.img)} alt="" style={{ height: 620, objectFit: "contain", transform: `translateY(${Math.sin(t * 0.8 + i) * 6}px)` }} /> : <Zhuanling t={t} />}
            </div>
            <div style={{ position: "absolute", left: 0, top: 630, width: 480, textAlign: "center" }}>
              <div className="f-brush" style={{ fontSize: 80, color: SILK }}>{o.w}</div>
              <div className="f-kai" style={{ fontSize: 23, color: GOLD, letterSpacing: 2 }}>{o.d}</div>
            </div>
          </Wipe>
        );
      })}
    </SceneShell>
  );
}
function Zhuanling({ t }: { t: number }) {
  // 篆灵：一杆老秤，秤星睁眼
  return (
    <svg width={420} height={560}>
      <g transform={`rotate(${Math.sin(t * 0.9) * 4} 210 140)`}>
        <line x1={30} y1={140} x2={390} y2={140} stroke={GOLD2} strokeWidth={9} strokeLinecap="round" />
        {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={70 + i * 22} cy={140} r={2.6} fill={i % 4 === 0 ? RED2 : GOLD} />)}
        <line x1={210} y1={140} x2={210} y2={60} stroke={SILK} strokeWidth={3} />
        <line x1={60} y1={140} x2={60} y2={360} stroke={SILK} strokeWidth={1.5} />
        <path d="M 0 360 Q 60 420 120 360 Z" fill="none" stroke={SILK} strokeWidth={2.5} />
        <line x1={330} y1={140} x2={330} y2={300} stroke={SILK} strokeWidth={1.5} />
        <path d="M 312 300 L 348 300 L 340 350 L 320 350 Z" fill="#2a2018" stroke={GOLD2} strokeWidth={2} />
      </g>
      {[[175, 230], [245, 230]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={14} ry={4 + 6 * Math.abs(Math.sin(t * 0.7))} fill={GOLD} opacity={0.85} />)}
      <text x={210} y={500} textAnchor="middle" fontSize={26} fill="rgba(214,204,178,.5)" className="f-kai">挂账三十年</text>
    </svg>
  );
}

/* ───────────── 九 · 九阶 · 五问 ───────────── */
export function Levels({ t }: { t: number }) {
  const r = sceneRange("levels");
  const l0 = lineStart("levels", 0), l1 = lineStart("levels", 1), l2 = lineStart("levels", 2);
  const tMo = W("levels", 1, "墨序"), t3 = W("levels", 3, "第三");
  const swap = eio(seg(t, l2 - 0.7, l2 + 0.3));
  return (
    <SceneShell t={t} start={r.start} end={r.end}>
      {/* 左：题 → 五问 */}
      <div style={{ position: "absolute", left: 140, top: 200, opacity: 1 - swap, transform: `translateY(${-swap * 40}px)` }}>
        <Brush text="境界" t={t} at={l0 - 0.1} per={0.2} className="f-brush" style={{ fontSize: 150, color: GOLD }} />
        <div style={{ height: 20 }} />
        <Brush text="不是修为的名字" t={t} at={W("levels", 0, "修为") - 0.3} per={0.06} className="f-kai" style={{ fontSize: 44, color: "rgba(214,204,178,.6)", textDecoration: "line-through", textDecorationColor: RED }} />
        <div style={{ height: 14 }} />
        <Brush text="是能同时掰平几笔账" t={t} at={W("levels", 0, "掰平") - 0.4} per={0.07} className="f-brush" style={{ fontSize: 66, color: SILK }} />
      </div>
      {t > l2 - 0.8 && (
        <div style={{ position: "absolute", left: 140, top: 150, width: 760 }}>
          <Wipe t={t} at={l2 - 0.5} dur={0.8}>
            <div className="f-kai" style={{ fontSize: 26, color: GOLD, letterSpacing: 10 }}>晏京 · 衡人楼 · 鉴真司</div>
            <div className="f-brush" style={{ fontSize: 96, color: SILK }}>鉴真五问</div>
          </Wipe>
          {FIVE_Q.map((q, i) => {
            const at = W("levels", 2, q.slice(0, 2));
            const lit = seg(t, at - 0.1, at + 0.3);
            const dead = i >= 2 ? eo3(seg(t, t3, t3 + 0.6)) : 0;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 16, opacity: (0.25 + lit * 0.75) * (1 - dead * 0.7), transform: `translateX(${(1 - eo3(lit)) * -30}px)` }}>
                <div className="f-song" style={{ width: 54, height: 54, border: `2px solid ${RED}`, color: RED2, display: "grid", placeItems: "center", fontSize: 28, fontWeight: 900 }}>{["一", "二", "三", "四", "五"][i]}</div>
                <div className="f-brush" style={{ fontSize: 58, color: lit > 0.5 ? SILK : "rgba(214,204,178,.5)" }}>{q}？</div>
              </div>
            );
          })}
          <svg width={760} height={60} style={{ position: "absolute", left: -30, top: 312 }}>
            <path d="M 0 30 L 700 22" stroke={RED} strokeWidth={6} strokeLinecap="round" {...drawProps(t, t3 - 0.1, 0.5)} />
          </svg>
          <div style={{ position: "absolute", left: 500, top: 520 }}><Seal t={t} at={t3 + 0.6} text="虚词" size={120} /></div>
        </div>
      )}
      {/* 右：九阶天梯 */}
      <div style={{ position: "absolute", left: 1040, top: 140, width: 760, height: 800 }}>
        {LEVELS.map((L, i) => {
          const y = 720 - i * 82;
          const at = i < 8 ? l1 + i * 0.36 : tMo - 0.1;
          const on = eo5(seg(t, at, at + 0.5));
          const appear = eo3(seg(t, l0 + 0.6 + i * 0.08, l0 + 1.2 + i * 0.08));
          const ghost = i === 8;
          const flick = ghost ? 0.55 + 0.45 * Math.sin(t * 9) * Math.sin(t * 3.1) : 1;
          return (
            <div key={i} style={{ position: "absolute", left: 0, top: y - 36, width: 760, height: 74, display: "flex", alignItems: "center", gap: 22, clipPath: `inset(0 ${(1 - appear) * 100}% 0 0)`, opacity: ghost ? (0.3 + on * 0.6) * flick : 1 }}>
              <div style={{ position: "absolute", inset: 0, border: ghost ? `2px dashed rgba(224,103,79,${0.3 + on * 0.6})` : `1px solid rgba(200,163,90,${0.2 + on * 0.55})`, background: ghost ? "transparent" : `linear-gradient(90deg, rgba(200,163,90,${0.04 + on * 0.16}), rgba(14,15,18,.4))` }} />
              <div className="f-song" style={{ width: 80, textAlign: "center", fontSize: 40, fontWeight: 900, color: ghost ? RED2 : on > 0.5 ? GOLD : "rgba(200,163,90,.45)", position: "relative" }}>{L.n}</div>
              <div className="f-brush" style={{ width: 150, fontSize: 52, color: on > 0.5 ? (ghost ? RED2 : SILK) : "rgba(214,204,178,.4)", position: "relative" }}>{L.name}</div>
              <div className="f-kai" style={{ width: 150, fontSize: 26, color: ghost ? RED2 : GOLD, position: "relative" }}>量：{L.amt}</div>
              <div className="f-kai" style={{ fontSize: 24, color: "rgba(214,204,178,.62)", position: "relative" }}>{L.test}</div>
            </div>
          );
        })}
        <div className="f-kai" style={{ position: "absolute", left: 0, top: -34, fontSize: 22, color: "rgba(214,204,178,.5)", letterSpacing: 4, opacity: seg(t, tMo, tMo + 1) }}>从未有人证得 · 主张此境者例作虚账</div>
      </div>
    </SceneShell>
  );
}

export { hash, eio5 };
