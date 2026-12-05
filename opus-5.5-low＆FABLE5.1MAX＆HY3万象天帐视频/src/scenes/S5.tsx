import { clamp, easeInOut, easeOut, lerp, seg, win, hash } from '../engine/anim';
import { charTimes } from './spoken';
import { C, Kicker, Seal, sceneAlpha, type SP, Chars, Reveal } from './common';
import W from '../data/world.json';
import type { Line } from '../engine/timeline';
import { IMG } from '../assets';

const wt = (l: Line, w: string) => { const i = l.text.indexOf(w); return i < 0 ? l.start : charTimes(l)[i]; };

/* ───────── 玖 · 七账期 ───────── */
export function ErasScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const names = ['开册', '上账', '失页', '立京', '并阡', '篡录'];
  const nT = [...names.map((n) => wt(L[1], n)), wt(L[3], '第七')];
  const keys = [
    { t: s.start, x: 3, z: 0.48 }, { t: L[1].start, x: 3, z: 0.56 },
    { t: wt(L[2], '第三'), x: 2, z: 1.15 }, { t: wt(L[2], '第六'), x: 5, z: 1.15 }, { t: L[3].start, x: 6, z: 1.15 },
  ];
  let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const prev = keys[Math.max(0, i - 1)], cur = keys[i]; const e = easeInOut(seg(t, cur.t, cur.t + 1.3));
  const cx = lerp(prev.x, cur.x, e), z = lerp(prev.z, cur.z, e);
  const SP_ = 420;
  const tearK = seg(t, wt(L[2], '被撕'), wt(L[2], '被撕') + 1.5);
  const eraseK = seg(t, wt(L[2], '改去'), wt(L[2], '改去') + 2.2);
  const nowK = seg(t, wt(L[3], '未结'), wt(L[3], '未结') + 1);
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="玖" title="七账期" en="SEVEN LEDGER EPOCHS" />
      <div className="absolute left-0 top-0 w-[1920px] h-[1080px]" style={{ transformOrigin: '0 0', transform: `translate(960px,560px) scale(${z}) translate(${-cx * SP_}px,0)` }}>
        <div className="absolute h-[2px] top-0" style={{ left: -200, width: SP_ * 6 + 400, background: `linear-gradient(90deg,transparent,${C.gold} 10%,${C.gold} 85%,${C.red})`, opacity: 0.6, transform: `scaleX(${easeOut(seg(t, s.start + 0.3, s.start + 2))})`, transformOrigin: 'left' }} />
        {W.eras.map((era, k) => {
          const on = easeOut(seg(t, nT[k] - 0.2, nT[k] + 0.5));
          const live = k === 6;
          const up = k % 2 === 0;
          const pulse = live ? 0.5 + 0.5 * Math.sin(t * 4) : 0;
          const ev = era.ev.replace(/（[^）]*）/g, '');
          return (
            <div key={k} className="absolute" style={{ left: k * SP_, top: 0 }}>
              <div className="absolute -left-[11px] -top-[11px] w-[22px] h-[22px] rotate-45" style={{ background: on > 0.5 ? (live ? C.red : C.gold) : '#2a241c', border: `1px solid ${live ? C.red : C.gold}`, boxShadow: live ? `0 0 ${20 + pulse * 30}px rgba(194,59,34,.8)` : on > 0.5 ? '0 0 16px rgba(216,180,106,.6)' : undefined }} />
              <div className="absolute w-[340px] -left-[170px] text-center" style={{ [up ? 'bottom' : 'top']: 40, opacity: 0.3 + 0.7 * on }}>
                <div className="font-mono text-[14px] tracking-[0.3em]" style={{ color: live ? C.red : C.gold }}>{era.no} · {era.span}</div>
                <div className="font-brush text-[92px] leading-[1.1] relative inline-block" style={{ color: live ? C.red : C.bone, opacity: k === 5 ? 1 - eraseK * 0.85 : 1, filter: k === 5 ? `blur(${eraseK * 6}px)` : undefined, transform: k === 2 ? `rotate(${-tearK * 6}deg) translateY(${tearK * 18}px)` : undefined }}>
                  {era.name}
                  {k === 2 && tearK > 0 && <div className="absolute -inset-2" style={{ background: `linear-gradient(115deg, transparent 45%, ${C.red} 46%, transparent 50%)`, opacity: tearK }} />}
                </div>
                <div className="font-song text-[19px] leading-[1.7] mt-2" style={{ color: C.ash }}>{ev}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="absolute inset-x-0 bottom-[130px] text-center" style={{ opacity: nowK }}>
        <span className="font-song text-[28px] tracking-[0.6em]" style={{ color: C.bone }}>账名 · </span>
        <span className="font-brush text-[64px]" style={{ color: C.red }}>未结</span>
      </div>
    </div>
  );
}

/* ───────── 拾 · 岁令 ───────── */
export function YearScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const hl: [number, number][] = [[0, wt(L[1], '正月')], [1, wt(L[1], '二月')], [7, wt(L[1], '八月')], [9, wt(L[1], '十月')], [11, wt(L[1], '腊月')]];
  let act = -1; let actT = 0; hl.forEach(([m, tt]) => { if (t >= tt - 0.2) { act = m; actT = tt; } });
  const rot = act < 0 ? -t * 4 : -act * 30;
  const asm = easeOut(seg(t, s.start + 0.3, s.start + 2.5));
  const R = 330;
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="拾" title="岁令" en="TWELVE DECREES OF THE YEAR" />
      <div className="absolute left-[620px] top-[560px]" style={{ transform: `rotate(${rot}deg) scale(${0.8 + 0.2 * asm})`, transition: 'transform 1.1s cubic-bezier(.65,0,.35,1)', opacity: asm }}>
        <svg className="absolute" style={{ left: -420, top: -420 }} width="840" height="840" viewBox="-420 -420 840 840">
          <circle r="400" fill="none" stroke={C.gold} strokeOpacity=".3" />
          <circle r="250" fill="none" stroke={C.gold} strokeOpacity=".5" strokeDasharray="3 6" />
          {Array.from({ length: 12 }).map((_, i) => { const an = (i * 30 - 90 - 15) * Math.PI / 180; return <line key={i} x1={Math.cos(an) * 250} y1={Math.sin(an) * 250} x2={Math.cos(an) * 400} y2={Math.sin(an) * 400} stroke={C.gold} strokeOpacity=".3" />; })}
        </svg>
        {W.months.map((m, i) => {
          const an = (i * 30 - 90) * Math.PI / 180;
          const on = i === act;
          return (
            <div key={m.m} className="absolute text-center" style={{ left: Math.cos(an) * R - 60, top: Math.sin(an) * R - 50, width: 120, transform: `rotate(${-rot}deg) scale(${on ? 1.35 : 1})`, transition: 'transform 1.1s cubic-bezier(.65,0,.35,1)', opacity: (act < 0 || on ? 1 : 0.4) * clamp(asm * 13 - i) }}>
              <div className="font-song text-[16px] tracking-[0.2em]" style={{ color: C.ash }}>{m.m}</div>
              <div className="font-brush text-[50px] leading-[1.1]" style={{ color: on ? (i === 11 ? C.red : C.goldHi) : C.bone, textShadow: on ? '0 0 30px rgba(243,220,156,.5)' : undefined }}>{m.name}</div>
            </div>
          );
        })}
        <div className="absolute -left-[110px] -top-[90px] w-[220px] text-center" style={{ transform: `rotate(${-rot}deg)`, transition: 'transform 1.1s cubic-bezier(.65,0,.35,1)' }}>
          <div className="font-brush text-[110px]" style={{ color: C.red }}>年账</div>
          <div className="font-song text-[16px] tracking-[0.4em]" style={{ color: C.ash }}>十二月 · 十二令</div>
        </div>
      </div>
      <div className="absolute left-[1130px] top-[300px] w-[640px]" style={{ zIndex: 5 }}>
        <Reveal p={seg(t, L[0].start + 0.5, L[0].start + 2)} className="font-song text-[22px] tracking-[0.4em]" style={{ color: C.ash }}>中界不印黄历 · 只颁岁令</Reveal>
        {act >= 0 && (
          <div style={{ opacity: 0.15 + 0.85 * easeOut(seg(t, actT - 0.2, actT + 0.5)) }}>
            <div className="mt-10 font-mono text-[15px] tracking-[0.4em]" style={{ color: C.gold }}>{W.months[act].m} · 令</div>
            <div className="font-brush text-[130px] leading-[1.15]" style={{ color: act === 11 ? C.red : C.bone }}>{W.months[act].name}</div>
            <div className="font-song text-[32px] leading-[1.6] mt-4" style={{ color: C.goldHi }}>「{W.months[act].order}」</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────── 拾壹 · 异兆 ───────── */
export function OmensScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const crack = seg(t, L[0].start, L[0].start + 1.6);
  const om = [
    { city: '昭京', cap: '大钟每日慢一息', at: wt(L[1], '钟') },
    { city: '白京', cap: '冬半年多出一月', at: wt(L[1], '冬天') },
    { city: '枢京', cap: '十三层不点灯，日日送饭', at: wt(L[1], '第十三') },
    { city: '野京', cap: '界桩自移三步', at: wt(L[2], '界桩') },
    { city: '闻京', cap: '异闻记下未发生之事', at: wt(L[2], '异闻') },
  ];
  const PW = 1920 / 5;
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="拾壹" title="异兆" en="OMENS OF THE SEVENTH EPOCH" />
      <div className="absolute inset-x-0 top-[470px] text-center font-brush text-[120px]" style={{ color: C.red, opacity: win(t, L[0].start + 0.2, L[1].start + 0.4, 0.6, 0.6), letterSpacing: '0.2em' }}>处处是裂痕</div>
      <svg className="absolute inset-0" width="1920" height="1080">
        {[1, 2, 3, 4].map((i) => { let d = `M${i * PW},170`; for (let y = 170; y < 1000; y += 40) d += ` L${i * PW + (hash(i * 31 + y) - 0.5) * 34},${y + 40}`; return <path key={i} d={d} fill="none" stroke={C.red} strokeWidth="1.6" strokeDasharray="1000" strokeDashoffset={1000 * (1 - easeOut(seg(crack, (i - 1) * 0.12, 0.7 + (i - 1) * 0.1)))} style={{ filter: 'drop-shadow(0 0 6px rgba(194,59,34,.8))' }} />; })}
      </svg>
      {om.map((o, i) => {
        const k = easeOut(seg(t, o.at - 0.2, o.at + 0.8));
        const lt = t - o.at;
        return (
          <div key={i} className="absolute top-[190px] h-[800px] flex flex-col items-center" style={{ left: i * PW, width: PW, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
            <div className="relative w-[300px] h-[420px] flex items-center justify-center">
              {i === 0 && (
                <svg width="280" height="280" viewBox="-140 -140 280 280">
                  <circle r="120" fill="none" stroke={C.gold} strokeWidth="2" />
                  {Array.from({ length: 60 }).map((_, j) => { const an = j / 60 * Math.PI * 2; const l = j % 5 ? 6 : 14; return <line key={j} x1={Math.cos(an) * 120} y1={Math.sin(an) * 120} x2={Math.cos(an) * (120 - l)} y2={Math.sin(an) * (120 - l)} stroke={C.gold} />; })}
                  <line x1="0" y1="0" x2="0" y2="-100" stroke={C.ash} strokeOpacity=".5" strokeWidth="3" transform={`rotate(${lt * 36})`} />
                  <line x1="0" y1="0" x2="0" y2="-100" stroke={C.red} strokeWidth="3" transform={`rotate(${lt * 36 - 10 - Math.max(0, lt) * 2})`} />
                  <circle r="5" fill={C.red} />
                </svg>
              )}
              {i === 1 && (
                <div className="flex items-end gap-[6px] h-[300px]">
                  {Array.from({ length: 13 }).map((_, j) => <div key={j} className="w-[14px]" style={{ height: 80 + Math.sin(j * 0.5) * 60 + 100, background: j === 12 ? C.red : '#cfc6b0', opacity: j === 12 ? clamp(lt) : 0.25 + j * 0.04, boxShadow: j === 12 ? '0 0 20px rgba(194,59,34,.8)' : undefined }} />)}
                </div>
              )}
              {i === 2 && <img src={IMG('tower')} alt="" className="h-[420px] w-[290px] object-cover" style={{ maskImage: 'radial-gradient(ellipse at center, #000 50%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at center, #000 50%, transparent 75%)' }} />}
              {i === 3 && (
                <svg width="280" height="300" viewBox="0 0 280 300">
                  <line x1="0" y1="250" x2="280" y2="250" stroke={C.ash} strokeOpacity=".5" />
                  {[0, 1, 2].map((j) => <rect key={j} x={180 - j * 40} y="244" width="14" height="4" fill={C.ash} opacity={lt > j * 0.7 ? 0.5 : 0} />)}
                  <g transform={`translate(${200 - Math.min(3, Math.floor(Math.max(0, lt) / 0.7)) * 40} 0)`} style={{ transition: 'transform .4s' }}>
                    <rect x="-14" y="110" width="28" height="140" fill="#3a2c1c" stroke={C.gold} />
                    <path d="M-14 110 L0 90 L14 110 Z" fill="#3a2c1c" stroke={C.gold} />
                    <path d="M-8 160 l6 8 l12 -18" stroke={C.red} strokeWidth="4" fill="none" opacity={lt > 2.2 ? 1 : 0} />
                  </g>
                </svg>
              )}
              {i === 4 && (
                <div className="flex gap-[14px] h-[340px]" style={{ writingMode: 'vertical-rl' }}>
                  {['某年某月', '异闻一则', '其事未至', '而字已干'].map((ln, j) => <div key={j} className="font-song text-[30px] tracking-[0.2em]" style={{ color: j > 1 ? C.red : C.bone, clipPath: `inset(0 0 ${100 - clamp((lt - j * 0.5) / 0.8) * 100}% 0)` }}>{ln}</div>)}
                </div>
              )}
            </div>
            <div className="font-brush text-[70px] mt-6" style={{ color: C.bone }}>{o.city}</div>
            <div className="font-song text-[22px] tracking-[0.15em] mt-2 text-center px-4" style={{ color: C.gold }}>{o.cap}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ───────── 终 · 年结 ───────── */
export function EndScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s, 1.2, 0.01);
  const fin = L[2].start + L[2].dur + 0.3;
  const page = win(t, s.start, fin - 0.2, 2, 1.2);
  const q = win(t, L[1].start - 0.1, L[2].start, 0.6, 0.6);
  const f = seg(t, fin - 0.2, fin + 2.5);
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <img src={IMG('torn')} alt="" className="absolute left-[520px] top-1/2 h-[1000px]" style={{ opacity: page * 0.8, transform: `translate(-50%,-50%) translate(${Math.sin(t * 0.4) * 30}px, ${-(t - s.start) * 6}px) rotate(${Math.sin(t * 0.3) * 4}deg) scale(${1 + (t - s.start) * 0.01})`, mixBlendMode: 'screen' }} />
      <div className="absolute left-[860px] w-[920px] top-[330px] text-center" style={{ opacity: win(t, L[0].start - 0.2, L[1].start + 0.2, 0.6, 0.8) }}>
        <Chars text="总账缺了一页" p={seg(t, L[0].start, L[0].start + 1.6)} className="font-brush text-[120px]" style={{ color: C.bone }} />
        <div className="mt-8"><Chars text="年结 · 将至" p={seg(t, wt(L[0], '年结'), wt(L[0], '年结') + 1.2)} className="font-song text-[46px] tracking-[0.5em]" style={{ color: C.red }} /></div>
      </div>
      <div className="absolute left-[860px] w-[920px] top-[380px] text-center" style={{ opacity: q }}>
        <div className="font-song text-[34px] tracking-[0.4em]" style={{ color: C.ash }}>平账之后</div>
        <Chars text="还有谁记得我们？" p={seg(t, wt(L[1], '还有'), wt(L[1], '还有') + 1.6)} className="font-brush text-[110px] mt-4 inline-block" style={{ color: C.goldHi }} />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center ink" style={{ opacity: seg(t, L[2].start - 0.2, L[2].start + 0.4) }}>
        <div className="relative">
          <Chars text="账不平" p={seg(t, L[2].start, L[2].start + 0.9)} className="font-brush text-[200px]" style={{ color: C.bone }} />
          <span className="inline-block w-[60px]" />
          <Chars text="天不活" p={seg(t, wt(L[2], '天不'), wt(L[2], '天不') + 0.9)} className="font-brush text-[200px]" style={{ color: C.red }} />
          <Seal text="万象天账" size={130} p={seg(t, fin, fin + 0.35)} style={{ position: 'absolute', right: -170, top: 40 }} />
        </div>
        <div style={{ opacity: f }} className="mt-14 text-center">
          <div className="font-song text-[22px] tracking-[0.8em]" style={{ color: C.gold }}>万象天账 · 墨序司异闻籍</div>
          <div className="font-song text-[17px] tracking-[0.3em] mt-4" style={{ color: C.ash }}>设定原作：zhishixuebao2026 / wxtz · 本片据其设定重新编写与呈现</div>
        </div>
      </div>
    </div>
  );
}
