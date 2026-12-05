export const MAXG = 28;

export const VERT = /* glsl */ `#version 300 es
in vec2 aPos;
void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }
`;

/* ------------------------------------------------------------------ *
 *  PASS 1 — 背景世界：每个章节一种“世界材质”，按滚动连续混合
 * ------------------------------------------------------------------ */
export const BG_FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uScene;
uniform float uLadder;
uniform float uFocus;
uniform vec3 uImpact;     // xy: 位置(p 空间) z: 距离冲击的秒数
uniform vec2 uPointer;    // 0..1，y 向上
uniform float uPointerOn;
out vec4 o;

#define TAU 6.28318530718

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for(int i=0;i<4;i++){ v += a*noise(p); p = m*p; a *= 0.5; }
  return v;
}
mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
vec3 spectrum(float x){ return clamp(abs(mod(x*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0, 0.0, 1.0); }

// 液态丝绸：两级 domain warping 的 fBm（参考 The Book of Shaders 第13章 / IQ 的 warp 思路，自行改写）
vec3 silk(vec2 p, float t, vec3 base, vec3 a, vec3 b, vec3 hi){
  vec2 q = vec2(fbm(p*1.3 + vec2(0.0, t*0.06)), fbm(p*1.3 + vec2(5.2, 1.3) - t*0.05));
  vec2 r = vec2(fbm(p*1.1 + 2.8*q + vec2(1.7, 9.2) + t*0.035), fbm(p*1.1 + 2.8*q + vec2(8.3, 2.8) - t*0.03));
  float f = fbm(p*0.9 + 2.2*r);
  vec3 col = base;
  col = mix(col, a, smoothstep(0.30, 0.80, f));
  col = mix(col, b, smoothstep(0.45, 0.85, r.x)*0.85);
  float fold = pow(0.5+0.5*sin(f*11.0 + r.y*6.0 + t*0.12), 6.0);
  col += hi * fold * smoothstep(0.35, 0.8, f) * 0.35;
  col *= 0.45 + 1.05*f;
  return col;
}

// 0 原点
vec3 sOrigin(vec2 p, float t){
  vec3 col = silk(p*1.05 + vec2(0.0, 0.1), t, vec3(0.012,0.012,0.045), vec3(0.24,0.12,0.62), vec3(0.03,0.50,0.80), vec3(1.0,0.55,0.85));
  vec2 c = p - vec2(0.0, 0.03);
  float r = length(c);
  float a = atan(c.y, c.x);
  float rays = pow(0.5+0.5*sin(a*13.0 + t*0.12 + fbm(vec2(a*2.5, t*0.08))*5.0), 10.0) * exp(-r*2.4);
  col += vec3(0.70,0.68,1.0) * rays * 0.30;
  col += vec3(1.0,0.83,0.66) * 0.010/(r*r + 0.010) * 0.42;
  col += vec3(0.55,0.75,1.0) * exp(-abs(r - 0.36 - 0.01*sin(t*0.6))*60.0) * 0.08;
  col *= 1.0 - 0.55*smoothstep(0.55, 1.35, length(p*vec2(0.8, 1.0)));
  return col;
}

// 1 自叙：黎明与公式之海
vec3 sDawn(vec2 p, float t){
  float hz = -0.06;
  vec3 col = silk(p*0.85 + vec2(0.3, 0.4), t*0.8, vec3(0.02,0.03,0.07), vec3(0.50,0.36,0.28), vec3(0.12,0.22,0.48), vec3(1.0,0.86,0.66));
  col += vec3(1.0,0.84,0.62) * exp(-abs(p.y-hz)*16.0) * 0.55 * exp(-abs(p.x+0.25)*1.4);
  if(p.y < hz){
    float depth = hz - p.y;
    vec2 c = vec2((p.x + 0.28)/(depth*2.2+0.05), depth);
    float rings = 0.0;
    vec2 e = vec2(p.x + 0.28, (p.y + 0.30)*3.4);
    float d = length(e);
    for(int i=0;i<4;i++){
      float ph = fract(t*0.06 + float(i)/4.0);
      rings += exp(-abs(d - ph*1.9)*36.0) * (1.0-ph) * (1.0-ph);
    }
    float grid = smoothstep(0.96, 1.0, abs(sin(c.x*18.0))) * 0.4 + smoothstep(0.985, 1.0, abs(sin(1.0/(depth+0.02)*1.2 - t*0.2)))*0.35;
    col = mix(col, col.bgr*0.6 + vec3(0.02,0.04,0.08), 0.35);
    col += vec3(1.0,0.85,0.6) * rings * 0.6;
    col += vec3(0.55,0.70,1.0) * grid * smoothstep(0.0, 0.3, depth) * 0.12;
  }
  col *= 1.0 - 0.45*smoothstep(0.6, 1.4, length(p));
  return col;
}

// 2 境界：八重轨道 × 六级
vec3 sRealms(vec2 p, float t){
  vec3 col = silk(p*0.8, t*0.7, vec3(0.006,0.02,0.035), vec3(0.03,0.20,0.27), vec3(0.08,0.10,0.36), vec3(0.5,0.9,1.0)) * 0.75;
  vec2 q = p - vec2(0.30, 0.0);
  q.y *= 1.75;
  q = rot(-0.18) * q;
  float r = length(q);
  float a = atan(q.y, q.x);
  for(int i=0;i<8;i++){
    float fi = float(i);
    float R = 0.13 + fi*0.082;
    float foc = 1.0 - smoothstep(0.0, 0.9, abs(uFocus - fi));
    float w = mix(0.0035, 0.007, foc);
    vec3 rc = mix(vec3(0.35,0.70,1.0), vec3(1.0,0.78,0.42), foc);
    float ring = pow(w/(abs(r-R)+w), 2.0);
    col += rc * ring * (0.16 + 1.1*foc);
    float sp = TAU/6.0;
    float dir = mod(fi, 2.0)*2.0 - 1.0;
    float aa = a + t*(0.04 + 0.012*fi)*dir + fi*0.7;
    float cell = (mod(aa + sp*0.5, sp) - sp*0.5) * R;
    float nd = length(vec2(cell, (r-R)));
    col += rc * 0.0025/(nd*nd*60.0 + 0.0025) * (0.18 + 0.8*foc) * 0.5;
  }
  col += vec3(1.0,0.9,0.7) * 0.004/(r*r+0.004) * 0.35;
  return col;
}

// 3 阶梯：无限嵌套的盒子（对数空间无限缩放）
vec3 sLadder(vec2 p, float t){
  float z = uLadder*10.0 + t*0.02;
  float r = length(p) + 1e-4;
  vec2 q = rot(log(r)*0.32 + z*0.45) * p;
  vec2 aq = abs(q);
  float m = pow(pow(aq.x, 6.0) + pow(aq.y, 6.0), 1.0/6.0);
  float u = -log(m)/log(2.0) + z;
  float fu = fract(u);
  float id = floor(u);
  float fw = fwidth(u);
  float dl = min(fu, 1.0-fu);
  float line = smoothstep(1.6*fw, 0.0, dl);
  float glow = exp(-dl*16.0);
  vec3 hue = 0.5 + 0.5*cos(TAU*(vec3(0.0,0.33,0.67) + id*0.11 + 0.58));
  vec3 col = vec3(0.008,0.010,0.028);
  col += hue * 0.035 * (0.5 + 0.5*sin(id*1.7));
  col += hue * glow * 0.22;
  col += mix(hue, vec3(1.0), 0.55) * line * 0.75;
  col += vec3(1.0,0.95,0.85) * 0.0012/(r*r + 0.0012) * 0.6;
  col *= 0.35 + 0.65*smoothstep(1.7, 0.2, r);
  return col;
}

// 4 位格：空白之地（亮色纸面）
vec3 sPaper(vec2 p, float t){
  float age = uImpact.z;
  vec2 dp = p - uImpact.xy;
  float dd = length(dp);
  float wave = exp(-abs(dd - age*0.9)*22.0) * exp(-age*1.1) * step(0.0, age);
  p += normalize(dp + 1e-4) * wave * 0.03;
  vec3 col = vec3(0.953, 0.949, 0.937);
  vec2 q = vec2(fbm(p*1.1 + t*0.035), fbm(p*1.1 + vec2(4.0,2.0) - t*0.03));
  float f = fbm(p*1.2 + 2.4*q);
  col = mix(col, vec3(0.76,0.83,0.99), smoothstep(0.45, 0.80, f)*0.55);
  col = mix(col, vec3(0.99,0.79,0.84), smoothstep(0.52, 0.86, q.x)*0.42);
  col = mix(col, vec3(0.78,0.95,0.89), smoothstep(0.55, 0.90, q.y)*0.35);
  vec2 gp = p*8.0;
  vec2 gf = abs(fract(gp) - 0.5);
  float gfw = fwidth(gp.x);
  float grid = smoothstep(gfw*1.4, 0.0, 0.5 - max(gf.x, gf.y));
  col -= 0.045*grid;
  col -= 0.03*(fbm(p*30.0) - 0.5);
  col = mix(col, vec3(0.35,0.45,1.0), wave*0.35);
  return col;
}

// 5 万物：序数螺旋 ω²
vec3 sMath(vec2 p, float t){
  vec3 col = vec3(0.016,0.026,0.048) + 0.03*fbm(p*4.0);
  col += 0.035*smoothstep(0.62, 1.0, fbm(p*14.0 + 3.0));
  vec2 q = p - vec2(-0.42, 0.05);
  q = rot(t*0.035) * q;
  float r = length(q) + 1e-4;
  float a = atan(q.y, q.x);
  float b = 0.16;
  float v = (log(r) - b*a)/(TAU*b);
  float fv = fract(v);
  float arm = exp(-min(fv, 1.0-fv)*28.0);
  float tick = smoothstep(0.22, 0.0, min(fv, 1.0-fv)) * smoothstep(0.12, 0.0, abs(fract(a*18.0/TAU + floor(v)*0.5) - 0.5) - 0.02);
  float fade = smoothstep(0.0, 0.05, r) * smoothstep(1.6, 0.2, r);
  col += vec3(1.0,0.82,0.5) * arm * 0.12 * fade;
  col += vec3(1.0,0.92,0.75) * tick * 0.38 * fade;
  col += vec3(0.4,0.6,1.0) * 0.003/(r*r+0.003) * 0.4;
  col *= 1.0 - 0.4*smoothstep(0.7, 1.5, length(p));
  return col;
}

// 6 异象：七重棱镜万花筒
vec3 sPrism(vec2 p, float t){
  vec2 q = p - vec2(0.0, 0.0);
  float r = length(q);
  float a = atan(q.y, q.x) + t*0.01;
  float seg = TAU/7.0;
  a = mod(a, seg);
  a = abs(a - seg*0.5);
  vec2 k = r*vec2(cos(a), sin(a));
  float f = fbm(k*3.0 - vec2(t*0.05, 0.0) + fbm(k*2.0 + t*0.03));
  float ridge = pow(1.0 - abs(f*2.0 - 1.0), 9.0);
  vec3 col = vec3(0.014, 0.011, 0.03);
  vec3 sp = mix(spectrum(f*1.6 + r*0.6 - t*0.02), vec3(0.85,0.9,1.0), 0.35);
  col += sp * ridge * 0.55 * smoothstep(1.5, 0.05, r);
  col += sp * 0.05 * smoothstep(1.2, 0.0, r);
  col += vec3(0.9,0.95,1.0) * 0.015/(r*r + 0.015) * 0.3;
  return col;
}

// 7 彼岸：熵 0
vec3 sVoid(vec2 p, float t){
  vec3 col = vec3(0.004, 0.004, 0.010);
  vec2 g = p*55.0;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id);
  vec2 off = (vec2(hash(id+1.3), hash(id+2.7)) - 0.5)*0.6;
  float star = step(0.982, h) * smoothstep(0.14, 0.0, length(f - off)) * (0.55 + 0.45*sin(t*1.7 + h*40.0));
  col += star * 0.8;
  col += silk(p*0.6, t*0.5, vec3(0.0), vec3(0.08,0.06,0.16), vec3(0.03,0.06,0.12), vec3(0.3,0.25,0.5)) * 0.55;
  float r = length(p - vec2(0.0, 0.05));
  col += vec3(1.0,0.95,0.9) * 0.0007/(r*r + 0.0007);
  return col;
}

vec3 scene(int id, vec2 p, float t){
  if(id == 0) return sOrigin(p, t);
  if(id == 1) return sDawn(p, t);
  if(id == 2) return sRealms(p, t);
  if(id == 3) return sLadder(p, t);
  if(id == 4) return sPaper(p, t);
  if(id == 5) return sMath(p, t);
  if(id == 6) return sPrism(p, t);
  return sVoid(p, t);
}

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  float t = uTime;
  float s = clamp(uScene, 0.0, 7.0);
  int a = int(floor(s));
  float m = s - float(a);
  vec3 col = scene(a, p, t);
  if(m > 0.002){
    vec3 col2 = scene(min(a+1, 7), p, t);
    col = mix(col, col2, smoothstep(0.0, 1.0, m));
  }
  vec2 pp = (uPointer*uRes - 0.5*uRes)/uRes.y;
  float pd = length(p - pp);
  float dark = 1.0 - smoothstep(3.6, 4.0, s) * (1.0 - smoothstep(4.0, 4.4, s));
  col += vec3(0.55,0.65,1.0) * 0.010/(pd*pd + 0.05) * uPointerOn * 0.5 * dark;
  o = vec4(col, 1.0);
}
`;

/* ------------------------------------------------------------------ *
 *  PASS 2 — 液态玻璃合成：SDF 平滑融合 + Snell 折射 + 色散 + 镜面高光
 * ------------------------------------------------------------------ */
export const COMP_FRAG = /* glsl */ `#version 300 es
precision highp float;
#define MAXG ${MAXG}
uniform sampler2D uBg;
uniform sampler2D uTxt;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform int uCount;
uniform vec4 uR[MAXG];   // cx, cy, hw, hh  (设备像素, y 向上)
uniform vec4 uS[MAXG];   // 圆角, 倒角宽, -, 融合半径
uniform vec4 uM[MAXG];   // 折射, 磨砂 LOD, 不透明度, 高光
uniform vec4 uT[MAXG];   // 着色 rgb, 着色量
uniform vec4 uTxtRect;   // 文字玻璃：cx, cy, hw, hh
uniform vec4 uTxtMat;    // 折射, 不透明度, 模糊半径(texel), 高光
uniform vec2 uLight;
uniform float uIrid;
uniform float uRefrMul;
out vec4 o;

