import { useState } from 'react';
import { ArrowUpRight, MapPin, ScanEye, Trees, Waves } from 'lucide-react';

const places = [
  { title: '一江之隔', label: '江城', x: 60, y: 18, icon: Waves, note: '长江把渡州分成江北新区与城南老城区。故事发生在城南，时间是香樟开花的五月。' },
  { title: '校园操场', label: '操场', x: 25, y: 69, icon: MapPin, note: '二〇一五年新铺的塑胶跑道，由本地开发商贺建军捐建。' },
  { title: '两棵老香樟', label: '香樟', x: 77, y: 47, icon: Trees, note: '操场东北角，两棵老香樟的树冠把这个角落挡住了大半。' },
  { title: '树下的售货机', label: '售货机', x: 82, y: 66, icon: ScanEye, note: '两台“饮立方”联网自动售货机并排而立：一台饮料，一台零食。' },
];

export function SceneMap({ onExplore }: { onExplore: () => void }) {
  const [selected, setSelected] = useState(3);
  return <div className="map-panel">
    <div className="map-heading flex flex-wrap items-center justify-between gap-3"><span className="flex items-center gap-2"><MapPin size={15} />校园空间档案</span><span className="micro-label">SPATIAL FIELD NOTES</span></div>
    <div className="map-layout">
      <div className="map-drawing">
        <svg viewBox="0 0 760 440" role="img" aria-label="虚构校园空间示意：江水北侧为江北新区，南侧为城南老城区；校园操场东北角有两棵香樟和两台售货机。非实测地图。">
          <defs>
            <pattern id="map-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="currentColor" strokeWidth=".5" opacity=".1" /></pattern>
            <pattern id="map-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="currentColor" strokeWidth="1" opacity=".16" /></pattern>
          </defs>
          <rect width="760" height="440" fill="url(#map-grid)" />
          <path className="map-river" d="M-30 95C110 5 235 133 397 67S635 29 795 80" fill="none" strokeWidth="53" />
          <path d="M-30 95C110 5 235 133 397 67S635 29 795 80" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="7 8" opacity=".25" />
          <text x="345" y="76" className="map-river-label" transform="rotate(-8 345 76)">长 江</text>
          <text x="88" y="35" className="map-label">江北新区</text>
          <text x="95" y="145" className="map-label">城南老城区</text>
          <g className="map-buildings" stroke="currentColor" strokeWidth="1">
            <path d="M75 170h75v32H75zM64 221h57v49H64zM70 288h45v75H70zM136 365h76v34h-76zM239 369h54v31h-54zM320 372h99v28h-99zM449 367h65v38h-65zM550 369h92v31h-92z" />
            <path d="M165 170h285v58H165zM473 169h164v48H473zM178 181h259v34H178zM487 179h136v27H487z" />
            <path d="M198 181v34m36-34v34m36-34v34m36-34v34m36-34v34m36-34v34m36-34v34m36-34v34" opacity=".4" />
          </g>
          <path d="M144 155h511v202H143z" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 5" opacity=".35" />
          <rect x="179" y="245" width="328" height="100" rx="50" className="map-track" strokeWidth="15" />
          <rect x="179" y="245" width="328" height="100" rx="50" fill="none" stroke="currentColor" strokeWidth="1" opacity=".45" />
          <rect x="191" y="257" width="304" height="76" rx="38" fill="none" stroke="currentColor" strokeWidth="1" opacity=".35" />
          <path d="M343 258v75M246 267a30 30 0 010 56m194-56a30 30 0 000 56" fill="none" stroke="currentColor" opacity=".25" />
          <text x="289" y="298" className="map-label">蕴德中学 · 操场</text>
          <text x="280" y="199" className="map-small">教学楼</text>
          <g className="map-trees" stroke="currentColor" strokeWidth="1.1">
            <path d="M557 249c-22 3-31-17-18-29-8-20 12-33 28-25 15-16 38-4 38 12 25 3 26 29 9 37-6 20-32 19-43 10zM609 272c-19-1-26-20-14-32-4-20 17-31 31-20 17-12 38 0 35 17 22 9 17 32-1 37-10 16-33 14-42 3z" />
            <path d="M574 258v30m-7-13 7 7 11-14m38 16v18m-6-12 6 7 9-13" /><circle cx="574" cy="226" r="19" fill="url(#map-hatch)" /><circle cx="630" cy="249" r="21" fill="url(#map-hatch)" />
          </g>
          <g className={`map-machines ${selected === 3 ? 'selected' : ''}`} stroke="currentColor"><rect x="579" y="292" width="19" height="28" rx="1" /><rect x="603" y="292" width="19" height="28" rx="1" /><path d="M583 297h11v13h-11zm24 0h11v13h-11zM583 315h11m13 0h11" /></g>
          <path className={`map-sight ${selected === 3 ? 'selected' : ''}`} d="M514 326L580 282L625 322Z" fill="url(#map-hatch)" stroke="currentColor" strokeDasharray="4 5" strokeWidth="1" />
          <g transform="translate(503 321) rotate(-25)" stroke="currentColor" fill="none"><rect x="0" y="0" width="15" height="8" rx="1" /><path d="M15 2l5-2v8l-5-2M3 8v5H-3" /></g>
          <text x="452" y="348" className="map-small">树冠遮挡</text>
          <g transform="translate(704 147)" stroke="currentColor" fill="none"><path d="M0 28V0m-5 9 5-9 5 9" /><text x="-4" y="-9" className="map-small" stroke="none" fill="currentColor">N</text></g>
          <path d="M32 403h77m-77-4v8m77-8v8" stroke="currentColor" opacity=".5" /><text x="32" y="424" className="map-small">空间关系 · 非等比</text>
        </svg>
        {places.map((place, i) => <button key={place.title} className={`map-pin ${selected === i ? 'selected' : ''}`} style={{ left: `${place.x}%`, top: `${place.y}%` }} onClick={() => setSelected(i)} aria-label={`查看${place.title}`} aria-pressed={selected === i}><span>{String(i + 1).padStart(2, '0')}</span></button>)}
      </div>
      <div className="map-notes">
        <p className="micro-label">选择一个空间坐标</p>
        <div className="map-location-list">{places.map((place, i) => <button key={place.title} className={selected === i ? 'selected' : ''} onClick={() => setSelected(i)} aria-pressed={selected === i}><place.icon size={16} /><span>{place.title}</span><ArrowUpRight size={13} /></button>)}</div>
        <div className="map-note" aria-live="polite"><span className="note-rule" /><p key={selected}>{places[selected].note}</p></div>
        <button className="text-link" onClick={onExplore}>回到场景全貌 <ArrowUpRight size={14} /></button>
      </div>
    </div>
    <div className="map-caption">依据原文绘制的空间关系示意，非现实地图。点击编号，查看场景笔记。</div>
  </div>;
}
