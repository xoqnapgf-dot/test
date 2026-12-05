import React from 'react';

/* Hand-built generative sigils — one emblem per section that has no engraved plate.
   Every stroke uses pathLength=1 so the whole figure "draws itself" when revealed. */

export type SigilKey = 'union' | 'whole' | 'dual' | 'order' | 'versus' | 'pillars' | 'hourglass' | 'balance' | 'sunrise';

export const SIGIL_FOR: Record<string, { k: SigilKey; cap: string; no: string }> = {
  's2-2': { k: 'union', cap: '自愿联合 · 星网', no: 'SIGIL Ⅰ' },
  's3-1': { k: 'whole', cap: '方圆之内 · 完整个体', no: 'SIGIL Ⅱ' },
  's3-3': { k: 'dual', cap: '防火墙 · 双轨并行', no: 'SIGIL Ⅲ' },
  's3-4': { k: 'order', cap: '声誉之环 · 自发秩序', no: 'SIGIL Ⅳ' },
  's3-5': { k: 'versus', cap: '两条道路 · 一个分野', no: 'SIGIL Ⅴ' },
  's4-1': { k: 'pillars', cap: '四根支柱 · 第一公理', no: 'SIGIL Ⅵ' },
  's4-2': { k: 'hourglass', cap: '沙漏 · 过渡的必然', no: 'SIGIL Ⅶ' },
  's4-3': { k: 'balance', cap: '天平 · 最优均衡', no: 'SIGIL Ⅷ' },
  's4-4': { k: 'sunrise', cap: '日出 · 自愿的时代', no: 'SIGIL Ⅸ' },
};

const P = (props: React.SVGProps<SVGPathElement>) => <path pathLength={1} className="sg" {...props} />;
const C = (props: React.SVGProps<SVGCircleElement>) => <circle pathLength={1} className="sg" {...props} />;
const L = (props: React.SVGProps<SVGLineElement>) => <line pathLength={1} className="sg" {...props} />;
const R = (props: React.SVGProps<SVGRectElement>) => <rect pathLength={1} className="sg" {...props} />;

function Node({ x, y, r = 4.2, hot = false }: { x: number; y: number; r?: number; hot?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 3} className="sg-halo" />
      <circle cx={x} cy={y} r={r} className={hot ? 'sg-node sg-hot' : 'sg-node'} />
    </g>
  );
}

function Ring() {
  const ticks = Array.from({ length: 48 }, (_, i) => {
    const a = (i * 7.5 * Math.PI) / 180;
    const long = i % 4 === 0;
    const r1 = long ? 86 : 89;
    return <line key={i} x1={100 + r1 * Math.cos(a)} y1={100 + r1 * Math.sin(a)} x2={100 + 94 * Math.cos(a)} y2={100 + 94 * Math.sin(a)} className="sg-tick" />;
  });
  return (
    <>
      <g className="sg-spin">{ticks}</g>
      <C cx={100} cy={100} r={94} className="sg sg-faint" />
      <circle cx={100} cy={100} r={80} className="sg-dash" />
    </>
  );
}

