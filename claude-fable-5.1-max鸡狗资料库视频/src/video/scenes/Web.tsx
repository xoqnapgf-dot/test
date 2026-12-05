import { useEffect, useRef } from 'react';
import { bar, seg, easeOutCubic, easeOutExpo, easeInOutCubic, BEAT, easeOutBack } from '../timeline';
import { Wipe, SlideUp } from '../ui';
import { CHARACTERS, type Character } from '../content';
import { useIsPortrait } from '../hooks';
import { clock } from '../clock';

const POS_L: Record<string, [number, number]> = {
  tomori: [36, 50], anon: [24, 20], raana: [11, 38], soyo: [11, 64], taki: [24, 82],
  sakiko: [64, 50], uika: [76, 20], mutsumi: [89, 38], umiri: [89, 64], nyamu: [76, 82],
};
const POS_P: Record<string, [number, number]> = {
  tomori: [27, 12], anon: [27, 31], raana: [27, 50], soyo: [27, 69], taki: [27, 88],
  sakiko: [73, 12], uika: [73, 31], mutsumi: [73, 50], umiri: [73, 69], nyamu: [73, 88],
};
/* f = 标签在连线上的位置（0 = a 端，1 = b 端），避开节点 */
const PAIRS: { a: string; b: string; label: string; at: number; file?: boolean; f?: number; fp?: number }[] = [
  { a: 'tomori', b: 'sakiko', label: '灯x祥子.md', at: 2.6, file: true },
  { a: 'tomori', b: 'anon', label: '灯 × 爱音', at: 3.4, f: 0.5, fp: 0.5 },
  { a: 'sakiko', b: 'mutsumi', label: '祥子 × 睦', at: 4.1, f: 0.55 },
  { a: 'soyo', b: 'sakiko', label: '素世 × 祥子', at: 4.8, f: 0.22, fp: 0.5 },
  { a: 'uika', b: 'sakiko', label: '初华 × 祥子', at: 5.4, f: 0.62 },
];
const EDGES: [number, number][] = [];
for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) EDGES.push([i, j]);
// 打乱绘制顺序（确定性）
const ORDER = EDGES.map((e, i) => ({ e, k: (i * 7919) % 45 })).sort((a, b) => a.k - b.k).map((x) => x.e);
const idx = (id: string) => CHARACTERS.findIndex((c) => c.id === id);

