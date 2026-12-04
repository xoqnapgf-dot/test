import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { T, useTimeline, smoothstep } from "../core/timeline";

export const TV_POS = new THREE.Vector3(0, 4.55, -4.42);
export const TV_W = 9.6;
export const TV_H = 5.4;

/* ---------------- wordmark (drawn once with the bundled font) ---------------- */
function makeLogoTexture() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 768;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  const draw = () => {
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `400 300px Michroma, "Arial Black", sans-serif`;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "40px";
    g.fillText("PS5", 1024 + 20, 300);
    g.font = `400 92px Michroma, Arial, sans-serif`;
    (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "120px";
    g.fillText("PRO", 1024 + 60, 590);
    g.fillRect(560, 486, 300, 4);
    g.fillRect(1188, 486, 300, 4);
    tex.needsUpdate = true;
  };
  draw();
  if (document.fonts) {
    document.fonts.load("400 100px Michroma").then(draw).catch(() => undefined);
    document.fonts.ready.then(draw).catch(() => undefined);
  }
  return tex;
}

/* ------------------------------ boot shader ------------------------------ */
const vert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;

const frag = /* glsl */ `
precision highp float;
uniform float uBoot;   // seconds since boot (−1 = off)
uniform float uTime;
uniform float uAspect;
uniform sampler2D uLogo;
varying vec2 vUv;
#define PI 3.14159265

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float sdTri(vec2 p, float r){ const float k=sqrt(3.0); p.x=abs(p.x)-r; p.y=p.y+r/k; if(p.x+k*p.y>0.0) p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.0; p.x-=clamp(p.x,-2.0*r,0.0); return -length(p)*sign(p.y); }
float sdBox(vec2 p, vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.0))+min(max(d.x,d.y),0.0); }
float symD(int k, vec2 q){
  if(k==0) return abs(sdTri(q - vec2(0.0,-0.12), 0.95)) ;            // triangle
  if(k==1) return abs(length(q) - 0.85);                              // circle
  if(k==2){ vec2 r = vec2(q.x+q.y, q.x-q.y)*0.7071;                   // cross
            return min(sdBox(r, vec2(1.05,0.0)), sdBox(r, vec2(0.0,1.05))); }
  return abs(sdBox(q, vec2(0.72)));                                   // square
}
vec3 symC(int k){
  if(k==0) return vec3(0.25,1.0,0.78);
  if(k==1) return vec3(1.0,0.32,0.42);
  if(k==2) return vec3(0.42,0.62,1.0);
  return vec3(1.0,0.48,0.88);
}

void main(){
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
  float b = uBoot;
  if (b < 0.0) { float sh = 0.006 + 0.01*smoothstep(0.3,1.0,uv.y)*smoothstep(0.9,0.2,uv.x); gl_FragColor = vec4(vec3(sh*0.8,sh*0.85,sh),1.0); return; }
  vec3 col = vec3(0.0);

  /* 1 ─ power‑on line */
  float grow = smoothstep(0.0, 0.4, b);
  float open = smoothstep(0.35, 1.0, b);
  float lfade = 1.0 - smoothstep(0.9, 1.7, b);
  float hw = grow * uAspect * 0.52;
  float lmask = smoothstep(hw, hw - 0.25, abs(p.x));
  float thick = mix(0.002, 0.6, open*open);
  col += vec3(0.75,0.88,1.25) * lmask * exp(-abs(p.y)/(thick*0.3+0.0015)) * lfade * 2.2;

  /* 2 ─ deep‑blue ambient field */
  float bg = smoothstep(0.7, 2.5, b);
  float vig = 1.0 - smoothstep(0.15, 1.15, length(p*vec2(0.75,1.25)));
  vec3 bgc = mix(vec3(0.002,0.005,0.02), vec3(0.008,0.04,0.16), vig);
  float rib = 0.0;
  for (int i=0;i<6;i++){
    float fi = float(i);
    float y = 0.16*sin(p.x*(1.0+fi*0.19) + uTime*(0.22+fi*0.04) + fi*1.9) - 0.16 + fi*0.045;
    float w = 0.004 + 0.009*fi/6.0;
    rib += exp(-pow((p.y-y)/w, 2.0)) * (0.22 + 0.14*sin(p.x*2.7 + uTime*0.8 + fi));
    rib += exp(-abs(p.y-y)/0.13) * 0.028;
  }
  bgc += vec3(0.12,0.36,1.0) * rib * 0.42;
  for (int i=0;i<3;i++){
    float fi = float(i);
    vec2 g = p*(5.0+fi*5.5) + vec2(uTime*0.04*(1.0+fi), uTime*0.025);
    vec2 id = floor(g); vec2 f = fract(g)-0.5;
    float h = hash(id + fi*13.0);
    vec2 o = vec2(hash(id+3.1), hash(id+7.7)) - 0.5;
    float d = length(f - o*0.6);
    float tw = 0.5 + 0.5*sin(uTime*1.7 + h*40.0);
    bgc += vec3(0.45,0.65,1.0) * smoothstep(0.09, 0.0, d) * step(0.83, h) * tw * 0.45/(1.0+fi);
  }
  col += bgc * bg;

  /* 3 ─ the four symbols: draw‑on, float, spiral & converge */
  float conv = smoothstep(5.3, 6.75, b);
  float gather = smoothstep(4.5, 5.6, b);
  float vanish = 1.0 - smoothstep(6.55, 6.85, b);
  for (int k=0;k<4;k++){
    float fk = float(k);
    float appear = 2.15 + fk*0.38;
    float draw = smoothstep(appear, appear+0.95, b);
    vec2 base = vec2((fk-1.5)*0.29, 0.025*sin(uTime*1.25 + fk*1.3));
    float ang = conv*conv*4.2 + fk*PI*0.5 + PI*0.25;
    vec2 orb = vec2(cos(ang), sin(ang)) * 0.24 * (1.0 - conv);
    vec2 pos = mix(base, orb, gather);
    float sc = 0.072 * (1.0 - 0.75*conv);
    vec2 q = (p - pos) / sc;
    float d = symD(k, q);
    float aa = fwidth(d);
    float stroke = 1.0 - smoothstep(0.075, 0.075 + aa*1.5, d);
    float glow = exp(-d*3.5) * 0.4;
    float a = fract(atan(q.x, q.y)/(2.0*PI) + 1.0);
    float reveal = 1.0 - smoothstep(draw - 0.03, draw, a);
    reveal = max(reveal, step(0.999, draw));
    col += symC(k) * (stroke*1.8 + glow) * reveal * vanish * bg;
  }

  /* convergence flash, shockwave, god‑rays */
  float r = length(p);
  float fl = exp(-pow((b-6.82)/0.11, 2.0));
  col += vec3(0.85,0.92,1.25) * fl * (exp(-r*2.4)*5.0 + 0.35);
  float sw = smoothstep(6.8, 8.6, b);
  col += vec3(0.4,0.7,1.5) * exp(-pow((r - sw*1.25)/0.012, 2.0)) * (1.0 - sw) * 2.4;
  float rays = pow(0.5+0.5*sin(atan(p.y,p.x)*22.0 + uTime*0.25), 10.0) * exp(-r*2.2);
  col += vec3(0.3,0.5,1.0) * rays * smoothstep(6.8,7.1,b) * (1.0 - smoothstep(7.3,9.2,b)) * 1.4;

  /* 4 ─ wordmark */
  vec2 luv = vec2(p.x/1.08 + 0.5, p.y/0.405 + 0.5 - 0.02);
  if (luv.x > 0.0 && luv.x < 1.0 && luv.y > 0.0 && luv.y < 1.0){
    float L = texture2D(uLogo, luv).r;
    float Lb = texture2D(uLogo, luv, 3.5).r;
    float rev = smoothstep(7.0, 8.5, b);
    float m = 1.0 - smoothstep(rev*0.6 - 0.05, rev*0.6, abs(p.x));
    float gp1 = mix(-0.8, 0.8, smoothstep(8.3, 9.5, b));
    float cyc = fract((b - 9.5)/6.0);
    float gp2 = mix(-0.8, 0.8, smoothstep(0.0, 0.2, cyc)) ;
    float gp = b < 9.6 ? gp1 : gp2;
    float glint = exp(-pow((p.x - gp + p.y*0.45)/0.045, 2.0));
    float breathe = 0.92 + 0.08*sin(uTime*1.3);
    col = mix(col, vec3(1.0)*(1.15 + glint*2.4)*breathe, L*m);
    col += vec3(0.25,0.5,1.0) * Lb * m * 0.55;
  }

  col *= 0.975 + 0.025*sin(uv.y*1400.0);
  col *= smoothstep(0.0, 0.004, uv.x) * smoothstep(0.0, 0.004, 1.0-uv.x) * smoothstep(0.0,0.006,uv.y) * smoothstep(0.0,0.006,1.0-uv.y);
  gl_FragColor = vec4(col, 1.0);
}
`;

