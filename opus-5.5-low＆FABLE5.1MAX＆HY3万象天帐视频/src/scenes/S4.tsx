import { clamp, easeInOut, easeOut, lerp, seg, win, backOut, hash } from '../engine/anim';
import { charTimes } from './spoken';
import { C, Kicker, Seal, sceneAlpha, type SP, Chars } from './common';
import W from '../data/world.json';
import { IMG } from '../assets';

/* ───────── 陆 · 众生 ───────── */
const ORDER = ['momin', 'huili', 'heng', 'puzi', 'zhuan', 'baimian', 'kuaqi', 'sui', 'zhuangling', 'cuanlu'];
const IMGS: Record<string, string> = { huili: 'huili', heng: 'hengren', puzi: 'puzi', zhuan: 'zhuanling', baimian: 'baimian', kuaqi: 'kuaqi', sui: 'sui' };
const GLYPH: Record<string, string> = { momin: '痕', zhuangling: '桩', cuanlu: '篡' };
const CUE: Record<string, [number, string]> = { momin: [0, '腕上'], huili: [1, '灰吏'], heng: [1, '衡人'], puzi: [2, '朴子'], zhuan: [2, '篆灵'], baimian: [3, '白面'], kuaqi: [4, '跨期者'], sui: [4, '祟'] };

