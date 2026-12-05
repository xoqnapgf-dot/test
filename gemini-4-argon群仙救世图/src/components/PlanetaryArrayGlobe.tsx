import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrayNodeData } from '../data/worldbuildingData';
import { latLonToVec3, sampleGreatCircleArc } from '../utils/sphericalMath';
import { getProceduralEarthTexture } from '../utils/proceduralEarthTexture';

export interface GlobeStageConfig {
  id: number;
  label: string;
  volTag: string;
  mistLevel: number;      // 0..1 black-red karma mist intensity
  polesProgress: number;  // 0..1 Four Poles octahedron growth
  shengProgress: number;  // 0..1 Five Elements Sheng cycle growth
  scrollMorph: number;    // 0..1 Morph into Qinglv-Gold Scroll Painting (末笔落画卷成)
  desc: string;
}

export const ARRAY_STAGES: GlobeStageConfig[] = [
  {
    id: 0,
    label: '劫起·红雾漫溢',
    volTag: '序章 / 卷一《入世》',
    mistLevel: 0.95,
    polesProgress: 0.0,
    shengProgress: 0.0,
    scrollMorph: 0.0,
    desc: '灵气枯竭、仙界碎裂，两千年前百仙构筑的地狱濒临满溢，黑红恶念海潮吞没凡间都市，唯泰山红伞庇护一隅。'
  },
  {
    id: 1,
    label: '立柱·擎四极',
    volTag: '卷二《擎四极》',
    mistLevel: 0.65,
    polesProgress: 1.0,
    shengProgress: 0.0,
    scrollMorph: 0.0,
    desc: '钉定南北自转双极与东西三轴赤道重力长轴（165.07°E / 14.93°W），八条正交测地龙骨张开正八面体天幕，撑高地狱叠层。'
  },
  {
    id: 2,
    label: '周天·五行定天',
    volTag: '卷三《五行定天》',
    mistLevel: 0.32,
    polesProgress: 1.0,
    shengProgress: 1.0,
    scrollMorph: 0.0,
    desc: '以中国泰山为阵眼，贯通乌尤尼银镜、马里亚纳归墟、屋久岛神木、尔塔阿雷地幔真火，顺生化怨、逆克镇暴。'
  },
  {
    id: 3,
    label: '入画·群仙救世图',
    volTag: '卷四《群仙救世图》',
    mistLevel: 0.16,
    polesProgress: 1.0,
    shengProgress: 1.0,
    scrollMorph: 0.42,
    desc: '拾遗全球干涸仙界碎域小水洼，引百位坐化古仙护世善念入驻九宫枢纽，半幅青绿泥金长卷自天幕浮现。'
  },
  {
    id: 4,
    label: '终局·末笔落画卷成',
    volTag: '卷五《末笔落》· 卷六《画卷成》',
    mistLevel: 0.0,
    polesProgress: 1.0,
    shengProgress: 1.0,
    scrollMorph: 1.0,
    desc: '世间最后一仙晏辰于泰山极顶执红伞化末笔朱砂落下，漫天血雾洗净成温柔落霞，山河彻底化入自持轮回的青绿金线画卷。'
  }
];

interface PlanetaryArrayGlobeProps {
  nodes: ArrayNodeData[];
  selectedNodeId: string;
  onSelectNode: (id: string) => void;
  stageIndex: number;
  onChangeStage: (idx: number) => void;
  umbrellaReversed: boolean;
  onToggleUmbrellaReverse: () => void;
  useBalancedWater: boolean;
  onToggleBalancedWater: () => void;
}

// Labels are updated directly via DOM refs in requestAnimationFrame for zero React re-render overhead

const EARTH_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vNormalModel;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vNormalModel = normalize(position);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