/** CPU mirror of the screen's overall brightness (for the area light) */
export function screenLight(t: number) {
  const b = t - T.boot[0];
  if (b < 0) return { i: 0, r: 0, g: 0, bl: 0 };
  const line = smoothstep(0, 0.4, b) * (1 - smoothstep(0.9, 1.7, b)) * 1.4;
  const bg = smoothstep(0.7, 2.5, b) * 0.9;
  const sym = smoothstep(2.2, 3.6, b) * (1 - smoothstep(6.5, 6.9, b)) * 0.5;
  const fl = Math.exp(-Math.pow((b - 6.82) / 0.13, 2)) * 5;
  const logo = smoothstep(7.0, 8.5, b) * 1.1;
  const i = line + bg + sym + fl + logo;
  const white = (line + fl * 0.8 + logo * 0.6) / Math.max(i, 1e-3);
  return { i, r: 0.25 + 0.75 * white, g: 0.45 + 0.5 * white, bl: 1.0 };
}

export function TV() {
  useEffect(() => {
    RectAreaLightUniformsLib.init();
  }, []);
  const logo = useMemo(makeLogoTexture, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: {
          uBoot: { value: -1 },
          uTime: { value: 0 },
          uAspect: { value: TV_W / TV_H },
          uLogo: { value: logo },
        },
        toneMapped: false,
      }),
    [logo],
  );
  const frame = useMemo(() => new RoundedBoxGeometry(TV_W + 0.1, TV_H + 0.1, 0.14, 4, 0.03), []);
  const standby = useMemo(() => new THREE.MeshBasicMaterial({ color: "#000", toneMapped: false }), []);
  const light = useRef<THREE.RectAreaLight>(null!);

  useFrame(() => {
    const t = useTimeline.getState().time;
    const b = t - T.boot[0];
    mat.uniforms.uBoot.value = b;
    mat.uniforms.uTime.value = t;
    const s = screenLight(t);
    light.current.intensity = s.i * 2.6;
    light.current.color.setRGB(s.r, s.g, s.bl);
    // standby LED: red → white as the console wakes it
    const on = smoothstep(T.led[0] + 0.3, T.led[0] + 0.6, t);
    const red = 1 - on;
    standby.color.setRGB(1.2 * red + 1.6 * on * 0.6, 0.06 * red + 1.6 * on * 0.6, 0.04 * red + 1.6 * on * 0.7);
  });

  return (
    <group position={TV_POS}>
      <mesh geometry={frame} position={[0, 0, -0.075]} castShadow receiveShadow>
        <meshStandardMaterial color="#0c0d10" roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh material={mat} position={[0, 0, 0.0]}>
        <planeGeometry args={[TV_W, TV_H]} />
      </mesh>
      <mesh material={standby} position={[TV_W / 2 - 0.35, -TV_H / 2 - 0.03, 0.01]}>
        <boxGeometry args={[0.035, 0.012, 0.01]} />
      </mesh>
      <rectAreaLight ref={light} args={["#4a7dff", 0, TV_W, TV_H]} position={[0, 0, 0.08]} rotation={[0, Math.PI, 0]} />
    </group>
  );
}
