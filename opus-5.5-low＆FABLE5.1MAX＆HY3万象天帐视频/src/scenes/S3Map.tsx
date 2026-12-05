import { useMemo } from 'react';
import { clamp, easeInOut, easeOut, lerp, seg, hash } from '../engine/anim';
import { SCENES, type Scene } from '../engine/timeline';
import { charTimes } from './spoken';
import { C, Kicker, Tower } from './common';
import W from '../data/world.json';

type City = (typeof W.cities)[number];
const CITY = Object.fromEntries(W.cities.map((c) => [c.id, c])) as Record<string, City>;
const COLS = ['山川 · 借 一', '风雨 · 贷 一', '寿数 · 贷 三', '气运 · 借 二', '一念悲 · 借', '一念喜 · 贷', '潮汐 · 平', '星移 · 贷 一', '灵感 · 借 二', '恩怨 · 借', '雪筹 · 贷 七', '昼 · 借 一月', '票根 · 存', '界桩 · 挪三步'];
const MAPS = SCENES.find((x) => x.id === 'map')!;
const CITS = SCENES.find((x) => x.id === 'cities')!;

function at(line: Scene['lines'][number], w: string) { const i = line.text.indexOf(w); return i < 0 ? line.start : charTimes(line)[i]; }

interface Key { t: number; x: number; y: number; z: number; focus?: string }
const KEYS: Key[] = (() => {
  const m = MAPS.lines, c = CITS.lines;
  const k: Key[] = [
    { t: MAPS.start, x: 500, y: 360, z: 0.62 },
    { t: m[0].start + 0.2, x: 500, y: 360, z: 0.9 },
    { t: at(m[1], '左为'), x: 300, y: 330, z: 1.25 },
    { t: at(m[1], '右为'), x: 700, y: 330, z: 1.25 },
    { t: at(m[1], '中间'), x: 500, y: 260, z: 1.9 },
    { t: at(m[2], '三座桥'), x: 500, y: 300, z: 1.45 },
    { t: at(m[2], '十三座'), x: 500, y: 370, z: 0.95 },
    { t: at(m[3], '无字京'), x: 500, y: 600, z: 2.3, focus: 'wuzi' },
  ];
  const seq: [number, string, string][] = [[0, '昭京', 'zhao'], [1, '晏京', 'yan'], [1, '赤京', 'chi'], [1, '玄京', 'xuan'], [1, '澜京', 'lan'], [1, '钟京', 'zhong'], [2, '枢京', 'shu'], [2, '岫京', 'xiu'], [2, '白京', 'bai'], [3, '冥京', 'ming'], [3, '闻京', 'wen'], [3, '野京', 'ye']];
  k.push({ t: CITS.start - 0.3, x: 500, y: 360, z: 1.0 });
  seq.forEach(([li, w, id]) => { const cc = CITY[id]; const right = cc.pos[0] > 500; k.push({ t: at(c[li], w) - 0.35, x: cc.pos[0] + (right ? -230 : 230) / 1.6, y: cc.pos[1], z: 1.6, focus: id }); });
  k.push({ t: at(c[3], '界桩') + 0.3, x: 840, y: 420, z: 1.6, focus: 'ye' });
  k.push({ t: c[3].start + c[3].dur + 0.6, x: 500, y: 360, z: 0.95 });
  return k;
})();

function camAt(t: number) {
  let i = 0; while (i < KEYS.length - 1 && KEYS[i + 1].t <= t) i++;
  const cur = KEYS[i], prev = KEYS[Math.max(0, i - 1)];
  const next = KEYS[i + 1];
  const d = Math.min(1.25, next ? Math.max(0.4, next.t - cur.t) : 1.25);
  const e = i === 0 ? 1 : easeInOut(seg(t, cur.t, cur.t + d));
  if (t < KEYS[0].t) return { ...KEYS[0], focus: undefined as string | undefined, fk: 0 };
  return { x: lerp(prev.x, cur.x, e), y: lerp(prev.y, cur.y, e), z: lerp(prev.z, cur.z, e), focus: cur.focus, fk: e, ft: cur.t };
}

function roadPath(a: City, b: City, r: number) {
  const [x1, y1] = a.pos, [x2, y2] = b.pos;
  const cross = (x1 - 500) * (x2 - 500) < 0;
  if (cross) {
    const by = W.map.bridges.reduce((best, y) => (Math.abs(y - (y1 + y2) / 2) < Math.abs(best - (y1 + y2) / 2) ? y : best), 150);
    const lx = x1 < 500 ? [x1, y1] : [x2, y2]; const rx = x1 < 500 ? [x2, y2] : [x1, y1];
    return `M${lx[0]},${lx[1]} Q${470},${by} 480,${by} L520,${by} Q${530},${by} ${rx[0]},${rx[1]}`;
  }
  if (r) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy); return `M${x1},${y1} Q${mx - (dy / len) * r},${my + (dx / len) * r} ${x2},${y2}`; }
  return `M${x1},${y1} L${x2},${y2}`;
}

