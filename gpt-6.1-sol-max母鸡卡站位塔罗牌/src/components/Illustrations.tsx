import type { CSSProperties, ReactNode } from 'react';
import type { ArtKind } from '../data/research';

export function Icon({ name, size = 20, className = '' }: {
  name: 'arrow' | 'down' | 'search' | 'bookmark' | 'close' | 'chevron' | 'mirror' | 'check' | 'plus' | 'external' | 'upload' | 'download' | 'menu' | 'copy';
  size?: number;
  className?: string;
}) {
  const paths: Record<typeof name, ReactNode> = {
    arrow: <><path d="M4 12h15M13 5l7 7-7 7" /></>,
    down: <><path d="M12 4v16M5 13l7 7 7-7" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    bookmark: <path d="M6 3h12v18l-6-4-6 4V3Z" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    mirror: <><path d="M12 3v18M3 7h5v10H3zM16 7h5v10h-5z" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    external: <><path d="M14 3h7v7M21 3l-11 11M10 4H4v16h16v-6" /></>,
    upload: <><path d="M12 16V3M7 8l5-5 5 5M4 16v5h16v-5" /></>,
    download: <><path d="M12 3v13M7 11l5 5 5-5M4 17v4h16v-4" /></>,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    copy: <><rect x="8" y="8" width="12" height="13" rx="1" /><path d="M16 8V3H3v13h5" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{paths[name]}</svg>;
}

export function BrandMark({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 44 48" fill="none" aria-hidden="true">
    <path d="M22 2 4 13v22l18 11 18-11V13L22 2Z" stroke="currentColor" strokeWidth=".65" />
    <path d="M22 7 9 16v16l13 9 13-9V16L22 7Z" stroke="currentColor" strokeWidth=".5" opacity=".45" />
    <path d="M12 33V17l10 10 10-10v16M17 31l5-16 5 16M19 25h6" stroke="currentColor" strokeWidth="1.2" />
    <path d="m22 0 2 4-2 3-2-3 2-4Z" fill="currentColor" />
  </svg>;
}

function Star({ x, y, r = 5 }: { x: number; y: number; r?: number }) {
  return <path d={`M${x} ${y - r} ${x + r * .3} ${y - r * .3} ${x + r} ${y} ${x + r * .3} ${y + r * .3} ${x} ${y + r} ${x - r * .3} ${y + r * .3} ${x - r} ${y} ${x - r * .3} ${y - r * .3}Z`} fill="currentColor" strokeWidth=".4" />;
}

function Wing({ mirrored = false, y = 60 }: { mirrored?: boolean; y?: number }) {
  return <g transform={`translate(${mirrored ? 150 : 0} ${y - 60}) scale(${mirrored ? -1 : 1} 1)`}>
    <path d="M68 88C55 58 28 49 15 51c7 11 3 36 38 62l15-25Z" />
    <path d="M64 93C50 74 28 59 19 56M61 99C48 83 31 77 24 69M57 105C46 98 35 91 30 81" />
    <path d="M23 59 20 69M30 65 27 78M37 69 35 87M45 75 43 94M53 82 51 101" opacity=".7" />
  </g>;
}

export function TarotArt({ kind, className = '', style }: { kind: ArtKind; className?: string; style?: CSSProperties }) {
  const rays = Array.from({ length: 18 }, (_, i) => {
    const angle = (i * 20 * Math.PI) / 180;
    return <line key={i} x1={75 + Math.cos(angle) * 20} y1={101 + Math.sin(angle) * 20} x2={75 + Math.cos(angle) * 42} y2={101 + Math.sin(angle) * 42} opacity={i % 2 ? '.27' : '.5'} />;
  });
  return <svg className={`tarot-art ${className}`} style={style} viewBox="0 0 150 205" fill="none" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 193V62C12 27 39 9 75 9s63 18 63 53v140M17 192V63C17 32 41 15 75 15s58 17 58 48v129" opacity=".34" />
    <path d="M6 191h138M22 186h106" opacity=".5" />
    <Star x={75} y={5} r={4} />
    <Star x={23} y={38} r={3} /><Star x={127} y={38} r={3} />
    <g opacity=".5"><path d="M11 168c-10-17-5-27 0-29 5 8 5 14 0 19M138 169c10-17 5-27 0-29-5 8-5 14 0 19M11 176c-9-8-13-7-13-2 3 5 9 7 13 6M138 176c9-8 13-7 13-2-3 5-9 7-13 6" /></g>
    {kind === 'tower' && <g>
      <path d="m91 20-16 28 20-6-29 39 9-26-17 4 19-33" strokeWidth="1.5" />
      <path d="m51 178 6-95h39l8 95M57 87l-3-12 7 5 7-11 7 12 8-9 6 10 9-6-2 12M60 81l34 1" />
      <path d="m69 61-6-15 8 4 5-10 4 9 9-2-7 16-13-2Z" transform="rotate(22 75 52)" />
      <path d="M63 104h28M60 119h34M60 134h36M58 149h40M58 165h42M72 104v14M83 119v14M70 134v15M87 149v16M77 165v14" opacity=".65" />
      <path d="M70 91h12v13H70zM72 91v13M80 91v13M69 178v-16a8 8 0 0 1 16 0v16" />
      <path d="m43 92-5 9-3-10 3-8 5 9Zm65 3 6 10 2-12-4-6-4 8Zm-72 40-4 8-3-7 3-8 4 7Zm85 8 4 7 3-6-4-8-3 7Z" />
      <g transform="rotate(-37 32 126)"><circle cx="31" cy="113" r="4" /><path d="M31 117v16m0-12-10 2m10-2 8-5m-8 17-7 11m7-11 8 9" /></g>
      <g transform="rotate(45 119 139)"><circle cx="116" cy="126" r="4" /><path d="M116 130v14m0-9-8-5m8 5 9-1m-9 10-7 10m7-10 7 12" /></g>
      <path d="m24 182 18-7 9 4 15-4 21 3 14-2 13 7 17-3" />
    </g>}
    {kind === 'temperance' && <g>
      <Wing /><Wing mirrored />
      <circle cx="75" cy="58" r="13" opacity=".5" /><circle cx="75" cy="60" r="8" />
      <Star x={75} y={43} r={3} />
      <path d="M66 71 57 92l7 7-7 48h37l-7-48 6-7-10-21M64 147l1 27 10 1 1-28m8 0 5 26 12 1M65 80l-12 25-15-12m47-14 13 18 13-18" />
      <path d="m34 80 10 1-2 11h-6l-2-12Zm72-17 12 2-3 12-7-1-2-13Z" />
      <path d="M109 78 45 88m62-6L46 91" opacity=".7" />
      <path d="m70 91 10 0v10H70zM71 99l4-7 4 7h-8ZM60 133h31M66 105l-1 26m11-24 1 25m8-25 2 26" />
      <path d="M12 178c14-3 20 5 33 1s25 4 39 0M15 184c12-3 22 3 37 0m35-3 22-7 10 3 15-4M100 166c-1-14 9-23 17-30m-15 16-7-11m12 4 10 1" />
      <path d="m26 142 14-13 14 6M31 147l-2 24m7-31 2 31" opacity=".45" />
    </g>}
    {kind === 'hanged' && <g>
      <path d="M36 175V43m-4 132V42h86v133M36 49h77m0-7v134M75 48v16M73 48v16" strokeWidth="1.3" />
      <path d="M37 62c10-3 9-11 0-8m76 17c-10-2-12-11-1-10M33 105c-10-7-9-15 0-11m81 42c11-7 10-15-1-12" opacity=".7" />
      <path d="M73 65v38l-9 18h26l-10-18 15-21-20-7M78 100l11-15-13-5" />
      <path d="M65 119 64 146l-14-8 15-14m25-5 2 27 10-9-12-12M64 120h26v29H64zM71 151l1 5m9-5-1 5" />
      <circle cx="76" cy="164" r="9" /><circle cx="76" cy="164" r="17" opacity=".55" />
      {Array.from({ length: 14 }, (_, i) => <path key={i} d="M76 141v-5" transform={`rotate(${i * 360 / 14} 76 164)`} opacity=".5" />)}
      <path d="M68 163c1 10 13 11 17 0M71 165h1m8 0h1M72 169h7M52 179l-22 3m83-2 12 3" />
    </g>}
    {kind === 'wheel' && <g>
      <circle cx="75" cy="106" r="45" strokeWidth="1.3" /><circle cx="75" cy="106" r="39" /><circle cx="75" cy="106" r="29" /><circle cx="75" cy="106" r="9" />
      {Array.from({ length: 8 }, (_, i) => <path key={i} d="M75 97V77M75 67v-6" transform={`rotate(${i * 45} 75 106)`} />)}
      <path d="m72 69 3-4 3 4m-38 34-4 3 4 3m32 34 3 4 3-4m34-41 4 3-4 3" />
      <path d="M56 59h36l-7-15-15-4-9 6-5 13ZM67 44l-2-11 12 6m-4 3 8 3m3 2 5 9M66 50l9 7m23 4-7-20" />
      <path d="M26 70c-20 14 12 32-3 43-9 7-5 17 0 22m-2-58c-9 12 15 25 4 35M121 112c-1 26-13 40-29 48l8 11c24-9 35-29 34-57l-13-2Zm4-2 0-12 9 8 5 8-12 4M99 155l6 11" />
      {[false, true].map((flip) => <g key={String(flip)} transform={flip ? 'translate(150 0) scale(-1 1)' : ''}>
        <path d="M24 49c-8-7-11-17-7-23 10 2 16 6 19 16m-12 7-8 3 6 6 9-4M21 32l6 10 5 1" />
        <circle cx="32" cy="39" r="5" /><path d="m32 44 5 13 8-3-7-10m-12 11 11 5 8-5" />
        <path d="M21 162c-8-6-9-15-7-18 11 1 16 4 19 13M20 164l11 2 7-5m-11-8-3-7 10 4 2 6M18 175l11 3 11-4M29 166v10" />
      </g>)}
      <Star x={74} y={178} r={4} />
    </g>}
    {kind === 'strength' && <g>
      <path d="M63 37c-16-15-24 9-9 9 7 0 16-20 24-10 8 12-6 16-15 1Z" />
      <circle cx="64" cy="64" r="9" /><path d="M57 61c-1-11 11-17 18-7l-2 14M55 77l-6 26 10 10-12 51 37-3-10-48-1-38M50 94l-10 30 8 8m25-41 14 27 12 2M58 80l-4 22m13-23 3 25" />
      <path d="M45 129c2-10 10-12 16-7l-2 18-8 4-6-15Zm9-8 7-9 8 9 4 11-8 12-9-3M53 133h6m4-4 5-2M61 137l6 1" />
      <path d="M67 144c9-13 24-14 34-9 12 3 11 25 3 28l-31-1M75 160l-5 16h10l6-15m13 0 2 16h10l-5-18M106 139c13-16 24-5 15 3-5 5 1 10 8 7M46 142l7 8 6-8M58 159l-7 13" />
      <path d="m22 180 10-10 11 5 17-2m25 7 12-4 14 4 18-9M39 167l-6-9-2 15" opacity=".65" />
      <Star x={100} y={76} r={3} /><Star x={39} y={67} r={3} />
    </g>}
    {kind === 'justice' && <g>
      <path d="M32 170V59h12v111M107 170V59h12v111M29 59h19m56 0h18M45 72h61v99H45z" />
      <circle cx="75" cy="70" r="9" /><path d="m64 60 2-12 9 6 9-6 3 12H64ZM63 82 55 99l11 31-12 39h43l-10-39 8-31-10-17M64 85l11 17 10-17M75 102v48M54 104l-14-7m54 7 18-7" />
      <path d="M39 44v68m-4-59 4-10 4 10-4 5-4-5Zm-4 44h16M108 96V72m-19 0h37m-30 0-7 18h14l-7-18Zm23 0-7 18h14l-7-18Z" />
      <path d="m64 152 11 14 10-14m-21 14-1 7h24l-2-7M23 177h105" />
    </g>}
    {kind === 'judgement' && <g>
      <Wing y={35} /><Wing mirrored y={35} />
      <circle cx="75" cy="39" r="8" /><path d="M66 51h18l9 20-35 1 8-21ZM71 43l4 3h6m3 10 13 6 21-10 6 12-31 3-10-8" />
      <path d="M105 60v21h21V61m-17 11h13m-6-7v13M9 99c10-10 20-1 26-5 6-11 24-6 27-1m26-1c7-9 20-5 25 0 8-4 14-1 23 4" />
      {[35, 76, 112].map((x, i) => <g key={x} transform={`translate(${x - 75} ${i === 1 ? 10 : 0})`}>
        <circle cx="75" cy="127" r="6" /><path d="M68 136h14v35H68zm0 2-13-20m27 20 11-20M61 171v10h31v-10M68 171v-16m14 16v-16" />
      </g>)}
    </g>}
    {kind === 'lovers' && <g>
      <Wing y={36} /><Wing mirrored y={36} />
      <circle cx="75" cy="38" r="8" /><path d="M66 49h18l5 22H61l5-22Zm-4 6-18 9m42-9 19 9M47 153l28-29 27 30" />
      {[45, 106].map((x, i) => <g key={x} transform={`translate(${x - 75} 0)`}>
        <circle cx="75" cy="103" r="7" /><path d="M68 112h14v32H68zm0 4-12 19m26-19 13 19M72 144l-3 30m10-30 4 30" />
        {i === 0 && <path d="M68 99c-7 9-4 15-8 22m22-22c7 9 4 15 8 22" />}
      </g>)}
      <path d="M23 131V81m-7 7 7-12 8 10m-15 13 7-9 8 10m-16 11 8-8 9 9M128 139V77m-8 9 7-12 7 12m-14 11 8-11 7 9" opacity=".6" />
    </g>}
    {kind === 'devil' && <g>
      <path d="M68 72 37 40l-21 3 6 32 15-7 16 20 15-16Zm14 0 31-32 21 3-6 32-15-7-16 20-15-16ZM24 49l10 15 17 2m75-17-10 15-17 2M61 48l-5-19 15 15m18 4 5-19-15 15" />
      <path d="m60 48 15-7 16 7-7 26H65l-5-26ZM65 54l4 3m12 0 4-3m-17 9h13M66 77h18l9 34H57l9-34ZM64 82l-17 17m39-17 18 12M54 114h43v19H54z" />
      <Star x={75} y={32} r={6} />
      {[40, 113].map((x) => <g key={x} transform={`translate(${x - 75} 0)`}>
        <circle cx="75" cy="143" r="6" /><path d="M69 151h13v18H69zm4 18-6 13m10-13 7 13M69 153l-10 5m23-5 10 5" />
      </g>)}
      <path d="M40 151c10-21 18 9 32-16m41 16c-12-22-24 9-36-16" strokeDasharray="2 3" />
    </g>}
    {kind === 'world' && <g>
      <ellipse cx="75" cy="107" rx="44" ry="66" /><ellipse cx="75" cy="107" rx="38" ry="61" opacity=".5" />
      {Array.from({ length: 14 }, (_, i) => <g key={i} transform={`rotate(${i * 360 / 14} 75 107)`}><path d="M75 41c-7-4-11-1-11 4 6 0 9-1 11-4Zm0 0c7-4 11-1 11 4-6 0-9-1-11-4Z" /></g>)}
      <circle cx="76" cy="77" r="7" /><path d="M67 88h17l-3 35-9 1-5-36Zm0 4-15 11m30-11 17 11M52 96v19m46-20v20M73 125l-9 20 16 7m0-28 7 20-11 10M64 101l21 17M72 154l-8 10m16-12 7 8" />
      {[false, true].map((flip) => <g key={String(flip)} transform={flip ? 'translate(150 0) scale(-1 1)' : ''}>
        <path d="M22 48c-7-5-11-13-10-19 13 1 18 10 18 17M20 51l11 2 6-8m-5-4 9 6-5 8M22 174c-7-4-9-12-7-17 11 2 15 8 17 15M22 176h17m-9-10 6-9 7 12-7 8" />
      </g>)}
    </g>}
    {kind === 'unknown' && <g>
      {rays}
      <path d="m75 68 28 33-28 33-28-33 28-33Z" opacity=".55" />
      <path d="M66 91c0-13 20-13 20-1 0 9-12 9-12 18m0 7v1" strokeWidth="2" />
      <path d="M49 154h52M59 160h32" opacity=".4" />
    </g>}
  </svg>;
}