// Implements 3D fBm + Domain Warping (The Book of Shaders Ch.13) + Qinglv-Gold Scroll Morph
const EARTH_FRAGMENT_SHADER = `
  uniform sampler2D uEarthMap;
  uniform float uTime;
  uniform float uMistLevel;
  uniform float uScrollMorph;
  uniform vec3 uTaiShanDir;

  varying vec2 vUv;
  varying vec3 vNormalModel;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;

  float hash31(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3D(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 4; i++) {
      v += a * noise3D(p);
      p = p * 2.04 + vec3(1.7, 9.2, 3.4);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec4 geo = texture2D(uEarthMap, vUv);
    float land = smoothstep(0.18, 0.55, geo.r);
    float coast = smoothstep(0.08, 0.36, geo.r) * (1.0 - smoothstep(0.45, 0.78, geo.r));
    float ridge = geo.g;
    float gridAndTrench = geo.b;

    // Directional celestial key light
    vec3 lightDir = normalize(vec3(0.55, 0.45, 0.7));
    float diff = clamp(dot(vNormalWorld, lightDir) * 0.5 + 0.5, 0.0, 1.0);
    float fresnel = pow(1.0 - clamp(dot(vNormalWorld, vViewDir), 0.0, 1.0), 2.8);

    // 1. Dark Geomantic Reality Palette
    vec3 oceanDark = mix(vec3(0.025, 0.045, 0.085), vec3(0.055, 0.11, 0.18), diff * 0.75);
    oceanDark += vec3(0.05, 0.22, 0.36) * smoothstep(0.55, 1.0, gridAndTrench) * 0.55;
    oceanDark += vec3(0.16, 0.13, 0.07) * (gridAndTrench * 0.35);

    vec3 landDark = mix(vec3(0.08, 0.075, 0.09), vec3(0.18, 0.15, 0.13), diff);
    landDark += vec3(0.42, 0.31, 0.14) * ridge * 0.65;
    vec3 baseReality = mix(oceanDark, landDark, land);
    baseReality += vec3(0.85, 0.67, 0.32) * coast * 0.72;

    // 2. Domain-Warped Black-Red Karma Mist (滔天黑红恶念海潮)
    vec3 p = vNormalModel * 3.1;
    vec3 q = vec3(
      fbm(p + vec3(0.0, uTime * 0.09, 0.0)),
      fbm(p + vec3(5.2, -uTime * 0.07, 1.3)),
      fbm(p + vec3(2.1, 1.7, uTime * 0.08))
    );
    float warpedMist = fbm(p + 2.4 * q + vec3(uTime * 0.05));
    // Mist concentrates heavily over human continents and mid-latitudes (less at empty poles)
    float humanLatMask = smoothstep(0.95, 0.35, abs(vNormalModel.y));
    float mistMask = smoothstep(0.38, 0.78, warpedMist * (0.65 + 0.55 * land) * (0.45 + 0.55 * humanLatMask));
    // Tai Shan Red Umbrella sanctuary halo keeps immediate eye clear
    float distFromTaiShan = acos(clamp(dot(normalize(vNormalModel), normalize(uTaiShanDir)), -1.0, 1.0));
    float umbrellaSanctuary = smoothstep(0.06, 0.22, distFromTaiShan);

    float activeMist = mistMask * uMistLevel * umbrellaSanctuary;
    vec3 crimsonCloud = mix(vec3(0.09, 0.01, 0.02), vec3(0.76, 0.11, 0.14), smoothstep(0.35, 0.85, warpedMist));
    // Writhing eerie veins inside red mist
    float ridgeVein = pow(1.0 - abs(warpedMist * 2.0 - 1.0), 4.0);
    crimsonCloud += vec3(0.95, 0.25, 0.18) * ridgeVein * 0.38;

    vec3 realityFinal = mix(baseReality, crimsonCloud, clamp(activeMist * 0.92, 0.0, 0.95));
    realityFinal += vec3(0.65, 0.12, 0.15) * fresnel * uMistLevel * 0.55;

    // 3. Classical Qinglv Mineral & Gold-Line Scroll Painting State (《群仙救世图·末笔落画卷成》)
    // Radial sweep wave starting from Mount Tai Eye across the entire planet (0..PI)
    float sweepFront = uScrollMorph * 3.55; // exceeds PI=3.1416 at morph=1.0
    float scrollMask = 1.0 - smoothstep(sweepFront - 0.35, sweepFront + 0.05, distFromTaiShan);
    if (uScrollMorph <= 0.001) scrollMask = 0.0;
    if (uScrollMorph >= 0.999) scrollMask = 1.0;
    float brushEdge = smoothstep(sweepFront - 0.32, sweepFront - 0.12, distFromTaiShan) *
                      (1.0 - smoothstep(sweepFront - 0.12, sweepFront + 0.06, distFromTaiShan)) *
                      step(0.01, uScrollMorph) * step(uScrollMorph, 0.99);

    float paperGrain = fbm(vNormalModel * 18.0) * 0.08;
    // Silk-celadon ocean + mineral malachite/azurite continents + mud-gold ink outlines + Luoxia rosy dusk glow
    vec3 scrollOcean = mix(vec3(0.11, 0.20, 0.23), vec3(0.18, 0.31, 0.33), diff) + paperGrain;
    scrollOcean += vec3(0.78, 0.64, 0.36) * (gridAndTrench * 0.28);

    vec3 scrollLand = mix(vec3(0.17, 0.39, 0.34), vec3(0.32, 0.58, 0.47), diff * 0.85 + ridge * 0.25) + paperGrain;
    scrollLand = mix(scrollLand, vec3(0.76, 0.56, 0.28), ridge * 0.55); // Mineral ochre mountain peaks
    vec3 scrollFinal = mix(scrollOcean, scrollLand, land);
    // Mud-gold contour lines (泥金勾山海)
    scrollFinal += vec3(0.96, 0.79, 0.42) * coast * 1.15;
    // Gentle Luoxia rosy sunset clouds (血雾化落霞)
    float luoxiaCloud = smoothstep(0.52, 0.85, warpedMist);
    scrollFinal = mix(scrollFinal, vec3(0.92, 0.52, 0.38), luoxiaCloud * 0.26);
    scrollFinal += vec3(0.95, 0.72, 0.45) * fresnel * 0.42;

    vec3 col = mix(realityFinal, scrollFinal, scrollMask);
    // Cinnabar & gold final brush wave ring (末笔朱砂金锋)
    col += mix(vec3(0.88, 0.20, 0.18), vec3(0.98, 0.82, 0.44), 0.55) * brushEdge * 1.25;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const ATMO_VERTEX_SHADER = `
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const ATMO_FRAGMENT_SHADER = `
  uniform float uMistLevel;
  uniform float uScrollMorph;
  uniform float uPolesProgress;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  void main() {
    float rim = pow(clamp(0.72 - dot(-vNormalWorld, vViewDir), 0.0, 1.0), 2.6);
    vec3 redHalo = vec3(0.78, 0.12, 0.15);
    vec3 cyanGoldHalo = vec3(0.28, 0.75, 0.82);
    vec3 luoxiaHalo = vec3(0.94, 0.65, 0.38);

    vec3 c = mix(cyanGoldHalo, redHalo, uMistLevel);
    c = mix(c, cyanGoldHalo, uPolesProgress * 0.35 * (1.0 - uMistLevel));
    c = mix(c, luoxiaHalo, uScrollMorph);

    gl_FragColor = vec4(c, rim * 0.68);
  }
`;

