import React, { useState } from 'react';
import { Compass, ArrowRightLeft } from 'lucide-react';
import { ArrayNodeData } from '../data/worldbuildingData';
import {
  computeGeodesicMetrics,
  computeSphericalCentroidBias,
  formatCoord
} from '../utils/sphericalMath';

interface GeodesicCalculatorPanelProps {
  nodes: ArrayNodeData[];
  onFocusNode: (id: string) => void;
}

function deduceArrayRelation(a: ArrayNodeData, b: ArrayNodeData): { tag: string; detail: string } {
  if (a.id === b.id) {
    return {
      tag: '本宫自守',
      detail: '同一阵基自洽镇守，请切换另一目标节点以测算跨洲地脉或生克弦线。'
    };
  }

  // Both Poles
  if (a.category === 'pole' && b.category === 'pole') {
    const sameAxis = a.elementType === b.elementType;
    if (sameAxis) {
      return {
        tag: '四极贯心主轴（180° 对跖）',
        detail:
          a.elementType === 'pole_ns'
            ? '南北自转阴阳真轴：北极深海冰渊（-4,261m 阴凹）直贯地核对锁南极大陆冰穹（+2,835m 阳凸），定死行星自转脊梁。'
            : '东西三轴赤道重力长轴：东极翁通爪哇海底巨台（36km厚玄武岩阳凸）直贯地核对锁西极罗曼什海沟（-7,856m 阴凹），截断昼夜恶念滚雪球。'
      };
    }
    return {
      tag: '正八面体空间龙骨棱（严格 90° 正交）',
      detail:
        '两极球心夹角严格等于 90.00°（地表四分之一子午/赤道弧 10,007.6 km），张开八块巨型球面三角天幕撑起濒塌的地狱空间叠层。'
    };
  }

  // Pole <-> Element
  if (a.category !== b.category) {
    const eye = a.id === 'earth_taishan' || b.id === 'earth_taishan';
    return {
      tag: eye ? '中宫阵眼统御四极索' : '四极龙骨与五行转化炉挂接脉',
      detail: eye
        ? '泰山阵眼（玉皇顶八卦红伞枢机）向该极点投射空间定锚牵引索，使“外层四极空间架”与“内层五行炼化周天”同频咬合。'
        : '外层正八面体空间天幕在此向内层五行阵基导流高空挤压的黑红恶念，实现“先撑空间、再炼怨毒”的跨维协同。'
    };
  }

  // Both Five Elements: check Sheng & Ke cycles!
  const shengOrder = ['earth', 'metal', 'water', 'wood', 'fire'];
  const ia = shengOrder.indexOf(a.elementType);
  const ib = shengOrder.indexOf(b.elementType);

  const names: Record<string, string> = {
    earth: '土(泰山)',
    metal: '金(乌尤尼)',
    water: '水(归墟)',
    wood: '木(屋久岛)',
    fire: '火(尔塔阿雷)'
  };

  if ((ia + 1) % 5 === ib) {
    return {
      tag: `顺转·五行相生正脉（${names[a.elementType]} → 生 → ${names[b.elementType]}）`,
      detail: '八卦红伞顺转时的主净化通道：上游阵基处理后的恶念能量沿此测地大圆顺畅渡入下游阵基，周天循环化怨为霞。'
    };
  }
  if ((ib + 1) % 5 === ia) {
    return {
      tag: `逆向回溯相生脉（${names[b.elementType]} → 生 → ${names[a.elementType]}）`,
      detail: '此两处阵基互为相生上下游（顺向由后者生前者），共同构成行星级无灵气自持净化环。'
    };
  }
  if ((ia + 2) % 5 === ib) {
    return {
      tag: `逆转·五行相克五芒弦（${names[a.elementType]} — 克 → ${names[b.elementType]}）`,
      detail: '八卦红伞骤停并反向旋转时激活的“镇暴保险弦”！一旦下游地狱裂口恶念失控暴走，上游本源之力跨洋直击压制。'
    };
  }
  return {
    tag: `逆转·五行被克五芒弦（${names[b.elementType]} — 克 → ${names[a.elementType]}）`,
    detail: '属于内嵌五芒星相克制衡弦线（后者克制前者），确保五大极端自然伟力生克制化、永不失衡反噬凡间。'
  };
}

