import { clamp, easeInOut, easeOut, lerp, seg, win, hash } from '../engine/anim';
import { charTimes } from './spoken';
import { C, Chars, Kicker, Reveal, Seal, sceneAlpha, type SP } from './common';
import W from '../data/world.json';
import { IMG } from '../assets';

/* ───────── 序 · 天记账 ───────── */
export function OpenScene({ t, s }: SP) {
  const lt = t - s.start;
  const [l0, l1] = s.lines;
  const titleAt = l1.start + l1.dur + 0.9;
  const lineGrow = easeInOut(seg(lt, 0.2, 2.2));
  const wordsOut = 1 - easeOut(seg(t, titleAt - 0.6, titleAt + 0.4));
  const tk = seg(t, titleAt, titleAt + 2.2);
  const alpha = sceneAlpha(t, s, 0.01, 1.2);
  const big = (line: typeof l0, y: number, redIdx: number) => {
    const ct = charTimes(line);
    return (
      <div className="absolute left-0 right-0 flex justify-center font-brush ink" style={{ top: y, fontSize: 170, letterSpacing: '0.12em', opacity: wordsOut }}>
        {[...line.text].map((ch, i) => {
          const k = easeOut(clamp((t - ct[i] + 0.08) / 0.7));
          const isP = '，。'.includes(ch);
          return <span key={i} style={{ display: 'inline-block', width: isP ? 70 : undefined, color: i === redIdx ? C.red : C.bone, opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${1.25 - 0.25 * k})`, filter: `blur(${(1 - k) * 14}px)`, textShadow: i === redIdx ? '0 0 40px rgba(194,59,34,.55)' : '0 0 30px rgba(0,0,0,.8)' }}>{ch}</span>;
        })}
      </div>
    );
  };
  // ink drops
  const drop = seg(lt, 0.4, 1.6);
  return (
    <div className="absolute inset-0" style={{ opacity: alpha }}>
      <img src={IMG('ledger')} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.55 * easeOut(tk), transform: `scale(${1.25 - 0.12 * tk})`, mixBlendMode: 'screen', filter: 'saturate(.9) contrast(1.1)', maskImage: 'radial-gradient(ellipse 60% 60% at 50% 55%, #000 30%, transparent 80%)', WebkitMaskImage: 'radial-gradient(ellipse 60% 60% at 50% 55%, #000 30%, transparent 80%)' }} />
      {/* hairline */}
      <div className="absolute left-1/2 top-[540px] h-[2px] -translate-x-1/2" style={{ width: 1500 * lineGrow, background: `linear-gradient(90deg,transparent,${C.gold},transparent)`, opacity: wordsOut * 0.8, boxShadow: '0 0 18px rgba(216,180,106,.6)' }} />
      {/* falling drop */}
      <div className="absolute left-1/2 rounded-full" style={{ width: 14, height: 18, marginLeft: -7, top: lerp(-40, 530, easeInOut(drop)), background: C.gold, opacity: drop > 0 && drop < 1 ? 1 : 0, filter: 'blur(1px)' }} />
      {[0, 1, 2].map((i) => { const r = seg(lt, 1.6 + i * 0.25, 4 + i * 0.25); return <div key={i} className="absolute left-1/2 top-[540px] rounded-[50%] border" style={{ width: r * 900, height: r * 120, marginLeft: -r * 450, marginTop: -r * 60, borderColor: C.gold, opacity: (1 - r) * 0.6 * (r > 0 ? 1 : 0) }} />; })}
      {big(l0, 300, -1)}
      {big(l1, 600, 4)}
      {/* title */}
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ opacity: tk > 0 ? 1 : 0 }}>
        <div className="relative">
          <Chars text="万象天账" p={tk * 1.3} stagger={0.12} from={40} className="font-brush" charClass="title-gold" charStyle={(i) => ({ backgroundPosition: `${((t * 0.14) % 1.6) * 420 - 100 - i * 70}% 0, 0 0` })} style={{ fontSize: 230, letterSpacing: '0.08em' }} />
          <Seal text="墨序司" size={118} p={seg(t, titleAt + 1.6, titleAt + 2.1)} style={{ position: 'absolute', right: -150, top: 40 }} />
        </div>
        <Reveal p={seg(t, titleAt + 1.4, titleAt + 2.8)} className="font-song mt-2 tracking-[1.1em] text-[34px]" style={{ color: C.gold }}>墨序司 · 异闻籍</Reveal>
        <Reveal p={seg(t, titleAt + 2.6, titleAt + 4)} className="font-song mt-12 tracking-[0.6em] text-[30px]" style={{ color: C.bone }}>账不平，天不活。</Reveal>
        <div className="mt-10 font-mono text-[14px] tracking-[0.6em]" style={{ color: C.ash, opacity: seg(t, titleAt + 3.4, titleAt + 4.6) }}>THE CELESTIAL LEDGER · 第七账期 · 未结</div>
      </div>
    </div>
  );
}

/* ───────── 壹 · 墨序 ───────── */
const ENTRIES = ['山川 · 借', '风雨 · 贷', '一念悲 · 借', '一念喜 · 贷', '寿数 · 贷', '气运 · 借', '潮汐 · 平', '灵感 · 借', '星移 · 贷', '恩怨 · 借'];

export function MoxuScene({ t, s }: SP) {
  const L = s.lines;
  const a = sceneAlpha(t, s);
  const pFlow = win(t, s.start, L[1].start + 1.2, 1, 1.2);
  const pMachine = win(t, L[1].start - 0.4, L[3].start + 0.8, 1.2, 1.2);
  const pLayers = win(t, L[3].start - 0.2, s.end, 1.2, 0.9);
  const tear = seg(t, L[4].start, L[4].start + 2.6);
  const ct3 = charTimes(L[3]);
  const layerT = ['总账', '天账庭', '中界', '冲销坑'].map((w) => ct3[L[3].text.indexOf(w)]);
  const spin = t * 8;
  return (
    <div className="absolute inset-0" style={{ opacity: a }}>
      <Kicker t={t} s={s} num="壹" title="墨序" en="THE INK ORDER" />
      {/* flowing entries */}
      <div className="absolute inset-0 overflow-hidden" style={{ opacity: pFlow }}>
        {ENTRIES.map((e, i) => {
          const y = ((t * 40 + i * 108) % 1080) - 60;
          const x = 200 + hash(i) * 1500;
          return <div key={i} className="absolute font-song text-[34px] whitespace-nowrap" style={{ left: x, top: 1080 - y, color: i % 3 === 2 ? C.red : C.gold, opacity: 0.25 + 0.5 * hash(i + 9), writingMode: 'vertical-rl', letterSpacing: '0.3em' }}>{e}</div>;
        })}
        <div className="absolute left-1/2 top-[430px] -translate-x-1/2 text-center font-song text-[46px] tracking-[0.3em]" style={{ color: C.bone, opacity: seg(t, L[0].start, L[0].start + 1) }}>
          一切皆<span style={{ color: C.red }}>分录</span>
        </div>
      </div>
      {/* the machine */}
      <div className="absolute left-1/2 top-1/2" style={{ opacity: pMachine, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * easeOut(pMachine)})` }}>
        <svg width="760" height="760" viewBox="-380 -380 760 760">
          <defs><radialGradient id="mg"><stop offset="0" stopColor="#d8b46a" stopOpacity=".25" /><stop offset="1" stopColor="#d8b46a" stopOpacity="0" /></radialGradient></defs>
          <circle r="360" fill="url(#mg)" />
          {[340, 290, 230, 170].map((r, k) => (
            <g key={r} transform={`rotate(${(k % 2 ? -1 : 1) * spin * (1 + k * 0.4)})`}>
              <circle r={r} fill="none" stroke={C.gold} strokeOpacity={0.5 - k * 0.07} strokeWidth={k === 0 ? 2 : 1} strokeDasharray={k === 1 ? '2 7' : undefined} />
              {Array.from({ length: k === 0 ? 120 : 60 }).map((_, i, arr) => { const ang = (i / arr.length) * Math.PI * 2; const len = i % 5 === 0 ? 16 : 7; return <line key={i} x1={Math.cos(ang) * r} y1={Math.sin(ang) * r} x2={Math.cos(ang) * (r - len)} y2={Math.sin(ang) * (r - len)} stroke={C.gold} strokeOpacity={0.55} strokeWidth={1} />; })}
              {k === 0 && '甲乙丙丁戊己庚辛壬癸子丑'.split('').map((ch, i) => { const ang = (i / 12) * Math.PI * 2; return <text key={i} x={Math.cos(ang) * 312} y={Math.sin(ang) * 312 + 10} textAnchor="middle" fontSize="28" fill={C.gold} className="font-song" transform={`rotate(${(ang * 180) / Math.PI + 90} ${Math.cos(ang) * 312} ${Math.sin(ang) * 312})`}>{ch}</text>; })}
              {k === 2 && '借贷相平'.split('').map((ch, i) => { const ang = (i / 4) * Math.PI * 2 + 0.4; return <text key={i} x={Math.cos(ang) * 200} y={Math.sin(ang) * 200 + 10} textAnchor="middle" fontSize="30" fill={C.red} className="font-song">{ch}</text>; })}
            </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-brush" style={{ fontSize: 260, color: C.bone, textShadow: '0 0 60px rgba(216,180,106,.5)', opacity: easeOut(seg(t, L[1].start + 3.2, L[1].start + 4.2)) }}>墨</div>
        {['非神', '非人', '非器'].map((w, i) => { const ti = charTimes(L[1])[L[1].text.indexOf(w)]; const k = easeOut(seg(t, ti - 0.05, ti + 0.4)); return <div key={w} className="absolute font-song text-[40px] tracking-[0.3em]" style={{ left: [-260, 330, 330][i] + 380 - 60, top: [140, 140, 560][i], color: C.ash, opacity: k * (1 - seg(t, L[2].start, L[2].start + 0.6)) * 1, transform: `translateY(${(1 - k) * 20}px)` }}><s style={{ textDecorationColor: C.red }}>{w.slice(1)}</s></div>; })}
        {['无善恶', '不答祈祷', '只认账目'].map((w, i) => { const ti = charTimes(L[2])[L[2].text.indexOf(w.slice(0, 2))] ?? L[2].start; const k = easeOut(seg(t, ti, ti + 0.5)); return <div key={w} className="absolute left-1/2 -translate-x-1/2 font-song text-[38px] tracking-[0.5em] whitespace-nowrap" style={{ top: 800 + i * 0, transform: `translate(${(i - 1) * 330 - 50}%, ${(1 - k) * 20}px)`, color: i === 2 ? C.goldHi : C.bone, opacity: k }}>{w}</div>; })}
      </div>
      {/* five layers */}
      <div className="absolute inset-0" style={{ opacity: pLayers, perspective: 1600 }}>
        <div className="absolute left-[200px] top-[200px] w-[1520px] h-[800px]" style={{ transformStyle: 'preserve-3d' }}>
          {[1, 2, 3, 0].map((li, slot) => {
            const ly = W.layers[li];
            const at = layerT[li];
            const k = easeOut(seg(t, at - 0.3, at + 0.6));
            const top = 110 + slot * 150;
            const base = li === 0;
            return (
              <div key={ly.key}>
                <div className="absolute left-[260px] w-[1000px]" style={{ top, height: base ? 150 : 110, transform: `rotateX(58deg) translateZ(${(1 - k) * -200}px)`, opacity: k }}>
                  <div className="absolute inset-0 rounded-sm" style={{ background: base ? 'linear-gradient(90deg, rgba(30,22,14,.98), rgba(52,40,24,.95))' : 'linear-gradient(90deg, rgba(40,32,22,.95), rgba(70,56,36,.9))', border: `1px solid ${C.gold}`, boxShadow: base ? '0 0 30px rgba(216,180,106,.25)' : '0 0 18px rgba(216,180,106,.25)', backgroundImage: 'repeating-linear-gradient(90deg, rgba(194,59,34,.25) 0 1px, transparent 1px 42px)' }} />
                  {base && <div className="absolute left-0 top-0 h-full w-[240px] rounded-sm" style={{ background: 'linear-gradient(90deg,#3a1610,#6a2a1a)', border: `1px solid ${C.red}`, boxShadow: '0 0 40px rgba(194,59,34,.5)', opacity: seg(t, L[3].start + 2, L[3].start + 3) * (1 - seg(tear, 0, 0.15)) }} />}
                </div>
                <div className="absolute flex items-baseline gap-6 whitespace-nowrap" style={{ left: 1290, top: top + (base ? 30 : 10), opacity: k * (1 - 0.5 * seg(tear, 0, 0.6)), transform: `translateX(${(1 - k) * 40}px)` }}>
                  <span className="font-mono text-[14px]" style={{ color: C.ash }}>{ly.key}</span>
                  <span className="font-song text-[34px]" style={{ color: C.bone }}>{ly.name}</span>
                  <span className="font-song text-[16px] px-2 py-[2px] border" style={{ color: C.gold, borderColor: 'currentColor' }}>{ly.status}</span>
                </div>
              </div>
            );
          })}
          {/* the torn first page */}
          {tear > 0 && (() => { const e = easeOut(tear); return (
            <div className="absolute left-[260px] w-[240px] h-[150px]" style={{ top: 560, transform: `rotateX(${58 - 40 * e}deg) translate(${e * 560}px, ${-e * 620}px) rotateZ(${e * 22}deg)`, opacity: 1 - seg(tear, 0.82, 1) }}>
              <div className="absolute inset-0 rounded-sm" style={{ background: 'linear-gradient(90deg,#3a1610,#6a2a1a)', border: `1px solid ${C.red}`, boxShadow: '0 0 40px rgba(194,59,34,.6)', backgroundImage: 'repeating-linear-gradient(90deg, rgba(243,220,156,.18) 0 1px, transparent 1px 30px)' }} />
            </div>
          ); })()}
          <div className="absolute flex items-baseline gap-6 whitespace-nowrap" style={{ left: 1290, top: -20, opacity: easeOut(seg(tear, 0.45, 0.8)) }}>
            <span className="font-mono text-[14px]" style={{ color: C.ash }}>{W.layers[4].key}</span>
            <span className="font-song text-[34px]" style={{ color: C.red }}>{W.layers[4].name}</span>
            <span className="font-song text-[16px] px-2 py-[2px] border" style={{ color: C.red, borderColor: 'currentColor' }}>{W.layers[4].status}</span>
          </div>
        </div>
        <div className="absolute left-[150px] top-[260px] w-[300px] font-song text-[22px] leading-[1.9]" style={{ color: C.ash, opacity: seg(t, L[3].start + 1, L[3].start + 2) * (1 - seg(t, L[4].start, L[4].start + 1)) }}>
          总账为宇宙底稿；<br />天账庭，言者众，证者无；<br />中界，人烟所在；<br />下界三途：冲销坑、<br />废账海、灰廊。
        </div>
        <div className="absolute left-1/2 top-[440px] -translate-x-1/2 font-brush text-[150px]" style={{ color: C.red, opacity: easeOut(seg(tear, 0.35, 0.8)), letterSpacing: '0.3em', textShadow: '0 0 50px rgba(194,59,34,.6)' }}>失页</div>
      </div>
    </div>
  );
}