function Figure({ k }: { k: SigilKey }) {
  switch (k) {
    case 'union': {
      const inner = Array.from({ length: 6 }, (_, i) => {
        const a = (-90 + i * 60) * (Math.PI / 180);
        return [100 + 38 * Math.cos(a), 100 + 38 * Math.sin(a)] as const;
      });
      const outer = Array.from({ length: 6 }, (_, i) => {
        const a = (-60 + i * 60) * (Math.PI / 180);
        return [100 + 66 * Math.cos(a), 100 + 66 * Math.sin(a)] as const;
      });
      return (
        <>
          {inner.map(([x, y], i) => <L key={`s${i}`} x1={100} y1={100} x2={x} y2={y} />)}
          {inner.map(([x, y], i) => { const [x2, y2] = inner[(i + 1) % 6]; return <L key={`h${i}`} x1={x} y1={y} x2={x2} y2={y2} />; })}
          {inner.map(([x, y], i) => { const [ox, oy] = outer[i]; const [ox2, oy2] = outer[(i + 5) % 6]; return <g key={`o${i}`}><L x1={x} y1={y} x2={ox} y2={oy} className="sg sg-draft" /><L x1={x} y1={y} x2={ox2} y2={oy2} className="sg sg-draft" /></g>; })}
          {outer.map(([x, y], i) => { const [x2, y2] = outer[(i + 1) % 6]; return <L key={`oo${i}`} x1={x} y1={y} x2={x2} y2={y2} className="sg sg-faint" />; })}
          {outer.map(([x, y], i) => <Node key={`n${i}`} x={x} y={y} r={3.2} />)}
          {inner.map(([x, y], i) => <Node key={`m${i}`} x={x} y={y} r={3.6} />)}
          <Node x={100} y={100} r={5.5} hot />
        </>
      );
    }
    case 'whole':
      return (
        <>
          <R x={46} y={46} width={108} height={108} />
          <C cx={100} cy={100} r={54} />
          <C cx={86} cy={100} r={24} className="sg sg-draft" />
          <C cx={114} cy={100} r={24} className="sg sg-draft" />
          <L x1={100} y1={46} x2={100} y2={154} className="sg sg-faint" />
          <L x1={46} y1={100} x2={154} y2={100} className="sg sg-faint" />
          <Node x={100} y={100} r={4.6} hot />
        </>
      );
    case 'dual':
      return (
        <>
          <R x={36} y={50} width={128} height={30} />
          <L x1={44} y1={65} x2={156} y2={65} className="sg sg-gold" />
          <Node x={70} y={65} r={3} /><Node x={100} y={65} r={3} /><Node x={130} y={65} r={3} />
          <L x1={30} y1={100} x2={170} y2={100} className="sg sg-seal" strokeDasharray="0.04 0.03" />
          <path d="M30 93h140M30 107h140" className="sg-hatch" />
          <R x={36} y={120} width={128} height={34} />
          <P d="M44 142 C56 124 62 152 76 138 S96 126 108 142 S128 128 140 144 S152 130 156 136" className="sg sg-draft" />
        </>
      );
    case 'order':
      return (
        <>
          <C cx={100} cy={100} r={52} />
          <C cx={100} cy={100} r={30} className="sg sg-faint" />
          <P d="M100 56 A44 44 0 0 1 144 100" className="sg sg-gold" />
          <P d="M144 100 A44 44 0 0 1 100 144" className="sg sg-gold" />
          <P d="M100 144 A44 44 0 0 1 56 100" className="sg sg-gold" />
          <P d="M56 100 A44 44 0 0 1 100 56" className="sg sg-gold" />
          <Node x={100} y={48} /><Node x={152} y={100} /><Node x={100} y={152} /><Node x={48} y={100} />
          <P d="M100 86 L114 100 L100 114 L86 100 Z" />
          <Node x={100} y={100} r={3} hot />
        </>
      );
    case 'versus':
      return (
        <>
          <P d="M100 160 C100 130 60 120 54 82" className="sg sg-faint" />
          <P d="M100 160 C100 130 140 116 148 70" className="sg sg-gold" />
          <R x={36} y={48} width={36} height={36} className="sg sg-faint" />
          <L x1={36} y1={48} x2={72} y2={84} className="sg sg-faint" />
          <L x1={72} y1={48} x2={36} y2={84} className="sg sg-faint" />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * 45 * Math.PI) / 180;
            return <L key={i} x1={148 + 6 * Math.cos(a)} y1={58 + 6 * Math.sin(a)} x2={148 + (i % 2 ? 13 : 20) * Math.cos(a)} y2={58 + (i % 2 ? 13 : 20) * Math.sin(a)} />;
          })}
          <Node x={100} y={160} r={5} hot />
          <Node x={148} y={58} r={3.4} />
        </>
      );
    case 'pillars':
      return (
        <>
          <P d="M44 74 L100 38 L156 74 Z" />
          <L x1={44} y1={80} x2={156} y2={80} />
          {[60, 87, 113, 140].map((x) => <g key={x}><L x1={x} y1={88} x2={x} y2={138} className="sg sg-gold" /><L x1={x - 6} y1={88} x2={x + 6} y2={88} /><L x1={x - 6} y1={138} x2={x + 6} y2={138} /></g>)}
          <L x1={40} y1={146} x2={160} y2={146} />
          <L x1={34} y1={154} x2={166} y2={154} className="sg sg-faint" />
          <Node x={100} y={62} r={3.4} hot />
        </>
      );
    case 'hourglass':
      return (
        <>
          <L x1={62} y1={44} x2={138} y2={44} />
          <L x1={62} y1={156} x2={138} y2={156} />
          <P d="M70 44 C70 88 100 94 100 100 C100 106 70 112 70 156 M130 44 C130 88 100 94 100 100 C100 106 130 112 130 156" className="sg sg-gold" />
          <P d="M82 140 C90 130 110 130 118 140 L118 150 L82 150 Z" className="sg sg-faint" />
          <circle cx={100} cy={106} r={1.8} className="sg-sand" />
          <circle cx={100} cy={106} r={1.8} className="sg-sand sg-sand2" />
          <circle cx={100} cy={106} r={1.8} className="sg-sand sg-sand3" />
          <Node x={100} y={100} r={3} hot />
        </>
      );
    case 'balance':
      return (
        <>
          <L x1={100} y1={50} x2={100} y2={142} className="sg sg-gold" />
          <P d="M44 66 L156 66" />
          <P d="M44 66 L30 108 M44 66 L58 108 M156 66 L142 108 M156 66 L170 108" className="sg sg-faint" />
          <P d="M26 108 A18 14 0 0 0 62 108 Z M138 108 A18 14 0 0 0 174 108 Z" />
          <P d="M78 150 L122 150 L112 142 L88 142 Z" />
          <L x1={66} y1={158} x2={134} y2={158} className="sg sg-faint" />
          <Node x={100} y={46} r={4.4} hot />
          <Node x={44} y={66} r={3} /><Node x={156} y={66} r={3} />
        </>
      );
    case 'sunrise':
      return (
        <>
          <L x1={28} y1={128} x2={172} y2={128} className="sg sg-gold" />
          <P d="M66 128 A34 34 0 0 1 134 128" />
          {Array.from({ length: 9 }, (_, i) => {
            const a = (180 + (i + 0.5) * 20) * (Math.PI / 180);
            return <L key={i} x1={100 + 44 * Math.cos(a)} y1={128 + 44 * Math.sin(a)} x2={100 + (i % 2 ? 60 : 68) * Math.cos(a)} y2={128 + (i % 2 ? 60 : 68) * Math.sin(a)} className="sg sg-faint" />;
          })}
          <P d="M40 140 H160 M54 148 H146 M70 156 H130" className="sg sg-faint" />
          <Node x={52} y={46} r={2.2} /><Node x={150} y={38} r={2.6} /><Node x={78} y={30} r={2} />
          <P d="M52 46 L78 30 L150 38" className="sg sg-draft" />
          <Node x={100} y={128} r={3.6} hot />
        </>
      );
  }
}

