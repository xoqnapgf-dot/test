export const VERT = `#version 300 es
precision highp float;
const vec2 P[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));
void main(){ gl_Position = vec4(P[gl_VertexID], 0., 1.); }
`;

export const FRAG = `#version 300 es
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform sampler2D uTex;
uniform vec4  uRect;     // cell rect: x, y (bottom-left, px), w, h
uniform float uLit;      // 0..1 brightness factor derived from lux
uniform float uT;        // raw slider value 0..1 (log lux)
uniform float uFlood;    // 0..1 white flood coverage
uniform float uRestore;  // 0..1 restore progress
uniform float uPhase;    // 0 nominal · 1 active · 2 restoring
uniform float uDock;     // 0 hero · 1 docked
uniform vec2  uMouse;    // -1..1
out vec4 fragColor;

float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*f*(f*(f*6.-15.)+10.);           // quintic (Perlin improved)
  float a = hash(i), b = hash(i+vec2(1,0)), c = hash(i+vec2(0,1)), d = hash(i+vec2(1,1));
  return mix(mix(a,b,u.x), mix(c,d,u.x), u.y);
}
float fbm(vec2 p){
  float v = 0., a = .5; mat2 m = mat2(1.6,1.2,-1.2,1.6);
  for(int i=0;i<5;i++){ v += a*noise(p); p = m*p; a *= .5; }
  return v;
}

void main(){
  vec2 px = gl_FragCoord.xy;
  vec2 cuv = (px - uRect.xy) / uRect.zw;
  float inCell = (cuv.x >= 0. && cuv.x <= 1. && cuv.y >= 0. && cuv.y <= 1.) ? 1. : 0.;

  // ---- feather texture, "contain" fit, 9:16 source
  float texAspect = 720./1280.;
  float rectAspect = uRect.z / uRect.w;
  vec2 fuv = cuv - 0.5;
  if (rectAspect > texAspect) fuv.x *= rectAspect/texAspect; else fuv.y *= texAspect/rectAspect;
  fuv /= 0.88;                                   // padding inside the cell
  fuv += uMouse * 0.012 * (1.0 - uDock);         // faint parallax in hero
  fuv += 0.5;
  vec3 tex = vec3(0.);
  if (fuv.x > 0. && fuv.x < 1. && fuv.y > 0. && fuv.y < 1.) tex = texture(uTex, vec2(fuv.x, 1.-fuv.y)).rgb;
  float lum = dot(tex, vec3(.299,.587,.114));
  float fmask = smoothstep(0.035, 0.2, lum);

  vec2 center = uRect.xy + uRect.zw*0.5;
  float dC = length((px - center) / uRect.w);

  // ---- the lit chamber
  float lampGlow = exp(-dC*dC*6.0);
  vec3 cellBg = mix(vec3(0.030,0.033,0.040), vec3(0.115,0.120,0.132), lampGlow);
  vec2 g = fract(cuv * vec2(7., 11.));
  float gridLine = 1.0 - (smoothstep(0.0,0.012,g.x)*smoothstep(0.0,0.012,1.-g.x)*smoothstep(0.0,0.008,g.y)*smoothstep(0.0,0.008,1.-g.y));
  cellBg += gridLine * 0.035;
  // etched tally marks / wall texture
  cellBg += (noise(px*0.08) - 0.5) * 0.012;
  float lampPow = mix(0.05, 1.0, uLit);
  cellBg *= lampPow;

  // restore flicker: lamps stutter back on
  if (uPhase > 1.5) {
    float f = hash(vec2(floor(uTime*28.0), 7.0));
    float flick = mix(step(0.45, f), 1.0, smoothstep(0.35, 0.75, uRestore));
    cellBg *= mix(0.25, 1.0, flick);
    lampPow *= mix(0.3, 1.0, flick);
  }

  vec3 feather = tex * mix(0.06, 0.9, pow(lampPow, 0.75));
  // crystalline iridescence along the barbs
  float irid = sin(fuv.y*46.0 + fuv.x*7.0 + uTime*0.35);
  feather += fmask * 0.045 * vec3(0.45, 0.62, 1.0) * irid * lampPow;
  float halo = exp(-dC*dC*12.0) * 0.2 * lampPow;
  vec3 col = mix(cellBg, feather, fmask) + halo;

  // ---- unrest before the threshold: the darkness begins to tremble
  float warn = clamp(1.0 - (uT - 0.204)/0.24, 0., 1.);
  if (warn > 0.0 && uPhase < 0.5) {
    float n = fbm(px*0.014 + vec2(uTime*0.7, -uTime*0.45));
    float tremble = smoothstep(0.66, 0.92, n) * warn*warn;
    col += tremble * (1.0 - fmask) * 0.45;
    // feather rim starts to over-expose
    col += fmask * warn*warn * 0.25 * (0.5 + 0.5*sin(uTime*9.0));
  }
  col *= inCell;
  float alpha = inCell;

  // ---- activation: darkness collapses into white
  if (uFlood > 0.0) {
    float diag = length(uRes);
    vec2 rel = px - center;
    float d = length(rel) / diag;
    float ang = atan(rel.y, rel.x);
    float n  = fbm(vec2(ang*2.4 + uTime*0.12, d*7.0 - uTime*1.1));
    float n2 = fbm(px*0.0035 + vec2(uTime*0.25, -uTime*0.18));
    float R = uFlood * 1.25;
    float edge = d - R + (n - 0.5)*0.24*(1.0 - uFlood*0.55) + (n2 - 0.5)*0.09;
    float white = 1.0 - smoothstep(-0.012, 0.014, edge);
    float rim = smoothstep(0.035, 0.0, abs(edge + 0.012));

    // singularity: the feather itself becomes unseeable
    float sing = smoothstep(0.0, 0.22, uFlood);
    vec3 base = col * (1.0 - sing*0.92);
    vec3 singCol = vec3(1.0) * smoothstep(0.02, 0.1, lum) * sing * inCell;
    singCol += exp(-dC*dC*3.0) * sing * 0.9 * inCell;

    // thick, opaque white medium – not flat, slightly granular
    float grain = fbm(px*0.028 + uTime*0.6);
    vec3 whiteCol = vec3(1.0 - grain*0.045);

    vec3 outCol = base + singCol;
    outCol = mix(outCol, whiteCol, white);
    float outA = max(alpha, white);
    vec3 rimCol = vec3(0.80, 0.86, 1.0);
    outCol += rim * rimCol * (1.0 - white) * 0.95;
    outA = max(outA, rim * 0.95);
    fragColor = vec4(outCol, outA);
    return;
  }
  fragColor = vec4(col, alpha);
}
`;
