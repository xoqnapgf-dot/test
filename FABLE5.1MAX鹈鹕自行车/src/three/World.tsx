import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rig } from "../state";
import { asphaltRoughness, asphaltTexture, lighthouseStripes, mulberry32, palmBark, sandTexture, spriteTexture } from "./textures";
import { buildTube, ropeCurve } from "./geometry";
import { BEAM_FRAG, BEAM_VERT, OCEAN_FRAG, OCEAN_VERT, SKY_FRAG, SKY_VERT } from "./shaders";

export const SUN_DIR = new THREE.Vector3(0.45, 0.2, -1).normalize();
export const SHORE_Z = -14;
const TILE = 70;
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/* ------------------------------------------------------------------ */
/*  Sky                                                                */
/* ------------------------------------------------------------------ */
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    uniforms: { uSunDir: { value: SUN_DIR.clone() }, uTime: { value: 0 }, uCloudAmount: { value: 0.5 } },
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
}

export function Sky() {
  const mat = useMemo(() => skyMaterial(), []);
  useFrame(() => {
    mat.uniforms.uTime.value = rig.time;
  });
  return (
    <mesh material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[900, 48, 24]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Ocean                                                              */
/* ------------------------------------------------------------------ */
function Ocean() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: OCEAN_VERT,
        fragmentShader: OCEAN_FRAG,
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uSunDir: { value: SUN_DIR.clone() }, uTime: { value: 0 }, uShore: { value: SHORE_Z } }]),
        transparent: true,
        fog: true,
      }),
    []
  );
  useFrame(() => {
    mat.uniforms.uTime.value = rig.time;
  });
  return (
    <mesh material={mat} rotation-x={-Math.PI / 2} position={[0, 0.012, SHORE_Z + 1.5 - 350]} frustumCulled={false}>
      <planeGeometry args={[1400, 700, 220, 110]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/*  Ground: sand + road, textures scroll with the rider                */
/* ------------------------------------------------------------------ */
function Ground() {
  const sand = useMemo(() => {
    const t = sandTexture();
    t.repeat.set(500 / 3, 266 / 3);
    return t;
  }, []);
  const road = useMemo(() => {
    const t = asphaltTexture();
    t.repeat.set(320 / 4, 1);
    const r = asphaltRoughness();
    r.repeat.set(320 / 4, 1);
    return { map: t, rough: r };
  }, []);
  useFrame(() => {
    const d = rig.distance;
    road.map.offset.x = (d / 4) % 1;
    road.rough.offset.x = (d / 4) % 1;
    sand.offset.x = (d / 3) % 1;
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 117]} receiveShadow>
        <planeGeometry args={[500, 266]} />
        <meshStandardMaterial map={sand} roughness={1} metalness={0} color="#ffffff" />
      </mesh>
      {/* road */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 0]} receiveShadow>
        <planeGeometry args={[320, 3.6]} />
        <meshStandardMaterial map={road.map} roughnessMap={road.rough} roughness={1} metalness={0.05} />
      </mesh>
      {/* gravel shoulders */}
      {[2.0, -2.0].map((z) => (
        <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.003, z]} receiveShadow>
          <planeGeometry args={[320, 0.5]} />
          <meshStandardMaterial color="#9c8f78" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Palm tree (static geometry, merged)                                */
/* ------------------------------------------------------------------ */
function palmGeometry(rnd: () => number, height: number) {
  const lean = (rnd() - 0.5) * 0.9;
  const leanZ = (rnd() - 0.5) * 0.5;
  const top = V(lean, height, leanZ);
  const trunkCurve = new THREE.CatmullRomCurve3([V(0, -0.3, 0), V(lean * 0.25, height * 0.4, leanZ * 0.2), V(lean * 0.7, height * 0.78, leanZ * 0.7), top]);
  const trunk = buildTube(trunkCurve, {
    segments: 16,
    radial: 10,
    up: V(1, 0, 0),
    capEnd: true,
    section: (t, a) => {
      const r = 0.17 - 0.07 * t + 0.05 * Math.pow(Math.max(0, 1 - t * 4), 2);
      return [Math.cos(a) * r, Math.sin(a) * r];
    },
  });
  const fronds: THREE.BufferGeometry[] = [];
  const dead: THREE.BufferGeometry[] = [];
  const n = 9 + Math.floor(rnd() * 3);
  for (let i = 0; i < n + 3; i++) {
    const isDead = i >= n;
    const th = (i / n) * Math.PI * 2 + rnd() * 0.5;
    const L = isDead ? 1.6 + rnd() * 0.4 : 2.2 + rnd() * 1.1;
    const dirX = Math.cos(th);
    const dirZ = Math.sin(th);
    const rise = isDead ? -0.3 : 0.35 + rnd() * 0.5;
    const droop = isDead ? 1.6 : 0.9 + rnd() * 0.5;
    const curve = new THREE.QuadraticBezierCurve3(
      top.clone(),
      V(top.x + dirX * L * 0.5, top.y + rise * L * 0.6, top.z + dirZ * L * 0.5),
      V(top.x + dirX * L, top.y + rise * L * 0.2 - droop * L * 0.45, top.z + dirZ * L)
    );
    const side = V(-dirZ, 0, dirX);
    const g = buildTube(curve, {
      segments: 14,
      radial: 6,
      up: side,
      capEnd: true,
      section: (t, a) => {
        const w = 0.03 + 0.19 * Math.sin(Math.PI * Math.pow(t, 0.75)) * (1 - t * 0.25);
        const th2 = 0.016 * (1 - t * 0.6);
        return [Math.cos(a) * w, Math.sin(a) * th2];
      },
    });
    (isDead ? dead : fronds).push(g);
  }
  const nuts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.SphereGeometry(0.11, 10, 8);
    const a = rnd() * Math.PI * 2;
    g.translate(top.x + Math.cos(a) * 0.18, top.y - 0.12 - rnd() * 0.1, top.z + Math.sin(a) * 0.18);
    nuts.push(g);
  }
  return {
    trunk,
    fronds: mergeGeometries(fronds, false)!,
    dead: mergeGeometries(dead, false)!,
    nuts: mergeGeometries(nuts, false)!,
  };
}

const palmMats = (() => {
  let m: { trunk: THREE.MeshStandardMaterial; frond: THREE.MeshStandardMaterial; dead: THREE.MeshStandardMaterial; nut: THREE.MeshStandardMaterial } | null = null;
  return () => {
    if (!m) {
      const bark = palmBark();
      bark.repeat.set(5, 1);
      m = {
        trunk: new THREE.MeshStandardMaterial({ map: bark, roughness: 0.95 }),
        frond: new THREE.MeshStandardMaterial({ color: "#3f8a3c", roughness: 0.72, side: THREE.DoubleSide }),
        dead: new THREE.MeshStandardMaterial({ color: "#9a7a3c", roughness: 0.9, side: THREE.DoubleSide }),
        nut: new THREE.MeshStandardMaterial({ color: "#5a3d22", roughness: 0.8 }),
      };
    }
    return m;
  };
})();

function Palm({ seed, position, height }: { seed: number; position: [number, number, number]; height: number }) {
  const g = useMemo(() => palmGeometry(mulberry32(seed), height), [seed, height]);
  const m = palmMats();
  return (
    <group position={position} rotation-y={seed * 1.7}>
      {/* no cast shadows: tall shadows would pop at the edge of the tight shadow frustum */}
      <mesh geometry={g.trunk} material={m.trunk} receiveShadow />
      <mesh geometry={g.fronds} material={m.frond} receiveShadow />
      <mesh geometry={g.dead} material={m.dead} />
      <mesh geometry={g.nuts} material={m.nut} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  One 60 m tile of roadside props                                    */
/* ------------------------------------------------------------------ */
const tileMats = (() => {
  let m: Record<string, THREE.Material> | null = null;
  return () => {
    if (!m) {
      m = {
        post: new THREE.MeshStandardMaterial({ color: "#6e5a44", roughness: 0.95 }),
        rope: new THREE.MeshStandardMaterial({ color: "#a98d66", roughness: 1 }),
        rock: new THREE.MeshStandardMaterial({ color: "#8f8272", roughness: 0.95, flatShading: true }),
        grass: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, side: THREE.DoubleSide }),
      };
    }
    return m;
  };
})();

function Tile({ seed }: { seed: number }) {
  const m = tileMats();
  const data = useMemo(() => {
    const rnd = mulberry32(seed);
    // fence
    const posts: THREE.BufferGeometry[] = [];
    const ropes: THREE.BufferGeometry[] = [];
    const fz = -4.2;
    // posts every 10 m at nominal x so ropes join seamlessly across tiles
    for (let i = 0; i < TILE / 10; i++) {
      const x = i * 10;
      const p = new THREE.CylinderGeometry(0.055, 0.07, 1.15, 8);
      p.translate(x, 0.55, fz);
      p.rotateY(rnd());
      posts.push(p);
      const cap = new THREE.SphereGeometry(0.06, 8, 6);
      cap.translate(x, 1.12, fz);
      posts.push(cap);
      const a = V(x, 1.0, fz);
      const b = V(x + 10, 1.0, fz);
      ropes.push(new THREE.TubeGeometry(ropeCurve(a, b, 0.22), 18, 0.016, 6, false));
      const a2 = V(x, 0.6, fz);
      const b2 = V(x + 10, 0.6, fz);
      ropes.push(new THREE.TubeGeometry(ropeCurve(a2, b2, 0.16), 18, 0.014, 6, false));
    }
    // rocks
    const rocks: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const s = 0.12 + rnd() * 0.45;
      const g = new THREE.DodecahedronGeometry(s, 1);
      g.scale(1 + rnd() * 0.6, 0.55 + rnd() * 0.4, 1 + rnd() * 0.4);
      g.rotateY(rnd() * 6.28);
      g.rotateX((rnd() - 0.5) * 0.6);
      const side = rnd() < 0.55 ? -1 : 1;
      const z = side < 0 ? -(6 + rnd() * 7) : 3 + rnd() * 12;
      g.translate(rnd() * TILE, -s * 0.25, z);
      rocks.push(g);
    }
    // grass tufts
    const blades: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      const b = new THREE.ConeGeometry(0.02, 0.26 + rnd() * 0.12, 4);
      b.translate(0, 0.14, 0);
      b.rotateX((rnd() - 0.5) * 0.9);
      b.rotateZ((rnd() - 0.5) * 0.9);
      b.rotateY(rnd() * 6.28);
      blades.push(b);
    }
    const tuft = mergeGeometries(blades, false)!;
    const tufts: { m: THREE.Matrix4; c: THREE.Color }[] = [];
    const tmp = new THREE.Object3D();
    const cols = ["#8fa05a", "#a9a860", "#7d9450", "#c2b06a"];
    for (let i = 0; i < 170; i++) {
      const side = rnd() < 0.45 ? -1 : 1;
      const z = side < 0 ? -(2.6 + rnd() * 9) : 2.6 + rnd() * 20;
      tmp.position.set(rnd() * TILE, 0, z);
      tmp.rotation.set(0, rnd() * 6.28, 0);
      const s = 0.6 + rnd() * 1.1;
      tmp.scale.set(s, s * (0.7 + rnd() * 0.8), s);
      tmp.updateMatrix();
      tufts.push({ m: tmp.matrix.clone(), c: new THREE.Color(cols[Math.floor(rnd() * cols.length)]) });
    }
    const palms = [
      { x: 6 + rnd() * 4, z: -(5.2 + rnd() * 1.5), h: 4.2 + rnd() * 1.6 },
      { x: 19 + rnd() * 4, z: 4.6 + rnd() * 2, h: 3.6 + rnd() * 1.4 },
      { x: 33 + rnd() * 4, z: -(5.4 + rnd() * 1.2), h: 5.0 + rnd() * 1.4 },
      { x: 47 + rnd() * 5, z: 5 + rnd() * 2.5, h: 3.4 + rnd() * 1.8 },
      { x: 60 + rnd() * 5, z: -(6 + rnd() * 2), h: 4.4 + rnd() * 1.2 },
    ];
    return {
      posts: mergeGeometries(posts, false)!,
      ropes: mergeGeometries(ropes, false)!,
      rocks: mergeGeometries(rocks, false)!,
      tuft,
      tufts,
      palms,
    };
  }, [seed]);

  const setInst = (mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    data.tufts.forEach((t, i) => {
      mesh.setMatrixAt(i, t.m);
      mesh.setColorAt(i, t.c);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  return (
    <group>
      <mesh geometry={data.posts} material={m.post} castShadow receiveShadow />
      <mesh geometry={data.ropes} material={m.rope} castShadow />
      <mesh geometry={data.rocks} material={m.rock} castShadow receiveShadow />
      <instancedMesh ref={setInst} args={[data.tuft, m.grass, data.tufts.length]} castShadow receiveShadow />
      {data.palms.map((p, i) => (
        <Palm key={i} seed={seed * 10 + i} position={[p.x, 0, p.z]} height={p.h} />
      ))}
    </group>
  );
}

function Scrolling() {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.position.x = -(rig.distance % TILE);
  });
  return (
    <group ref={g}>
      {/* identical tiles so the wrap at every TILE metres is invisible */}
      {[-1, 0, 1, 2].map((i) => (
        <group key={i} position-x={i * TILE}>
          <Tile seed={11} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Distant landmarks                                                   */
/* ------------------------------------------------------------------ */
function Lighthouse() {
  const stripes = useMemo(() => lighthouseStripes(), []);
  const beam = useRef<THREE.Group>(null);
  const beamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BEAM_VERT,
        fragmentShader: BEAM_FRAG,
        uniforms: { uColor: { value: new THREE.Color("#ffe6b0") } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    []
  );
  useFrame(() => {
    if (beam.current) beam.current.rotation.y = rig.time * 0.5;
  });
  const H = 26;
  return (
    <group position={[175, 0, -118]}>
      {/* rocky islet */}
      <mesh position={[0, -2, 0]} scale={[16, 4.5, 12]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 2]} />
        <meshStandardMaterial color="#5e584f" roughness={1} flatShading />
      </mesh>
      <mesh position={[9, -1.5, 5]} scale={[7, 3, 6]} rotation-y={1}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#4f4a43" roughness={1} flatShading />
      </mesh>
      {/* tower */}
      <mesh position={[0, H / 2, 0]} castShadow>
        <cylinderGeometry args={[2.2, 3.4, H, 24, 1, true]} />
        <meshStandardMaterial map={stripes} roughness={0.7} />
      </mesh>
      {/* gallery */}
      <mesh position={[0, H + 0.3, 0]}>
        <cylinderGeometry args={[3.2, 3.2, 0.6, 24]} />
        <meshStandardMaterial color="#2a2d33" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, H + 1.4, 0]}>
        <torusGeometry args={[3.0, 0.08, 6, 32]} />
        <meshStandardMaterial color="#2a2d33" roughness={0.6} metalness={0.5} />
      </mesh>
      {/* lantern room */}
      <mesh position={[0, H + 2.4, 0]}>
        <cylinderGeometry args={[1.9, 1.9, 3.4, 16, 1, true]} />
        <meshStandardMaterial color="#cfe8f0" roughness={0.1} metalness={0.2} transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, H + 2.4, 0]}>
        <sphereGeometry args={[0.9, 16, 12]} />
        <meshBasicMaterial color={[6, 5.2, 3.6]} toneMapped={false} />
      </mesh>
      <mesh position={[0, H + 4.9, 0]}>
        <coneGeometry args={[2.6, 2.2, 16]} />
        <meshStandardMaterial color="#b8362a" roughness={0.6} />
      </mesh>
      <mesh position={[0, H + 6.3, 0]}>
        <sphereGeometry args={[0.35, 10, 8]} />
        <meshStandardMaterial color="#2a2d33" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* rotating beam */}
      <group ref={beam} position={[0, H + 2.4, 0]}>
        {/* cone apex (+Y) rotated onto +Z so it sits at the lantern, base 90 m out */}
        <mesh position={[0, 0, -45]} rotation-x={Math.PI / 2} material={beamMat}>
          <coneGeometry args={[7, 90, 24, 1, true]} />
        </mesh>
      </group>
    </group>
  );
}

