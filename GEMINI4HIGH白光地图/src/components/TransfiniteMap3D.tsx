import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { LANDMARKS, LandmarkNode, STRATA_CONFIG, StratumId } from '../data/whiteLightData';
import { soundEngine } from '../utils/soundEngine';

export interface ProjectedPin {
  id: string;
  x: number;
  y: number;
  visible: boolean;
  depth: number;
  landmark: LandmarkNode;
}

interface TransfiniteMap3DProps {
  selectedLandmark: LandmarkNode;
  onSelectLandmark: (landmark: LandmarkNode) => void;
  activeStratumFilter: StratumId | 'all';
  isExplodedView: boolean;
  isTourPlaying: boolean;
  isAutoRotate: boolean;
  showTrajectorySpline: boolean;
  cameraPresetTrigger: { preset: 'overview' | 'flipside' | 'mainside' | 'earth' | 'zenith'; seq: number } | null;
}

// Custom GLSL Vertex & Fragment Shader for The White Light Singularity (Ω = 0)
const WHITE_LIGHT_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform float uTime;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;
    float pulse = sin(uTime * 2.5 + pos.y * 3.0) * 0.045 + cos(uTime * 1.7 + pos.x * 3.0) * 0.035;
    pos += normal * pulse;
    vPosition = (modelViewMatrix * vec4(pos, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WHITE_LIGHT_FRAGMENT_SHADER = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  uniform float uTime;

  void main() {
    vec3 viewDir = normalize(-vPosition);
    float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 2.2);
    float bands = sin(vNormal.y * 18.0 - uTime * 3.0) * 0.5 + 0.5;
    vec3 coreColor = vec3(1.0, 0.99, 0.92);
    vec3 goldRim = vec3(1.0, 0.84, 0.35);
    vec3 cyanCaustic = vec3(0.55, 0.92, 1.0);
    vec3 col = mix(coreColor, goldRim, fresnel * 0.85);
    col = mix(col, cyanCaustic, pow(fresnel, 3.5) * bands * 0.6);
    gl_FragColor = vec4(col, 0.96);
  }
`;

// Custom GLSL Shader for Glass Ocean & Subterranean Torrent
const GLASS_OCEAN_VERTEX_SHADER = `
  varying vec2 vUv;
  varying float vElev;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 1.4 + uTime * 1.8) * cos(pos.y * 1.2 + uTime * 1.3) * 0.14;
    float w2 = sin(pos.x * 3.1 - uTime * 2.4) * 0.05;
    pos.z += w1 + w2;
    vElev = w1 + w2;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const GLASS_OCEAN_FRAGMENT_SHADER = `
  varying vec2 vUv;
  varying float vElev;
  uniform float uTime;

  void main() {
    vec3 deepGlass = vec3(0.03, 0.16, 0.26);
    vec3 crestCyan = vec3(0.35, 0.90, 0.98);
    float grid = abs(sin(vUv.x * 36.0 + uTime)) * abs(cos(vUv.y * 36.0 - uTime));
    float mask = smoothstep(-0.12, 0.16, vElev) + pow(grid, 7.0) * 0.38;
    vec3 color = mix(deepGlass, crestCyan, clamp(mask, 0.0, 1.0));
    gl_FragColor = vec4(color, 0.82);
  }
`;

// Ridge-FBM procedural height helper for Mount On Ziggurat
function mountOnHeight(x: number, z: number): number {
  const r = Math.sqrt(x * x + z * z);
  const maxR = 8.4;
  if (r > maxR) return 0;
  const norm = 1 - r / maxR;
  const rawSteps = norm * 7.0;
  const stepIndex = Math.floor(rawSteps);
  const stepFrac = rawSteps - stepIndex;
  // Stepped Ziggurat tiers (alternating meadows and sheer rock cliffs)
  const cliffProfile = stepIndex + Math.pow(stepFrac, 3.4);
  const ridge =
    Math.abs(Math.sin(x * 1.7 + z * 1.3) * Math.cos(x * 1.1 - z * 1.9)) * 0.48 +
    Math.abs(Math.sin(x * 3.5) * Math.sin(z * 3.5)) * 0.2;
  return cliffProfile * 1.18 + ridge * norm;
}