export const GeodesicCalculatorPanel: React.FC<GeodesicCalculatorPanelProps> = ({
  nodes,
  onFocusNode
}) => {
  const [fromId, setFromId] = useState<string>('earth_taishan');
  const [toId, setToId] = useState<string>('metal_uyuni');

  const nodeA = nodes.find((n) => n.id === fromId) || nodes[0];
  const nodeB = nodes.find((n) => n.id === toId) || nodes[4] || nodes[1];

  const metrics = computeGeodesicMetrics(nodeA, nodeB);
  const relation = deduceArrayRelation(nodeA, nodeB);

  const fiveElementsOnly = nodes.filter((n) => n.category === 'element');
  const fiveBias = computeSphericalCentroidBias(fiveElementsOnly);
  const nineBias = computeSphericalCentroidBias(nodes);

  const deepLayerLabel =
    metrics.maxDepthKm > 2890
      ? '直穿外地核（液态铁镍核）'
      : metrics.maxDepthKm > 660
      ? '贯穿下地幔深部'
      : metrics.maxDepthKm > 35
      ? '穿过上地幔岩石圈'
      : '浅表地壳弧段';

  return (
    <div className="rounded-2xl card-lacquer p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-mono-tech uppercase tracking-wider text-[#67e8f9] flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            球面三角与地脉弦深实测仪
          </span>
          <span className="text-[11px] font-mono-tech text-[#bfb199]">
            R = 6,371.0 km
          </span>
        </div>

        <h3 className="font-serif-cn text-lg font-bold text-[#f7e7c4] mb-1">
          九宫跨洲弧距 · 穿地核弦深与生克核验
        </h3>
        <p className="text-xs text-[#b8ab96] leading-relaxed mb-3">
          任选两处阵基实时验算球面几何数据。当前九宫全阵三维球心偏移仅{' '}
          <span className="font-mono-tech text-[#e6b450] font-semibold">{nineBias}</span>
          （五行子阵偏移 <span className="font-mono-tech text-[#67e8f9]">{fiveBias}</span>）。
        </p>

        {/* Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-2 mb-3.5">
          <div>
            <label className="block text-[11px] text-[#a99c88] mb-1">起脉阵基</label>
            <select
              value={nodeA.id}
              onChange={(e) => {
                setFromId(e.target.value);
                onFocusNode(e.target.value);
              }}
              className="w-full rounded-xl bg-[#13101a] border border-[#d4a853]/30 px-2.5 py-2 text-xs text-[#f2e4c9] focus:outline-none focus:border-[#e6b450]"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.shortName} ({formatCoord(n.lat, n.lon)})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setFromId(nodeB.id);
              setToId(nodeA.id);
              onFocusNode(nodeB.id);
            }}
            className="mt-4 mx-auto p-2 rounded-lg bg-[#1b1724] border border-white/10 text-[#d4a853] hover:border-[#d4a853]/60 cursor-pointer"
            title="互换起止阵基"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
          </button>

          <div>
            <label className="block text-[11px] text-[#a99c88] mb-1">落脉阵基</label>
            <select
              value={nodeB.id}
              onChange={(e) => {
                setToId(e.target.value);
                onFocusNode(e.target.value);
              }}
              className="w-full rounded-xl bg-[#13101a] border border-[#d4a853]/30 px-2.5 py-2 text-xs text-[#f2e4c9] focus:outline-none focus:border-[#e6b450]"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.shortName} ({formatCoord(n.lat, n.lon)})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Numeric Telemetry Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-3.5">
          <div className="rounded-xl bg-[#110e17] border border-white/10 p-2.5">
            <div className="text-[11px] text-[#a79a86]">地表测地大圆弧距</div>
            <div className="font-mono-tech text-base font-bold text-[#f7dfb0] mt-0.5">
              {metrics.arcKm.toLocaleString()} <span className="text-xs font-normal">km</span>
            </div>
            <div className="text-[10px] font-mono-tech text-[#d4a853]/85">
              球心张角 {metrics.centralAngleDeg}°
            </div>
          </div>

          <div className="rounded-xl bg-[#110e17] border border-white/10 p-2.5">
            <div className="text-[11px] text-[#a79a86]">穿地心直线灵脉弦长</div>
            <div className="font-mono-tech text-base font-bold text-[#8be9fd] mt-0.5">
              {metrics.chordKm.toLocaleString()} <span className="text-xs font-normal">km</span>
            </div>
            <div className="text-[10px] font-mono-tech text-[#67e8f9]/80 truncate">
              最大埋深 {metrics.maxDepthKm.toLocaleString()} km
            </div>
          </div>
        </div>
      </div>

      {/* Deduction Verdict Box */}
      <div className="rounded-xl bg-gradient-to-br from-[#1d1618] to-[#120f17] border border-[#d4a853]/30 p-3">
        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
          <span className="text-xs font-serif-cn font-bold text-[#f4cf82]">
            {relation.tag}
          </span>
          <span className="text-[10px] font-mono-tech text-[#bfb199]">
            出脉方位 {metrics.initialBearingDeg}° · {deepLayerLabel}
          </span>
        </div>
        <p className="text-xs text-[#d6cab7] leading-relaxed">{relation.detail}</p>
      </div>
    </div>
  );
};
