import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { makeProcMaterial, makeSkyMaterial, makeWaterMaterial, makeStoneMaterial } from "./materials";
import { makeTerraceGeometry, makeTerrainGeometry } from "./geometry";
import { sim } from "./sim";
import { useStore } from "../store";

const tmpO = new THREE.Object3D();

export function World() {
  const markReady = useStore((s) => s.markReady);
  const sky = useMemo(() => makeSkyMaterial(), []);
  const water = useMemo(() => makeWaterMaterial(), []);
  const salt = useMemo(() => makeProcMaterial("salt", { scale: 1 }), []);
  const stone = useMemo(() => makeStoneMaterial(), []);
  const stoneDark = useMemo(() => { const m = makeStoneMaterial(); m.color.set(0x7a6a58); return m; }, []);

  const terrain = useMemo(() => makeTerrainGeometry(900, 320), []);
  const basin = useMemo(() => makeTerraceGeometry([
    { r: 8.0, y: -1.4 }, { r: 14.5, y: -1.4 }, { r: 15.2, y: 0.9 }, { r: 17.6, y: 0.9 }, { r: 18.2, y: -0.9 },
    { r: 21.0, y: -0.9 }, { r: 21.6, y: 0.6 }, { r: 24.5, y: 0.6 }, { r: 25.0, y: 0.0 }, { r: 29.0, y: 0.0 }, { r: 29.5, y: -0.5 }, { r: 34, y: -0.5 }, { r: 37, y: -1.6 },
  ], 128), []);
  const ringWater = useMemo(() => new THREE.RingGeometry(8.1, 14.4, 128, 1), []);
  const ringWater2 = useMemo(() => new THREE.RingGeometry(18.3, 20.9, 128, 1), []);
  const waterRef1 = useRef<THREE.Mesh>(null);
  const waterRef2 = useRef<THREE.Mesh>(null);

  // 8 radial aqueduct walls with arches running from the outer terrace to distant collector towers
  const arches = useMemo(() => {
    const pierM: THREE.Matrix4[] = [], lintelM: THREE.Matrix4[] = [], towerM: THREE.Matrix4[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      for (let k = 0; k < 14; k++) {
        const r = 36 + k * 4.2;
        const h = 2.6 + Math.sin(k * 0.9 + i) * 0.3;
        tmpO.position.copy(dir).multiplyScalar(r).setY(h / 2 - 0.5);
        tmpO.rotation.set(0, -a, 0); tmpO.scale.set(0.9, h, 1.4); tmpO.updateMatrix(); pierM.push(tmpO.matrix.clone());
        tmpO.position.copy(dir).multiplyScalar(r + 2.1).setY(h + 0.1);
        tmpO.rotation.set(0, -a, 0); tmpO.scale.set(4.4, 0.7, 1.2); tmpO.updateMatrix(); lintelM.push(tmpO.matrix.clone());
      }
      // collector tower at the end of each line
      tmpO.position.copy(dir).multiplyScalar(96).setY(3.5);
      tmpO.rotation.set(0, -a, 0); tmpO.scale.set(5, 8, 5); tmpO.updateMatrix(); towerM.push(tmpO.matrix.clone());
    }
    return { pierM, lintelM, towerM };
  }, []);
  const pierRef = useRef<THREE.InstancedMesh>(null);
  const lintelRef = useRef<THREE.InstancedMesh>(null);
  const towerRef = useRef<THREE.InstancedMesh>(null);

  // 12 salt-crusted standing stones (one per shell) on the third terrace, each slightly different
  const stones = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + 0.13;
    return { pos: [Math.cos(a) * 27, 0, Math.sin(a) * 27] as [number, number, number], rot: -a + (i % 3) * 0.15, h: 4.5 + ((i * 7) % 5) * 0.6, lean: ((i * 13) % 7 - 3) * 0.02 };
  }), []);

  // ruined Ghessari kiln-city at the far rim: dense low masses, a few tall chimneys
  const ruins = useMemo(() => {
    const m: THREE.Matrix4[] = [];
    const rnd = (s: number) => { const x = Math.sin(s * 12.9898) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < 260; i++) {
      const a = 2.1 + rnd(i) * 2.4; // one sector of the horizon
      const r = 170 + rnd(i + 99) * 70;
      const w = 4 + rnd(i + 7) * 10, h = 3 + rnd(i + 3) ** 3 * 28, d = 4 + rnd(i + 11) * 10;
      tmpO.position.set(Math.cos(a) * r, h / 2 - 1, Math.sin(a) * r);
      tmpO.rotation.set(0, rnd(i + 5) * Math.PI, 0); tmpO.scale.set(w, h, d); tmpO.updateMatrix(); m.push(tmpO.matrix.clone());
    }
    for (let i = 0; i < 18; i++) {
      const a = 2.2 + rnd(i + 300) * 2.2, r = 180 + rnd(i + 400) * 50;
      tmpO.position.set(Math.cos(a) * r, 14, Math.sin(a) * r);
      tmpO.rotation.set(0, 0, 0); tmpO.scale.set(2.2, 30, 2.2); tmpO.updateMatrix(); m.push(tmpO.matrix.clone());
    }
    return m;
  }, []);
  const ruinRef = useRef<THREE.InstancedMesh>(null);

  // dust motes drifting low over the pan
  const dust = useMemo(() => {
    const n = 2600; const p = new Float32Array(n * 3); const s = new Float32Array(n);
    for (let i = 0; i < n; i++) { const r = 10 + Math.random() ** 0.6 * 120, a = Math.random() * Math.PI * 2; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = Math.random() * 10; p[i * 3 + 2] = Math.sin(a) * r; s[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("seed", new THREE.BufferAttribute(s, 1)); return g;
  }, []);
  const dustMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uDay: { value: 1 }, uPx: { value: 1 } },
    vertexShader: `uniform float uTime; uniform float uPx; attribute float seed; varying float vA;
      void main(){ vec3 p = position; p.x += sin(uTime*0.15+seed*20.0)*3.0; p.z += cos(uTime*0.11+seed*13.0)*3.0; p.y += sin(uTime*0.4+seed*31.0)*0.6;
      vec4 mv = modelViewMatrix*vec4(p,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = (1.5+seed*2.5)*uPx*60.0/-mv.z; vA = smoothstep(0.0,0.6,fract(uTime*0.05+seed)) * smoothstep(1.0,0.7,fract(uTime*0.05+seed)); }`,
    fragmentShader: `uniform float uDay; varying float vA; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; float a = (1.0-d*2.0)*vA; vec3 c = mix(vec3(0.6,0.7,0.8), vec3(1.0,0.9,0.75), uDay); gl_FragColor = vec4(c, a*mix(0.18,0.32,uDay)); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), []);

  useEffect(() => {
    const set = (ref: THREE.InstancedMesh | null, ms: THREE.Matrix4[]) => { if (!ref) return; ms.forEach((m, i) => ref.setMatrixAt(i, m)); ref.instanceMatrix.needsUpdate = true; };
    set(pierRef.current, arches.pierM); set(lintelRef.current, arches.lintelM); set(towerRef.current, arches.towerM); set(ruinRef.current, ruins);
    markReady("world");
  }, [arches, ruins, markReady]);

  useFrame(({ gl }) => {
    sky.uniforms.uDay.value = sim.day;
    sky.uniforms.uSunDir.value.copy(sim.sunDir);
    sky.uniforms.uMoonDir.value.copy(sim.moonDir);
    water.uniforms.uDay.value = sim.day;
    water.uniforms.uFlow.value = sim.flow;
    water.uniforms.uSunDir.value.copy(sim.keyDir);
    (water.uniforms.uSunColor.value as THREE.Color).setRGB(THREE.MathUtils.lerp(0.5, 1.0, sim.day), THREE.MathUtils.lerp(0.6, 0.9, sim.day), THREE.MathUtils.lerp(0.8, 0.7, sim.day));
    dustMat.uniforms.uTime.value = sim.time; dustMat.uniforms.uDay.value = sim.day; dustMat.uniforms.uPx.value = gl.getPixelRatio();
    // cistern level rises with the night's yield
    if (waterRef1.current) waterRef1.current.position.y = -1.25 + 0.9 * sim.flow;
    if (waterRef2.current) waterRef2.current.position.y = -0.7 + 0.5 * sim.flow;
  });

  return (
    <group>
      <mesh material={sky} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[1500, 48, 32]} />
      </mesh>
      <mesh geometry={terrain} material={salt} receiveShadow position={[0, -1.3, 0]} />
      <mesh geometry={basin} material={stone} receiveShadow castShadow />
      <mesh ref={waterRef1} geometry={ringWater} material={water} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]} />
      <mesh ref={waterRef2} geometry={ringWater2} material={water} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.7, 0]} />
      {/* sluice notches where veins meet the inner channel */}
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return <mesh key={i} material={stoneDark} position={[Math.cos(a) * 16.4, 0.95, Math.sin(a) * 16.4]} rotation={[0, -a, 0]} castShadow receiveShadow><boxGeometry args={[2.4, 0.5, 1.1]} /></mesh>; })}
      <instancedMesh ref={pierRef} args={[undefined, stone, arches.pierM.length]} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
      <instancedMesh ref={lintelRef} args={[undefined, stoneDark, arches.lintelM.length]} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
      <instancedMesh ref={towerRef} args={[undefined, stone, arches.towerM.length]} castShadow receiveShadow><cylinderGeometry args={[0.8, 1, 1, 8]} /></instancedMesh>
      {stones.map((s, i) => (
        <group key={i} position={s.pos} rotation={[s.lean, s.rot, s.lean * 0.5]}>
          <mesh material={stone} position={[0, s.h / 2, 0]} castShadow receiveShadow><boxGeometry args={[1.4, s.h, 0.7]} /></mesh>
          <mesh material={stoneDark} position={[0, s.h + 0.25, 0]} castShadow><boxGeometry args={[1.8, 0.5, 1.0]} /></mesh>
        </group>
      ))}
      <instancedMesh ref={ruinRef} args={[undefined, stoneDark, ruins.length]} receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
      <points geometry={dust} material={dustMat} frustumCulled={false} />
    </group>
  );
}