export function MapScene({ t }: { t: number }) {
  const m = MAPS.lines;
  const start = MAPS.start, end = CITS.end;
  const alpha = Math.min(easeOut(seg(t, start, start + 1)), 1 - seg(t, end - 0.9, end));
  const open = easeInOut(seg(t, start + 0.4, m[0].start + 2.4));
  const cam = camAt(t);
  const spineGlow = seg(t, at(m[1], '金沟') - 0.6, at(m[1], '金沟') + 0.6);
  const bridgeK = seg(t, at(m[2], '三座桥') - 0.2, at(m[2], '三座桥') + 0.8);
  const cityT = at(m[2], '十三座');
  const roadsK = seg(t, cityT + 0.8, cityT + 3.2);
  const wuziK = seg(t, at(m[3], '无字京') - 0.3, at(m[3], '无字京') + 0.8);
  const roads = useMemo(() => W.map.roads.map((r) => ({ ...r, d: roadPath(CITY[r.a], CITY[r.b], r.r) })), []);
  const order = ['zhao', 'yan', 'chi', 'xuan', 'lan', 'zhong', 'shu', 'xiu', 'bai', 'ming', 'wen', 'ye', 'wuzi'];
  const S = 1.35; // base scale of map in stage
  const tx = 960 - cam.x * S * cam.z, ty = 560 - cam.y * S * cam.z;
  const focus = t >= CITS.start - 0.4 || cam.focus === 'wuzi' ? cam.focus : undefined;
  const fc = focus ? CITY[focus] : null;
  const cardK = fc ? easeOut(seg(t, (cam.ft ?? 0) + 0.15, (cam.ft ?? 0) + 0.7)) : 0;
  const cardRight = fc ? fc.pos[0] <= 500 : true;
  const inCities = t >= CITS.start - 0.4;

  return (
    <div className="absolute inset-0" style={{ opacity: alpha }}>
      <svg width="1920" height="1080" className="absolute inset-0">
        <defs>
          <linearGradient id="pageL" x1="0" x2="1"><stop offset="0" stopColor="#2a2117" /><stop offset=".85" stopColor="#3a2e1f" /><stop offset="1" stopColor="#16110b" /></linearGradient>
          <linearGradient id="pageR" x1="1" x2="0"><stop offset="0" stopColor="#2a2117" /><stop offset=".85" stopColor="#3a2e1f" /><stop offset="1" stopColor="#16110b" /></linearGradient>
          <linearGradient id="spine" x1="0" y1="0" x2="0" y2="1" gradientTransform={`translate(0 ${(t * 0.08) % 1})`} spreadMethod="repeat">
            <stop offset="0" stopColor="#7a4a12" /><stop offset=".3" stopColor="#f2cf7a" /><stop offset=".5" stopColor="#b77a22" /><stop offset=".75" stopColor="#ffe7a8" /><stop offset="1" stopColor="#7a4a12" />
          </linearGradient>
          <pattern id="rules" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0V22" stroke="#c23b22" strokeOpacity=".3" strokeWidth=".6" /></pattern>
          <filter id="glow"><feGaussianBlur stdDeviation="6" /></filter>
          <radialGradient id="cityHalo"><stop offset="0" stopColor="#f3dc9c" stopOpacity=".55" /><stop offset="1" stopColor="#f3dc9c" stopOpacity="0" /></radialGradient>
        </defs>
        <g transform={`translate(${tx} ${ty}) scale(${S * cam.z})`}>
          {/* pages */}
          <g transform={`translate(480 0) scale(${open} 1) translate(-480 0)`}>
            <rect x="30" y="30" width="450" height="660" fill="url(#pageL)" stroke={C.gold} strokeOpacity=".35" strokeWidth="1" />
            <rect x="30" y="30" width="450" height="660" fill="url(#rules)" />
          </g>
          <g transform={`translate(520 0) scale(${open} 1) translate(-520 0)`}>
            <rect x="520" y="30" width="450" height="660" fill="url(#pageR)" stroke={C.gold} strokeOpacity=".35" strokeWidth="1" />
            <rect x="520" y="30" width="450" height="660" fill="url(#rules)" />
          </g>
          {/* faint ledger entries on the pages */}
          <g opacity={0.16 * open} fill={C.gold} fontSize="10" className="font-song" style={{ writingMode: 'vertical-rl' as const }}>
            {COLS.map((s, i) => <text key={i} x={62 + (i % 7) * 60 + (i >= 7 ? 490 : 0)} y={100 + (i % 3) * 30} letterSpacing="3">{s}</text>)}
          </g>
          {/* grid */}
          <g opacity={0.12 * open} stroke={C.gold} strokeWidth=".5">
            {Array.from({ length: 19 }).map((_, i) => <line key={'v' + i} x1={50 + i * 50} y1={30} x2={50 + i * 50} y2={690} />)}
            {Array.from({ length: 13 }).map((_, i) => <line key={'h' + i} x1={30} y1={50 + i * 50} x2={970} y2={50 + i * 50} />)}
          </g>
          <text x="255" y="70" textAnchor="middle" className="font-song" fontSize="22" letterSpacing="12" fill={C.ash} opacity={open}>阴 页</text>
          <text x="745" y="70" textAnchor="middle" className="font-song" fontSize="22" letterSpacing="12" fill={C.ash} opacity={open}>阳 页</text>
          {/* spine */}
          <rect x="482" y="20" width="36" height="680" fill="url(#spine)" opacity={0.75 + 0.25 * spineGlow} />
          <rect x="470" y="20" width="60" height="680" fill="#f2cf7a" opacity={0.15 + 0.35 * spineGlow} filter="url(#glow)" />
          {Array.from({ length: 5 }).map((_, i) => <path key={i} d={`M${488 + i * 6},20 ${Array.from({ length: 14 }).map((_, j) => `Q${488 + i * 6 + (j % 2 ? 4 : -4)},${20 + j * 50 + 25} ${488 + i * 6},${20 + (j + 1) * 50}`).join(' ')}`} fill="none" stroke="#fff3c8" strokeOpacity=".35" strokeWidth=".7" strokeDasharray="6 30" strokeDashoffset={-t * 30 - i * 13} />)}
          <text x="500" y="705" textAnchor="middle" fontSize="14" fill={C.gold} opacity={spineGlow * (1 - wuziK)} className="font-song" letterSpacing="6">金沟 · 装订线</text>
          {/* bridges */}
          {W.map.bridges.map((y, i) => <g key={y} opacity={0.35 + 0.65 * bridgeK}><path d={`M474,${y} Q500,${y - 14} 526,${y}`} fill="none" stroke={C.bone} strokeWidth={2 + bridgeK * 1.5} /><line x1="474" y1={y + 3} x2="526" y2={y + 3} stroke={C.bone} strokeOpacity=".5" />{bridgeK > 0 && <text x="540" y={y - 8} fontSize="11" fill={C.bone} opacity={bridgeK * (1 - roadsK)} className="font-song">{['一桥', '二桥', '三桥'][i]}</text>}</g>)}
          {/* roads */}
          {roads.map((r, i) => <path key={i} d={r.d} fill="none" stroke={C.gold} strokeOpacity={0.45} strokeWidth="1.3" strokeDasharray="1000" strokeDashoffset={1000 * (1 - clamp(roadsK * 1.4 - (i / roads.length) * 0.4))} />)}
          {roads.map((r, i) => <path key={'f' + i} d={r.d} fill="none" stroke={C.goldHi} strokeOpacity={0.5 * roadsK} strokeWidth="1.6" strokeDasharray="3 34" strokeDashoffset={-t * 26 - i * 9} />)}
          {/* mist beyond the stakes */}
          <g opacity={0.5 + 0.2 * Math.sin(t * 0.7)} filter="url(#mist)">
            <ellipse cx={930 + Math.sin(t * 0.3) * 10} cy={560} rx={90} ry={150} fill="#3a3024" opacity={0.55 * roadsK} />
            <ellipse cx={500} cy={690 + Math.sin(t * 0.4) * 6} rx={170} ry={40} fill="#2c2520" opacity={0.6 * roadsK} />
          </g>
          <text x="40" y="716" fontSize="11" fill={C.ash} opacity={roadsK * 0.9} className="font-song" letterSpacing="3">计里画方 · 每方折地二十里 · 渡金沟者必走三桥</text>
          {/* landmarks + stakes */}
          {W.map.landmarks.map((l) => <text key={l.t} x={l.x} y={l.y} textAnchor="middle" fontSize="12" fill={C.ash} opacity={roadsK * 0.8} className="font-song" letterSpacing="3">{l.t}</text>)}
          {W.stakes.map((st) => <g key={st.no} opacity={roadsK * 0.85}><circle cx={st.pos[0]} cy={st.pos[1]} r="3.2" fill="none" stroke={C.red} strokeWidth="1" /><circle cx={st.pos[0]} cy={st.pos[1]} r="1" fill={C.red} /></g>)}
          {/* cities */}
          {order.map((id, i) => {
            const c = CITY[id]; const isW = id === 'wuzi';
            const k = isW ? easeOut(wuziK) : easeOut(seg(t, cityT + i * 0.14, cityT + i * 0.14 + 0.6));
            const f = focus === id;
            const [x, y] = c.pos;
            const flick = isW ? 0.55 + 0.45 * Math.sin(t * 13) * Math.sin(t * 3.1) : 1;
            return (
              <g key={id} transform={`translate(${x} ${y}) scale(${k})`} opacity={(isW ? flick : 1) * (focus && !f && inCities ? 0.55 : 1)}>
                {f && <circle r="60" fill="url(#cityHalo)" />}
                <circle r="13" fill={isW ? 'none' : '#1a120b'} stroke={isW ? C.red : C.gold} strokeWidth="1.5" strokeDasharray={isW ? '3 3' : undefined} />
                <rect x="-6" y="-6" width="12" height="12" fill={isW ? 'none' : f ? C.red : C.gold} stroke={isW ? C.red : 'none'} transform="rotate(45)" />
                <text y="34" textAnchor="middle" fontSize={f ? 19 : 16} fill={isW ? C.red : C.bone} className="font-song" letterSpacing="2">{c.name}</text>
                {isW && <text y="52" textAnchor="middle" fontSize="10" fill={C.red} className="font-song" letterSpacing="3">冲销中</text>}
              </g>
            );
          })}
          {/* wuzi erasure strokes */}
          {wuziK > 0 && Array.from({ length: 6 }).map((_, i) => <line key={i} x1={455 + hash(i) * 20} y1={610 + i * 7} x2={455 + hash(i) * 20 + 90 * clamp(wuziK * 2 - i * 0.15)} y2={612 + i * 7} stroke={C.red} strokeOpacity=".5" strokeWidth="1.2" />)}
        </g>
      </svg>
      <Kicker t={t} s={{ ...MAPS, end: inCities ? CITS.start - 0.5 : MAPS.end + 1 }} num="肆" title="中界账图" en="MAP OF THE MIDDLE REALM" />
      {inCities && <Kicker t={t} s={CITS} num="伍" title="十三京" en="THE THIRTEEN CAPITALS" />}
      {/* city card */}
      {fc && cardK > 0 && (
        <div className="absolute top-[250px] w-[520px]" style={{ background: 'radial-gradient(ellipse at center, rgba(8,6,4,.92) 40%, rgba(8,6,4,.7) 65%, transparent 75%)', padding: '40px 50px', margin: '-40px -50px', boxSizing: 'content-box', [cardRight ? 'right' : 'left']: 110, opacity: cardK, transform: `translateX(${(1 - cardK) * (cardRight ? 40 : -40)}px)` }}>
          <div className="absolute right-0 -top-[30px]" style={{ opacity: 0.9 }}><Tower n={fc.nu} dashed={fc.id === 'wuzi'} color={fc.id === 'wuzi' ? C.red : C.gold} width={86} /></div>
          <div className="flex items-end gap-5">
            <div className="font-brush text-[120px] leading-none" style={{ color: fc.id === 'wuzi' ? C.red : C.bone }}>{fc.name}</div>
            <div className="pb-3">
              <div className="font-mono text-[14px] tracking-[0.3em]" style={{ color: C.gold }}>{fc.id === 'wuzi' ? 'XIII · ?' : `№ ${String(fc.nu).padStart(2, '0')}`}</div>
              <div className="font-song text-[20px] tracking-[0.3em] mt-1" style={{ color: C.ash }}>{fc.page}</div>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <span className="chip">{fc.tag}</span><span className="chip chip-red">{fc.tower}</span>
          </div>
          <div className="mt-6 font-song text-[34px] leading-snug tracking-[0.1em]" style={{ color: C.goldHi }}>「{fc.motto}」</div>
          <div className="mt-6 font-song text-[21px] leading-[1.85]" style={{ color: C.bone, opacity: 0.78 }}>{fc.hook.length > 74 ? fc.hook.slice(0, fc.hook.lastIndexOf('。', 74) + 1 || 74) : fc.hook}</div>
        </div>
      )}
    </div>
  );
}