float sdR(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float fieldD(vec2 p){
  float d = 1e5;
  for(int i=0;i<MAXG;i++){
    if(i >= uCount) break;
    vec4 R = uR[i];
    float di = sdR(p - R.xy, R.zw, min(uS[i].x, min(R.z, R.w)));
    float k = max(uS[i].w, 0.5);
    float h = clamp(0.5 + 0.5*(di - d)/k, 0.0, 1.0);
    d = mix(di, d, h) - k*h*(1.0-h);
  }
  return d;
}

vec3 sampleBg(vec2 p, float lod){ return textureLod(uBg, clamp(p/uRes, vec2(0.001), vec2(0.999)), lod).rgb; }

void main(){
  vec2 p = gl_FragCoord.xy;
  vec3 col = sampleBg(p, 0.0);
  float nz = fract(sin(dot(p, vec2(12.9898, 78.233)))*43758.5453);
  float t = uTime;

  if(uCount > 0){
    float d = 1e5;
    vec4 M = vec4(0.0), T = vec4(0.0);
    float bez = 1.0;
    vec2 C = vec2(0.0);
    for(int i=0;i<MAXG;i++){
      if(i >= uCount) break;
      vec4 R = uR[i];
      float di = sdR(p - R.xy, R.zw, min(uS[i].x, min(R.z, R.w)));
      float k = max(uS[i].w, 0.5);
      float h = clamp(0.5 + 0.5*(di - d)/k, 0.0, 1.0);
      d = mix(di, d, h) - k*h*(1.0-h);
      M = mix(uM[i], M, h);
      T = mix(uT[i], T, h);
      bez = mix(uS[i].y, bez, h);
      C = mix(R.xy, C, h);
    }
    float op = M.z;
    float shR = 26.0*uDpr;
    if(d < shR && op > 0.001){
      float e = 1.0;
      vec2 g = vec2(fieldD(p + vec2(e,0.0)) - fieldD(p - vec2(e,0.0)),
                    fieldD(p + vec2(0.0,e)) - fieldD(p - vec2(0.0,e)));
      vec2 gn = g / max(length(g), 1e-5);
      bool lightTone = dot(T.rgb, vec3(0.333)) > 0.5;

      // 外部投影
      if(d > -1.0){
        float sh = exp(-max(d, 0.0)/(11.0*uDpr)) * op * (lightTone ? 0.20 : 0.34);
        col *= 1.0 - sh*clamp(1.0 + d, 0.0, 1.0);
      }
      if(d < 1.0){
        float B = max(bez, 1.0);
        float tt = clamp(-d/B, 0.0, 1.0);
        float om = 1.0 - tt;
        float om4 = om*om*om*om;
        float hgt = pow(max(1.0 - om4, 0.0), 0.25);
        float slope = min(om*om*om * pow(max(1.0 - om4, 1e-3), -0.75), 5.0);
        vec3 n = normalize(vec3(gn*slope*0.55, 1.0));
        float refr = M.x * uRefrMul * (0.35 + 0.65*op);
        vec3 I = vec3(0.0, 0.0, -1.0);
        vec3 rr = refract(I, n, 1.0/1.45);
        vec3 rg = refract(I, n, 1.0/1.50);
        vec3 rb = refract(I, n, 1.0/1.56);
        vec2 jit = (vec2(nz, fract(nz*7.13)) - 0.5) * (M.y*1.6 + 0.5) * uDpr;
        float lod = M.y;
        vec3 gc;
        gc.r = sampleBg(p + rr.xy/max(-rr.z,0.2)*refr + jit, lod).r;
        gc.g = sampleBg(p + rg.xy/max(-rg.z,0.2)*refr + jit, lod).g;
        gc.b = sampleBg(p + rb.xy/max(-rb.z,0.2)*refr + jit, lod).b;

        // 边缘反射周围环境
        vec3 refl = sampleBg(p + gn*42.0*uDpr*om, lod + 1.5);
        gc += refl * pow(om, 3.0) * 0.20;

        // 着色 / 衰减
        gc = mix(gc, T.rgb, T.a*(0.55 + 0.45*hgt));
        gc = lightTone ? gc*1.02 + 0.02 : gc*1.05 + 0.012;

        // 光照
        vec2 L = uLight - C;
        L = L / max(length(L), 1.0);
        float edge = exp(min(d, 0.0)/(1.15*uDpr));
        float ndl = dot(gn, L);
        float spec = (pow(max(ndl, 0.0), 2.0)*0.95 + pow(max(-ndl, 0.0), 3.0)*0.42 + 0.10) * edge;
        float sheen = pow(om, 2.6) * max(ndl, 0.0) * 0.20;
        vec3 irid = 0.5 + 0.5*cos(6.2831*(vec3(0.0, 0.33, 0.67) + om*1.3 + ndl*0.35 + t*0.03));
        vec3 hl = mix(vec3(1.0), irid, 0.35*uIrid);
        gc += (spec*1.1 + sheen) * M.w * hl;
        gc += irid * pow(om, 4.0) * 0.09 * uIrid * M.w;
        gc *= 1.0 - 0.16*pow(om, 2.0)*max(-ndl, 0.0);
        if(lightTone) gc *= 1.0 - edge*0.10*(1.0 - max(ndl, 0.0));

        float aa = clamp(-d/(1.0*uDpr) + 0.5, 0.0, 1.0);
        col = mix(col, gc, aa*op);
      }
    }
  }

  // —— 玻璃文字 ——
  if(uTxtRect.z > 0.0 && uTxtMat.y > 0.001){
    vec2 lo = uTxtRect.xy - uTxtRect.zw;
    vec2 tuv = (p - lo)/(2.0*uTxtRect.zw);
    if(tuv.x > -0.01 && tuv.y > -0.05 && tuv.x < 1.01 && tuv.y < 1.01){
      vec2 tc = vec2(tuv.x, 1.0 - tuv.y);
      vec4 m = texture(uTxt, tc);
      vec2 px = 1.0/vec2(textureSize(uTxt, 0));
      float gx = texture(uTxt, tc + vec2(px.x*2.0, 0.0)).g - texture(uTxt, tc - vec2(px.x*2.0, 0.0)).g;
      float gy = texture(uTxt, tc - vec2(0.0, px.y*2.0)).g - texture(uTxt, tc + vec2(0.0, px.y*2.0)).g;
      vec2 gr = vec2(gx, gy)/4.0 * uTxtMat.z * 2.2;
      float op = uTxtMat.y;
      float mask = smoothstep(0.40, 0.60, m.r);
      float shOff = texture(uTxt, tc + vec2(0.0, -px.y*10.0)).b;
      col *= 1.0 - shOff*0.38*(1.0 - mask)*op;
      if(mask > 0.0){
        vec2 gnn = -gr;
        float sl = length(gnn);
        vec2 gdir = gnn/max(sl, 1e-4);
        vec3 n = normalize(vec3(gnn*1.25, 1.0));
        float refr = uTxtMat.x * uRefrMul * uDpr;
        vec3 I = vec3(0.0, 0.0, -1.0);
        vec3 rr = refract(I, n, 1.0/1.44);
        vec3 rg = refract(I, n, 1.0/1.50);
        vec3 rb = refract(I, n, 1.0/1.57);
        vec3 gc;
        gc.r = sampleBg(p + rr.xy/max(-rr.z,0.2)*refr, 0.6).r;
        gc.g = sampleBg(p + rg.xy/max(-rg.z,0.2)*refr, 0.6).g;
        gc.b = sampleBg(p + rb.xy/max(-rb.z,0.2)*refr, 0.6).b;
        float hgt = m.g;
        float rim = pow(1.0 - hgt, 1.6);
        gc = gc*1.10 + 0.035 + vec3(0.03,0.03,0.05)*hgt;
        vec2 L = uLight - uTxtRect.xy;
        L = L/max(length(L), 1.0);
        float ndl = dot(gdir, L);
        vec3 irid = 0.5 + 0.5*cos(6.2831*(vec3(0.0,0.33,0.67) + rim*1.4 + ndl*0.3 + t*0.04));
        float spec = (pow(max(ndl,0.0), 2.0)*1.1 + pow(max(-ndl,0.0), 3.0)*0.45) * rim;
        gc += spec * uTxtMat.w * mix(vec3(1.0), irid, 0.4*uIrid);
        gc += irid * rim * 0.08 * uIrid;
        float edgeLine = smoothstep(0.30, 0.5, m.r) * (1.0 - smoothstep(0.5, 0.78, m.r));
        gc += edgeLine * 0.25 * (0.5 + 0.5*max(ndl, 0.0));
        col = mix(col, gc, mask*op);
      }
    }
  }

  col += (nz - 0.5)/255.0*1.5;
  o = vec4(col, 1.0);
}
`;
