import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { meshSDF, sdEllipsoid, sdRoundBox, sdRoundCone, smax, smin } from "../core/sdf";
import { T, useTimeline, seg, easeOutCubic, easeInOutCubic, smoothstep, lerp } from "../core/timeline";
import { dsShell, dsButton, dsSymbol, dsWhitePart, dsStickRubber, blackGloss, blackMatte } from "./materials";

/* --------------------------------------------------------------- */
/*  DualSense body (160 × 66 × 106 mm) – local axes:               */
/*  x = width, y = up (face), z = towards the player (grips)        */
/* --------------------------------------------------------------- */
function dsSDF(x: number, y: number, z: number) {
  const ax = Math.abs(x);
  let d = sdRoundBox(x, y + 0.005, z + 0.07, 0.4, 0.145, 0.25, 0.12);
  const dw = sdEllipsoid(ax - 0.5, y + 0.005, z + 0.1, 0.275, 0.16, 0.265);
  d = smin(d, dw, 0.12);
  const dg = sdRoundCone(ax, y, z, 0.52, -0.03, 0.02, 0.6, -0.28, 0.5, 0.165, 0.125);
  d = smin(d, dg, 0.15);
  d = smax(d, y - 0.13, 0.07); // flat face
  d = smax(d, -sdEllipsoid(x, y + 0.05, z - 0.44, 0.3, 0.4, 0.24), 0.09); // crotch between grips
  return d;
}

let cachedShell: THREE.BufferGeometry | null = null;
const shellGeo = () =>
  (cachedShell ??= meshSDF(dsSDF, [-0.84, -0.47, -0.43], [0.84, 0.2, 0.7], 0.0095));

const TOP = 0.13;

function lathe(points: [number, number][], seg = 48) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}

function symbolGeos() {
  const thick = 0.004;
  const ex = (s: THREE.Shape) => {
    const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 32 });
    g.rotateX(-Math.PI / 2);
    return g;
  };
  const tri = (r: number) => {
    const s = new THREE.Shape();
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
      const p = [Math.cos(a) * r, Math.sin(a) * r];
      if (i === 0) s.moveTo(p[0], p[1]);
      else s.lineTo(p[0], p[1]);
    }
    s.closePath();
    return s;
  };
  const triS = tri(0.026);
  const hole = tri(0.016);
  triS.holes.push(new THREE.Path(hole.getPoints().reverse()));
  const sq = new THREE.Shape();
  sq.moveTo(-0.019, -0.019); sq.lineTo(0.019, -0.019); sq.lineTo(0.019, 0.019); sq.lineTo(-0.019, 0.019); sq.closePath();
  const sqh = new THREE.Path();
  sqh.moveTo(-0.012, -0.012); sqh.lineTo(-0.012, 0.012); sqh.lineTo(0.012, 0.012); sqh.lineTo(0.012, -0.012); sqh.closePath();
  sq.holes.push(sqh);
  const circ = new THREE.Shape();
  circ.absarc(0, 0, 0.022, 0, Math.PI * 2, false);
  const ch = new THREE.Path();
  ch.absarc(0, 0, 0.015, 0, Math.PI * 2, true);
  circ.holes.push(ch);
  const bar = new THREE.Shape();
  bar.moveTo(-0.028, -0.0035); bar.lineTo(0.028, -0.0035); bar.lineTo(0.028, 0.0035); bar.lineTo(-0.028, 0.0035); bar.closePath();
  const b1 = ex(bar); b1.rotateY(Math.PI / 4);
  const b2 = ex(bar); b2.rotateY(-Math.PI / 4);
  return { tri: ex(triS), sq: ex(sq), circ: ex(circ), cross: [b1, b2] };
}

