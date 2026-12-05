// Deterministic particle FX (sparks, tyre smoke, steam, air puffs). Every particle is an analytic
// function of the sim clock uS, so scrubbing / slow-motion are exact. No CPU simulation.
import * as THREE from 'three';
import { CORNERS, S_STOP, S_GO, T_GO, cornerTimes, carX, carSpeed } from './timeline';
import { wheelDropPoint, hoseAnchor, rdOf } from './choreo';
import { mulberry32 } from './math';

const V3 = THREE.Vector3;

export interface FxRig {
  group: THREE.Group;
  update(s: number, heightPx: number, fovDeg: number): void;
}

export function buildFx(): FxRig {
  const rnd = mulberry32(99);
  const group = new THREE.Group();

  // ---------------------------------------------------------------- sparks
  const sp = { pos: [] as number[], vel: [] as number[], birth: [] as number[], life: [] as number[], lag: [] as number[], size: [] as number[] };
  const TRAIL = 6;
  function spark(
    b0: number,
    spread: number,
    posFn: (b: number) => THREE.Vector3,
    dir: THREE.Vector3,
    vmin: number,
    vmax: number,
    cone: number,
    count: number,
    life: number
  ) {
    for (let i = 0; i < count; i++) {
      const b = b0 + rnd() * spread;
      const p = posFn(b);
      const d = dir.clone().add(new V3((rnd() - 0.5) * cone, (rnd() - 0.5) * cone, (rnd() - 0.5) * cone)).normalize();
      const v = vmin + rnd() * (vmax - vmin);
      const l = life * (0.5 + rnd() * 0.7);
      const sz = 0.7 + rnd() * 1.2;
      for (let j = 0; j < TRAIL; j++) {
        sp.pos.push(p.x, p.y, p.z);
        sp.vel.push(d.x * v, d.y * v, d.z * v);
        sp.birth.push(b);
        sp.life.push(l);
        sp.lag.push(j);
        sp.size.push(sz * (1 - j / (TRAIL + 1)));
      }
    }
  }
  // smoke
  const sm = { pos: [] as number[], vel: [] as number[], birth: [] as number[], life: [] as number[], size: [] as number[], grow: [] as number[], alpha: [] as number[] };
  function smoke(
    b0: number,
    spread: number,
    posFn: (b: number) => THREE.Vector3,
    vel: THREE.Vector3,
    jitter: number,
    count: number,
    life: number,
    size: number,
    grow: number,
    alpha: number
  ) {
    for (let i = 0; i < count; i++) {
      const b = b0 + rnd() * spread;
      const p = posFn(b);
      sm.pos.push(p.x + (rnd() - 0.5) * 0.2, p.y + rnd() * 0.1, p.z + (rnd() - 0.5) * 0.2);
      sm.vel.push(vel.x + (rnd() - 0.5) * jitter, vel.y + (rnd() - 0.2) * jitter * 0.6, vel.z + (rnd() - 0.5) * jitter);
      sm.birth.push(b);
      sm.life.push(life * (0.7 + rnd() * 0.6));
      sm.size.push(size * (0.6 + rnd() * 0.8));
      sm.grow.push(grow * (0.6 + rnd() * 0.8));
      sm.alpha.push(alpha * (0.6 + rnd() * 0.8));
    }
  }

  const SB = S_STOP - 0.8;
  CORNERS.forEach((c) => {
    const T = cornerTimes(c);
    // wheel drop: sparks + dust
    const dp = wheelDropPoint(c);
    spark(S_STOP + T.dropT, 0.03, () => dp.clone(), new V3(0.3 * rdOf(c), 0.8, 0.3 * c.side), 1.5, 4.5, 1.1, 46, 0.7);
    smoke(S_STOP + T.dropT, 0.05, () => dp.clone(), new V3(0.25 * rdOf(c), 0.25, 0.15 * c.side), 0.5, 10, 1.4, 0.4, 0.5, 0.12);
    // nut sparks as the gun bites
    for (const [t0, dir] of [[T.loosenA, 1], [T.tightA, 1]] as const) {
      const nut = new V3(c.ax, c.r + 0.09, c.az + c.side * 0.2);
      spark(S_STOP + t0, 0.06, () => nut.clone(), new V3(0, 0.3, c.side * dir), 1.2, 3.2, 1.4, 16, 0.5);
    }
    // gun exhaust air puffs
    for (const [a, b] of [[T.loosenA, T.loosenB], [T.tightA, T.tightB]] as const) {
      const hs = hoseAnchor(c);
      void hs;
      smoke(S_STOP + a, b - a, () => new V3(c.ax, c.r + 0.1, c.az + c.side * 1.05), new V3(0, 0.15, c.side * 0.4), 0.4, 9, 0.9, 0.12, 0.2, 0.1);
    }
    // braking smoke from tyres as the car stops
    const wx = (b: number) => new V3(carX(b) + c.ax, 0.08, c.az);
    smoke(SB, 0.95, wx, new V3(0.4, 0.35, c.side * 0.7), 0.5, 26, 1.8, 0.45, 0.9, 0.2);
    // steam off the hot brake discs while the wheel is off
    const hub = new V3(c.ax, c.r, c.az + c.side * 0.05);
    smoke(S_STOP + T.pullB, 1.4 - T.pullB + 0.4, () => hub.clone(), new V3(0, 0.55, c.side * 0.1), 0.25, 16, 1.6, 0.16, 0.5, 0.08);
    // launch: tyre smoke + a stream of floor sparks
    if (!c.front) smoke(S_GO, 0.7, (b) => new V3(carX(b) + c.ax, 0.08, c.az), new V3(-0.5, 0.35, c.side * 0.5), 0.6, 30, 1.8, 0.5, 1.0, 0.24);
  });
  // plank sparks on launch
  spark(S_GO + 0.02, 0.45, (b) => new V3(carX(b) - 0.9, 0.04, (rnd() - 0.5) * 0.3), new V3(-0.7, 0.35, 0), 3, 8, 0.8, 70, 0.5);
  // pit entry sparks (plank touching on the way in?) none - keep clean.
  // dust cloud as the car stops
  smoke(S_STOP - 0.35, 0.5, () => new V3(0, 0.1, 0), new V3(0.3, 0.2, 0), 1.2, 22, 2.2, 0.8, 1.1, 0.1);
  void carSpeed;
  void T_GO;

  const mkGeo = (data: Record<string, number[]>, sizes: Record<string, number>) => {
    const g = new THREE.BufferGeometry();
    for (const k of Object.keys(data)) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(data[k]), sizes[k]));
    g.setAttribute('position', g.getAttribute('pos') as THREE.BufferAttribute);
    g.deleteAttribute('pos');
    return g;
  };
  const sparkGeo = mkGeo(sp, { pos: 3, vel: 3, birth: 1, life: 1, lag: 1, size: 1 });
  const smokeGeo = mkGeo(sm, { pos: 3, vel: 3, birth: 1, life: 1, size: 1, grow: 1, alpha: 1 });

  const sparkMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uS: { value: 0 }, uPx: { value: 800 } },
    vertexShader: `attribute vec3 vel; attribute float birth; attribute float life; attribute float lag; attribute float size;
      uniform float uS; uniform float uPx; varying float vK; varying float vL;
      void main(){
        float a = uS - birth - lag*0.018;
        if(a<0.0 || a>life){ gl_Position = vec4(2.0,2.0,2.0,1.0); gl_PointSize = 0.0; vK=1.0; vL=0.0; return; }
        vec3 p = position + vel*a; p.y += -4.9*a*a;
        if(p.y<0.0) p.y = -p.y*0.3;
        vK = a/life; vL = lag;
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_PointSize = max(1.5, size*0.014*uPx/ -mv.z);
        gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vK; varying float vL;
      void main(){ vec2 q = gl_PointCoord-0.5; float d = length(q); float a = smoothstep(0.5,0.05,d);
        vec3 hot = mix(vec3(1.0,0.95,0.7), vec3(1.0,0.35,0.05), clamp(vK*1.6+vL*0.08,0.0,1.0));
        float fade = (1.0-vK)*(1.0-vL*0.13);
        gl_FragColor = vec4(hot*a*fade*5.0, a*fade); }`,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.frustumCulled = false;
  sparks.renderOrder = 6;
  group.add(sparks);

  const smokeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uS: { value: 0 }, uPx: { value: 800 } },
    vertexShader: `attribute vec3 vel; attribute float birth; attribute float life; attribute float size; attribute float grow; attribute float alpha;
      uniform float uS; uniform float uPx; varying float vA;
      void main(){
        float a = uS - birth;
        if(a<0.0 || a>life){ gl_Position = vec4(2.0,2.0,2.0,1.0); gl_PointSize = 0.0; vA=0.0; return; }
        float k = a/life;
        vec3 p = position + vel*a*(1.0-0.45*k);
        vA = alpha*pow(1.0-k,1.4)*min(1.0,a*10.0);
        vec4 mv = modelViewMatrix*vec4(p,1.0);
        gl_PointSize = (size+grow*a)*uPx/ -mv.z;
        gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 q = gl_PointCoord-0.5; float d = length(q); float a = smoothstep(0.5,0.0,d); gl_FragColor = vec4(vec3(0.55,0.58,0.64), a*vA); }`,
  });
  const smokeP = new THREE.Points(smokeGeo, smokeMat);
  smokeP.frustumCulled = false;
  smokeP.renderOrder = 5;
  group.add(smokeP);

  return {
    group,
    update(s, heightPx, fovDeg) {
      const px = heightPx / (2 * Math.tan((fovDeg * Math.PI) / 360));
      sparkMat.uniforms.uS.value = s;
      smokeMat.uniforms.uS.value = s;
      sparkMat.uniforms.uPx.value = px;
      smokeMat.uniforms.uPx.value = px;
    },
  };
}