export function SceneWeb({ t }: { t: number }) {
  const portrait = useIsPortrait();
  const POS = portrait ? POS_P : POS_L;
  const s = t - bar(29); // 0 – 7.5
  const ref = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = ref.current!, wrap = wrapRef.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    const draw = () => {
      const w = wrap.clientWidth, h = wrap.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      const pixelW = Math.round(w * dpr), pixelH = Math.round(h * dpr);
      if (canvas.width !== pixelW || canvas.height !== pixelH) { canvas.width = pixelW; canvas.height = pixelH; canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const ls = clock.t - bar(29);
      const P = (id: string) => { const p = POS[id]; return [p[0] / 100 * w, p[1] / 100 * h] as const; };
      // 节点抵达进度（与 DOM 一致）
      const arrive = (i: number) => easeOutCubic(seg(ls, 0.15 + i * 0.08, 0.85 + i * 0.08));
      const nodePos = (i: number) => { const [x, y] = P(CHARACTERS[i].id); const a = arrive(i); return [w / 2 + (x - w / 2) * a, h / 2 + (y - h / 2) * a] as const; };
      // 全部 45 条边
      ORDER.forEach(([i, j], k) => {
        const p = easeOutCubic(seg(ls, 0.9 + k * 0.03, 1.5 + k * 0.03));
        if (p <= 0) return;
        const [x1, y1] = nodePos(i), [x2, y2] = nodePos(j);
        const cross = CHARACTERS[i].band !== CHARACTERS[j].band;
        ctx.strokeStyle = cross ? 'rgba(200,170,230,0.22)' : 'rgba(150,200,240,0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p); ctx.stroke();
      });
      // 高亮关系线
      PAIRS.forEach((pr) => {
        const p = easeOutExpo(seg(ls, pr.at, pr.at + 0.6));
        if (p <= 0) return;
        const [x1, y1] = nodePos(idx(pr.a)), [x2, y2] = nodePos(idx(pr.b));
        const ca = CHARACTERS[idx(pr.a)].color, cb = CHARACTERS[idx(pr.b)].color;
        const g = ctx.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, ca); g.addColorStop(1, cb);
        ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.shadowColor = cb; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * p, y1 + (y2 - y1) * p); ctx.stroke(); ctx.shadowBlur = 0;
      });
      // 随节拍沿边流动的光点
      if (ls > 2.8 && clock.playing) {
        const beatIdx = Math.floor(clock.t / BEAT);
        for (let b = beatIdx - 2; b <= beatIdx; b++) {
          const age = clock.t - b * BEAT; if (age < 0 || age > BEAT * 2.2) continue;
          const e = ORDER[(b * 13) % ORDER.length]; const [x1, y1] = nodePos(e[0]), [x2, y2] = nodePos(e[1]);
          const q = easeInOutCubic(Math.min(1, age / (BEAT * 2.2)));
          ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.shadowColor = '#cfe6ff'; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * q, y1 + (y2 - y1) * q, 2.2, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [POS]);

  const out = easeInOutCubic(seg(s, 6.55, bar(4)));
  const rotY = -7 + 14 * seg(s, 0, 7.5);
  const wrapStyle = {
    transform: portrait
      ? `scale(${1 - out * 0.65}) translateY(${-out * 20}%)`
      : `perspective(1400px) rotateY(${rotY * (1 - out)}deg) translate(${-out * 27}%, ${out * 2}%) scale(${1 - out * 0.68})`,
  };
  return (
    <div className="scene scene-web">
      <div className="web-head">
        <Wipe p={seg(s, 0.25, 0.9)} dir="left" shift={6} className="web-title"><b>91</b><span>份关系梳理</span></Wipe>
        <SlideUp p={seg(s, 0.6, 1.1)} className="web-sub"><span>10 位主角 · 每人至少 9 条关系线 · 不把推测写成剧情事实</span></SlideUp>
      </div>
      <div className="web-wrap" ref={wrapRef} style={wrapStyle}>
        <canvas ref={ref} className="web-canvas" />
        <Wipe p={Math.min(seg(s, .02, .42), 1 - seg(s, 1.25, 1.95))} dir="center" className="web-seed">
          <span className="web-seed-dot" />灯x祥子.md<span className="web-seed-dot" />
        </Wipe>
        {CHARACTERS.map((c: Character, i) => {
          const a = easeOutCubic(seg(s, 0.15 + i * 0.08, 0.85 + i * 0.08));
          const [x, y] = POS[c.id];
          const ring = seg(s, 0.8 + i * 0.08, 1.6 + i * 0.08);
          const z = portrait ? 0 : (Math.abs(x - 50) > 30 ? -40 : 30);
          return (
            <div key={c.id} className="wnode" style={{ left: `${50 + (x - 50) * a}%`, top: `${50 + (y - 50) * a}%`, transform: `translate(-50%,-50%) translateZ(${z}px) scale(${0.2 + 0.8 * easeOutBack(a, 1.2)})`, ['--c' as string]: c.color }}>
              <span className="wring" style={{ transform: `scale(${1 + ring * 1.8})`, opacity: (1 - ring) * 0.9 }} />
              <img src={c.img} alt={c.name} draggable={false} />
              <span className="wname">{c.name}</span>
            </div>
          );
        })}
        {PAIRS.map((pr) => {
          const p = pr.file
            ? seg(s, pr.at + .25, pr.at + .75)
            : Math.min(seg(s, pr.at + .25, pr.at + .75), 1 - seg(s, pr.at + 1.25, pr.at + 1.55));
          if (p <= 0) return null;
          const A = POS[pr.a], B = POS[pr.b];
          const f = portrait ? (pr.fp ?? pr.f ?? 0.5) : (pr.f ?? 0.5);
          let mx = A[0] + (B[0] - A[0]) * f, my = A[1] + (B[1] - A[1]) * f;
          // 竖屏：同列两点的连线标签向外侧错开，避免压住节点名
          if (portrait && A[0] === B[0]) mx += A[0] < 50 ? 15 : -15;
          return (
            <Wipe key={pr.label} p={p} dir="center" className={'wlabel' + (pr.file ? ' file' : '')} style={{ left: `${mx}%`, top: `${my}%` }}>
              {pr.file && <i />}<span>{pr.label}</span>
            </Wipe>
          );
        })}
      </div>
      <div className="web-foot">
        <Wipe p={seg(s, 5.6, 6.2)} dir="left" shift={4} className="band-cap"><b>07_CP线梳理 · 更新中</b><span>重复长文只保留一份全文，其余位置改用摘要与跨文件索引</span></Wipe>
      </div>
    </div>
  );
}