function dpadGeo() {
  const s = new THREE.Shape();
  s.moveTo(-0.032, 0.03);
  s.lineTo(0.032, 0.03);
  s.lineTo(0.032, 0.095);
  s.quadraticCurveTo(0.032, 0.105, 0.022, 0.105);
  s.lineTo(-0.022, 0.105);
  s.quadraticCurveTo(-0.032, 0.105, -0.032, 0.095);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.022, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3, curveSegments: 8,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

export const DS_REST = new THREE.Vector3(2.3, 0, 2.05);
export const DS_YAW = -0.62;
const DS_PITCH = -0.3;

export function Controller() {
  const shell = shellGeo();
  const sym = useMemo(symbolGeos, []);
  const dpad = useMemo(dpadGeo, []);
  const btnGeo = useMemo(
    () => lathe([[0, 0.046], [0.03, 0.044], [0.044, 0.036], [0.05, 0.024], [0.051, 0], [0, 0]], 40),
    [],
  );
  const capGeo = useMemo(
    () =>
      lathe([[0, 0.07], [0.05, 0.074], [0.075, 0.082], [0.09, 0.083], [0.094, 0.074], [0.09, 0.062], [0.05, 0.056], [0.034, 0.05], [0.034, 0]], 48),
    [],
  );
  const touchGeo = useMemo(() => new RoundedBoxGeometry(0.6, 0.04, 0.25, 4, 0.018), []);
  const bumperGeo = useMemo(() => new RoundedBoxGeometry(0.26, 0.06, 0.085, 4, 0.026), []);
  const trigGeo = useMemo(() => new RoundedBoxGeometry(0.22, 0.17, 0.06, 4, 0.028), []);
  const pillGeo = useMemo(() => new RoundedBoxGeometry(0.03, 0.022, 0.075, 3, 0.01), []);
  const lightMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#000", toneMapped: false }), []);
  const micLed = useMemo(() => new THREE.MeshBasicMaterial({ color: "#000", toneMapped: false }), []);
  const symGlow = useMemo(
    () => [0, 1, 2, 3].map(() => {
      const m = dsSymbol.clone();
      m.emissive = new THREE.Color(0, 0, 0);
      return m;
    }),
    [],
  );

  // resting height so the grips & triggers touch the floor
  const restY = useMemo(() => {
    const p = shell.attributes.position as THREE.BufferAttribute;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(DS_PITCH, 0, 0));
    const v = new THREE.Vector3();
    let mn = Infinity;
    for (let i = 0; i < p.count; i += 3) {
      v.fromBufferAttribute(p, i).applyQuaternion(q);
      mn = Math.min(mn, v.y);
    }
    return -mn + 0.002;
  }, [shell]);

  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const btns = useRef<(THREE.Group | null)[]>([]);
  const sticks = useRef<(THREE.Group | null)[]>([]);
  const r2 = useRef<THREE.Group>(null!);
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(9.5, 3.2, 5.6),
        new THREE.Vector3(6.4, 2.3, 4.6),
        new THREE.Vector3(4.0, 1.0, 3.0),
        new THREE.Vector3(DS_REST.x, 0, DS_REST.z),
      ], false, "centripetal"),
    [],
  );
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const t = useTimeline.getState().time;
    const C = T.controller[0];
    const fly = seg(t, C, C + 3.8, easeOutCubic);
    root.current.visible = t > C - 0.01;
    curve.getPoint(fly, pos);
    const land = fly; // 0..1
    pos.y += restY * smoothstep(0.6, 1, land) + (1 - smoothstep(0.6, 1, land)) * (restY + 0.0);
    // landing bounce
    const tb = t - (C + 3.8);
    if (tb > 0) pos.y += Math.abs(Math.sin(tb * 18)) * 0.03 * Math.exp(-tb * 7);
    // haptic rumble when the trigger is pulled
    const rumble = smoothstep(C + 6.6, C + 6.75, t) * (1 - smoothstep(C + 7.3, C + 7.6, t));
    pos.x += Math.sin(t * 160) * 0.004 * rumble;
    pos.z += Math.cos(t * 190) * 0.003 * rumble;
    root.current.position.copy(pos);
    const r = 1 - fly;
    root.current.rotation.set(
      lerp(DS_PITCH, -0.9, r),
      DS_YAW - r * 2.1,
      r * Math.PI * 2 * 1.0 + Math.sin(t * 40) * 0.003 * rumble,
      "YXZ",
    );

    // light bar
    const lb = smoothstep(C + 2.6, C + 3.2, t);
    const breath = 0.75 + 0.25 * Math.sin(t * 2.2);
    const flash = Math.exp(-Math.pow((t - (C + 3.85)) / 0.15, 2)) * 1.5;
    lightMat.color.setRGB(0.15 * lb * (breath + flash), 0.55 * lb * (breath + flash) * 1.4, 2.6 * lb * (breath + flash));

    // face buttons press in sequence: △ ○ × □
    btns.current.forEach((b, i) => {
      if (!b) return;
      const tp = C + 5.2 + i * 0.32;
      const press = Math.exp(-Math.pow((t - tp) / 0.07, 2));
      b.position.y = TOP - 0.012 * press;
      const glow = Math.exp(-Math.pow((t - tp - 0.05) / 0.25, 2));
      const col = [[0.2, 1, 0.75], [1, 0.3, 0.38], [0.4, 0.6, 1], [1, 0.45, 0.85]][i];
      symGlow[i].emissive.setRGB(col[0] * glow * 2.5, col[1] * glow * 2.5, col[2] * glow * 2.5);
    });
    // sticks flick
    sticks.current.forEach((s, i) => {
      if (!s) return;
      const a = C + 6.0 + i * 0.25;
      const k = Math.sin(seg(t, a, a + 0.6, easeInOutCubic) * Math.PI);
      s.rotation.set(k * 0.25 * (i ? 1 : -1), 0, k * 0.2);
    });
    // adaptive trigger pull
    const pull = Math.sin(seg(t, C + 6.5, C + 7.7, easeInOutCubic) * Math.PI);
    r2.current.rotation.x = -0.45 - pull * 0.35;
    micLed.color.setRGB(0, 0, 0);
    body.current.position.y = 0;
  });

  const FB = [
    { x: 0.5, z: -0.205, geo: "tri" },
    { x: 0.6, z: -0.105, geo: "circ" },
    { x: 0.5, z: -0.005, geo: "cross" },
    { x: 0.4, z: -0.105, geo: "sq" },
  ] as const;

  return (
    <group ref={root}>
      <group ref={body}>
        <mesh geometry={shell} material={dsShell} castShadow receiveShadow />
        {/* touchpad */}
        <mesh geometry={touchGeo} material={dsWhitePart} position={[0, TOP + 0.002, -0.19]} rotation={[0.04, 0, 0]} castShadow />
        {/* light bars around the touchpad */}
        {[-1, 1].map((s) => (
          <mesh key={s} material={lightMat} position={[s * 0.309, TOP + 0.004, -0.2]}>
            <boxGeometry args={[0.01, 0.012, 0.22]} />
          </mesh>
        ))}
        {/* create / options */}
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={pillGeo} material={dsButton} position={[s * 0.37, TOP + 0.006, -0.27]} rotation={[0, s * 0.35, 0]} />
        ))}
        {/* d‑pad */}
        <group position={[-0.5, TOP - 0.006, -0.105]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} geometry={dpad} material={dsButton} rotation={[0, (i * Math.PI) / 2, 0]} castShadow />
          ))}
        </group>
        {/* face buttons */}
        {FB.map((b, i) => (
          <group key={i} position={[b.x, TOP, b.z]} ref={(g) => { btns.current[i] = g; }}>
            <mesh geometry={btnGeo} material={dsButton} castShadow />
            {b.geo === "cross" ? (
              sym.cross.map((g, k) => <mesh key={k} geometry={g} material={symGlow[i]} position={[0, 0.044, 0]} />)
            ) : (
              <mesh geometry={sym[b.geo]} material={symGlow[i]} position={[0, 0.044, b.geo === "tri" ? -0.003 : 0]} />
            )}
          </group>
        ))}
        {/* sticks */}
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * 0.235, TOP - 0.01, 0.13]}>
            <mesh material={blackMatte} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
              <ringGeometry args={[0.095, 0.112, 48]} />
            </mesh>
            <group ref={(g) => { sticks.current[i] = g; }}>
              <mesh material={blackMatte} scale={[1, 0.55, 1]}>
                <sphereGeometry args={[0.092, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
              <mesh geometry={capGeo} material={dsStickRubber} castShadow />
            </group>
          </group>
        ))}
        {/* PS button & mute */}
        <mesh material={blackGloss} position={[0, TOP, 0.165]}>
          <cylinderGeometry args={[0.033, 0.035, 0.03, 40]} />
        </mesh>
        <mesh material={dsSymbol} position={[0, TOP + 0.0155, 0.165]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.018, 0.022, 40]} />
        </mesh>
        <mesh material={blackGloss} position={[0, TOP + 0.002, 0.235]}>
          <boxGeometry args={[0.075, 0.016, 0.022]} />
        </mesh>
        <mesh material={micLed} position={[0, TOP + 0.011, 0.235]}>
          <boxGeometry args={[0.05, 0.002, 0.004]} />
        </mesh>
        {/* bumpers & triggers */}
        {[-1, 1].map((s) => (
          <mesh key={s} geometry={bumperGeo} material={dsButton} position={[s * 0.52, 0.085, -0.355]} castShadow />
        ))}
        <group position={[-0.53, 0.02, -0.36]} rotation={[-0.45, 0, 0]}>
          <mesh geometry={trigGeo} material={dsButton} position={[0, -0.06, -0.03]} castShadow />
        </group>
        <group ref={r2} position={[0.53, 0.02, -0.36]} rotation={[-0.45, 0, 0]}>
          <mesh geometry={trigGeo} material={dsButton} position={[0, -0.06, -0.03]} castShadow />
        </group>
        {/* USB‑C */}
        <mesh material={blackMatte} position={[0, 0.0, -0.33]}>
          <boxGeometry args={[0.05, 0.016, 0.02]} />
        </mesh>
      </group>
    </group>
  );
}