function Hill({ position, scale, color }: { position: [number, number, number]; scale: [number, number, number]; color: string }) {
  return (
    <mesh position={position} scale={scale}>
      <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={color} roughness={1} />
    </mesh>
  );
}

function Distant() {
  return (
    <group>
      <Lighthouse />
      {/* headlands across the bay */}
      <Hill position={[300, -6, -300]} scale={[170, 48, 110]} color="#5b6e52" />
      <Hill position={[150, -4, -340]} scale={[120, 30, 90]} color="#66795c" />
      <Hill position={[-260, -5, -290]} scale={[150, 34, 100]} color="#5f7256" />
      {/* dunes & hills inland */}
      <Hill position={[-150, -4, 190]} scale={[130, 26, 80]} color="#b79d72" />
      <Hill position={[60, -3, 230]} scale={[160, 36, 100]} color="#a99466" />
      <Hill position={[260, -5, 200]} scale={[140, 30, 90]} color="#b39b70" />
      <Hill position={[-40, -2, 120]} scale={[60, 9, 40]} color="#c6ad7e" />
      <Hill position={[120, -2, 110]} scale={[50, 8, 35]} color="#c9b183" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Gulls                                                              */
/* ------------------------------------------------------------------ */
function Gulls() {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const wings = useRef<(THREE.Mesh | null)[]>([]);
  const gulls = useMemo(() => {
    const rnd = mulberry32(99);
    return new Array(8).fill(0).map(() => ({
      cx: 20 + rnd() * 70,
      cy: 9 + rnd() * 12,
      cz: -30 - rnd() * 50,
      r: 12 + rnd() * 22,
      speed: (0.12 + rnd() * 0.12) * (rnd() < 0.5 ? 1 : -1),
      phase: rnd() * 6.28,
      flap: 5 + rnd() * 3,
      bob: rnd() * 6.28,
    }));
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f0f0ee", roughness: 0.8 }), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const t = rig.time;
    gulls.forEach((g, i) => {
      const o = refs.current[i];
      if (!o) return;
      const a = g.phase + t * g.speed;
      const a2 = a + 0.05 * Math.sign(g.speed);
      o.position.set(g.cx + Math.cos(a) * g.r, g.cy + Math.sin(t * 0.7 + g.bob) * 1.2, g.cz + Math.sin(a) * g.r);
      tmp.set(g.cx + Math.cos(a2) * g.r, o.position.y, g.cz + Math.sin(a2) * g.r);
      o.lookAt(tmp);
      const glide = Math.sin(t * 0.3 + g.bob) > 0.3;
      const flap = glide ? 0.15 : Math.sin(t * g.flap + g.phase) * 0.7;
      const l = wings.current[i * 2];
      const r = wings.current[i * 2 + 1];
      if (l) l.rotation.z = flap;
      if (r) r.rotation.z = -flap;
    });
  });
  const wingGeo = useMemo(() => {
    const g = new THREE.BoxGeometry(0.55, 0.02, 0.16);
    g.translate(0.275, 0, 0);
    return g;
  }, []);
  const wingGeoL = useMemo(() => {
    const g = new THREE.BoxGeometry(0.55, 0.02, 0.16);
    g.translate(-0.275, 0, 0);
    return g;
  }, []);
  return (
    <group>
      {gulls.map((_, i) => (
        <group key={i} ref={(o) => (refs.current[i] = o)}>
          <mesh material={mat} scale={[0.12, 0.1, 0.32]}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
          <mesh ref={(o) => (wings.current[i * 2] = o)} geometry={wingGeoL} material={mat} />
          <mesh ref={(o) => (wings.current[i * 2 + 1] = o)} geometry={wingGeo} material={mat} />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Backlit dust / sand motes                                          */
/* ------------------------------------------------------------------ */
function Dust() {
  const N = 600;
  const box = { x: 14, y0: 0.05, y1: 3.6, z: 8 };
  const { geo, vel } = useMemo(() => {
    const rnd = mulberry32(42);
    const pos = new Float32Array(N * 3);
    const vel = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (rnd() - 0.5) * 2 * box.x;
      pos[i * 3 + 1] = box.y0 + rnd() * (box.y1 - box.y0);
      pos[i * 3 + 2] = (rnd() - 0.5) * 2 * box.z;
      vel[i * 3] = (rnd() - 0.5) * 0.3;
      vel[i * 3 + 1] = (rnd() - 0.5) * 0.15;
      vel[i * 3 + 2] = (rnd() - 0.5) * 0.3;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geo, vel };
  }, []);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: spriteTexture(),
        color: "#ffd9a6",
        size: 0.03,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const p = geo.getAttribute("position") as THREE.BufferAttribute;
    const arr = p.array as Float32Array;
    const t = rig.time;
    const sx = rig.speed * 0.85;
    for (let i = 0; i < N; i++) {
      const i3 = i * 3;
      arr[i3] += (vel[i3] - sx) * dt + Math.sin(t * 0.7 + i) * 0.002;
      arr[i3 + 1] += vel[i3 + 1] * dt + Math.sin(t * 1.3 + i * 0.3) * 0.0015;
      arr[i3 + 2] += vel[i3 + 2] * dt;
      if (arr[i3] < -box.x) arr[i3] += 2 * box.x;
      if (arr[i3] > box.x) arr[i3] -= 2 * box.x;
      if (arr[i3 + 1] < box.y0) arr[i3 + 1] = box.y1;
      if (arr[i3 + 1] > box.y1) arr[i3 + 1] = box.y0;
      if (arr[i3 + 2] < -box.z) arr[i3 + 2] += 2 * box.z;
      if (arr[i3 + 2] > box.z) arr[i3 + 2] -= 2 * box.z;
    }
    p.needsUpdate = true;
  });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
export function World() {
  return (
    <group>
      <Sky />
      <Ocean />
      <Ground />
      <Scrolling />
      <Distant />
      <Gulls />
      <Dust />
    </group>
  );
}
