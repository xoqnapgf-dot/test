import * as THREE from "three";
import { ACCENT, torus } from "./materials";

const skyVertex = `
  varying vec3 vDirection;
  void main(){
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
  }
`;

const skyFragment = `
  varying vec3 vDirection;
  uniform float uTime;
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  void main(){
    vec3 d=normalize(vDirection);
    float h=clamp(d.y*.5+.5,0.0,1.0);
    vec3 low=vec3(.018,.025,.03);
    vec3 mid=vec3(.034,.047,.055);
    vec3 high=vec3(.058,.075,.084);
    vec3 c=mix(low,mid,smoothstep(.0,.52,h));
    c=mix(c,high,smoothstep(.5,1.0,h)*.75);
    vec3 key=normalize(vec3(-.52,.42,.74));
    float halo=pow(max(dot(d,key),0.0),5.0);
    c+=vec3(.12,.09,.055)*halo*.62;
    vec3 cyan=normalize(vec3(.78,.12,-.56));
    c+=vec3(.02,.14,.15)*pow(max(dot(d,cyan),0.0),12.0)*.55;
    gl_FragColor=vec4(c,1.0);
  }
`;

function pointTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "rgba(225,255,246,.95)");
  g.addColorStop(0.22, "rgba(132,228,210,.55)");
  g.addColorStop(1, "rgba(132,228,210,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

export type StudioRig = {
  scene: THREE.Scene;
  stage: THREE.Group;
  dust: THREE.Points;
  key: THREE.SpotLight;
  rim: THREE.SpotLight;
  fill: THREE.PointLight;
  update: (t: number, amb: number, target: THREE.Vector3) => void;
  dispose: () => void;
};

export function createStudio(scene: THREE.Scene): StudioRig {
  const bgUniforms = { uTime: { value: 0 } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(90, 32, 20),
    new THREE.ShaderMaterial({ uniforms: bgUniforms, vertexShader: skyVertex, fragmentShader: skyFragment, side: THREE.BackSide, depthWrite: false }),
  );
  sky.renderOrder = -100;
  scene.add(sky);

  scene.fog = new THREE.FogExp2(0x141c20, 0.014);
  scene.add(new THREE.HemisphereLight(0xbed2d0, 0x131719, 1.25));

  const key = new THREE.SpotLight(0xffe0b2, 180, 38, Math.PI / 5, 0.62, 1.45);
  key.position.set(-6, 10, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.018;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 38;
  scene.add(key, key.target);

  const rim = new THREE.SpotLight(0x76e1d4, 90, 34, Math.PI / 4, 0.58, 1.2);
  rim.position.set(5, 3, -8);
  scene.add(rim, rim.target);
  const fill = new THREE.PointLight(0x89a7d4, 32, 24, 2);
  fill.position.set(4, 0.5, 6);
  scene.add(fill);
  const warm = new THREE.PointLight(0xe5a976, 19, 18, 2);
  warm.position.set(-7, -1, 1.5);
  scene.add(warm);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(220, 220),
    new THREE.MeshStandardMaterial({ color: 0x151a1d, roughness: 0.42, metalness: 0.36, envMapIntensity: 0.8 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.85;
  floor.receiveShadow = true;
  scene.add(floor);

  const stage = new THREE.Group();
  stage.position.y = -2.62;
  scene.add(stage);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(4.15, 4.23, 0.28, 128, 1, false),
    new THREE.MeshPhysicalMaterial({ color: 0x20272a, metalness: 0.72, roughness: 0.3, clearcoat: 0.52, clearcoatRoughness: 0.22, envMapIntensity: 1.15 }),
  );
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  stage.add(plinth);

  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(3.95, 4.02, 0.055, 128),
    new THREE.MeshStandardMaterial({ color: 0x30393a, metalness: 0.65, roughness: 0.27, envMapIntensity: 1.2 }),
  );
  top.position.y = 0.167;
  top.receiveShadow = true;
  stage.add(top);

  const lip = torus(4.06, 0.018, new THREE.MeshBasicMaterial({ color: ACCENT, toneMapped: false }));
  lip.position.y = 0.105;
  stage.add(lip);
  const lip2 = torus(3.86, 0.008, new THREE.MeshBasicMaterial({ color: 0xe7bd83, toneMapped: false }));
  lip2.position.y = 0.2;
  stage.add(lip2);

  // Radial tick marks etched into the display dais.
  const ticks = new THREE.Group();
  const tickMat = new THREE.MeshBasicMaterial({ color: 0x77958f, transparent: true, opacity: 0.42 });
  const tickGeo = new THREE.BoxGeometry(0.018, 0.008, 0.18);
  const tickMesh = new THREE.InstancedMesh(tickGeo, tickMat, 96);
  const tick = new THREE.Object3D();
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const r = i % 8 === 0 ? 3.68 : 3.78;
    tick.position.set(Math.cos(a) * r, 0.202, Math.sin(a) * r);
    tick.rotation.y = -a;
    tick.updateMatrix();
    tickMesh.setMatrixAt(i, tick.matrix);
  }
  tickMesh.instanceMatrix.needsUpdate = true;
  ticks.add(tickMesh);
  stage.add(ticks);

  // Slow orbital guide rings behind the object.
  const rings: THREE.Mesh[] = [];
  const ringMats = [
    new THREE.MeshBasicMaterial({ color: 0x5d7e7a, transparent: true, opacity: 0.24 }),
    new THREE.MeshBasicMaterial({ color: 0x6cd4c5, transparent: true, opacity: 0.21 }),
    new THREE.MeshBasicMaterial({ color: 0xb18963, transparent: true, opacity: 0.16 }),
  ];
  [
    { r: 5.6, y: -0.9, z: -2.9, rot: 0.48, arc: 4.45 },
    { r: 6.4, y: 0.2, z: -3.3, rot: -0.38, arc: 4.9 },
    { r: 7.15, y: -0.25, z: -4.0, rot: 0.7, arc: 5.45 },
  ].forEach((s, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(s.r, 0.009, 6, 140, s.arc), ringMats[i]);
    m.position.set(0, s.y, s.z);
    m.rotation.set(s.rot, i * 0.38, i * 0.17);
    m.userData.baseRotation = m.rotation.z;
    scene.add(m);
    rings.push(m);
  });

  // Animated fine dust, deliberately sparse, with no detached UI labels on the object.
  const count = 230;
  const points = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    points[i * 3] = (Math.random() - 0.5) * 19;
    points[i * 3 + 1] = -2 + Math.random() * 10;
    points[i * 3 + 2] = (Math.random() - 0.5) * 13;
    seeds[i] = Math.random();
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(points, 3));
  const dust = new THREE.Points(
    pg,
    new THREE.PointsMaterial({ map: pointTexture(), color: 0xbfeae1, size: 0.11, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }),
  );
  scene.add(dust);
  dust.userData.seeds = seeds;

  // A few hand-placed luminous marks define depth without becoming a UI overlay.
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 9),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: "varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader: `varying vec2 vUv; void main(){float d=length((vUv-.5)*vec2(1.3,1.0)); float a=exp(-d*4.2)*.12; gl_FragColor=vec4(.20,.54,.51,a);}`,
    }),
  );
  halo.position.set(0, 0.35, -5.3);
  scene.add(halo);

  const update = (t: number, amb: number, target: THREE.Vector3) => {
    bgUniforms.uTime.value = amb;
    stage.rotation.y = Math.sin(amb * 0.12) * 0.025;
    key.target.position.copy(target);
    rim.target.position.copy(target);
    key.intensity = 168 + Math.sin(t * 0.14) * 10;
    fill.intensity = 29 + Math.sin(amb * 0.45) * 4;
    rings.forEach((r, i) => {
      const direction = i % 2 ? -1 : 1;
      r.rotation.z = (r.userData.baseRotation as number) + direction * amb * 0.005 * (i + 1);
    });
    const pos = dust.geometry.attributes.position as THREE.BufferAttribute;
    const s = dust.userData.seeds as Float32Array;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + 0.002 + s[i] * 0.009;
      if (y > 8) y = -2;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(amb * 0.3 + s[i] * 20) * 0.0015);
    }
    pos.needsUpdate = true;
  };

  const dispose = () => {
    const owned = [sky, floor, ...stage.children, ...rings, dust, halo];
    owned.forEach((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      } else if (obj instanceof THREE.Group) {
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose();
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((m) => m.dispose());
          }
        });
      }
    });
  };

  return { scene, stage, dust, key, rim, fill, update, dispose };
}

export function studioScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x11181b);
  return scene;
}