// Eight-Trigrams Red Umbrella Astral Canopy Shader above Mount Tai
const UMBRELLA_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const UMBRELLA_FRAGMENT_SHADER = `
  uniform float uAngle;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float a = atan(p.y, p.x) + uAngle;
    // 16 umbrella bamboo ribs
    float ribs = smoothstep(0.92, 1.0, abs(cos(a * 8.0)));
    // Crimson oil-paper canopy gradient
    vec3 col = mix(vec3(0.78, 0.14, 0.16), vec3(0.46, 0.06, 0.08), r * 0.85);
    col = mix(col, vec3(0.95, 0.76, 0.38), ribs * 0.45);

    // Three concentric Bagua trigram bar rings (r between 0.42 and 0.74)
    float sector = floor(mod((a + 3.14159265) / (6.2831853 / 8.0), 8.0));
    float sectorLocal = fract((a + 3.14159265) / (6.2831853 / 8.0));
    float inSectorAngle = step(0.14, sectorLocal) * step(sectorLocal, 0.86);
    float centerGap = step(0.44, sectorLocal) * step(sectorLocal, 0.56);

    // 3 rings for inner/mid/outer yao lines
    float yao1 = step(0.44, r) * step(r, 0.50);
    float yao2 = step(0.55, r) * step(r, 0.61);
    float yao3 = step(0.66, r) * step(r, 0.72);

    // Binary encoding of Early Heaven Bagua (乾7, 兑6, 离5, 震1, 巽3, 坎2, 艮4, 坤0)
    float b1 = mod(sector, 2.0);
    float b2 = mod(floor(sector / 2.0), 2.0);
    float b3 = mod(floor(sector / 4.0), 2.0);

    float bar1 = yao1 * inSectorAngle * (1.0 - (1.0 - b1) * centerGap);
    float bar2 = yao2 * inSectorAngle * (1.0 - (1.0 - b2) * centerGap);
    float bar3 = yao3 * inSectorAngle * (1.0 - (1.0 - b3) * centerGap);
    float baguaInk = clamp(bar1 + bar2 + bar3, 0.0, 1.0);

    // Dark ink Bagua that blurs toward a black-gold ring, matching prologue!
    col = mix(col, vec3(0.06, 0.05, 0.06), baguaInk * 0.9);

    // Golden rim & finial
    float outerRim = smoothstep(0.93, 0.98, r);
    float innerHub = 1.0 - smoothstep(0.08, 0.15, r);
    col = mix(col, vec3(0.96, 0.79, 0.42), clamp(outerRim + innerHub, 0.0, 1.0));

    float alpha = (1.0 - smoothstep(0.96, 1.0, r)) * 0.92;
    gl_FragColor = vec4(col, alpha);
  }
`;