export function Sigil({ k, className = '' }: { k: SigilKey; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={`sigil ${className}`} role="img" aria-hidden>
      <Ring />
      <Figure k={k} />
    </svg>
  );
}

export function SigilPlate({ id }: { id: string }) {
  const s = SIGIL_FOR[id];
  if (!s) return null;
  return (
    <figure className="plate sigil-plate rv rv-d1">
      <div className="plate-inner aspect-square">
        <div className="sigil-glow" aria-hidden />
        <Sigil k={s.k} />
      </div>
      <figcaption className="plate-cap">
        <span>{s.cap}</span>
        <span className="no">{s.no}</span>
      </figcaption>
    </figure>
  );
}

/* ornamental divider between sections */
export function Divider() {
  return (
    <div className="divider rv" aria-hidden>
      <svg viewBox="0 0 720 40" className="mx-auto h-10 w-full max-w-[46rem]" preserveAspectRatio="xMidYMid meet">
        <line x1="20" y1="20" x2="300" y2="20" className="dv-line" />
        <line x1="420" y1="20" x2="700" y2="20" className="dv-line" />
        <path d="M360 6 L374 20 L360 34 L346 20 Z" className="dv-dia" />
        <path d="M360 13 L367 20 L360 27 L353 20 Z" className="dv-dia2" />
        <circle cx="320" cy="20" r="2" className="dv-dot" />
        <circle cx="400" cy="20" r="2" className="dv-dot" />
        <circle cx="304" cy="20" r="1.3" className="dv-dot" opacity="0.6" />
        <circle cx="416" cy="20" r="1.3" className="dv-dot" opacity="0.6" />
        <path d="M296 20 h-10 M424 20 h10" className="dv-line" />
      </svg>
    </div>
  );
}
