import { easeOut, seg, win, backOut, clamp } from '../engine/anim';
import { charTimes } from './spoken';
import { C, Kicker, Seal, sceneAlpha, type SP, Chars, Hook, Abacus } from './common';
import W from '../data/world.json';

/* ───────── 贰 · 三律 ───────── */
export function LawsScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const finale = seg(t, L[4].start - 0.2, L[4].start + 0.8);
  const ct4 = charTimes(L[4]);
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="贰" title="三律" en="THREE LAWS OF THE LEDGER" />
      <div className="absolute left-1/2 top-[180px] -translate-x-1/2 font-song text-[26px] tracking-[0.6em]" style={{ color: C.ash, opacity: win(t, L[0].start, L[1].start + 1) }}>墨序只守三条律</div>
      <div className="absolute left-0 right-0 top-[200px] flex justify-center gap-[70px]">
        {W.laws.map((law, i) => {
          const at = L[i + 1].start;
          const k = seg(t, at - 0.5, at + 0.6);
          const active = t >= at && t < (L[i + 2]?.start ?? 1e9);
          const dimmed = 1 - 0.92 * finale;
          return (
            <div key={law.id} className="relative w-[440px] h-[740px] tablet" style={{ opacity: easeOut(k) * dimmed * (active || t < at ? 1 : 0.62), transform: `translateY(${(1 - easeOut(k)) * 80}px) scale(${active ? 1.03 : 1})`, transition: 'transform .6s', boxShadow: active ? '0 0 80px rgba(216,180,106,.22), inset 0 0 0 1px rgba(216,180,106,.6)' : 'inset 0 0 0 1px rgba(216,180,106,.25)' }}>
              <Seal text={law.no} size={84} p={seg(t, at, at + 0.35)} style={{ position: 'absolute', left: 30, top: 30 }} />
              <Hook p={seg(t, at + 0.3, at + 1.2)} size={118} style={{ position: 'absolute', right: 34, bottom: 118, opacity: 0.78 }} />
              <div className="absolute right-[34px] top-[34px] font-brush text-[86px] leading-[1.02]" style={{ writingMode: 'vertical-rl', color: C.bone }}>{law.name}</div>
              <div className="absolute right-[140px] top-[40px] font-song text-[20px] tracking-[0.4em]" style={{ writingMode: 'vertical-rl', color: C.gold }}>{law.also}</div>
              <div className="absolute left-[34px] top-[150px] h-[420px] font-song text-[23px] leading-[1.75] tracking-[0.12em]" style={{ writingMode: 'vertical-rl', color: C.bone, opacity: 0.86, width: 230 }}>{law.text}</div>
              <div className="absolute left-[30px] right-[30px] bottom-[34px] pt-4 border-t font-song text-[21px] leading-[1.6]" style={{ borderColor: 'rgba(216,180,106,.3)', color: C.red }}>{law.proverb}</div>
            </div>
          );
        })}
      </div>
      <div className="absolute left-0 right-0 top-[420px] flex justify-center items-end gap-[120px] ink" style={{ opacity: finale }}>
        {['劫', '年结', '除夕'].map((w, i) => {
          const ti = ct4[L[4].text.indexOf(w)];
          const k = backOut(clamp(seg(t, ti - 0.05, ti + 0.5)));
          return (
            <div key={w} className="text-center">
              <div className="font-song text-[22px] tracking-[0.5em] mb-4" style={{ color: C.ash, opacity: k }}>{['修士', '账房', '民间'][i]}</div>
              <div className="font-brush" style={{ fontSize: i === 2 ? 200 : 150, color: i === 2 ? C.red : C.bone, transform: `scale(${k})`, textShadow: i === 2 ? '0 0 60px rgba(194,59,34,.5)' : 'none' }}>{w}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── 叁 · 四柱 ───────── */
export function PillarsScene({ t, s }: SP) {
  const L = s.lines; const a = sceneAlpha(t, s);
  const ct1 = charTimes(L[1]); const ct2 = charTimes(L[2]); const ct3 = charTimes(L[3]);
  const pT = ['旧管', '新收', '开除', '实在'].map((w) => ct1[L[1].text.indexOf(w)]);
  const opT = ['加', '减', '等于'].map((w) => ct1[L[1].text.indexOf(w)]);
  const lifeT = ['生来', '际遇', '给予', '身后'].map((w) => ct2[L[2].text.indexOf(w)]);
  const balanced = seg(t, ct3[L[3].text.indexOf('四柱唱平')], ct3[L[3].text.indexOf('四柱唱平')] + 1.4);
  const heights = [430, 520, 300, 650];
  const H = heights.map((h, i) => { const target = h + (560 - h) * easeOut(balanced); return target * easeOut(seg(t, L[0].start + 0.5 + i * 0.25, L[0].start + 2 + i * 0.25)); });
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="叁" title="四柱" en="THE FOUR PILLARS" />
      <div className="absolute left-1/2 top-[150px] -translate-x-1/2 font-song text-[26px] tracking-[0.5em] whitespace-nowrap" style={{ color: C.ash, opacity: win(t, L[0].start + 0.5, L[2].start, 0.8, 0.8) }}>不用刑 · 不问供 · 只算四柱</div>
      <div className="absolute left-[280px] right-[280px] bottom-[150px] h-[1px]" style={{ background: C.gold, opacity: 0.5 }} />
      <div className="absolute left-[260px] bottom-[150px] flex items-end gap-[110px]">
        {W.four.map((p, i) => {
          const k = easeOut(seg(t, pT[i] - 0.1, pT[i] + 0.5));
          const lk = easeOut(seg(t, lifeT[i], lifeT[i] + 0.6));
          return (
            <div key={p.name} className="relative w-[200px]" style={{ height: H[i] }}>
              <div className="absolute inset-0 pillar" style={{ boxShadow: balanced > 0 ? `0 0 ${40 * balanced}px rgba(243,220,156,${0.35 * balanced})` : undefined }} />
              <div className="absolute left-0 right-0 -top-[150px] text-center" style={{ opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
                <div className="font-brush text-[76px]" style={{ color: i === 3 ? C.goldHi : C.bone }}>{p.name}</div>
                <div className="font-mono text-[12px] tracking-[0.3em]" style={{ color: C.gold }}>{p.en}</div>
              </div>
              <div className="absolute left-0 right-0 top-[40px] text-center font-song text-[48px]" style={{ writingMode: 'vertical-rl', margin: '0 auto', height: 260, color: C.red, opacity: lk }}>{['生来', '际遇', '给予', '身后'][i]}</div>
              <div className="absolute left-0 right-0 bottom-[16px] text-center font-song text-[18px] tracking-[0.3em]" style={{ color: C.ash, opacity: lk }}>{['是命', '不问善恶', '好账骨相', '尚未划走'][i]}</div>
            </div>
          );
        })}
      </div>
      {['＋', '－', '＝'].map((op, i) => { const k = backOut(clamp(seg(t, opT[i], opT[i] + 0.4))); return <div key={op} className="absolute font-song text-[64px]" style={{ left: 260 + 200 + 55 + i * 310 - 22, bottom: 150 + Math.max(...H) * 0 + 300, color: C.gold, transform: `scale(${k})`, opacity: k > 0 ? 1 - balanced * 0.6 : 0 }}>{op}</div>; })}
      <div className="absolute left-0 right-0 text-center" style={{ top: 120 + (1 - easeOut(balanced)) * 0, opacity: balanced }}>
        <Chars text="四柱唱平 · 逝者归账" p={balanced} className="font-song text-[44px] tracking-[0.4em]" style={{ color: C.goldHi }} />
      </div>
      <Abacus t={t} cues={pT} style={{ position: 'absolute', left: 1420, top: 230, opacity: 0.9 * easeOut(seg(t, s.start + 0.8, s.start + 1.8)) }} />
      <div className="absolute right-[90px] bottom-[60px] text-right" style={{ opacity: seg(t, L[3].start + 1, L[3].start + 2) }}>
        <div className="font-song text-[18px] tracking-[0.4em]" style={{ color: C.ash }}>年结大计 · 合龙门</div>
        <div className="font-song text-[30px] tracking-[0.2em] mt-1" style={{ color: C.gold }}>{W.longmen}</div>
      </div>
    </div>
  );
}