export const PlanetaryArrayGlobe: React.FC<PlanetaryArrayGlobeProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
  stageIndex,
  onChangeStage,
  umbrellaReversed,
  onToggleUmbrellaReverse,
  useBalancedWater,
  onToggleBalancedWater
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelElsRef = useRef<Record<string, HTMLButtonElement | null>>({});
  const [autoTour, setAutoTour] = useState<boolean>(false);
  const [showKeStar, setShowKeStar] = useState<boolean>(false);

  // Refs synced into render loop without recreating WebGL context
  const stateRef = useRef({
    nodes,
    selectedNodeId,
    stageIndex,
    umbrellaReversed,
    showKeStar,
    autoTour,
    // Camera spherical coordinates around origin (yaw/lon, pitch/lat, distance)
    camLon: 117.1,
    camLat: 26.0,
    camDist: 3.05,
    targetLon: 117.1,
    targetLat: 26.0,
    targetDist: 3.05,
    flightProgress: 1.0,
    flightStartLon: 117.1,
    flightStartLat: 26.0,
    flightStartDist: 3.05,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    // Animated shader uniforms
    currMist: ARRAY_STAGES[stageIndex].mistLevel,
    currPoles: ARRAY_STAGES[stageIndex].polesProgress,
    currSheng: ARRAY_STAGES[stageIndex].shengProgress,
    currScroll: ARRAY_STAGES[stageIndex].scrollMorph,
    umbrellaAngle: 0
  });

  stateRef.current.nodes = nodes;
  stateRef.current.selectedNodeId = selectedNodeId;
  stateRef.current.stageIndex = stageIndex;
  stateRef.current.umbrellaReversed = umbrellaReversed;
  stateRef.current.showKeStar = showKeStar || umbrellaReversed;
  stateRef.current.autoTour = autoTour;

  // Trigger smooth spherical arc camera flight with Z-depth breathing (Table-VideoSOP spatial arc rule)
  useEffect(() => {
    const targetNode = nodes.find((n) => n.id === selectedNodeId);
    if (!targetNode) return;
    const s = stateRef.current;
    s.flightStartLon = s.camLon;
    s.flightStartLat = s.camLat;
    s.flightStartDist = s.camDist;

    // Normalize shortest angular delta in longitude so we never spin the wrong way around 360°
    let dLon = ((targetNode.lon - s.camLon + 540) % 360) - 180;
    // For North/South pole (lat ±90), keep current longitude to avoid gimbal whip
    if (Math.abs(targetNode.lat) > 88) {
      dLon = 0;
    }
    s.targetLon = s.camLon + dLon;
    s.targetLat = Math.max(-82, Math.min(82, targetNode.lat));
    s.targetDist = targetNode.id === 'earth_taishan' ? 2.85 : 2.95;
    s.flightProgress = 0.0;
  }, [selectedNodeId, nodes]);

  // Auto-tour progression across stages if toggled
  useEffect(() => {
    if (!autoTour) return;
    const timer = window.setInterval(() => {
      onChangeStage((stageIndex + 1) % ARRAY_STAGES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [autoTour, stageIndex, onChangeStage]);

  // Rebuild dynamic arc lines whenever nodes list changes (e.g. Scheme A Mariana vs Scheme B Point Nemo)
  const arcsGroupRef = useRef<THREE.Group | null>(null);
  const markersGroupRef = useRef<THREE.Group | null>(null);
  const pulseParticlesRef = useRef<
    { mesh: THREE.Mesh; pts: [number, number, number][]; speed: number; offset: number; kind: 'pole' | 'sheng' | 'ke' }[]
  >([]);

  const rebuildNodesAndArcs = (
    currentNodes: ArrayNodeData[],
    arcsGroup: THREE.Group,
    markersGroup: THREE.Group
  ) => {
    // Dispose old children cleanly
    const clearGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        const obj = grp.children.pop()!;
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      }
    };
    clearGroup(arcsGroup);
    clearGroup(markersGroup);
    pulseParticlesRef.current = [];

    const R = 1.0;
    const byType = (t: string) => currentNodes.find((n) => n.elementType === t || n.id === t);

    const nTaiShan = currentNodes.find((n) => n.elementType === 'earth')!;
    const nMetal = currentNodes.find((n) => n.elementType === 'metal')!;
    const nWater = currentNodes.find((n) => n.elementType === 'water')!;
    const nWood = currentNodes.find((n) => n.elementType === 'wood')!;
    const nFire = currentNodes.find((n) => n.elementType === 'fire')!;

    const pN = byType('pole_north')!;
    const pS = byType('pole_south')!;
    const pE = byType('pole_east')!;
    const pW = byType('pole_west')!;

    // Helper to build a smooth TubeGeometry arc supporting progressive drawRange growth
    const addArcTube = (
      a: ArrayNodeData,
      b: ArrayNodeData,
      colorHex: string,
      tubeRadius: number,
      archLift: number,
      kind: 'pole' | 'sheng' | 'ke',
      addPulses = true
    ) => {
      const pts = sampleGreatCircleArc(a, b, R, 72, archLift);
      const vecs = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
      const curve = new THREE.CatmullRomCurve3(vecs);
      const geom = new THREE.TubeGeometry(curve, 72, tubeRadius, 6, false);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(colorHex),
        transparent: true,
        opacity: kind === 'pole' ? 0.65 : kind === 'sheng' ? 0.88 : 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.userData = { kind, maxDrawCount: geom.index ? geom.index.count : 72 * 6 * 6 };
      arcsGroup.add(mesh);

      if (addPulses) {
        const pGeom = new THREE.SphereGeometry(tubeRadius * 2.5, 8, 8);
        const pMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(kind === 'ke' ? '#ff5f56' : '#fff3c4'),
          transparent: true,
          opacity: 0.95,
          blending: THREE.AdditiveBlending
        });
        for (let k = 0; k < 2; k++) {
          const pMesh = new THREE.Mesh(pGeom, pMat);
          arcsGroup.add(pMesh);
          pulseParticlesRef.current.push({
            mesh: pMesh,
            pts,
            speed: kind === 'pole' ? 0.22 : 0.28,
            offset: k * 0.5,
            kind
          });
        }
      }
    };

    // 1. Four Poles Octahedron Spatial Dragon-Bone (8 orthogonal 90° edges)
    const eqMid1: ArrayNodeData = { ...pE, lat: 0, lon: 75.07 };   // Equatorial minor axis East (Indian Ocean 75.07°E!)
    const eqMid2: ArrayNodeData = { ...pW, lat: 0, lon: -104.93 }; // Equatorial minor axis West (East Pacific 104.93°W!)
    addArcTube(pN, pE, '#67e8f9', 0.0045, 0.018, 'pole', true);
    addArcTube(pE, pS, '#67e8f9', 0.0045, 0.018, 'pole', false);
    addArcTube(pS, pW, '#67e8f9', 0.0045, 0.018, 'pole', true);
    addArcTube(pW, pN, '#67e8f9', 0.0045, 0.018, 'pole', false);
    addArcTube(pE, eqMid1, '#fcd34d', 0.0042, 0.014, 'pole', true);
    addArcTube(eqMid1, pW, '#c084fc', 0.0042, 0.014, 'pole', false);
    addArcTube(pW, eqMid2, '#c084fc', 0.0042, 0.014, 'pole', true);
    addArcTube(eqMid2, pE, '#fcd34d', 0.0042, 0.014, 'pole', false);

    // 2. Five Elements Sheng Cycle (顺转相生周天: 土→金→水→木→火→土)
    const shengChain: [ArrayNodeData, ArrayNodeData, string][] = [
      [nTaiShan, nMetal, '#f0d28a'], // 土生金
      [nMetal, nWater, '#7dd3fc'],   // 金生水
      [nWater, nWood, '#34d399'],    // 水生木
      [nWood, nFire, '#fb923c'],     // 木生火
      [nFire, nTaiShan, '#f59e0b']   // 火生土
    ];
    for (const [a, b, col] of shengChain) {
      addArcTube(a, b, col, 0.0068, 0.045, 'sheng', true);
    }

    // 3. Five Elements Ke Pentagram (逆转相克五芒星: 土克水→水克火→火克金→金克木→木克土)
    const keChain: [ArrayNodeData, ArrayNodeData][] = [
      [nTaiShan, nWater],
      [nWater, nFire],
      [nFire, nMetal],
      [nMetal, nWood],
      [nWood, nTaiShan]
    ];
    for (const [a, b] of keChain) {
      addArcTube(a, b, '#ef4444', 0.0052, 0.068, 'ke', true);
    }

    // 4. Node Pillars & Halo Rings on Globe Surface
    for (const node of currentNodes) {
      const [x, y, z] = latLonToVec3(node.lat, node.lon, R);
      const normal = new THREE.Vector3(x, y, z).normalize();

      const nodeGrp = new THREE.Group();
      nodeGrp.position.set(x, y, z);
      nodeGrp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      nodeGrp.userData = { nodeId: node.id };

      const isEye = node.id === 'earth_taishan';
      const pillarH = isEye ? 0.13 : node.category === 'element' ? 0.085 : 0.075;
      const pillarGeom =
        node.category === 'pole'
          ? new THREE.OctahedronGeometry(0.024, 0)
          : new THREE.CylinderGeometry(0.007, 0.016, pillarH, 8);
      const pillarMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(node.colorHex)
      });
      const pillarMesh = new THREE.Mesh(pillarGeom, pillarMat);
      pillarMesh.position.y = pillarH * 0.5;
      pillarMesh.userData = { nodeId: node.id };
      nodeGrp.add(pillarMesh);

      // Base ring tangential to Earth surface
      const ringGeom = new THREE.RingGeometry(isEye ? 0.032 : 0.022, isEye ? 0.052 : 0.034, 28);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(node.colorHex),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.005;
      ringMesh.userData = { nodeId: node.id, isHaloRing: true };
      nodeGrp.add(ringMesh);

      markersGroup.add(nodeGrp);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Subtle cosmic starfield
    const starCount = 900;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 14 + Math.random() * 18;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe6d5b8,
      size: 0.06,
      transparent: true,
      opacity: 0.55
    });
    scene.add(new THREE.Points(starGeom, starMat));

    // Earth Core Mesh with Custom GLSL Shader
    const earthTex = getProceduralEarthTexture();
    const taiShanVec = latLonToVec3(36.2558, 117.1075, 1);
    const earthUniforms = {
      uEarthMap: { value: earthTex },
      uTime: { value: 0 },
      uMistLevel: { value: stateRef.current.currMist },
      uScrollMorph: { value: stateRef.current.currScroll },
      uTaiShanDir: { value: new THREE.Vector3(taiShanVec[0], taiShanVec[1], taiShanVec[2]) }
    };
    const earthMat = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
      uniforms: earthUniforms
    });
    const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(1.0, 96, 64), earthMat);
    scene.add(earthMesh);

    // Outer Atmosphere Halo
    const atmoUniforms = {
      uMistLevel: { value: stateRef.current.currMist },
      uScrollMorph: { value: stateRef.current.currScroll },
      uPolesProgress: { value: stateRef.current.currPoles }
    };
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: ATMO_VERTEX_SHADER,
      fragmentShader: ATMO_FRAGMENT_SHADER,
      uniforms: atmoUniforms,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(1.13, 64, 48), atmoMat);
    scene.add(atmoMesh);

    // Floating Eight-Trigrams Red Umbrella Astral Canopy above Mount Tai Eye!
    const umbrellaUniforms = {
      uAngle: { value: 0 }
    };
    const umbrellaMat = new THREE.ShaderMaterial({
      vertexShader: UMBRELLA_VERTEX_SHADER,
      fragmentShader: UMBRELLA_FRAGMENT_SHADER,
      uniforms: umbrellaUniforms,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false
    });
    const umbrellaCanopy = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), umbrellaMat);
    const tsNormal = new THREE.Vector3(taiShanVec[0], taiShanVec[1], taiShanVec[2]).normalize();
    umbrellaCanopy.position.copy(tsNormal.clone().multiplyScalar(1.135));
    umbrellaCanopy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tsNormal);
    scene.add(umbrellaCanopy);

    // Groups for dynamic arcs and markers
    const arcsGroup = new THREE.Group();
    const markersGroup = new THREE.Group();
    scene.add(arcsGroup);
    scene.add(markersGroup);
    arcsGroupRef.current = arcsGroup;
    markersGroupRef.current = markersGroup;

    rebuildNodesAndArcs(stateRef.current.nodes, arcsGroup, markersGroup);

    // Pointer interaction: Orbit drag, wheel zoom, and click raycasting on nodes
    const raycaster = new THREE.Raycaster();
    const pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastPointerX = e.clientX;
      stateRef.current.lastPointerY = e.clientY;
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
      stateRef.current.flightProgress = 1.0; // hand over control immediately
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.isDragging) return;
      const dx = e.clientX - stateRef.current.lastPointerX;
      const dy = e.clientY - stateRef.current.lastPointerY;
      stateRef.current.lastPointerX = e.clientX;
      stateRef.current.lastPointerY = e.clientY;

      stateRef.current.camLon -= dx * 0.32;
      stateRef.current.camLat = Math.max(-84, Math.min(84, stateRef.current.camLat + dy * 0.28));
    };

    const onPointerUp = (e: PointerEvent) => {
      stateRef.current.isDragging = false;
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(ndc, camera);
        const hits = raycaster.intersectObjects(markersGroup.children, true);
        if (hits.length > 0) {
          const hitId = hits[0].object.userData?.nodeId || hits[0].object.parent?.userData?.nodeId;
          if (hitId) onSelectNode(hitId);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stateRef.current.flightProgress = 1.0;
      stateRef.current.camDist = Math.max(2.05, Math.min(4.4, stateRef.current.camDist + e.deltaY * 0.0016));
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();
    let frameCounter = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const s = stateRef.current;

      // Smoothly interpolate stage parameters
      const targetStage = ARRAY_STAGES[s.stageIndex];
      const lerpFactor = 1 - Math.exp(-dt * 3.2);
      s.currMist += (targetStage.mistLevel - s.currMist) * lerpFactor;
      s.currPoles += (targetStage.polesProgress - s.currPoles) * lerpFactor;
      s.currSheng += (targetStage.shengProgress - s.currSheng) * lerpFactor;
      s.currScroll += (targetStage.scrollMorph - s.currScroll) * lerpFactor;

      earthUniforms.uTime.value = elapsed;
      earthUniforms.uMistLevel.value = s.currMist;
      earthUniforms.uScrollMorph.value = s.currScroll;

      atmoUniforms.uMistLevel.value = s.currMist;
      atmoUniforms.uScrollMorph.value = s.currScroll;
      atmoUniforms.uPolesProgress.value = s.currPoles;

      // Spin Eight-Trigrams Red Umbrella (forward in Sheng, reverse & faster in Ke!)
      const spinDir = s.umbrellaReversed ? -1 : 1;
      const spinSpeed = s.umbrellaReversed ? 3.8 : 1.35;
      s.umbrellaAngle += dt * spinSpeed * spinDir;
      umbrellaUniforms.uAngle.value = s.umbrellaAngle;
      const pulseScale = 1 + 0.06 * Math.sin(elapsed * 2.8);
      umbrellaCanopy.scale.set(pulseScale, pulseScale, 1);

      // Update camera spherical flight or gentle ambient drift
      if (s.flightProgress < 1.0) {
        s.flightProgress = Math.min(1.0, s.flightProgress + dt * 1.15);
        // Cubic ease-in-out
        const t = s.flightProgress;
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        s.camLon = s.flightStartLon + (s.targetLon - s.flightStartLon) * ease;
        s.camLat = s.flightStartLat + (s.targetLat - s.flightStartLat) * ease;
        // Real Z-arc pull-back mid-flight then settle (Table-VideoSOP spatial arc principle)
        const arcPullBack = 0.42 * Math.sin(Math.PI * ease);
        s.camDist = s.flightStartDist + (s.targetDist - s.flightStartDist) * ease + arcPullBack;
      } else if (!s.isDragging && s.autoTour) {
        s.camLon += dt * 9.5;
      }

      const [cx, cy, cz] = latLonToVec3(s.camLat, s.camLon, s.camDist);
      camera.position.set(cx, cy, cz);
      camera.lookAt(0, 0, 0);

      // Update progressive drawRange growth on geodesic tubes (no sudden opacity pop-in!)
      for (const child of arcsGroup.children) {
        const mesh = child as THREE.Mesh;
        const kind = mesh.userData?.kind as 'pole' | 'sheng' | 'ke' | undefined;
        if (!kind) continue;
        const maxCount = mesh.userData.maxDrawCount as number;
        let prog = 0;
        if (kind === 'pole') prog = s.currPoles;
        else if (kind === 'sheng') prog = s.currSheng;
        else if (kind === 'ke') prog = s.showKeStar && s.currSheng > 0.15 ? 1.0 : 0.0;

        mesh.geometry.setDrawRange(0, Math.floor(maxCount * Math.max(0, Math.min(1, prog))));
        mesh.visible = prog > 0.01;
      }

      // Update traveling energy pulses along active arcs
      for (const p of pulseParticlesRef.current) {
        let active = false;
        if (p.kind === 'pole' && s.currPoles > 0.65) active = true;
        if (p.kind === 'sheng' && s.currSheng > 0.65) active = true;
        if (p.kind === 'ke' && s.showKeStar && s.currSheng > 0.4) active = true;

        p.mesh.visible = active;
        if (!active) continue;

        const dirFlow = s.umbrellaReversed && p.kind !== 'pole' ? -1 : 1;
        const rawT = (elapsed * p.speed * dirFlow + p.offset) % 1;
        const t = rawT < 0 ? rawT + 1 : rawT;
        const idx = Math.min(p.pts.length - 1, Math.floor(t * (p.pts.length - 1)));
        const pt = p.pts[idx];
        p.mesh.position.set(pt[0], pt[1], pt[2]);
      }

      // Pulse selected marker halo ring
      for (const grp of markersGroup.children) {
        const isSel = grp.userData?.nodeId === s.selectedNodeId;
        const scale = isSel ? 1.32 + 0.18 * Math.sin(elapsed * 4.5) : 1.0;
        grp.scale.setScalar(scale);
      }

      renderer.render(scene, camera);

      // Update 2D projected overlay labels directly via DOM style (zero React re-renders!)
      frameCounter++;
      if (frameCounter % 2 === 0 && container) {
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 540;
        const camDir = camera.position.clone().normalize();
        for (const n of s.nodes) {
          const el = labelElsRef.current[n.id];
          if (!el) continue;
          const [nx, ny, nz] = latLonToVec3(n.lat, n.lon, 1.06);
          const worldVec = new THREE.Vector3(nx, ny, nz);
          const dotFront = worldVec.clone().normalize().dot(camDir);
          if (dotFront <= 0.16) {
            el.style.display = 'none';
          } else {
            const projected = worldVec.project(camera);
            const sx = Math.round((projected.x * 0.5 + 0.5) * w);
            const sy = Math.round((-projected.y * 0.5 + 0.5) * h - 16);
            el.style.display = 'block';
            el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
          }
        }
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  // Re-sync 3D arcs & markers when scheme A/B switches nodes
  useEffect(() => {
    if (arcsGroupRef.current && markersGroupRef.current) {
      rebuildNodesAndArcs(nodes, arcsGroupRef.current, markersGroupRef.current);
    }
  }, [nodes]);

  const currentStage = ARRAY_STAGES[stageIndex];

  return (
    <div className="relative flex flex-col rounded-2xl card-lacquer overflow-hidden">
      {/* Top Telemetry & Mode Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#d4a853]/20 bg-[#0d0b11]/90">
        <div className="flex items-center gap-2.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#e6b450] shadow-[0_0_10px_#e6b450]" />
          <span className="font-serif-cn text-sm sm:text-base font-semibold tracking-wider text-[#f5e3be]">
            九宫浑天·四极五行三维阵盘
          </span>
          <span className="hidden md:inline-block text-xs px-2 py-0.5 rounded seal-stamp font-mono-tech">
            WebGL GLSL 实时推演
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleUmbrellaReverse}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
              umbrellaReversed
                ? 'bg-[#9e1f24]/35 border-[#f26d68] text-[#ffd4d1] shadow-[0_0_14px_rgba(201,59,54,0.45)]'
                : 'bg-[#1a1622] border-[#d4a853]/30 text-[#decba6] hover:border-[#d4a853]/70'
            }`}
          >
            {umbrellaReversed ? '☯ 红伞逆转：五行相克镇暴' : '☂ 红伞顺转：五行相生化怨'}
          </button>

          <button
            type="button"
            onClick={() => setShowKeStar((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
              showKeStar || umbrellaReversed
                ? 'bg-[#c93b36]/25 border-[#e86f68]/60 text-[#f9c6c3]'
                : 'bg-[#1a1622] border-[#d4a853]/25 text-[#bfb199] hover:border-[#d4a853]/60'
            }`}
          >
            五芒相克弦
          </button>

          <button
            type="button"
            onClick={onToggleBalancedWater}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
              useBalancedWater
                ? 'bg-[#0ea5e9]/25 border-[#38bdf8] text-[#bae6fd]'
                : 'bg-[#1a1622] border-[#d4a853]/25 text-[#bfb199] hover:border-[#38bdf8]/60'
            }`}
            title="对比水行主推案（马里亚纳归墟）与球面质心零偏替补案（南太平洋尼莫点）"
          >
            {useBalancedWater ? '水枢：尼莫点(球心零偏案)' : '水枢：马里亚纳(归墟极值案)'}
          </button>

          <button
            type="button"
            onClick={() => setAutoTour((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer border ${
              autoTour
                ? 'bg-[#d4a853]/25 border-[#e6b450] text-[#fff0ca]'
                : 'bg-[#1a1622] border-[#d4a853]/25 text-[#bfb199] hover:border-[#d4a853]/60'
            }`}
          >
            {autoTour ? '⏸ 暂停巡天' : '▶ 自动巡天演武'}
          </button>
        </div>
      </div>

      {/* Main 3D Globe Viewport */}
      <div className="relative w-full h-[420px] sm:h-[510px] lg:h-[560px] select-none overflow-hidden bg-[#07060a]">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Projected Crisp Chinese Labels */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {nodes.map((lb) => {
            const isSelected = lb.id === selectedNodeId;
            const isEye = lb.id === 'earth_taishan';
            return (
              <button
                key={lb.id}
                ref={(el) => {
                  labelElsRef.current[lb.id] = el;
                }}
                type="button"
                onClick={() => onSelectNode(lb.id)}
                style={{ display: 'none', left: 0, top: 0 }}
                className={`pointer-events-auto absolute px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer backdrop-blur-sm border ${
                  isSelected
                    ? 'bg-[#1f1712]/95 text-[#fff4d6] border-[#f0c978] shadow-[0_0_15px_rgba(230,180,80,0.5)] z-20'
                    : isEye
                    ? 'bg-[#2a1815]/88 text-[#fbd88a] border-[#e6b450]/75 z-10'
                    : 'bg-[#0e0c14]/80 text-[#dfd4c1] border-white/15 hover:border-[#d4a853]/70'
                }`}
              >
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle"
                  style={{ backgroundColor: lb.colorHex }}
                />
                {lb.shortName}
              </button>
            );
          })}
        </div>

        {/* Bottom-left Legend Overlay */}
        <div className="pointer-events-none absolute left-3 bottom-3 flex flex-col gap-1.5 px-3 py-2 rounded-xl bg-[#0c0a10]/85 border border-[#d4a853]/20 backdrop-blur-md text-[11px] text-[#cfc3ae]">
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-[#67e8f9] inline-block" />
            <span>四极正八面体龙骨（两两正交 90°）</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-gradient-to-r from-[#e6b450] via-[#38bdf8] to-[#f97316] inline-block" />
            <span>五行相生炼化周天（土→金→水→木→火）</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-[#ef4444] inline-block" />
            <span>红伞阵枢 & 五芒相克锁暴弦</span>
          </div>
        </div>

        {/* Top-right Gesture Hint */}
        <div className="pointer-events-none absolute right-3 top-3 px-2.5 py-1 rounded-lg bg-[#0c0a10]/75 border border-white/10 text-[11px] text-[#a79b88]">
          拖拽旋转地球 · 滚轮缩放 · 点击阵基飞跃定位
        </div>
      </div>

      {/* Bottom 5-Stage Narrative Evolution Timeline (卷一 → 卷六) */}
      <div className="px-4 py-3.5 bg-[#0e0c13] border-t border-[#d4a853]/20">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono-tech uppercase tracking-wider text-[#d4a853]">
              大阵推演阶段 · {currentStage.volTag}
            </span>
          </div>
          <span className="text-xs text-[#b8ab96]">{currentStage.desc}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {ARRAY_STAGES.map((st, idx) => {
            const active = idx === stageIndex;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setAutoTour(false);
                  onChangeStage(idx);
                }}
                className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-[#2d1a18] to-[#191318] border-[#e6b450] text-[#fff1d0] shadow-[0_0_18px_rgba(212,168,83,0.22)]'
                    : 'bg-[#15121c]/80 border-white/10 text-[#b5a892] hover:border-[#d4a853]/45 hover:text-[#eadcc3]'
                }`}
              >
                <div className="text-[10px] font-mono-tech text-[#d4a853]/85 mb-0.5">
                  STAGE 0{idx + 1}
                </div>
                <div className="font-serif-cn text-xs sm:text-sm font-semibold truncate">
                  {st.label}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
