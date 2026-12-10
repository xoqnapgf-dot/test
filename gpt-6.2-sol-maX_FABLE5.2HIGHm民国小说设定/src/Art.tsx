import { useId, type ReactNode } from 'react';

type IconName = 'arrow' | 'down' | 'up' | 'diagonal' | 'search' | 'menu' | 'close' | 'chevron' | 'left' | 'play' | 'pause' | 'reset' | 'sound' | 'mute' | 'plus' | 'minus';

const strokes: Record<IconName, ReactNode> = {
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
  down: <path d="M12 4v15m-6-6 6 6 6-6"/>,
  up: <path d="M12 20V5m-6 6 6-6 6 6"/>,
  diagonal: <path d="M5 19 19 5M7 5h12v12"/>,
  search: <><circle cx="10.8" cy="10.8" r="5.8"/><path d="m15.4 15.4 4.4 4.4"/></>,
  menu: <path d="M4 6h16M4 12h12M4 18h16"/>,
  close: <path d="m5 5 14 14M19 5 5 19"/>,
  chevron: <path d="m9 5 7 7-7 7"/>,
  left: <path d="m15 5-7 7 7 7"/>,
  play: <path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>,
  pause: <path d="M9 5v14m6-14v14" strokeWidth="2.6"/>,
  reset: <><path d="M5 8a8 8 0 1 1-.6 7M5 3v5h5"/></>,
  sound: <><path d="M4 10h4l4-4v12l-4-4H4zM16 9a4 4 0 0 1 0 6m2.5-8a7.1 7.1 0 0 1 0 10"/></>,
  mute: <path d="M4 10h4l4-4v12l-4-4H4zM16 9l5 6m0-6-5 6"/>,
  plus: <path d="M5 12h14m-7-7v14"/>,
  minus: <path d="M5 12h14"/>,
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return <svg className={`icon ${className ?? ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{strokes[name]}</svg>;
}

export function InkMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className="ink-mark" fill="none">
      <rect x="1" y="1" width="38" height="38" rx="1.4" fill="currentColor" />
      <path d="M6 12V6h7m14 0h7v6m0 16v6h-7m-14 0H6v-6" stroke="#f5e9d6" strokeWidth="1.1" />
      <path d="M10 16h7m-7 7h7m5-7h8v8h-8z" stroke="#f5e9d6" strokeWidth="1.65" strokeLinecap="square" />
      <path d="M15 29h10M16 10h8" stroke="#f5e9d6" strokeWidth=".7" opacity=".7" />
    </svg>
  );
}

export function RegisterMark({ className }: { className?: string }) {
  return <svg className={className} aria-hidden="true" viewBox="0 0 64 26" fill="none"><path d="M1 8h19M1 18h19M31 4h29v18H31z" stroke="currentColor" strokeWidth="2.4"/></svg>;
}

export function GrooveWatermark() {
  return (
    <svg className="groove-watermark" aria-hidden="true" viewBox="0 0 260 260" fill="none" stroke="currentColor">
      {Array.from({ length: 19 }, (_, i) => <circle key={i} cx="130" cy="130" r={25 + i * 5.5} opacity={i % 5 === 0 ? 1 : .45} strokeDasharray={i % 4 === 0 ? '310 7 60 5' : undefined} />)}
      <path d="M130 3v254M3 130h254M116 130h28M130 116v28" strokeDasharray="1 5"/>
    </svg>
  );
}

const buildings = (
  <>
    <path d="M55 132h552M70 139h522M102 130V90h109v40m21 0V78h192v52m28 0V96h93v34"/>
    <path d="M78 92c16-3 30-19 34-34h73c7 16 15 24 39 34zM218 80c24-8 39-21 45-40h131c7 18 18 29 45 40zM442 98c15-7 22-16 31-30h48c7 13 19 24 35 29z"/>
    <path d="M93 87h118m19-13h198m27 18h83M108 60l-11-5m90 6 8-7m68-13-8-9m138 10 8-10m70 38-6-7m55 7 7-6"/>
    <path d="M114 69 104 87m26-21-9 21m22-22-5 22m20-22v22m15-22 5 22m7-22 10 22m66-38-14 23m27-24-11 23m27-23-8 23m22-23-4 23m19-23v23m16-23 2 23m15-23 4 23m14-23 6 23m12-23 9 23m7-23 11 23m69 4-8 16m20-16-5 16m18-16 2 16m10-16 7 16" strokeWidth=".85"/>
    <path d="M118 105h28v25m31-25h18v16h-18zm72-12h16v24h-16zm112 0h16v24h-16zm24 0h16v24h-16zm-101 37V93h53v37m-43-14h33m-33 6h33m-33-13h33m-26-16v36m14-36v36m147 1v-20h23v20m12-21h17v13h-17z"/>
    <path d="M64 132V77m-6 12h13m-7-8c29 1 42-6 50-12m420 5 58-9m-9 68V61m-8 12h17m-22 8c12 0 26 5 36 11" opacity=".65"/>
    <path d="M141 126h11m14 0h9m224 0h14m53 0h7m60 0h7"/>
  </>
);

export function SectionDrawing({ active }: { active: string }) {
  const hatch = useId();
  return (
    <svg className="section-drawing" viewBox="0 0 660 390" aria-hidden="true" fill="none">
      <defs>
        <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(29)"><path d="M0 0v7" stroke="currentColor" opacity=".18" strokeWidth="1"/></pattern>
      </defs>
      <path d="M40 140h575v214H40zM45 147h565v201H45z" stroke="currentColor" opacity=".2" />
      <path fill={`url(#${hatch})`} d="M40 145h575v209H40z M103 168v75h401v-75z M139 266v65h405v-65z" fillRule="evenodd" />
      <path d="M39 132v223m-6-223h12m-12 108h12m-12 113h12m552-221v223m-6-223h12m-12 108h12m-12 113h12" stroke="currentColor" strokeWidth=".9" opacity=".48" strokeDasharray="3 4" />
      <g data-layer="street" className={active === 'street' ? 'map-layer in-view' : 'map-layer'}>{buildings}</g>
      <g data-layer="records" className={active === 'records' ? 'map-layer in-view' : 'map-layer'}>
        <path d="M102 242v-74h403v74zM109 236v-62h388v62z" />
        <path d="M134 234v-49h39v49m-37-34h36m-36 16h36m-28-29v11m9-11v11m10 4v11m-19 4v13m12-13v13m75-17h93l7 5H224zm8 5v15m79-15v15m-57-22v-8h13v8m2-5h5v3h-5m95 24v-54h54v54m-49-52h44v47h-44zm22 0v46m-13-24h7m11 0h6"/>
        <path d="M186 228h17v-8h-17zm263 2h30v-16h-30zm5-16v-9h19v9m-173-33v12m-11 6 11-7 12 7z" opacity=".8"/>
      </g>
      <g data-layer="listen" className={active === 'listen' ? 'map-layer in-view' : 'map-layer'}>
        <path d="M138 332v-16c0-28 17-50 41-50h319c28 0 46 24 46 52v14zM146 326v-10c0-25 15-43 33-43h319c23 0 38 20 38 45v8z"/>
        <path d="M165 271l7 8m17-12v6m32-6v6m34-6v6m34-6v6m32-6v6m33-6v6m34-6v6m34-6v6m34-6v6m33-6v6m24-5-5 8m23 .5-6 7m17 8-7 3m-370-9 7 3m-14 10 9 3" opacity=".65"/>
        <path d="M164 326v-13h46v13m-44-13v-7h17v7m58 13v-12h145v12m-152-12h159m-137-3v-8h27v8m-16-8c3-11 11-6 12-11l13-11c-2 10 1 13-7 18l-5 4m32-33v13m-14 6 14-6 14 6zM440 326v-42h56v42m-54-22h51m-39-14v12m10-12v12m9 4v16m6-16v16"/>
      </g>
      <path d="M505 93h53m-53 106h53m-30 101h30" stroke="currentColor" strokeDasharray="3 4" opacity=".8"/>
      <path d="M93 366h52m360 0h52m-415-4 4 4-4 4m407-8 7 4-7 4" stroke="currentColor" opacity=".5"/>
    </svg>
  );
}

export function PostalDrawing({ active }: { active: string }) {
  const dots = useId();
  return (
    <svg className="postal-drawing" viewBox="0 0 660 390" fill="none" aria-hidden="true">
      <defs><pattern id={dots} width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="currentColor" opacity=".38"/></pattern></defs>
      <ellipse cx="329" cy="201" rx="287" ry="142" stroke="currentColor" opacity=".3" />
      <ellipse cx="329" cy="201" rx="198" ry="142" stroke="currentColor" opacity=".23" />
      <ellipse cx="329" cy="201" rx="91" ry="142" stroke="currentColor" opacity=".23" />
      <path d="M62 151c174-40 361-40 534 0M42 201h574M62 251c174 40 361 40 534 0M329 59v283" stroke="currentColor" opacity=".23" />
      <path fill={`url(#${dots})`} d="m71 147 39-46 27 9 31-21 48 12 10 26 37 15-14 22-32-2-38 24 6 26-34-10-15-24-45-4zm121 68 31-4 56 38-20 27-13 36-25 22-15-27-18-37zm112-58 21-16 12-29 42 1 17-16 51 3 51 20 71 1 30 29-11 24-67 2-30 29-31-7-15 25-34-24-16 2-16 55-24 28-18-36-19-17-11-51zm183 104 45-22 21 8 33 27-16 27-49-8z" />
      <path className={active === 'cambridge' ? 'post-line active-post' : 'post-line'} d="M505 201Q458 74 331 139"/>
      <path className={active === 'newyork' ? 'post-line active-post' : 'post-line'} d="M505 201Q343 312 212 169"/>
      <circle cx="505" cy="201" r="25" stroke="currentColor" opacity=".38"/>
    </svg>
  );
}

export function ExhibitArt({ exhibit, playing }: { exhibit: string; playing: boolean }) {
  const grain = useId();
  const sheen = useId();
  const artFrame = <><path d="M35 58V35h23m344 0h23v23M35 282v23h23m344 0h23v-23" stroke="#7e6a4e" fill="none" opacity=".46"/><path d="M222 26h16m-8-7v14m-8 282h16m-8-8v16" stroke="#7e6a4e" opacity=".38"/></>;
  if (exhibit === 'disc') return (
    <svg className="exhibit-art" aria-hidden="true" viewBox="0 0 460 340">
      <defs>
        <radialGradient id={sheen} cx=".34" cy=".72" r=".65"><stop stopColor="#58524a"/><stop offset=".43" stopColor="#2d2a26"/><stop offset="1" stopColor="#181715"/></radialGradient>
        <pattern id={grain} width="9" height="9" patternUnits="userSpaceOnUse"><path d="M5 1h1m-5 5h1m5 2h.5" stroke="#f5dbc3" opacity=".3" strokeWidth=".65"/></pattern>
      </defs>
      {artFrame}
      <circle cx="224" cy="175" r="133" fill="#2c2219" opacity=".15" />
      <g className={`spinning-disc ${playing ? 'disc-running' : ''}`}>
        <circle cx="218" cy="166" r="132" fill={`url(#${sheen})`} stroke="#161511" strokeWidth="2" />
        {Array.from({ length: 39 }, (_, i) => <circle key={i} cx="218" cy="166" r={44 + 2.23 * i} fill="none" stroke={i % 7 === 0 ? '#b3a18a' : '#968a78'} strokeWidth={i % 7 === 0 ? .85 : .44} opacity={i % 3 === 0 ? .5 : .24} strokeDasharray={i % 6 === 0 ? '312 16 140 19' : undefined} />)}
        <path d="M99 128a126 126 0 0 1 139-86m63 26a126 126 0 0 1 29 155M108 209a119 119 0 0 0 91 73" stroke="#fff2db" strokeWidth="3" opacity=".1" fill="none"/>
        <circle cx="218" cy="166" r="42" fill="#a23c29" stroke="#511e18" strokeWidth="1.5" />
        <circle cx="218" cy="166" r="38" fill={`url(#${grain})`} stroke="#e29b79" strokeWidth=".7" />
        <circle cx="218" cy="166" r="33" fill="none" stroke="#e1a784" opacity=".55" strokeDasharray="2 2" />
        <path d="M193 155h13m-13 21h13m24-21h14v21h-14z" stroke="#f1c5a3" strokeWidth="1.5" fill="none" />
        <circle cx="218" cy="166" r="3.5" fill="#e5d2af" />
      </g>
      <g className={playing ? 'tone-arm tone-down' : 'tone-arm'} fill="none">
        <circle cx="379" cy="57" r="19" fill="#b9a686" stroke="#837355" strokeWidth="2"/><circle cx="379" cy="57" r="12" fill="#d3be98" stroke="#827152"/><path d="m379 57-3 96-24 46" stroke="#776647" strokeWidth="10" strokeLinecap="round"/><path d="m378 56-3 96-24 46" stroke="#cfb992" strokeWidth="5" strokeLinecap="round"/><path d="m354 192-9 16" stroke="#282019" strokeWidth="10" strokeLinecap="square"/><path d="m346 210-3 5" stroke="#564932" strokeWidth="1.6"/>
      </g>
    </svg>
  );
  return (
    <svg className="exhibit-art" viewBox="0 0 460 340" aria-hidden="true" fill="none">
      <defs><pattern id={grain} width="8" height="7" patternUnits="userSpaceOnUse"><path d="M1 2h2m4 3h1m-4 2h1" stroke="#795c41" strokeWidth=".6" opacity=".36"/></pattern></defs>
      {artFrame}
      {exhibit === 'rubbing' && <g transform="rotate(-5 229 168)">
        <path d="m78 79 300-13 9 185-301 11z" fill="#685844" opacity=".17" />
        <path d="m73 74 296-12 9 188-299 8z" fill="#ccb795" stroke="#9d835f" />
        <path d="m83 85 276-12 10 166-279 9z" fill="#2e2b24" stroke="#463b2b" />
        <path d="m88 103 277-13M90 128l273-12m-271 37 274-11M93 180l273-12M94 204l273-10M98 229l269-10m-213-119 2 23m139-29 2 23m-73 10 2 21m-95 9 2 23m178-32 2 23m-75 7 1 19m-67 6 1 19m142-25 2 22" stroke="#826e53" strokeWidth="3" strokeDasharray="15 4 5 2" opacity=".62"/>
        <path d="m145 135 78-4-6 10-70 5zm1 35 78-3-4 10-71 5zm103-45 73-3 1 58-68 4-6-6 63-6-1-39-55 3 1 42-10 1z" fill="#af4936" />
        <path d="m222 74 6 174m-145-96 290-11" stroke="#dec7a3" opacity=".3"/>
        <path d="m73 74 296-12 9 188-299 8z" fill={`url(#${grain})`} />
      </g>}
      {exhibit === 'receipt' && <g transform="rotate(6 227 172)">
        <path d="m112 76 248-5-3 198-246 5z" fill="#4f412d" opacity=".16" />
        <path d="m103 61 248 4-2 194-246 3z" fill="#e4cfab" stroke="#a8916c" />
        <path d="M116 78h220v164H116zM126 88h200v146H126zM136 131h180m-180 30h180m-180 31h180m-180 29h180m-145-90v90" stroke="#9a7858" opacity=".63" />
        <path d="m178 108 102-1m-76 37 74 1m-74 29 88-1m-153-31h20m-20 31h22m-21 32h18" stroke="#443628" strokeWidth="2" opacity=".6"/>
        <path d="m267 194 52 4-3 31-51-3zm5 6 41 3-2 21-40-3zm10 7 20 2m-21 5 19 2" stroke="#953729" strokeWidth="1.7" opacity=".8" />
        <path d="m103 61 248 4-2 194-246 3z" fill={`url(#${grain})`} />
        <path d="m231 68-3 188" stroke="#f9e0b9" opacity=".75" />
      </g>}
      {exhibit === 'poster' && <g transform="rotate(-3 230 170)">
        <path d="m104 50 226 5-9 21 13 19-11 21 15 23-10 23 12 25-13 22 11 29-15 25 7 22-221-7z" fill="#4f412d" opacity=".17" transform="translate(6 7)" />
        <path d="m104 50 226 5-9 21 13 19-11 21 15 23-10 23 12 25-13 22 11 29-15 25 7 22-221-7z" fill="#e6d2ad" stroke="#a8916c" />
        <path d="m104 50 226 5-9 21 13 19-11 21 15 23-10 23 12 25-13 22 11 29-15 25 7 22-221-7z" fill={`url(#${grain})`} />
        <path d="M122 73c38-5 96 3 168-2" stroke="#2c241b" strokeWidth="13" strokeLinecap="round" opacity=".88" />
        <path d="M124 103h64m72 0h44M124 127h30m66 0h84M124 151h92m54 0h42M124 175h46m88 0h52M124 199h118M124 223h70m44 0h66" stroke="#4a3b2b" strokeWidth="3.4" strokeLinecap="round" strokeDasharray="13 5 7 4 18 6" opacity=".66" />
        <path d="M194 97h58v13h-58zM160 121h52v13h-52zM222 145h40v13h-40zM176 169h74v13h-74zM200 217h30v13h-30z" fill="#1f1a15" />
        <path d="m194 97 58 13m-92 11 52 13m10 11 40 13m-86 11 74 13m-50 35 30 13" stroke="#3b3128" strokeWidth=".8" opacity=".7" />
        <g stroke="#a23c29" strokeWidth="2" opacity=".86"><circle cx="140" cy="262" r="12" /><circle cx="140" cy="262" r="7.5" strokeWidth="1" /><circle cx="176" cy="266" r="12" transform="rotate(14 176 266)" /><path d="M170 266h12m-6-6v12" strokeWidth="1.4" /><circle cx="212" cy="261" r="12" /><path d="m205 256 14 10m0-10-14 10" strokeWidth="1.2" /></g>
        <circle cx="116" cy="60" r="3" fill="#5a4a36" /><circle cx="118" cy="286" r="3" fill="#5a4a36" />
      </g>}
      {exhibit === 'tag' && <g transform="rotate(-13 227 165)">
        <path d="M233 88c5-35 16-56 27-53s8 25-29 56m1-4c-3-31-16-48-28-44-15 6 11 41 25 44" stroke="#877455" strokeWidth="2.2" />
        <path d="m171 78 113 2 2 152-13 29-17-8-16 15-15-12-15 5-13-13-27 12z" fill="#4e3f26" opacity=".19" transform="translate(5 6)" />
        <path d="m169 78 114 2 2 152-13 29-17-8-16 15-15-12-15 5-13-13-27 12z" fill="#dcc196" stroke="#a1835e" />
        <path d="m169 78 114 2 2 152-13 29-17-8-16 15-15-12-15 5-13-13-27 12z" fill={`url(#${grain})`} />
        <circle cx="230" cy="91" r="5" fill="#514531" />
        <path d="M192 132h33m-16-16v80m0-59-20 38m21-23 13 14m19-42 8-10m-12 17h33m-37 19 15-17m-8 17h29l-5 44m-35-17h42m-33-25-6 29m2 9h35m-21-30 7 5m-12 18 8 5" stroke="#393026" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" opacity=".78" />
        <path d="m179 105 94 2m-96 113h98" stroke="#9a603e" opacity=".63" />
      </g>}
    </svg>
  );
}