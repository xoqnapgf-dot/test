import * as THREE from "three";

/** Ashima / Stefan Gustavson 3D simplex noise + fbm helpers (MIT). */
export const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float fbm3(vec3 p){float s=0.0;float a=0.5;for(int i=0;i<5;i++){s+=a*snoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=0.5;}return s;}
float fbm3lo(vec3 p){float s=0.0;float a=0.5;for(int i=0;i<3;i++){s+=a*snoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=0.5;}return s;}
float hash13(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
`;

/** Nebula sky dome — domain-warped fbm (Book of Shaders ch.13) + hashed stars. */
export function makeSkyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uTop: { value: new THREE.Color(0x05060f) },
      uMid: { value: new THREE.Color(0x1b1440) },
      uLow: { value: new THREE.Color(0x3a2a52) },
      uNebA: { value: new THREE.Color(0x3e7bd6) },
      uNebB: { value: new THREE.Color(0xc0508a) },
      uDream: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){ vDir = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w; }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      uniform float uTime; uniform vec3 uTop,uMid,uLow,uNebA,uNebB; uniform float uDream;
      varying vec3 vDir;
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = mix(uLow, uMid, smoothstep(-0.35, 0.15, h));
        col = mix(col, uTop, smoothstep(0.1, 0.85, h));
        // domain-warped nebula
        vec3 q = d*2.2 + vec3(0.0, uTime*0.004, 0.0);
        float w1 = fbm3lo(q*1.3);
        float n = fbm3(q + vec3(w1*1.6, w1, -w1));
        float neb = smoothstep(-0.05, 0.75, n) * (0.55 + 0.45*smoothstep(-0.6,0.4,h));
        vec3 nebCol = mix(uNebA, uNebB, smoothstep(-0.3, 0.6, fbm3lo(q*0.7+4.0)));
        col += nebCol * neb * 0.55;
        // dust lanes
        col *= 1.0 - 0.45*smoothstep(0.35,0.8, fbm3lo(q*3.0+9.0))*neb;
        // stars (3 layers)
        for(int k=0;k<3;k++){
          float sc = 140.0 + float(k)*170.0;
          vec3 cell = floor(d*sc);
          float r = hash13(cell + float(k)*17.0);
          if(r > 0.986){
            vec3 c = (cell+0.5)/sc;
            float dd = length(d - normalize(c))*sc;
            float tw = 0.6 + 0.4*sin(uTime*(1.0+r*4.0) + r*90.0);
            float s = smoothstep(0.55, 0.0, dd) * tw * (r-0.986)*90.0;
            col += mix(vec3(0.7,0.8,1.0), vec3(1.0,0.85,0.6), hash13(cell+3.0)) * s;
          }
        }
        // dream tint
        col = mix(col, mix(vec3(0.98,0.78,0.86), vec3(0.62,0.7,1.0), smoothstep(-0.2,0.7,h)) * (0.85+0.25*n), uDream*0.85);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Animated plasma star surface (HDR so bloom picks it up). */
export function makeStarMaterial(color = new THREE.Color(1.0, 0.62, 0.25), intensity = 3.0) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: color }, uI: { value: intensity } },
    vertexShader: /* glsl */ `varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `${NOISE_GLSL}
      uniform float uTime; uniform vec3 uColor; uniform float uI; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){
        vec3 p = normalize(vP)*2.5;
        float n = fbm3(p + vec3(uTime*0.12, -uTime*0.07, uTime*0.05));
        float g = abs(snoise(p*4.0 + uTime*0.3));
        float fres = pow(1.0 - max(dot(vN, vV), 0.0), 2.0);
        vec3 c = mix(uColor*0.6, vec3(1.0,0.95,0.8), smoothstep(-0.2,0.6,n));
        c += uColor * (1.0-g) * 0.5;
        c *= uI * (0.8 + fres*1.4);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

/** Thin-film iridescent bubble. */
export function makeBubbleMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 }, uPop: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ vP=position; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `${NOISE_GLSL}
      uniform float uTime; uniform float uPop; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      vec3 film(float t){ return 0.5+0.5*cos(6.2831*(vec3(0.0,0.33,0.67)+t)); }
      void main(){
        float ndv = max(dot(normalize(vN), normalize(vV)), 0.0);
        float fres = pow(1.0-ndv, 2.5);
        float thick = snoise(vP*1.6 + vec3(0.0,uTime*0.25,0.0))*0.5 + vP.y*0.4 + uTime*0.05;
        vec3 c = film(thick*1.3 + ndv*0.8) * (0.25 + fres*1.6);
        float spec = pow(max(dot(reflect(-normalize(vV), normalize(vN)), normalize(vec3(0.4,0.8,0.3))),0.0), 60.0);
        c += vec3(1.6)*spec;
        float a = clamp(0.06 + fres*0.75 + spec, 0.0, 1.0) * (1.0-uPop);
        gl_FragColor = vec4(c, a);
      }`,
  });
}

/** Stylized-realistic water: animated normal ripples, fresnel to sky, depth tint, sun glint. */
export function makeWaterMaterial(deep = new THREE.Color(0x0a3a4a), shallow = new THREE.Color(0x2b8c8f), glow = 0) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: deep },
      uShallow: { value: shallow },
      uSky: { value: new THREE.Color(0x8fb4d9) },
      uSun: { value: new THREE.Vector3(0.5, 0.8, 0.3).normalize() },
      uGlow: { value: glow },
      uRound: { value: 0 },
    },
    vertexShader: /* glsl */ `varying vec3 vW; varying vec2 vUv;
      void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `${NOISE_GLSL}
      uniform float uTime; uniform vec3 uDeep,uShallow,uSky,uSun; uniform float uGlow; uniform float uRound; varying vec3 vW; varying vec2 vUv;
      void main(){
        vec2 p = vW.xz;
        float e = 0.08;
        float h0 = snoise(vec3(p*0.9, uTime*0.35)) + 0.5*snoise(vec3(p*2.3, uTime*0.6));
        float hx = snoise(vec3((p+vec2(e,0.0))*0.9, uTime*0.35)) + 0.5*snoise(vec3((p+vec2(e,0.0))*2.3, uTime*0.6));
        float hz = snoise(vec3((p+vec2(0.0,e))*0.9, uTime*0.35)) + 0.5*snoise(vec3((p+vec2(0.0,e))*2.3, uTime*0.6));
        vec3 n = normalize(vec3((h0-hx)*0.6, 1.0, (h0-hz)*0.6));
        vec3 v = normalize(cameraPosition - vW);
        float fres = 0.04 + 0.96*pow(1.0 - max(dot(n, v), 0.0), 5.0);
        float edgeSq = smoothstep(0.0, 0.18, min(min(vUv.x,1.0-vUv.x), min(vUv.y,1.0-vUv.y)));
        float edgeRd = smoothstep(0.0, 0.22, 0.5 - length(vUv-0.5));
        float edge = mix(edgeSq, edgeRd, uRound);
        vec3 base = mix(uShallow, uDeep, edge);
        vec3 col = mix(base, uSky, fres*0.8);
        vec3 r = reflect(-v, n);
        float s = pow(max(dot(r, uSun), 0.0), 220.0);
        col += vec3(1.0,0.95,0.85)*s*4.0;
        float caust = pow(abs(snoise(vec3(p*1.8, uTime*0.5))), 0.5);
        col += uShallow * (1.0-caust) * 0.25 * (1.0-edge*0.5);
        col += uShallow * uGlow * (0.6 + 0.4*sin(uTime*1.5 + h0*2.0));
        gl_FragColor = vec4(col, 0.86);
      }`,
  });
}