export function BeingsScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const B = Object.fromEntries(W.beings.map((b) => [b.id, b]));
  const times = ORDER.map((id) => { const c = CUE[id]; if (!c) return Infinity; const l = L[c[0]]; return charTimes(l)[l.text.indexOf(c[1])] - 0.3; });
  let fi = 0; times.forEach((tt, i) => { if (t >= tt) fi = i; });
  // smooth reel position
  let pos = 0;
  for (let i = 1; i < ORDER.length; i++) if (times[i] !== Infinity) pos += easeInOut(seg(t, times[i], times[i] + 0.9));
  const endPan = easeInOut(seg(t, L[4].start + L[4].dur - 0.2, s.end - 0.3)); pos += endPan * 1.5;
  const STRIDE = 470;
  const reelX = 960 - 200 - pos * STRIDE;
  const enter = easeOut(seg(t, s.start + 0.4, s.start + 1.8));
  const stroke = seg(t, charTimes(L[0])[L[0].text.indexOf('墨痕')] - 0.3, charTimes(L[0])[L[0].text.indexOf('墨痕')] + 1.2);
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="陆" title="众生" en="BEINGS OF THE LEDGER" />
      <div className="absolute top-[200px] h-[720px]" style={{ left: reelX + (1 - enter) * 400, opacity: enter }}>
        {ORDER.map((id, i) => {
          const b = B[id]; const focus = i === fi;
          const d = Math.abs(i - pos);
          const k = 1 - clamp(d / 3);
          return (
            <div key={id} className="absolute top-0 w-[400px] h-[720px] being-card" style={{ left: i * STRIDE, transform: `scale(${0.86 + 0.14 * (1 - clamp(d))}) translateY(${clamp(d) * 30}px)`, opacity: 0.25 + 0.75 * k, boxShadow: focus ? '0 0 0 1px rgba(216,180,106,.7), 0 30px 80px rgba(0,0,0,.6)' : '0 0 0 1px rgba(216,180,106,.18)' }}>
              <div className="absolute inset-x-0 top-0 h-[460px] overflow-hidden">
                {IMGS[id] ? (
                  <img src={IMG(IMGS[id])} alt={b.name} className="w-full h-full object-cover" style={{ transform: `scale(${1.08 + 0.06 * Math.sin(t * 0.3 + i)}) translateY(${(i - pos) * -14}px)`, maskImage: 'linear-gradient(#000 70%, transparent)', WebkitMaskImage: 'linear-gradient(#000 70%, transparent)' }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center relative">
                    <div className="absolute inset-[40px] rounded-full" style={{ background: 'radial-gradient(circle, rgba(216,180,106,.16), transparent 70%)' }} />
                    <div className="font-brush text-[230px]" style={{ color: id === 'sui' || id === 'cuanlu' ? C.red : C.bone, opacity: 0.88, textShadow: '0 0 40px rgba(0,0,0,.8)', filter: id === 'kuaqi' ? `blur(${1 + Math.sin(t * 2) * 1}px)` : undefined }}>{GLYPH[id]}</div>
                    {id === 'momin' && <svg className="absolute left-0 top-[300px]" width="400" height="80"><path d="M20 50 C 120 20, 220 70, 380 35" stroke={C.ink} strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - easeOut(stroke))} style={{ stroke: '#1d1712' }} /><path d="M20 50 C 120 20, 220 70, 380 35" stroke={C.gold} strokeWidth="3" fill="none" strokeLinecap="round" strokeDasharray="400" strokeDashoffset={400 * (1 - easeOut(stroke))} /></svg>}
                  </div>
                )}
              </div>
              <div className="absolute left-[30px] right-[30px] top-[440px]">
                <div className="flex items-baseline gap-4"><span className="font-brush text-[72px] leading-none" style={{ color: C.bone }}>{b.name}</span><span className="font-song text-[20px] tracking-[0.3em]" style={{ color: C.gold }}>{b.also}</span></div>
                <div className="mt-2 chip inline-block">{b.cat}</div>
                <div className="mt-5 font-song text-[23px] leading-[1.7]" style={{ color: C.bone, opacity: 0.8 }}>{b.head}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── 柒 · 九阶 ───────── */
export function LevelsScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const ct1 = charTimes(L[1]);
  const times = W.levels.map((lv, i) => (i === 8 ? charTimes(L[2])[L[2].text.indexOf('墨序')] : ct1[L[1].text.indexOf(lv.name)]));
  const intro = win(t, L[0].start - 0.2, L[1].start + 0.6, 0.8, 0.8);
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="柒" title="九阶" en="NINE TIERS OF RECKONING" />
      <div className="absolute inset-x-0 top-[420px] text-center" style={{ opacity: intro }}>
        <Chars text="能同时掰平几笔账" p={seg(t, L[0].start + 2.2, L[0].start + 4)} className="font-brush text-[110px]" style={{ color: C.bone }} />
        <div className="font-song text-[24px] tracking-[0.5em] mt-4" style={{ color: C.ash }}>境界 ≠ 修为之名 · 主张某境，须出示贷方</div>
      </div>
      {W.levels.map((lv, i) => {
        const k = easeOut(seg(t, times[i] - 0.15, times[i] + 0.55));
        const x = 150 + i * 182, y = 860 - i * 76;
        const ghost = lv.ghost;
        const flick = ghost ? 0.5 + 0.5 * Math.abs(Math.sin(t * 9) * Math.sin(t * 2.3)) : 1;
        const lit = t >= times[i];
        return (
          <div key={lv.name} className="absolute" style={{ left: x, top: y, opacity: k * flick, transform: `translateY(${(1 - k) * 40}px)` }}>
            <div className="w-[170px] h-[6px]" style={{ background: ghost ? 'transparent' : lit ? C.gold : C.dim, border: ghost ? `1px dashed ${C.red}` : undefined, boxShadow: lit && !ghost ? '0 0 18px rgba(216,180,106,.5)' : undefined }} />
            <div className="absolute bottom-[14px] left-0 w-[170px]">
              <div className="font-mono text-[13px]" style={{ color: ghost ? C.red : C.gold }}>{lv.numeral} · {lv.amt}</div>
              <div className="font-brush text-[54px] leading-[1.05]" style={{ color: ghost ? C.red : C.bone, textShadow: ghost ? '0 0 30px rgba(194,59,34,.6)' : undefined }}>{lv.name}</div>
              <div className="font-song text-[17px] tracking-[0.15em]" style={{ color: C.ash }}>{lv.test}</div>
            </div>
            <div className="absolute top-[14px] left-0 w-[170px] h-[1000px]" style={{ background: `linear-gradient(${ghost ? 'rgba(194,59,34,.12)' : 'rgba(216,180,106,.08)'}, transparent 30%)` }} />
          </div>
        );
      })}
      <div className="absolute left-[130px] top-[230px] w-[520px]" style={{ opacity: easeOut(seg(t, times[8] + 0.3, times[8] + 1.3)) }}>
        <div className="font-song text-[26px] leading-[1.8]" style={{ color: C.red }}>动念即动天下总账</div>
        <div className="font-song text-[20px] leading-[1.8]" style={{ color: C.ash }}>从未有人证得；主张此境者，<br />例作虚账。</div>
        <Seal text="无判据" size={96} p={seg(t, times[8] + 1.6, times[8] + 2)} style={{ marginTop: 24 }} />
      </div>
    </div>
  );
}

/* ───────── 捌 · 鉴真五问 ───────── */
export function FiveScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const ct0 = charTimes(L[0]);
  const qT = ['贷方', '范围', '可否', '余力', '年结'].map((w) => ct0[L[0].text.indexOf(w)]);
  const fail = seg(t, L[1].start, L[1].start + 1.2);
  const verdict = seg(t, L[2].start - 0.3, L[2].start + 2.4);
  const tilt = lerp(-8, 14, easeOut(fail)) + Math.sin(t * 1.3) * 2 * (1 - verdict);
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="捌" title="鉴真五问" en="FIVE QUESTIONS OF VERIFICATION" />
      {/* steelyard */}
      <svg className="absolute" style={{ left: 1060, top: 170, opacity: 1 - verdict * 0.75 }} width="760" height="720" viewBox="-380 -60 760 720">
        <line x1="0" y1="-60" x2="0" y2="40" stroke={C.gold} strokeWidth="2" />
        <g transform={`rotate(${tilt})`}>
          <line x1="-330" y1="40" x2="330" y2="40" stroke={C.bone} strokeWidth="6" strokeLinecap="round" />
          {Array.from({ length: 24 }).map((_, i) => <circle key={i} cx={-300 + i * 26} cy={40} r="1.8" fill={C.goldHi} />)}
          <g transform="translate(-300 40)">
            <line x1="0" y1="0" x2="-60" y2="190" stroke={C.ash} /><line x1="0" y1="0" x2="60" y2="190" stroke={C.ash} />
            <g transform={`rotate(${-tilt})`}><path d="M-80 190 Q0 250 80 190 Z" fill="#2b2117" stroke={C.gold} /></g>
            <text x="0" y="230" textAnchor="middle" className="font-brush" fontSize="40" fill={C.red} opacity={fail}>虚</text>
          </g>
          <g transform="translate(250 40)"><line x1="0" y1="0" x2="0" y2="160" stroke={C.ash} /><g transform={`rotate(${-tilt} 0 160)`}><rect x="-26" y="160" width="52" height="70" rx="8" fill="#3a2c1c" stroke={C.gold} /><text x="0" y="207" textAnchor="middle" className="font-song" fontSize="26" fill={C.gold}>证</text></g></g>
        </g>
      </svg>
      <div className="absolute left-[130px] top-[220px]" style={{ opacity: 1 - verdict * 0.85 }}>
        {W.five.map((q, i) => {
          const k = easeOut(seg(t, qT[i] - 0.1, qT[i] + 0.5));
          const dead = i >= 2 ? fail : 0;
          return (
            <div key={i} className="mb-[30px]" style={{ opacity: k * (1 - dead * 0.7), transform: `translateX(${(1 - k) * -40}px)` }}>
              <div className="font-song text-[44px] tracking-[0.1em] relative inline-block" style={{ color: i < 2 ? C.bone : C.bone }}>
                {q.q}
                <div className="absolute left-0 top-1/2 h-[3px]" style={{ width: `${dead * 100}%`, background: C.red }} />
              </div>
              <div className="font-song text-[19px] mt-1 w-[760px]" style={{ color: C.ash }}>{q.a}</div>
            </div>
          );
        })}
      </div>
      <div className="absolute right-[150px] top-[860px] font-song text-[30px] tracking-[0.4em]" style={{ color: C.red, opacity: win(t, L[1].start + 0.3, L[2].start + 0.2, 0.5, 0.5) }}>十有八九 · 问不到第三问</div>
      <div className="absolute inset-0 flex flex-col items-center justify-center ink" style={{ opacity: verdict > 0 ? 1 : 0 }}>
        <Chars text="既不敢上秤，" p={verdict * 1.4} stagger={0.1} className="font-brush text-[150px]" style={{ color: C.bone }} />
        <Chars text="何必称重。" p={verdict * 1.4 - 0.45} stagger={0.1} className="font-brush text-[150px] -mt-4" style={{ color: C.goldHi }} />
        <Seal text="鉴真司" size={110} p={seg(t, L[2].start + 1.6, L[2].start + 2)} style={{ marginTop: 30 }} />
      </div>
      {verdict > 0 && Array.from({ length: 24 }).map((_, i) => { const k = seg(t, L[2].start + 1.6, L[2].start + 3.2); return <div key={i} className="absolute rounded-full" style={{ left: 960 + Math.cos(i) * 300 * k * (0.5 + hash(i)), top: 860 + Math.sin(i * 1.7) * 120 * k, width: 4, height: 4, background: C.red, opacity: (1 - k) * (k > 0 ? 1 : 0) }} />; })}
      <div style={{ display: 'none' }}>{backOut(0)}</div>
    </div>
  );
}