export const TransfiniteMap3D: React.FC<TransfiniteMap3DProps> = ({
  selectedLandmark,
  onSelectLandmark,
  activeStratumFilter,
  isExplodedView,
  isTourPlaying,
  isAutoRotate,
  showTrajectorySpline,
  cameraPresetTrigger,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [projectedPins, setProjectedPins] = useState<ProjectedPin[]>([]);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [cameraTelemetry, setCameraTelemetry] = useState({
    azimuth: '42.0°',
    elevation: '+18.4°',
    distance: '31.5 u',
    explodedFactor: '0%',
  });

  const stateRef = useRef({
    selectedLandmark,
    activeStratumFilter,
    isExplodedView,
    isTourPlaying,
    isAutoRotate,
    showTrajectorySpline,
    explodedLerp: 0,
    cameraPos: new THREE.Vector3(-18, 12, 26),
    cameraTarget: new THREE.Vector3(0, 1.5, 0),
    desiredCameraPos: new THREE.Vector3(-18, 12, 26),
    desiredCameraTarget: new THREE.Vector3(0, 1.5, 0),
    isDragging: false,
    isPanning: false,
    lastMouse: { x: 0, y: 0 },
    spherical: new THREE.Spherical(32, Math.PI * 0.38, -0.55),
  });

  useEffect(() => {
    stateRef.current.selectedLandmark = selectedLandmark;
    stateRef.current.activeStratumFilter = activeStratumFilter;
    stateRef.current.isExplodedView = isExplodedView;
    stateRef.current.isTourPlaying = isTourPlaying;
    stateRef.current.isAutoRotate = isAutoRotate;
    stateRef.current.showTrajectorySpline = showTrajectorySpline;
  }, [
    selectedLandmark,
    activeStratumFilter,
    isExplodedView,
    isTourPlaying,
    isAutoRotate,
    showTrajectorySpline,
  ]);

  useEffect(() => {
    const lm = selectedLandmark;
    const baseCfg = STRATA_CONFIG[lm.stratum];
    const explodeOffset = isExplodedView ? baseCfg.explodedY - baseCfg.baseY : 0;

    const target = new THREE.Vector3(
      lm.position[0],
      lm.position[1] + explodeOffset,
      lm.position[2]
    );
    const camPos = new THREE.Vector3(
      lm.cameraOffset[0],
      lm.cameraOffset[1] + explodeOffset,
      lm.cameraOffset[2]
    );

    stateRef.current.desiredCameraTarget.copy(target);
    stateRef.current.desiredCameraPos.copy(camPos);

    const offset = camPos.clone().sub(target);
    stateRef.current.spherical.setFromVector3(offset);
  }, [selectedLandmark, isExplodedView]);

  useEffect(() => {
    if (!cameraPresetTrigger) return;
    const { preset } = cameraPresetTrigger;
    const exp = stateRef.current.isExplodedView ? 1.35 : 1.0;

    if (preset === 'overview') {
      stateRef.current.desiredCameraTarget.set(0, 1.5, 0);
      stateRef.current.desiredCameraPos.set(-23 * exp, 15 * exp, 30 * exp);
    } else if (preset === 'flipside') {
      stateRef.current.desiredCameraTarget.set(0, isExplodedView ? 9.5 : 6.0, 0);
      stateRef.current.desiredCameraPos.set(-14, isExplodedView ? 16 : 12.5, 18);
    } else if (preset === 'mainside') {
      stateRef.current.desiredCameraTarget.set(0, isExplodedView ? -8.5 : -3.5, -2.5);
      stateRef.current.desiredCameraPos.set(14, isExplodedView ? -2.0 : 2.5, -19);
    } else if (preset === 'earth') {
      stateRef.current.desiredCameraTarget.set(0, isExplodedView ? -22.0 : -12.5, 1.0);
      stateRef.current.desiredCameraPos.set(-14, isExplodedView ? -14.5 : -6.0, 19);
    } else if (preset === 'zenith') {
      stateRef.current.desiredCameraTarget.set(0, isExplodedView ? 26.0 : 17.5, 0);
      stateRef.current.desiredCameraPos.set(0, isExplodedView ? 31.0 : 22.5, 14);
    }

    const offset = stateRef.current.desiredCameraPos
      .clone()
      .sub(stateRef.current.desiredCameraTarget);
    stateRef.current.spherical.setFromVector3(offset);
  }, [cameraPresetTrigger, isExplodedView]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04060d');
    scene.fog = new THREE.FogExp2('#04060d', 0.01);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 280);
    camera.position.copy(stateRef.current.cameraPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // =========================================================================
    // LIGHTING SYSTEM
    // =========================================================================
    scene.add(new THREE.AmbientLight('#1e293b', 1.75));

    const zenithLight = new THREE.PointLight('#fef08a', 7.5, 75, 1.35);
    zenithLight.position.set(0, 19, 0);
    scene.add(zenithLight);

    const flipsideSunlessLight = new THREE.DirectionalLight('#6ee7b7', 2.4);
    flipsideSunlessLight.position.set(-15, 24, 15);
    scene.add(flipsideSunlessLight);

    const mainsideKilnLight = new THREE.PointLight('#f87171', 4.6, 52, 1.4);
    mainsideKilnLight.position.set(11, -2, -5);
    scene.add(mainsideKilnLight);

    const earthAstralLight = new THREE.PointLight('#38bdf8', 3.8, 48, 1.4);
    earthAstralLight.position.set(-4, -10, 6);
    scene.add(earthAstralLight);

    // =========================================================================
    // VERTICAL ASTROLABE PILLARS (Stereoscopic Depth Reference Columns)
    // =========================================================================
    const pillarAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    pillarAngles.forEach((ang) => {
      const px = Math.cos(ang) * 12.2;
      const pz = Math.sin(ang) * 12.2;
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 54, 8),
        new THREE.MeshBasicMaterial({
          color: '#fbbf24',
          transparent: true,
          opacity: 0.18,
        })
      );
      pillar.position.set(px, 2, pz);
      scene.add(pillar);
    });

    // =========================================================================
    // FOUR VERTICAL STRATA GROUPS
    // =========================================================================
    const strataGroups: Record<StratumId, THREE.Group> = {
      whitelight: new THREE.Group(),
      flipside: new THREE.Group(),
      mainside: new THREE.Group(),
      earth: new THREE.Group(),
    };

    Object.entries(strataGroups).forEach(([key, group]) => {
      const cfg = STRATA_CONFIG[key as StratumId];
      group.position.y = cfg.baseY;
      scene.add(group);
    });

    const createStratumBrassRing = (
      radius: number,
      colorHex: string,
      secondaryHex: string
    ) => {
      const ringGroup = new THREE.Group();

      // Solid Metallic Brass Rim Torus
      const rimTorus = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.09, 16, 128),
        new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: secondaryHex,
          emissiveIntensity: 0.35,
          metalness: 0.9,
          roughness: 0.2,
        })
      );
      rimTorus.rotation.x = Math.PI / 2;
      ringGroup.add(rimTorus);

      const outerTickGeo = new THREE.RingGeometry(radius + 0.3, radius + 0.42, 72);
      outerTickGeo.rotateX(-Math.PI / 2);
      const outerTickMat = new THREE.MeshBasicMaterial({
        color: secondaryHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.3,
        wireframe: true,
      });
      ringGroup.add(new THREE.Mesh(outerTickGeo, outerTickMat));

      const polarGrid = new THREE.PolarGridHelper(
        radius - 0.1,
        16,
        8,
        72,
        new THREE.Color(colorHex),
        new THREE.Color('#1e293b')
      );
      (polarGrid.material as THREE.Material).transparent = true;
      (polarGrid.material as THREE.Material).opacity = 0.2;
      ringGroup.add(polarGrid);

      return ringGroup;
    };

    // Helper to create 3D floating holographic stratum label plates in 3D space
    const createStratumElevationPlate = (
      title: string,
      subtitle: string,
      colorHex: string,
      radiusOffset: number
    ) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'rgba(4, 8, 20, 0.82)';
        ctx.strokeStyle = colorHex;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(6, 6, 500, 116, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = colorHex;
        ctx.font = 'bold 28px monospace';
        ctx.fillText(title, 26, 52);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '22px sans-serif';
        ctx.fillText(subtitle, 26, 94);
      }
      const tex = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(6.2, 1.55, 1);
      sprite.position.set(-radiusOffset, 1.35, 0);
      return sprite;
    };

    // =========================================================================
    // STRATUM IV: THE WHITE LIGHT SINGULARITY (Ω = 0) & COSMIC MANHOLE
    // =========================================================================
    const wlGroup = strataGroups.whitelight;
    wlGroup.add(createStratumBrassRing(8.5, '#fef08a', '#f59e0b'));
    wlGroup.add(
      createStratumElevationPlate(
        'STRATUM IV · Ω = 0',
        '绝对无穷白光奇点 · The White Light',
        '#fef08a',
        9.6
      )
    );

    const whiteLightUniforms = { uTime: { value: 0 } };
    const wlCoreMat = new THREE.ShaderMaterial({
      vertexShader: WHITE_LIGHT_VERTEX_SHADER,
      fragmentShader: WHITE_LIGHT_FRAGMENT_SHADER,
      uniforms: whiteLightUniforms,
      transparent: true,
    });
    const wlCoreMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 6), wlCoreMat);
    wlGroup.add(wlCoreMesh);

    // Volumetric Corona Cone beneath the White Light
    const coronaCone = new THREE.Mesh(
      new THREE.ConeGeometry(5.5, 9.0, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      })
    );
    coronaCone.position.y = -4.2;
    wlGroup.add(coronaCone);

    const gimbal1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.45, 0.05, 16, 100),
      new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 0.9,
        metalness: 0.9,
        roughness: 0.1,
      })
    );
    const gimbal2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.3, 0.04, 16, 100),
      new THREE.MeshStandardMaterial({
        color: '#bae6fd',
        emissive: '#38bdf8',
        emissiveIntensity: 0.7,
        metalness: 0.9,
        roughness: 0.15,
      })
    );
    gimbal2.rotation.x = Math.PI / 3;
    const tesseractCage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(3.05, 1)),
      new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 })
    );
    wlGroup.add(gimbal1, gimbal2, tesseractCage);

    const manholeDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.5, 0.2, 32),
      new THREE.MeshStandardMaterial({
        color: '#1e293b',
        metalness: 0.92,
        roughness: 0.25,
        emissive: '#f59e0b',
        emissiveIntensity: 0.3,
      })
    );
    manholeDisc.position.set(0, -2.8, 0);
    wlGroup.add(manholeDisc);

    // =========================================================================
    // STRATUM III: CIMÖN FLIPSIDE (CIRCULAR RELIEF DISC + MOUNT ON + HOTEL)
    // =========================================================================
    const flipGroup = strataGroups.flipside;
    flipGroup.add(createStratumBrassRing(12.2, '#34d399', '#10b981'));
    flipGroup.add(
      createStratumElevationPlate(
        'STRATUM III · ℵ₀ → ℵ₁',
        '西蒙反面：Mount On 与希尔伯特旅馆',
        '#34d399',
        13.2
      )
    );

    // Dark Obsidian Circular Geological Pedestal under Flipside
    const flipPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(12.0, 11.4, 0.55, 72),
      new THREE.MeshStandardMaterial({
        color: '#062c24',
        roughness: 0.65,
        metalness: 0.35,
      })
    );
    flipPedestal.position.y = -0.78;
    flipGroup.add(flipPedestal);

    // Circular Radial Relief Mesh for Mount On (No square corners!)
    const mtGeo = new THREE.PlaneGeometry(23.2, 23.2, 110, 110);
    mtGeo.rotateX(-Math.PI / 2);
    const mtPos = mtGeo.attributes.position;
    const mtColors: number[] = [];
    const cMeadow = new THREE.Color('#059669');
    const cCliff = new THREE.Color('#1e293b');
    const cSnow = new THREE.Color('#e0f2fe');
    const cGlacier = new THREE.Color('#38bdf8');

    for (let i = 0; i < mtPos.count; i++) {
      let vx = mtPos.getX(i);
      let vz = mtPos.getZ(i);
      const rCenter = Math.sqrt(vx * vx + vz * vz);
      // Clamp outer vertices into a clean circle of radius 11.8
      if (rCenter > 11.8) {
        const ratio = 11.8 / rCenter;
        vx *= ratio;
        vz *= ratio;
        mtPos.setX(i, vx);
        mtPos.setZ(i, vz);
      }
      const edgeFade = Math.max(0, Math.min(1, (11.7 - Math.min(rCenter, 11.7)) / 1.5));
      const h = mountOnHeight(vx - 1.2, vz + 0.8) * edgeFade;
      mtPos.setY(i, h);

      const col = new THREE.Color();
      if (h < 0.25) {
        col.set('#064e3b');
      } else if (h < 3.2) {
        const frac = (h * 2.2) % 1;
        col.lerpColors(cMeadow, cCliff, frac > 0.65 ? 0.85 : 0.15);
      } else if (h < 5.6) {
        col.lerpColors(cCliff, cSnow, (h - 3.2) / 2.4);
      } else {
        col.lerpColors(cGlacier, new THREE.Color('#ffffff'), Math.min(1, (h - 5.6) / 2.5));
      }
      mtColors.push(col.r, col.g, col.b);
    }
    mtGeo.computeVertexNormals();
    mtGeo.setAttribute('color', new THREE.Float32BufferAttribute(mtColors, 3));

    const mtMesh = new THREE.Mesh(
      mtGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.52,
        metalness: 0.24,
        flatShading: true,
      })
    );
    mtMesh.position.set(0, -0.5, 0);
    flipGroup.add(mtMesh);

    const mtWire = new THREE.Mesh(
      mtGeo.clone(),
      new THREE.MeshBasicMaterial({
        color: '#6ee7b7',
        wireframe: true,
        transparent: true,
        opacity: 0.11,
      })
    );
    mtWire.position.set(0, -0.48, 0);
    flipGroup.add(mtWire);

    // Hilbert's Grand Hotel (Zeno-compressed floors + Poincaré Disk Terrace)
    const hotelGroup = new THREE.Group();
    hotelGroup.position.set(-4.0, 0.3, 2.5);
    let currentY = 0;
    let remainingH = 2.85;
    for (let f = 0; f < 18; f++) {
      const floorH = Math.max(0.035, remainingH * 0.16);
      remainingH -= floorH * 0.82;
      const floorMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, floorH * 0.78, 1.15),
        new THREE.MeshStandardMaterial({
          color: f % 2 === 0 ? '#fef3c7' : '#991b1b',
          emissive: f % 2 === 0 ? '#fbbf24' : '#dc2626',
          emissiveIntensity: f > 10 ? 0.55 : 0.22,
          roughness: 0.35,
          metalness: 0.3,
        })
      );
      floorMesh.position.y = currentY + floorH / 2;
      hotelGroup.add(floorMesh);
      currentY += floorH;
    }

    const poincareDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.55, 0.08, 48),
      new THREE.MeshStandardMaterial({
        color: '#0f172a',
        emissive: '#f59e0b',
        emissiveIntensity: 0.38,
        metalness: 0.8,
        roughness: 0.2,
      })
    );
    poincareDisk.position.set(1.6, 0.05, 0.6);
    hotelGroup.add(poincareDisk);
    flipGroup.add(hotelGroup);

    // The Library of Forms
    const libraryGroup = new THREE.Group();
    libraryGroup.position.set(2.8, 4.4, 1.8);
    const libCube = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 1.1),
      new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        emissive: '#cbd5e1',
        emissiveIntensity: 0.4,
        roughness: 0.2,
        metalness: 0.5,
      })
    );
    libraryGroup.add(libCube);
    flipGroup.add(libraryGroup);

    // Aleph-One Glacier Spire
    const glacierSpire = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 3.2, 7),
      new THREE.MeshStandardMaterial({
        color: '#7dd3fc',
        emissive: '#0284c7',
        emissiveIntensity: 0.55,
        roughness: 0.15,
        metalness: 0.6,
        transparent: true,
        opacity: 0.88,
      })
    );
    glacierSpire.position.set(4.2, 6.8, -2.5);
    flipGroup.add(glacierSpire);

    // Cantor's π-Safe Vertical Tunnel Shaft
    const piTunnelShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 7.5, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#c084fc',
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      })
    );
    piTunnelShaft.position.set(0.5, -2.8, 0.0);
    flipGroup.add(piTunnelShaft);

    const piSafeWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.12, 16, 40),
      new THREE.MeshStandardMaterial({
        color: '#e9d5ff',
        emissive: '#a855f7',
        emissiveIntensity: 0.75,
        metalness: 0.9,
        roughness: 0.15,
      })
    );
    piSafeWheel.rotation.x = Math.PI / 2;
    piSafeWheel.position.set(0.5, -2.2, 0.0);
    flipGroup.add(piSafeWheel);

    // =========================================================================
    // STRATUM II: CIMÖN MAINSIDE (GLASS OCEAN, TRUCKEE, DUMP, CRIMSON DESERT)
    // =========================================================================
    const mainGroup = strataGroups.mainside;
    mainGroup.add(createStratumBrassRing(12.2, '#f87171', '#fb923c'));
    mainGroup.add(
      createStratumElevationPlate(
        'STRATUM II · c → 0',
        '西蒙正面：特拉基城、垃圾山与赤红荒漠',
        '#f87171',
        13.2
      )
    );

    const mainPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(12.0, 11.4, 0.5, 72),
      new THREE.MeshStandardMaterial({
        color: '#2a0a10',
        roughness: 0.7,
        metalness: 0.3,
      })
    );
    mainPedestal.position.y = -0.75;
    mainGroup.add(mainPedestal);

    const oceanUniforms = { uTime: { value: 0 } };
    const oceanGeo = new THREE.PlaneGeometry(8.2, 10.2, 48, 48);
    const oceanMat = new THREE.ShaderMaterial({
      vertexShader: GLASS_OCEAN_VERTEX_SHADER,
      fragmentShader: GLASS_OCEAN_FRAGMENT_SHADER,
      uniforms: oceanUniforms,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.rotation.x = -Math.PI / 2;
    oceanMesh.position.set(-5.6, -0.35, -0.8);
    mainGroup.add(oceanMesh);

    const truckeeGroup = new THREE.Group();
    truckeeGroup.position.set(-2.5, -0.4, -5.2);
    for (let bx = -3; bx <= 3; bx++) {
      for (let bz = -2; bz <= 2; bz++) {
        const bh = 0.25 + Math.abs(Math.sin(bx * 1.9 + bz * 2.3)) * 0.95;
        const bldg = new THREE.Mesh(
          new THREE.BoxGeometry(0.42, bh, 0.42),
          new THREE.MeshStandardMaterial({
            color: '#1e293b',
            emissive: (bx + bz) % 2 === 0 ? '#fb923c' : '#f43f5e',
            emissiveIntensity: 0.45,
            roughness: 0.4,
            metalness: 0.6,
          })
        );
        bldg.position.set(bx * 0.68, bh / 2, bz * 0.68);
        truckeeGroup.add(bldg);
      }
    }
    mainGroup.add(truckeeGroup);

    const dumpGroup = new THREE.Group();
    dumpGroup.position.set(3.2, 0.1, -4.8);
    for (let d = -7; d <= 7; d++) {
      const mound = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.48 + (Math.abs(d) % 3) * 0.15, 0),
        new THREE.MeshStandardMaterial({
          color: '#78350f',
          emissive: d % 3 === 0 ? '#ea580c' : '#451a03',
          emissiveIntensity: d % 3 === 0 ? 0.9 : 0.2,
          roughness: 0.75,
          metalness: 0.65,
        })
      );
      mound.position.set(Math.sin(d * 0.5) * 0.45, 0.25, d * 0.55);
      mound.rotation.set(d, d * 0.7, 0);
      dumpGroup.add(mound);
    }
    mainGroup.add(dumpGroup);

    const desertGeo = new THREE.PlaneGeometry(6.8, 10.0, 32, 32);
    desertGeo.rotateX(-Math.PI / 2);
    desertGeo.rotateZ(0.2);
    const desertMesh = new THREE.Mesh(
      desertGeo,
      new THREE.MeshStandardMaterial({
        color: '#991b1b',
        emissive: '#dc2626',
        emissiveIntensity: 0.28,
        roughness: 0.45,
        metalness: 0.15,
      })
    );
    desertMesh.position.set(6.5, 1.0, -1.2);
    mainGroup.add(desertMesh);

    const kilnSlit = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.65, 10.0),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    kilnSlit.position.set(9.8, 1.9, -1.2);
    mainGroup.add(kilnSlit);

    const hudsonCar = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.28, 0.38),
      new THREE.MeshStandardMaterial({
        color: '#1e3a8a',
        emissive: '#60a5fa',
        emissiveIntensity: 0.6,
        metalness: 0.85,
        roughness: 0.15,
      })
    );
    hudsonCar.position.set(7.2, 1.45, -2.2);
    hudsonCar.rotation.z = 0.2;
    mainGroup.add(hudsonCar);

    // =========================================================================
    // STRATUM I: EARTH (BERNCO, GRAVEYARD, LABYRINTH, BANACH-TARSKI LAB)
    // =========================================================================
    const earthGroup = strataGroups.earth;
    earthGroup.add(createStratumBrassRing(12.2, '#60a5fa', '#38bdf8'));
    earthGroup.add(
      createStratumElevationPlate(
        'STRATUM I · n → ℵ₀',
        '地球界 Bernco 墓园与巴拿赫-塔斯基实验室',
        '#60a5fa',
        13.2
      )
    );

    const earthPlatform = new THREE.Mesh(
      new THREE.CylinderGeometry(12.0, 11.4, 0.55, 72),
      new THREE.MeshStandardMaterial({
        color: '#0f172a',
        roughness: 0.7,
        metalness: 0.3,
      })
    );
    earthPlatform.position.y = -0.35;
    earthGroup.add(earthPlatform);

    const graveyardHill = new THREE.Mesh(
      new THREE.ConeGeometry(2.8, 1.3, 24),
      new THREE.MeshStandardMaterial({
        color: '#064e3b',
        roughness: 0.8,
      })
    );
    graveyardHill.position.set(-3.2, 0.4, 6.2);
    earthGroup.add(graveyardHill);

    const rescueBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.45, 6.5, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#a7f3d0',
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
      })
    );
    rescueBeam.position.set(-3.2, 3.2, 6.2);
    earthGroup.add(rescueBeam);

    const labyrinthGroup = new THREE.Group();
    labyrinthGroup.position.set(-6.5, 2.8, -1.8);
    for (let ring = 1; ring <= 4; ring++) {
      const mazeRing = new THREE.Mesh(
        new THREE.TorusGeometry(ring * 0.48, 0.04, 8, 4 * ring),
        new THREE.MeshStandardMaterial({
          color: '#f59e0b',
          emissive: '#d97706',
          emissiveIntensity: 0.65,
          metalness: 0.85,
          roughness: 0.2,
        })
      );
      mazeRing.rotation.x = Math.PI / 2;
      labyrinthGroup.add(mazeRing);
    }
    earthGroup.add(labyrinthGroup);

    const banachGroup = new THREE.Group();
    banachGroup.position.set(8.8, 0.8, -3.5);
    const rubyLaserCage = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.45, 0)),
      new THREE.LineBasicMaterial({ color: '#f43f5e' })
    );
    banachGroup.add(rubyLaserCage);

    const tetraOffsets = [
      [0, 0.65, 0],
      [-0.55, -0.35, 0.45],
      [0.55, -0.35, 0.45],
      [0, -0.35, -0.6],
    ];
    tetraOffsets.forEach(([tx, ty, tz]) => {
      const bloogSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 24, 24),
        new THREE.MeshStandardMaterial({
          color: '#fde047',
          emissive: '#f59e0b',
          emissiveIntensity: 0.85,
          metalness: 0.95,
          roughness: 0.05,
        })
      );
      bloogSphere.position.set(tx, ty, tz);
      banachGroup.add(bloogSphere);
    });
    earthGroup.add(banachGroup);

    // =========================================================================
    // LANDMARK 3D BEACON CRYSTALS
    // =========================================================================
    const landmarkMeshes: Map<string, THREE.Object3D> = new Map();

    LANDMARKS.forEach((lm) => {
      const parentGroup = strataGroups[lm.stratum];
      const baseCfg = STRATA_CONFIG[lm.stratum];
      const localY = lm.position[1] - baseCfg.baseY;

      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(lm.position[0], localY, lm.position[2]);

      const diamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: lm.color,
          emissive: lm.color,
          emissiveIntensity: 0.95,
          metalness: 0.8,
          roughness: 0.15,
        })
      );
      diamond.userData = { landmarkId: lm.id };
      nodeGroup.add(diamond);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.58, 0.72, 32),
        new THREE.MeshBasicMaterial({
          color: lm.accentColor,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
        })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = -0.35;
      nodeGroup.add(halo);

      parentGroup.add(nodeGroup);
      landmarkMeshes.set(lm.id, nodeGroup);
    });

    // =========================================================================
    // FELIX RAYMAN'S TRANSFINITE JOURNEY SPLINE & COSMIC PARTICLES
    // =========================================================================
    const trajectoryGroup = new THREE.Group();
    scene.add(trajectoryGroup);

    const particleCount = 1400;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [
      new THREE.Color('#fef08a'),
      new THREE.Color('#34d399'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#f87171'),
      new THREE.Color('#c084fc'),
    ];
    for (let i = 0; i < particleCount; i++) {
      const r = 4 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 48;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = Math.sin(theta) * r;
      const c = palette[i % palette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleSystem = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({
        size: 0.16,
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(particleSystem);

    let journeyLine: THREE.Line | null = null;
    let projectiveLoopLine: THREE.Line | null = null;
    let journeyCurve: THREE.CatmullRomCurve3 | null = null;

    const pulseSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 16, 16),
      new THREE.MeshBasicMaterial({ color: '#ffffff' })
    );
    scene.add(pulseSphere);

    const updateJourneySpline = (explodedLerpVal: number) => {
      if (journeyLine) trajectoryGroup.remove(journeyLine);
      if (projectiveLoopLine) trajectoryGroup.remove(projectiveLoopLine);

      const orderedIds = [
        'bernco-sucas',
        'temple-hill-graveyard',
        'donald-duck-labyrinth',
        'zeno-light-tunnel',
        'alpine-meadow-shore',
        'hilbert-hotel',
        'epsilon-zero-meadows',
        'library-of-forms',
        'aleph-one-glacier',
        'cantor-villa-pi-lock',
        'glass-ocean',
        'truckee-city',
        'the-endless-dump',
        'crimson-desert-zero',
        'white-light-singularity',
        'banach-tarski-lab',
      ];

      const pts = orderedIds.map((id) => {
        const lm = LANDMARKS.find((l) => l.id === id)!;
        const cfg = STRATA_CONFIG[lm.stratum];
        const yShift = (cfg.explodedY - cfg.baseY) * explodedLerpVal;
        return new THREE.Vector3(lm.position[0], lm.position[1] + yShift, lm.position[2]);
      });

      journeyCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.35);
      const curvePts = journeyCurve.getPoints(260);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(curvePts);
      journeyLine = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({
          color: '#fbbf24',
          transparent: true,
          opacity: stateRef.current.showTrajectorySpline ? 0.65 : 0.0,
        })
      );
      trajectoryGroup.add(journeyLine);

      const wlY =
        STRATA_CONFIG.whitelight.baseY +
        (STRATA_CONFIG.whitelight.explodedY - STRATA_CONFIG.whitelight.baseY) * explodedLerpVal;
      const flipY =
        STRATA_CONFIG.flipside.baseY +
        (STRATA_CONFIG.flipside.explodedY - STRATA_CONFIG.flipside.baseY) * explodedLerpVal;
      const mainY =
        STRATA_CONFIG.mainside.baseY +
        (STRATA_CONFIG.mainside.explodedY - STRATA_CONFIG.mainside.baseY) * explodedLerpVal;

      const loopCurve = new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(4.2, flipY + 7.0, -2.5),
          new THREE.Vector3(0.0, wlY, 0.0),
          new THREE.Vector3(9.8, mainY + 1.9, -1.2),
        ],
        false
      );
      const loopGeo = new THREE.BufferGeometry().setFromPoints(loopCurve.getPoints(80));
      projectiveLoopLine = new THREE.Line(
        loopGeo,
        new THREE.LineBasicMaterial({
          color: '#fef08a',
          transparent: true,
          opacity: 0.55,
        })
      );
      trajectoryGroup.add(projectiveLoopLine);
    };

    updateJourneySpline(0);

    // =========================================================================
    // POINTER / TOUCH ORBIT, PAN & ZOOM CONTROLS
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.isPanning = e.button === 2 || e.shiftKey;
      stateRef.current.lastMouse = { x: e.clientX, y: e.clientY };
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.isDragging) return;
      const dx = e.clientX - stateRef.current.lastMouse.x;
      const dy = e.clientY - stateRef.current.lastMouse.y;
      stateRef.current.lastMouse = { x: e.clientX, y: e.clientY };

      if (stateRef.current.isPanning) {
        const panSpeed = 0.025;
        stateRef.current.desiredCameraTarget.y += dy * panSpeed;
        stateRef.current.desiredCameraPos.y += dy * panSpeed;
      } else {
        const sph = stateRef.current.spherical;
        sph.theta -= dx * 0.0055;
        sph.phi = Math.max(0.12, Math.min(Math.PI - 0.12, sph.phi - dy * 0.0055));
        const newOffset = new THREE.Vector3().setFromSpherical(sph);
        stateRef.current.desiredCameraPos
          .copy(stateRef.current.desiredCameraTarget)
          .add(newOffset);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      stateRef.current.isDragging = false;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        const mouse = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(mouse, camera);
        const clickable: THREE.Object3D[] = [];
        landmarkMeshes.forEach((group) => {
          if (group.children[0]) clickable.push(group.children[0]);
        });
        const hits = raycaster.intersectObjects(clickable, false);
        if (hits.length > 0) {
          const lmId = hits[0].object.userData?.landmarkId;
          const found = LANDMARKS.find((l) => l.id === lmId);
          if (found) {
            soundEngine.playHarmonicChime(528);
            onSelectLandmark(found);
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const sph = stateRef.current.spherical;
      sph.radius = Math.max(6.5, Math.min(68, sph.radius + e.deltaY * 0.022));
      const newOffset = new THREE.Vector3().setFromSpherical(sph);
      stateRef.current.desiredCameraPos
        .copy(stateRef.current.desiredCameraTarget)
        .add(newOffset);
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElem.addEventListener('wheel', onWheel, { passive: false });

    let frameId = 0;
    const clock = new THREE.Clock();
    let frameCounter = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      frameCounter++;

      whiteLightUniforms.uTime.value = elapsed;
      oceanUniforms.uTime.value = elapsed;

      wlCoreMesh.rotation.y = elapsed * 0.35;
      gimbal1.rotation.x = elapsed * 0.5;
      gimbal1.rotation.y = elapsed * 0.3;
      gimbal2.rotation.z = -elapsed * 0.45;
      tesseractCage.rotation.y = -elapsed * 0.25;
      tesseractCage.rotation.x = elapsed * 0.18;

      piSafeWheel.rotation.z = elapsed * 0.8;
      labyrinthGroup.rotation.y = elapsed * 0.3;
      banachGroup.rotation.y = elapsed * 0.65;
      particleSystem.rotation.y = elapsed * 0.035;

      const targetExplode = stateRef.current.isExplodedView ? 1.0 : 0.0;
      const prevExplode = stateRef.current.explodedLerp;
      stateRef.current.explodedLerp += (targetExplode - prevExplode) * 0.07;

      if (Math.abs(stateRef.current.explodedLerp - prevExplode) > 0.002) {
        (Object.keys(strataGroups) as StratumId[]).forEach((key) => {
          const cfg = STRATA_CONFIG[key];
          strataGroups[key].position.y =
            cfg.baseY + (cfg.explodedY - cfg.baseY) * stateRef.current.explodedLerp;
        });
        updateJourneySpline(stateRef.current.explodedLerp);
      }

      landmarkMeshes.forEach((nodeGroup, id) => {
        const isSelected = stateRef.current.selectedLandmark.id === id;
        const diamond = nodeGroup.children[0];
        const halo = nodeGroup.children[1];
        if (diamond) {
          diamond.rotation.y = elapsed * (isSelected ? 2.4 : 0.9);
          const s = isSelected ? 1.45 + Math.sin(elapsed * 5.0) * 0.18 : 1.0;
          diamond.scale.setScalar(s);
        }
        if (halo) {
          const hs = isSelected ? 1.55 + Math.cos(elapsed * 4.0) * 0.22 : 1.0;
          halo.scale.setScalar(hs);
        }
      });

      if (journeyCurve) {
        const u = (elapsed * 0.045) % 1.0;
        const pt = journeyCurve.getPointAt(u);
        pulseSphere.position.copy(pt);
        pulseSphere.visible = stateRef.current.showTrajectorySpline;
      }

      if (journeyLine) {
        (journeyLine.material as THREE.LineBasicMaterial).opacity =
          stateRef.current.showTrajectorySpline ? 0.65 : 0.0;
      }

      if (
        (stateRef.current.isAutoRotate || stateRef.current.isTourPlaying) &&
        !stateRef.current.isDragging
      ) {
        const sph = stateRef.current.spherical;
        sph.theta += stateRef.current.isTourPlaying ? 0.0038 : 0.0018;
        const newOffset = new THREE.Vector3().setFromSpherical(sph);
        stateRef.current.desiredCameraPos
          .copy(stateRef.current.desiredCameraTarget)
          .add(newOffset);
      }

      stateRef.current.cameraPos.lerp(stateRef.current.desiredCameraPos, 0.065);
      stateRef.current.cameraTarget.lerp(stateRef.current.desiredCameraTarget, 0.075);
      camera.position.copy(stateRef.current.cameraPos);
      camera.lookAt(stateRef.current.cameraTarget);

      renderer.render(scene, camera);

      if (frameCounter % 2 === 0) {
        const cw = container.clientWidth || width;
        const ch = container.clientHeight || height;
        const nextPins: ProjectedPin[] = [];

        LANDMARKS.forEach((lm) => {
          if (
            stateRef.current.activeStratumFilter !== 'all' &&
            lm.stratum !== stateRef.current.activeStratumFilter
          ) {
            return;
          }
          const nodeGroup = landmarkMeshes.get(lm.id);
          if (!nodeGroup) return;

          const worldPos = new THREE.Vector3();
          nodeGroup.getWorldPosition(worldPos);
          worldPos.y += 0.65;

          const dist = worldPos.distanceTo(camera.position);
          const projected = worldPos.clone().project(camera);

          const isBehind = projected.z > 1.0;
          const x = (projected.x * 0.5 + 0.5) * cw;
          const y = (-projected.y * 0.5 + 0.5) * ch;
          const inBounds = x >= -40 && x <= cw + 40 && y >= -40 && y <= ch + 40;

          nextPins.push({
            id: lm.id,
            x,
            y,
            visible: !isBehind && inBounds,
            depth: dist,
            landmark: lm,
          });
        });

        setProjectedPins(nextPins);

        if (frameCounter % 10 === 0) {
          const sph = stateRef.current.spherical;
          const azDeg = (((sph.theta * 180) / Math.PI) % 360).toFixed(1);
          const elDeg = (90 - (sph.phi * 180) / Math.PI).toFixed(1);
          setCameraTelemetry({
            azimuth: `${azDeg}°`,
            elevation: `${Number(elDeg) >= 0 ? '+' : ''}${elDeg}°`,
            distance: `${sph.radius.toFixed(1)} u`,
            explodedFactor: `${Math.round(stateRef.current.explodedLerp * 100)}%`,
          });
        }
      }
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElem.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-[#04060d]">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* Stereoscopic Vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 50%, rgba(3, 5, 12, 0.76) 100%)',
        }}
      />

      {/* Astrolabe Compass Ring */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-20">
        <div className="w-[64vh] h-[64vh] rounded-full border border-amber-300/30 flex items-center justify-center">
          <div className="w-[48vh] h-[48vh] rounded-full border border-dashed border-amber-200/25" />
        </div>
      </div>

      {/* Real-Time 3D-Projected Spatial Callout Pins */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {projectedPins.map((pin) => {
          if (!pin.visible) return null;
          const isSelected = selectedLandmark.id === pin.id;
          const isHovered = hoveredPinId === pin.id;
          const scale = isSelected
            ? 1.08
            : isHovered
            ? 1.04
            : Math.max(0.75, Math.min(0.98, 25 / Math.max(14, pin.depth)));
          const zIndex = isSelected ? 50 : isHovered ? 40 : Math.round(100 - pin.depth);

          return (
            <div
              key={pin.id}
              style={{
                transform: `translate3d(${pin.x}px, ${pin.y}px, 0) scale(${scale})`,
                zIndex,
              }}
              className="pointer-events-auto absolute top-0 left-0 -translate-x-1/2 -translate-y-full transition-transform duration-75"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playMechanicalClick(isSelected ? 1040 : 780);
                  onSelectLandmark(pin.landmark);
                }}
                onMouseEnter={() => setHoveredPinId(pin.id)}
                onMouseLeave={() => setHoveredPinId(null)}
                className="group relative flex flex-col items-center focus:outline-none"
              >
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border backdrop-blur-md transition-all duration-200 shadow-lg ${
                    isSelected
                      ? 'bg-slate-950/95 border-amber-300 text-amber-100 shadow-[0_0_25px_rgba(251,191,36,0.55)] ring-1 ring-amber-300/60'
                      : 'bg-slate-950/82 border-slate-700/80 text-slate-200 hover:border-amber-300/70 hover:bg-slate-900/95'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0 animate-pulse"
                    style={{
                      backgroundColor: pin.landmark.color,
                      boxShadow: `0 0 8px ${pin.landmark.color}`,
                    }}
                  />
                  <span className="font-mono text-[10px] tracking-wider uppercase text-amber-300/90 font-semibold">
                    {pin.landmark.code}
                  </span>
                  <span className="text-xs font-medium whitespace-nowrap">
                    {pin.landmark.nameZh}
                  </span>
                  {(isSelected || isHovered) && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] font-mono rounded bg-amber-400/15 text-amber-200 border border-amber-300/30">
                      {pin.landmark.cardinality.split(' ')[0]}
                    </span>
                  )}
                </div>

                <div
                  className={`w-[1.5px] transition-all duration-200 ${
                    isSelected
                      ? 'h-5 bg-gradient-to-b from-amber-300 to-transparent'
                      : 'h-3 bg-gradient-to-b from-slate-400/70 to-transparent'
                  }`}
                />
                <div
                  className={`w-2.5 h-2.5 rounded-full border transition-all ${
                    isSelected
                      ? 'border-amber-200 bg-amber-300 shadow-[0_0_12px_#fde047] scale-125'
                      : 'border-slate-300/80 bg-slate-900/90 group-hover:border-amber-300'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Top-Center Optical & Camera Telemetry HUD Bar (Never overlaps side panels) */}
      <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-slate-950/85 border border-amber-500/30 backdrop-blur-md text-[11px] font-mono text-slate-300 shadow-xl">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-amber-300/90 uppercase">LENS:</span>
          <span className="text-white">{selectedLandmark.focalLength}</span>
        </div>
        <span className="text-slate-600">|</span>
        <div>
          <span className="text-slate-400">AZIMUTH:</span>{' '}
          <span className="text-amber-200">{cameraTelemetry.azimuth}</span>
        </div>
        <div>
          <span className="text-slate-400">ELEV:</span>{' '}
          <span className="text-amber-200">{cameraTelemetry.elevation}</span>
        </div>
        <div>
          <span className="text-slate-400">DIST:</span>{' '}
          <span className="text-amber-200">{cameraTelemetry.distance}</span>
        </div>
        <div>
          <span className="text-slate-400">STRATA Z-SEP:</span>{' '}
          <span className="text-emerald-300">{cameraTelemetry.explodedFactor}</span>
        </div>
      </div>
    </div>
  );
};