/** Additive energy beam / portal column. */
export function makeBeamMaterial(color = new THREE.Color(1.0, 0.8, 0.45), intensity = 2.5) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: color }, uI: { value: intensity }, uFade: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `${NOISE_GLSL}
      uniform float uTime; uniform vec3 uColor; uniform float uI; uniform float uFade; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        float n = snoise(vec3(vUv.x*6.0, vUv.y*3.0 - uTime*1.2, uTime*0.2))*0.5+0.5;
        float core = pow(abs(dot(normalize(vN), normalize(vV))), 1.5);
        float fadeY = smoothstep(0.0, 0.08, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        float a = core * fadeY * (0.35 + 0.65*n) * uFade;
        gl_FragColor = vec4(uColor * uI * a, a);
      }`,
  });
}

/** Rotating golden mandala inlay. */
export function makeMandalaMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0.2 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform float uPower; varying vec2 vUv;
      void main(){
        vec2 p = vUv*2.0-1.0; float r = length(p); float a = atan(p.y,p.x);
        float t = uTime*0.15;
        float petals = abs(cos(a*8.0 + t*2.0)) ; float petals2 = abs(cos(a*16.0 - t*3.0));
        float rings = smoothstep(0.02,0.0, abs(fract(r*6.0 - t*0.5)-0.5)-0.46);
        float lotus = smoothstep(0.015,0.0, abs(r - (0.35+0.18*petals)) - 0.004);
        float lotus2 = smoothstep(0.015,0.0, abs(r - (0.62+0.08*petals2)) - 0.004);
        float spokes = smoothstep(0.03,0.0, abs(sin(a*24.0 + t))-0.0) * step(0.68, r) * step(r, 0.92);
        float edge = smoothstep(0.012,0.0, abs(r-0.95)-0.006) + smoothstep(0.012,0.0, abs(r-0.68)-0.004);
        float m = (rings*0.35 + lotus + lotus2 + spokes*0.25 + edge) * step(r, 1.0);
        vec3 c = vec3(1.0, 0.72, 0.32) * m * (0.35 + uPower*2.2);
        gl_FragColor = vec4(c, m);
      }`,
  });
}

/** Spacetime fabric: grid warped by gravity wells (vertex displacement). */
export function makeFabricMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uWells: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
      uColor: { value: new THREE.Color(0.45, 0.75, 1.0) },
    },
    vertexShader: /* glsl */ `
      uniform vec4 uWells[4]; uniform float uTime; varying vec2 vG; varying float vD;
      void main(){
        vec3 p = position; float d = 0.0;
        for(int i=0;i<4;i++){ vec2 q = p.xy - uWells[i].xy; d += uWells[i].w * exp(-dot(q,q)/(uWells[i].z*uWells[i].z)); }
        p.z -= d; p.z += sin(p.x*0.8+uTime)*0.05 + cos(p.y*0.7+uTime*0.8)*0.05;
        vG = position.xy; vD = d;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime; varying vec2 vG; varying float vD;
      void main(){
        vec2 g = abs(fract(vG*1.0)-0.5); float l = smoothstep(0.03, 0.0, min(g.x,g.y)-0.01);
        vec2 g2 = abs(fract(vG*4.0)-0.5); float l2 = smoothstep(0.04, 0.0, min(g2.x,g2.y)-0.01)*0.25;
        float edge = 1.0 - smoothstep(4.5, 6.5, max(abs(vG.x),abs(vG.y)));
        vec3 c = mix(uColor, vec3(1.0,0.6,0.9), clamp(vD*0.6,0.0,1.0));
        float a = (l + l2) * edge * (0.55 + vD*0.5);
        gl_FragColor = vec4(c*a*1.6, a);
      }`,
  });
}

/** Black-hole accretion disc. */
export function makeAccretionMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPower: { value: 0.4 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `${NOISE_GLSL}
      uniform float uTime; uniform float uPower; varying vec2 vUv;
      void main(){
        vec2 p = vUv*2.0-1.0; float r = length(p); float a = atan(p.y,p.x);
        float swirl = a + 3.0/(r+0.15) - uTime*0.8;
        float n = fbm3lo(vec3(cos(swirl)*r*3.0, sin(swirl)*r*3.0, uTime*0.1));
        float band = smoothstep(0.28, 0.4, r) * (1.0 - smoothstep(0.75, 1.0, r));
        float inner = smoothstep(0.31, 0.33, r);
        vec3 c = mix(vec3(1.0,0.45,0.15), vec3(1.0,0.9,0.7), smoothstep(0.6,0.3,r));
        float m = band * (0.5 + 0.8*n) * inner;
        gl_FragColor = vec4(c * m * (1.5 + uPower*3.0), m);
      }`,
  });
}

/** Scrolling data-stream columns (supercomputer). */
export function makeDataMaterial(color = new THREE.Color(0.3, 0.9, 1.0)) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uColor: { value: color }, uSpeed: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uColor; uniform float uSpeed; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      void main(){
        vec2 g = vec2(vUv.x*14.0, vUv.y*40.0);
        float col = floor(g.x);
        float sp = 0.5 + h(vec2(col,1.0))*1.5;
        float y = g.y + uTime*sp*6.0*uSpeed;
        vec2 cell = vec2(col, floor(y));
        float on = step(0.45, h(cell + floor(uTime*2.0*h(vec2(col,7.0)))*0.0));
        float trail = fract(-(y)/20.0 + h(vec2(col,3.0)));
        trail = pow(trail, 3.0);
        vec2 f = fract(vec2(g.x, y));
        float px = step(0.2, f.x)*step(f.x,0.8)*step(0.15,f.y)*step(f.y,0.85);
        float a = on*px*trail * (1.0 - smoothstep(0.85,1.0,vUv.y)) * smoothstep(0.0,0.1,vUv.y);
        gl_FragColor = vec4(uColor*a*2.0, a);
      }`,
  });
}

/** Instanced grass with wind sway. */
export function makeGrassMaterial(base = new THREE.Color(0x2d4a17), tip = new THREE.Color(0x9fbf4a)) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uBase: { value: base },
      uTip: { value: tip },
      uSun: { value: new THREE.Vector3(0.5, 0.8, 0.3).normalize() },
      uPlayer: { value: new THREE.Vector3(9999, 0, 0) },
      fogColor: { value: new THREE.Color() },
      fogDensity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime; uniform vec3 uPlayer; varying float vH; varying vec3 vW; varying float vRnd; varying float vFogDepth;
      void main(){
        vH = uv.y;
        vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vec3 root = (modelMatrix * instanceMatrix * vec4(0.0,0.0,0.0,1.0)).xyz;
        vRnd = fract(sin(dot(root.xz, vec2(12.9898,78.233)))*43758.5453);
        float wave = sin(uTime*1.7 + root.x*0.35 + root.z*0.25) + 0.5*sin(uTime*3.1 + root.x*1.1);
        float bend = vH*vH;
        w.x += wave*0.12*bend; w.z += cos(uTime*1.3+root.z*0.4)*0.07*bend;
        vec2 away = root.xz - uPlayer.xz; float d = length(away);
        if(d < 1.4 && abs(root.y-uPlayer.y)<1.5){ w.xz += normalize(away+1e-4)*(1.4-d)*0.45*bend; w.y -= (1.4-d)*0.25*bend; }
        vW = w.xyz;
        vec4 mv = viewMatrix * w; vFogDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase, uTip, uSun; uniform vec3 fogColor; uniform float fogDensity;
      varying float vH; varying vec3 vW; varying float vRnd; varying float vFogDepth;
      void main(){
        vec3 c = mix(uBase, uTip, vH) * (0.8 + vRnd*0.4);
        c *= 0.55 + 0.6*vH;
        c += vec3(0.25,0.22,0.05)*pow(vH,4.0)*0.6;
        float f = 1.0 - exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
        c = mix(c, fogColor, f);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Planet surface (banded gas giant / rocky) */
export function makePlanetMaterial(a: THREE.Color, b: THREE.Color, banded = true) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uA: { value: a }, uB: { value: b }, uBand: { value: banded ? 1 : 0 }, uSun: { value: new THREE.Vector3(0, 0, 0) } },
    vertexShader: /* glsl */ `varying vec3 vP; varying vec3 vWN; varying vec3 vW;
      void main(){ vP=position; vWN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: /* glsl */ `${NOISE_GLSL}
      uniform float uTime; uniform vec3 uA,uB,uSun; uniform float uBand; varying vec3 vP; varying vec3 vWN; varying vec3 vW;
      void main(){
        vec3 p = normalize(vP);
        float n = fbm3lo(p*3.0 + vec3(uTime*0.05,0.0,0.0));
        float t = uBand > 0.5 ? sin(p.y*14.0 + n*3.0)*0.5+0.5 : smoothstep(-0.1,0.3,fbm3(p*2.5));
        vec3 c = mix(uA, uB, t);
        vec3 L = normalize(uSun - vW);
        float diff = max(dot(normalize(vWN), L), 0.0);
        float rim = pow(1.0-max(dot(normalize(vWN), normalize(cameraPosition-vW)),0.0), 3.0);
        c = c*(0.08 + diff*1.1) + uB*rim*0.4;
        gl_FragColor = vec4(c,1.0);
        #include <colorspace_fragment>
      }`,
  });
}

/** Soft additive glow sprite material (billboard). */
export function makeGlowSprite(tex: THREE.Texture, color: THREE.ColorRepresentation, scale = 1, opacity = 1) {
  const m = new THREE.SpriteMaterial({ map: tex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity });
  const s = new THREE.Sprite(m);
  s.scale.setScalar(scale);
  return s;
}
